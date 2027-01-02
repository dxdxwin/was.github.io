"""Seslendirme kayıtlarını temizler ve birbirine benzetir.

1. Konuşma parçalarını bulur; aradaki nefes/tıkırtı bölgelerini -24 dB kısar.
2. Uzun durakları kısaltır (dosyaya göre üst sınır).
3. Gerekirse belirli bir ana sessiz durak ekler (C: "Yaşlı," sonrası).
4. ffmpeg: hafif gürültü azaltma, S yumuşatma, tonu referansa (4) benzeten EQ,
   hafif sıkıştırma, -16 LUFS.
"""
import json, subprocess, sys
import numpy as np

SR = 48000
KAYNAK = sys.argv[1]
HEDEF = sys.argv[2]

# kaynak adı -> (çıktı adı, durak üst sınırı sn, eklenecek duraklar [(an, süre)])
HARITA = {
    '1': ('3', 0.45, []), '2': ('1', 0.35, []), '3': ('2', 0.6, []), '4': ('4', 0.45, []),
    '5': ('5', 0.5, []), '6': ('6', 0.45, []), '7': ('7', 0.4, []), '8': ('8', 0.4, []),
    '9': ('13', 0.4, []), '10': ('12', 0.4, []), '11': ('14', 0.45, []), '12': ('9', 0.45, []),
    '13': ('10', 0.45, []), '14': ('11', 0.45, []),
    'A': ('A', 0.35, []), 'B': ('B', 0.3, []), 'C': ('C', 0.45, [(1.46, 0.22)]), 'D': ('D', 0.4, []),
}


def yukle(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def sesli(x):
    x = x - x.mean()
    if np.sqrt(np.mean(x ** 2)) < 1e-4:
        return False
    x = x[::3]  # 16 kHz
    c = np.correlate(x, x, 'full')[len(x) - 1:]
    lo, hi = 16000 // 400, 16000 // 70
    return c[lo + np.argmax(c[lo:hi])] / c[0] > 0.5


def parcalar(a, hop=0.02):
    w = int(hop * SR)
    n = len(a) // w
    r = np.array([20 * np.log10(np.sqrt(np.mean(a[i * w:(i + 1) * w] ** 2)) + 1e-9) for i in range(n)])
    v = np.array([sesli(a[i * w:i * w + 2 * w]) if i * w + 2 * w <= len(a) else False for i in range(n)])
    pk = np.percentile(r, 95)
    on = r > pk - 30
    seg = []
    i = 0
    while i < n:
        if on[i]:
            j = i
            while j < n and on[j]:
                j += 1
            seg.append([i, j])
            i = j
        else:
            i += 1
    birles = []
    for s, e in seg:
        if birles and s - birles[-1][1] <= 3:
            birles[-1][1] = e
        else:
            birles.append([s, e])
    konusma = []
    for s, e in birles:
        tepe = r[s:e].max()
        sesl = v[s:e].mean()
        yakin = konusma and (s * hop - konusma[-1][1]) < 0.12
        if tepe > -40 or (sesl >= 0.6 and yakin):
            konusma.append([s * hop, e * hop])
    return konusma


def isle(ad):
    cikti, ust, ekle = HARITA[ad]
    a = yukle(f'{KAYNAK}/{ad}.m4a')
    k = parcalar(a)
    bas = max(0.0, k[0][0] - 0.06)
    son = min(len(a) / SR, k[-1][1] + 0.14)
    # kazanç zarfı: konuşmada 1, aralarda -24 dB, 25 ms geçiş
    g = np.full(len(a), 10 ** (-24 / 20))
    for s, e in k:
        s0, e0 = int(max(0, s - 0.04) * SR), int(min(len(a) / SR, e + 0.06) * SR)
        g[s0:e0] = 1.0
    ker = np.hanning(int(0.025 * SR))
    ker /= ker.sum()
    g = np.convolve(g, ker, 'same')
    b = a * g
    # parçaları birleştir; uzun durakları kısalt
    kesim = []  # ham zamanda çıkarılacak aralıklar
    for i in range(1, len(k)):
        bosluk = k[i][0] - k[i - 1][1]
        if bosluk > ust:
            orta = k[i - 1][1] + bosluk / 2
            kes = bosluk - ust
            kesim.append((orta - kes / 2, orta + kes / 2))
    parca = []
    onceki = bas
    for s, e in kesim:
        parca.append((onceki, s))
        onceki = e
    parca.append((onceki, son))
    x = []
    for s, e in parca:
        seg = b[int(s * SR):int(e * SR)].copy()
        if x:  # 8 ms çapraz geçiş
            f = int(0.008 * SR)
            r = np.linspace(0, 1, f)
            x[-1][-f:] = x[-1][-f:] * (1 - r) + seg[:f] * r
            seg = seg[f:]
        x.append(seg)
    y = np.concatenate(x)
    kisaltilan = (son - bas) - len(y) / SR
    # sessiz durak ekle (ham zamana göre)
    for an, sure in ekle:
        cikan = sum(e - s for s, e in kesim if e <= an)
        p = int((an - bas - cikan) * SR)
        f = int(0.012 * SR)
        r = np.linspace(1, 0, f)
        sol = y[:p].copy()
        sag = y[p:].copy()
        sol[-f:] *= r
        sag[:f] *= r[::-1]
        y = np.concatenate([sol, np.zeros(int(sure * SR)), sag])
    ara = f'{HEDEF}/_{cikti}.f32'
    y.astype(np.float32).tofile(ara)
    return cikti, ara, bas, son, kisaltilan, k


def ltas(f, filtre=''):
    """Konuşmanın uzun süreli spektrumu, 1/3 oktav bantları (dB)."""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', f] + (['-af', filtre] if filtre else []) + ['-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.float32).astype(np.float64)
    n = 4096
    fr = np.fft.rfftfreq(n, 1 / SR)
    P = []
    for i in range(0, len(a) - n, n // 2):
        s = a[i:i + n] * np.hanning(n)
        if np.sqrt(np.mean(s ** 2)) > 0.003:
            P.append(np.abs(np.fft.rfft(s)) ** 2)
    P = np.mean(P, 0)
    merkez = [100 * 2 ** (i / 3) for i in range(0, 21)]  # 100 Hz - 10 kHz
    db = []
    for m in merkez:
        sec = (fr >= m / 2 ** (1 / 6)) & (fr < m * 2 ** (1 / 6))
        db.append(10 * np.log10(P[sec].mean() + 1e-20))
    db = np.array(db)
    return merkez, db - db.mean()


ORTAK = ('highpass=f=75,afftdn=nr=6:nf=-65:tn=1,'
         'deesser=i=0.35:m=0.5:f=0.5,'
         'equalizer=f=170:t=q:w=0.9:g=1.5,equalizer=f=420:t=q:w=1.2:g=-1')

if __name__ == '__main__':
    adlar = sys.argv[3:]
    sonuc = {}
    hazir = {}
    for ad in adlar:
        cikti, ara, bas, son, kis, k = isle(ad)
        hazir[ad] = (cikti, ara)
        sonuc[cikti] = {'kaynak': ad, 'bas': round(bas, 2), 'son': round(son, 2), 'kisaltilan': round(kis, 2)}
    # referans: 4 numaralı kayıt (ortak zincirden sonra)
    m, ref = ltas(hazir['4'][1], ORTAK)
    for ad, (cikti, ara) in hazir.items():
        _, db = ltas(ara, ORTAK)
        fark = ref - db
        fark = np.convolve(np.pad(fark, 1, mode='edge'), [0.25, 0.5, 0.25], 'valid')  # yumuşat
        fark = np.clip(fark, -3, 3)
        gir = ';'.join(f'entry({f:.0f},{d:.2f})' for f, d in zip(m, fark))
        eq = f"firequalizer=gain_entry='{gir}'"
        zincir = f'{ORTAK},{eq},acompressor=threshold=-22dB:ratio=2:attack=8:release=150:makeup=1'
        tmp = f'{HEDEF}/_{cikti}.wav'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', ara, '-af', zincir, '-ar', str(SR), tmp], check=True)
        olc = subprocess.run(['ffmpeg', '-hide_banner', '-i', tmp, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
        j = json.loads(olc[olc.rindex('{'):olc.rindex('}') + 1])
        d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', tmp], capture_output=True, text=True).stdout)
        ln = (f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:"
              f"measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,"
              f"afade=t=in:d=0.03,afade=t=out:st={d - 0.1:.3f}:d=0.1,alimiter=limit=0.89")
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', ln, '-ar', str(SR), '-ac', '2', f'{HEDEF}/{cikti}.wav'], check=True)
        sonuc[cikti]['sure'] = round(d, 2)
        sonuc[cikti]['eq_max'] = round(float(np.abs(fark).max()), 1)
    print(json.dumps(sonuc, ensure_ascii=False))
