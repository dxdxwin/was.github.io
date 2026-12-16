"""Videonun fon müziği: sıfırdan üretilen yumuşak, sıcak bir döngü (telif yok).
Akorlar: Do - Sol - La minör - Fa (I-V-vi-IV), 92 BPM, çekme tel + yumuşak pad."""
import numpy as np, wave, os
SR = 44100
BPM = 92
VURUS = 60 / BPM
SURE = 150  # saniye
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sesler", "muzik.wav")

def hz(n): return 440 * 2 ** ((n - 69) / 12)

AKOR = [[48, 52, 55, 60, 64], [43, 47, 50, 55, 59], [45, 48, 52, 57, 60], [41, 45, 48, 53, 57]]
N = int(SR * SURE)
sol = np.zeros(N); sag = np.zeros(N)
rng = np.random.default_rng(7)

def tel(f, sure, guc):
    # Karplus-Strong: gerçek bir tel gibi söner
    n = int(SR * sure); p = int(SR / f)
    buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return out * guc

onbellek = {}
def tel_c(nota, sure, guc):
    k = (nota, sure)
    if k not in onbellek: onbellek[k] = tel(hz(nota), sure, 1.0)
    return onbellek[k] * guc

t_olcu = VURUS * 4
olcu = 0; t = 0.0
desen = [0, 2, 1, 3, 4, 3, 2, 1]  # sekizlik arpej sırası
while t < SURE - t_olcu:
    a = AKOR[olcu % 4]
    for k, idx in enumerate(desen):
        s = int((t + k * VURUS / 2) * SR)
        x = tel_c(a[idx] + 12, 1.6, 0.18 * (1.0 if k % 2 == 0 else 0.75))
        e = min(len(x), N - s)
        pan = 0.35 + 0.3 * (idx / 4)
        sol[s:s + e] += x[:e] * (1 - pan); sag[s:s + e] += x[:e] * pan
    # pad: yumuşak, yavaş açılan akor
    s = int(t * SR); n = int(t_olcu * SR); tt = np.arange(n) / SR
    env = np.minimum(1, tt / 0.8) * np.minimum(1, (t_olcu - tt) / 0.6)
    pad = sum(np.sin(2 * np.pi * hz(m) * tt + rng.uniform(0, 6)) * 0.5 + np.sin(2 * np.pi * hz(m) * 1.003 * tt) * 0.5 for m in a[:4]) * env * 0.035
    e = min(n, N - s); sol[s:s + e] += pad[:e]; sag[s:s + e] += pad[:e]
    # bas: ölçünün başında
    b = tel_c(a[0] - 12, 2.0, 0.3); e = min(len(b), N - s)
    sol[s:s + e] += b[:e]; sag[s:s + e] += b[:e]
    t += t_olcu; olcu += 1

st = np.stack([sol, sag], 1)
st /= np.abs(st).max() / 0.7
with wave.open(OUT, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype(np.int16).tobytes())
print("ok", OUT)
