#!/usr/bin/env python3
"""Dumanlı giriş ve parıltılı altın kapanış (örnek videodaki yapıya göre).

Yapay zekâ kullanılmaz:
- duman: hareketli, iç içe bükülmüş gürültü (domain-warped fBm), numpy ile hesaplanır
- logo: orijinal dosya
- yazı tipleri: Cinzel (başlık, slogan) ve Montserrat (okul adı), ikisi de Türkçe harfleri tam destekler
- ses: rüzgâr uğultusu, alçak vuruş ve ince çan sesi numpy ile sentezlenir

Çıktılar: parcalar/00_giris_duman.mp4 (5,5 sn), parcalar/99_kapanis_altin.mp4 (4 sn)
"""
import math
import os
import subprocess
import sys
import wave

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

from render import (FPS, GOLD, GREY, H, LOGO, OUT, SAFE_CX, SAFE_W, W, clamp, ease_in, ease_in_out,
                    ease_out, ease_out_expo, fade_layer, paste_center, phase, spring)

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, "fonts")

# Palet: duman logodaki maviden, yazılar sergi kartlarının altınından
SMOKE_DEEP = np.array((5, 9, 22), np.float32)      # #050916 gece
SMOKE_MID = np.array((22, 48, 104), np.float32)    # #163068 lacivert
SMOKE_HI = np.array((74, 128, 230), np.float32)    # #4A80E6 logo mavisi, ışık alan duman
GOLD_DARK = (206, 146, 32)                         # #CE9220
GOLD_LIGHT = (255, 233, 160)                        # #FFE9A0


def ffont(name, size):
    return ImageFont.truetype(os.path.join(FONTS, f"{name}.ttf"), size)


# ----------------------------------------------------------------- duman
SW, SH = W // 5, H // 5
_rng = np.random.default_rng(1989)
_perm = _rng.permutation(256)
_perm = np.concatenate([_perm, _perm])
_vals = _rng.random(256).astype(np.float32)
_gy, _gx = np.mgrid[0:SH, 0:SW].astype(np.float32)
_PX, _PY = _gx / SW * 3.0, _gy / SW * 3.0  # kare oranlı koordinat


def vnoise(x, y):
    xi, yi = np.floor(x).astype(np.int64), np.floor(y).astype(np.int64)
    xf, yf = x - xi, y - yi
    u, v = xf * xf * (3 - 2 * xf), yf * yf * (3 - 2 * yf)
    xi &= 255
    yi &= 255

    def h(a, b):
        return _vals[_perm[_perm[a] + b] & 255]

    n00, n10 = h(xi, yi), h(xi + 1, yi)
    n01, n11 = h(xi, yi + 1), h(xi + 1, yi + 1)
    return (n00 * (1 - u) + n10 * u) * (1 - v) + (n01 * (1 - u) + n11 * u) * v


def fbm(x, y, octaves=5):
    s, a, f, norm = 0.0, 0.5, 1.0, 0.0
    for o in range(octaves):
        s = s + a * vnoise(x * f + o * 17.3, y * f - o * 9.1)
        norm += a
        a *= 0.5
        f *= 2.03
    return s / norm


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def smoke(t, density=1.0, gold_amt=1.0, rise=0.18):
    """t saniyedeki duman karesi (RGB uint8, tam boy)."""
    px, py = _PX, _PY + t * rise  # duman yavaşça yukarı akar
    qx = fbm(px + 0.11 * t, py)
    qy = fbm(px + 5.2, py + 1.3 - 0.07 * t)
    d = fbm(px + 2.6 * qx + 0.05 * t, py + 2.6 * qy)
    d = smooth(0.30, 0.85, d) * density
    g = smooth(0.62, 0.82, fbm(px * 1.6 + 3.3 + 0.2 * t, py * 1.6 + 2.6 * qx)) * gold_amt
    col = SMOKE_DEEP + (SMOKE_MID - SMOKE_DEEP) * np.clip(d * 1.25, 0, 1)[..., None]
    col = col + (SMOKE_HI - col) * (np.clip(d - 0.55, 0, 1) ** 1.4 * 1.4)[..., None]
    col = col + (np.array(GOLD, np.float32) - col) * (g * 0.32 * np.clip(d * 1.5, 0, 1))[..., None]
    vig = 1 - 0.85 * (((_gx / SW - 0.5) * 1.1) ** 2 + ((_gy / SH - 0.45) * 0.9) ** 2)
    col *= np.clip(vig, 0, 1)[..., None]
    img = Image.fromarray(np.clip(col, 0, 255).astype(np.uint8), "RGB").resize((W, H), Image.BICUBIC)
    arr = np.asarray(img.filter(ImageFilter.GaussianBlur(4)), np.float32)
    arr += _rng.normal(0, 1.6, (H, W, 1)).astype(np.float32)  # hafif kumlanma: renk bantlanmasını önler
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB").convert("RGBA")


# ------------------------------------------------------------ altın yazı
def gold_text(s, fnt, tracking=0, sweep=None, glow=0.35):
    """Metalik altın geçişli yazı; sweep (0-1) verilirse çapraz bir ışık geçer."""
    d = ImageDraw.Draw(Image.new("L", (1, 1)))
    asc, desc = fnt.getmetrics()
    widths = [d.textlength(c, font=fnt) for c in s]
    tw = int(sum(widths) + tracking * (len(s) - 1))
    pad = 40
    m = Image.new("L", (tw + 2 * pad, asc + desc + 2 * pad), 0)
    md = ImageDraw.Draw(m)
    x = pad
    for c, w_ in zip(s, widths):
        md.text((x, pad), c, font=fnt, fill=255)
        x += w_ + tracking
    hh = m.height
    yy = np.linspace(0, 1, hh, dtype=np.float32)[:, None]
    # üst açık, orta altın, alt koyu, alt kenara yakın ince parlak bant: metal hissi
    stops = [(0.0, GOLD_LIGHT), (0.42, GOLD), (0.62, GOLD_DARK), (0.72, (255, 214, 102)), (1.0, GOLD_DARK)]
    ps = [p for p, _ in stops]
    grad = np.stack([np.interp(yy[:, 0], ps, [c[ch] for _, c in stops]) for ch in range(3)], axis=-1)
    fill = np.repeat(grad[:, None, :].astype(np.float32), m.width, axis=1)
    if sweep is not None and 0 < sweep < 1:
        xx = np.linspace(0, 1, m.width, dtype=np.float32)[None, :]
        pos = -0.3 + 1.6 * sweep
        band = np.exp(-(((xx - pos) + (yy - 0.5) * 0.35) / 0.06) ** 2)
        fill = fill + (255 - fill) * (band[..., None] * 0.85)
    rgb = Image.fromarray(np.clip(fill, 0, 255).astype(np.uint8), "RGB").convert("RGBA")
    rgb.putalpha(m)
    out = Image.new("RGBA", m.size, (0, 0, 0, 0))
    if glow > 0:
        gl = Image.new("RGBA", m.size, GOLD + (0,))
        gl.putalpha(m.filter(ImageFilter.GaussianBlur(14)).point(lambda v: int(v * glow)))
        out.alpha_composite(gl)
    sh = Image.new("RGBA", m.size, (0, 0, 0, 0))
    sh.putalpha(m.filter(ImageFilter.GaussianBlur(5)).point(lambda v: int(v * 0.6)))
    out.alpha_composite(sh, (0, 4))
    out.alpha_composite(rgb)
    return out


def plain_text(s, fnt, fill, tracking=0):
    d = ImageDraw.Draw(Image.new("L", (1, 1)))
    asc, desc = fnt.getmetrics()
    widths = [d.textlength(c, font=fnt) for c in s]
    tw = int(sum(widths) + tracking * (len(s) - 1))
    img = Image.new("RGBA", (tw + 40, asc + desc + 40), (0, 0, 0, 0))
    dd = ImageDraw.Draw(img)
    x = 20
    for c, w_ in zip(s, widths):
        dd.text((x + 2, 23), c, font=fnt, fill=(0, 0, 0, 120))
        dd.text((x, 20), c, font=fnt, fill=fill)
        x += w_ + tracking
    return img


def blur_in(layer, p, max_blur=14):
    """Bulanıktan netleşerek belirme."""
    if p >= 1:
        return layer
    b = max_blur * (1 - p) ** 1.5
    if b > 0.3:
        layer = layer.filter(ImageFilter.GaussianBlur(b))
    return fade_layer(layer, ease_out(p))


def logo_with_ring(size, ring_p, sweep=None):
    pad = 40
    S = size + 2 * pad
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    halo = Image.new("L", (S, S), 0)
    ImageDraw.Draw(halo).ellipse((pad - 10, pad - 10, pad + size + 10, pad + size + 10), fill=255)
    hl = Image.new("RGBA", (S, S), (120, 170, 255, 0))
    hl.putalpha(halo.filter(ImageFilter.GaussianBlur(26)).point(lambda v: int(v * 0.55)))
    img.alpha_composite(hl)
    lg = LOGO.resize((size, size), Image.LANCZOS)
    if sweep is not None and 0 < sweep < 1:
        arr = np.asarray(lg, np.float32).copy()
        xx = np.linspace(0, 1, size, dtype=np.float32)[None, :]
        yy = np.linspace(0, 1, size, dtype=np.float32)[:, None]
        band = np.exp(-(((xx - (-0.3 + 1.6 * sweep)) + (yy - 0.5) * 0.5) / 0.07) ** 2) * 0.55
        arr[..., :3] += (255 - arr[..., :3]) * band[..., None]
        lg = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGBA")
    img.alpha_composite(lg, (pad, pad))
    if ring_p > 0:
        r = 14
        ImageDraw.Draw(img).arc((pad - r, pad - r, pad + size + r, pad + size + r), start=-90,
                                end=-90 + 360 * ring_p, fill=GOLD + (255,), width=5)
    return img


def ornament(width_p, alpha):
    """Ortasında küçük elmas olan ince altın çizgi."""
    w, h = 520, 30
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    half = int((w // 2 - 22) * width_p)
    c = w // 2
    if half > 0:
        d.rectangle((c - 22 - half, h // 2 - 1, c - 22, h // 2 + 1), fill=GOLD + (255,))
        d.rectangle((c + 22, h // 2 - 1, c + 22 + half, h // 2 + 1), fill=GOLD + (255,))
    k = ease_out(width_p * 2)
    r = 9 * k
    d.polygon([(c, h / 2 - r), (c + r, h / 2), (c, h / 2 + r), (c - r, h / 2)], fill=GOLD + (255,))
    return fade_layer(img, alpha)


# ------------------------------------------------------------------ ses
SR = 48000


def write_wav(path, x):
    x = np.clip(x, -1, 1)
    st = np.stack([x, x], axis=1)
    with wave.open(path, "wb") as f:
        f.setnchannels(2)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes((st * 32767).astype(np.int16).tobytes())


def lowpass(x, cutoff):
    a = math.exp(-2 * math.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):  # kısa sesler için yeterince hızlı
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def whoosh(dur, peak, rng):
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = rng.normal(0, 1, n).astype(np.float32)
    lo = lowpass(noise, 900)
    lo2 = lowpass(lo, 900)
    env = np.exp(-((t - peak) / (dur * 0.28)) ** 2)
    return lo2 * env * 3.0


def boom(dur, rng):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 52 + 30 * np.exp(-t * 6)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 2.4) * 0.55 + lowpass(rng.normal(0, 1, n).astype(np.float32), 300) * np.exp(-t * 8) * 0.8


def chime(dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((1318.5, 0.5), (1975.5, 0.3), (2637, 0.2)))
    return s * np.exp(-t * 3.2) * (1 - np.exp(-t * 400)) * 0.16


def place(track, clip, at):
    i = int(at * SR)
    j = min(len(track), i + len(clip))
    track[i:j] += clip[: j - i]


# --------------------------------------------------------------- yazıcı
def encode(frames_fn, n, audio, path):
    wav = path + ".wav"
    write_wav(wav, audio)
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                          "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", wav, "-c:v", "libx264",
                          "-crf", "15", "-preset", "slow", "-pix_fmt", "yuv420p", "-c:a", "aac",
                          "-b:a", "192k", "-shortest", "-movflags", "+faststart", path], stdin=subprocess.PIPE)
    for i in range(n):
        p.stdin.write(frames_fn(i / FPS).convert("RGB").tobytes())
    p.stdin.close()
    if p.wait() != 0:
        sys.exit("ffmpeg hata verdi")
    os.remove(wav)


# ------------------------------------------------------- giriş (5,5 sn)
INTRO = 5.5


def render_intro():
    f_name = ffont("montserrat-700", 50)
    f_tag = ffont("cinzel-900", 64)
    f_sub = ffont("montserrat-600", 30)
    l1 = plain_text("PAYAS MESLEKİ VE TEKNİK", f_name, (255, 255, 255, 255), tracking=4)
    l2 = plain_text("ANADOLU LİSESİ", f_name, (255, 255, 255, 255), tracking=10)
    sub = plain_text("TÜRKÇE BİLİNCİ VE DİL SERGİSİ", f_sub, GREY + (255,), tracking=6)
    tag_static = gold_text("AYIKLA SOSYAL MEDYANIN DİLİNİ", f_tag, tracking=1)
    tag_scale = min(1.0, (SAFE_W - 20) / tag_static.width)

    def frame(t):
        # duman: siyahtan açılır, sonunda yoğunlaşıp her şeyi örter
        dens = 0.35 + 0.65 * ease_out(phase(t, 0.0, 1.4)) + 0.9 * ease_in(phase(t, 4.6, 0.8))
        fr = smoke(t, density=dens)
        fr = Image.blend(Image.new("RGBA", (W, H), (0, 0, 0, 255)), fr, ease_out(phase(t, 0.0, 0.9)))
        comp = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        # logo: dumanın içinden bulanıktan netleşerek, hafif yaylanarak
        lp = phase(t, 0.7, 1.1)
        if lp > 0:
            lb = logo_with_ring(440, ease_in_out(phase(t, 1.5, 0.9)), sweep=phase(t, 2.3, 0.9))
            lb = blur_in(lb, lp, 22)
            s = 0.86 + 0.14 * spring(lp, damping=6.5, freq=1.1) + 0.03 * phase(t, 1.8, 3.7)
            paste_center(comp, lb, SAFE_CX, 600, scale=s)
        # okul adı: satır satır, bulanıktan netleşir, aşağıdan yükselir
        for k, (layer, y, st) in enumerate(((l1, 905, 1.9), (l2, 970, 2.05))):
            p = phase(t, st, 0.7)
            if p > 0:
                scale = min(1.0, (SAFE_W - 10) / layer.width)
                paste_center(comp, blur_in(layer, p, 10), SAFE_CX, y + 26 * (1 - ease_out_expo(p)),
                             scale=scale)
        # süs çizgisi
        op = phase(t, 2.5, 0.8)
        if op > 0:
            paste_center(comp, ornament(ease_out_expo(op), ease_out(op * 2)), SAFE_CX, 1045)
        # sergi adı: altın, harf aralığı daralarak oturur, üstünden ışık geçer
        tp = phase(t, 2.75, 0.9)
        if tp > 0:
            tag = gold_text("AYIKLA SOSYAL MEDYANIN DİLİNİ", f_tag, tracking=1,
                            sweep=phase(t, 3.5, 1.0))
            paste_center(comp, blur_in(tag, tp, 12), SAFE_CX, 1120,
                         scale=tag_scale * (1.08 - 0.08 * ease_out_expo(tp)))
        sp = phase(t, 3.3, 0.7)
        if sp > 0:
            paste_center(comp, blur_in(sub, sp, 8), SAFE_CX, 1195)
        # çıkış: kompozisyon öne doğru büyür, duman örter, kararır
        ex = ease_in(phase(t, 4.7, 0.8))
        if ex > 0:
            comp = comp.resize((int(W * (1 + 0.12 * ex)), int(H * (1 + 0.12 * ex))), Image.BICUBIC)
            comp = comp.crop(((comp.width - W) // 2, (comp.height - H) // 2,
                              (comp.width - W) // 2 + W, (comp.height - H) // 2 + H))
            comp = fade_layer(comp.filter(ImageFilter.GaussianBlur(8 * ex)), 1 - ex)
        fr.alpha_composite(comp)
        k = ease_in(phase(t, 5.15, 0.35))
        if k > 0:
            fr = Image.blend(fr, Image.new("RGBA", (W, H), (0, 0, 0, 255)), k)
        return fr

    rng = np.random.default_rng(7)
    audio = np.zeros(int(INTRO * SR), np.float32)
    place(audio, whoosh(2.2, 1.0, rng) * 0.5, 0.0)
    place(audio, boom(2.5, rng), 0.95)
    place(audio, chime(1.6), 2.35)
    place(audio, chime(1.6) * 0.7, 3.55)
    place(audio, whoosh(1.4, 1.0, rng) * 0.45, 4.35)
    audio *= np.minimum(1, (INTRO - np.arange(len(audio)) / SR) / 0.3)
    audio /= max(1e-6, np.abs(audio).max()) / 0.7
    encode(frame, int(INTRO * FPS), audio, os.path.join(OUT, "00_giris_duman.mp4"))


# ---------------------------------------------------- kapanış (4 sn)
OUTRO = 4.0


def render_outro():
    f_big = ffont("cinzel-900", 120)
    f_name = ffont("montserrat-700", 34)
    name = plain_text("PAYAS MESLEKİ VE TEKNİK ANADOLU LİSESİ", f_name, GREY + (255,), tracking=3)
    w1 = gold_text("DİLİMİZ", f_big, tracking=6)
    w2 = gold_text("KİMLİĞİMİZDİR", f_big, tracking=2)
    sc = min(1.0, (SAFE_W - 10) / w2.width)

    def frame(t):
        fr = smoke(t + 7, density=0.55 * ease_out(phase(t, 0, 0.6)) + 0.1, gold_amt=0.6)
        fr = Image.blend(Image.new("RGBA", (W, H), (0, 0, 0, 255)), fr, 0.75)
        sw = phase(t, 1.5, 1.1)
        for k, (word, y, st) in enumerate((("DİLİMİZ", 420, 0.15), ("KİMLİĞİMİZDİR", 570, 0.4))):
            p = phase(t, st, 0.8)
            if p > 0:
                layer = gold_text(word, f_big, tracking=6 if k == 0 else 2, sweep=sw)
                s = sc * (1.12 - 0.12 * ease_out_expo(p))
                paste_center(fr, blur_in(layer, p, 16), SAFE_CX, y, scale=s)
        op = phase(t, 1.0, 0.7)
        if op > 0:
            paste_center(fr, ornament(ease_out_expo(op), ease_out(op * 2)), SAFE_CX, 690)
        lp = phase(t, 1.2, 0.9)
        if lp > 0:
            lb = logo_with_ring(250, ease_in_out(phase(t, 1.5, 0.8)))
            paste_center(fr, blur_in(lb, lp, 14), SAFE_CX, 890,
                         scale=0.85 + 0.15 * spring(lp, damping=6.5, freq=1.1))
        np_ = phase(t, 1.7, 0.7)
        if np_ > 0:
            paste_center(fr, blur_in(name, np_, 8), SAFE_CX, 1085,
                         scale=min(1.0, (SAFE_W - 10) / name.width))
        k = ease_in(phase(t, 3.6, 0.4))
        if k > 0:
            fr = Image.blend(fr, Image.new("RGBA", (W, H), (0, 0, 0, 255)), k)
        return fr

    rng = np.random.default_rng(11)
    audio = np.zeros(int(OUTRO * SR), np.float32)
    place(audio, whoosh(1.2, 0.5, rng) * 0.35, 0.0)
    place(audio, boom(2.5, rng) * 0.8, 0.25)
    place(audio, chime(2.0), 1.55)
    audio *= np.minimum(1, (OUTRO - np.arange(len(audio)) / SR) / 0.4)
    audio /= max(1e-6, np.abs(audio).max()) / 0.6
    encode(frame, int(OUTRO * FPS), audio, os.path.join(OUT, "99_kapanis_altin.mp4"))


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    only = sys.argv[1:] or ["giris", "kapanis"]
    if "giris" in only:
        render_intro()
    if "kapanis" in only:
        render_outro()
    print("tamam:", OUT)
