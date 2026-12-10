#!/usr/bin/env python3
"""Dilimiz Kimliğimizdir: giriş, kelime değişimi ve kapanış parçalarını üretir.

Yapay zekâ kullanılmaz: logo orijinal dosyadan, yazılar Inter yazı tipiyle çizilir.
Hareket: yumuşak yavaşlama, yaylanarak yerine oturma (overshoot), maskeyle açılma,
harf harf sırayla gelme. Parıltı, glitch, emoji yok.
Çıktılar: parcalar/ klasörü (1080x1920, 24 fps).
"""
import math
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1080, 1920, 24
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "parcalar")
FONT_DIR = "/usr/share/fonts/opentype/inter"

NAVY = (17, 26, 45)
RED = (233, 39, 44)
GOLD = (255, 194, 41)
GREEN = (19, 196, 154)
WHITE = (255, 255, 255)
GREY = (203, 213, 225)

# Instagram güvenli alanı: üst 270, alt 670, sol 65, sağ 120
SAFE_LEFT, SAFE_RIGHT = 65, W - 120
SAFE_CX = (SAFE_LEFT + SAFE_RIGHT) // 2
SAFE_W = SAFE_RIGHT - SAFE_LEFT

WORDS = [
    ("story", "STORY", "HİKÂYE"),
    ("selfie", "SELFIE", "ÖZÇEKİM"),
    ("filter", "FILTER", "SÜZGEÇ"),
    ("like", "LIKE", "BEĞENİ"),
    ("follower", "FOLLOWER", "TAKİPÇİ"),
    ("download", "DOWNLOAD", "İNDİR"),
]


# ------------------------------------------------------------------ yardımcılar
def font(weight, size):
    return ImageFont.truetype(os.path.join(FONT_DIR, f"Inter-{weight}.otf"), size)


def clamp(v, lo=0.0, hi=1.0):
    return max(lo, min(hi, v))


def phase(t, start, dur):
    return clamp((t - start) / dur)


def ease_out(t):  # cubic
    t = clamp(t)
    return 1 - (1 - t) ** 3


def ease_out_expo(t):
    t = clamp(t)
    return 1.0 if t >= 1 else 1 - 2 ** (-10 * t)


def ease_in(t):
    t = clamp(t)
    return t ** 3


def ease_in_out(t):
    t = clamp(t)
    return 4 * t ** 3 if t < 0.5 else 1 - (-2 * t + 2) ** 3 / 2


def spring(t, damping=7.0, freq=2.2):
    """0'dan 1'e gider, biraz taşar ve sönümlenerek yerine oturur."""
    t = clamp(t)
    if t >= 1:
        return 1.0
    return 1 - math.exp(-damping * t) * math.cos(2 * math.pi * freq * t)


def with_alpha(color, a):
    return color + (int(255 * clamp(a)),)


def fade_layer(img, a):
    if a >= 1:
        return img
    img = img.copy()
    img.putalpha(img.getchannel("A").point(lambda v: int(v * clamp(a))))
    return img


def paste_center(frame, layer, cx, cy, scale=1.0, alpha=1.0, angle=0.0):
    if alpha <= 0 or scale <= 0.01:
        return
    if scale != 1.0:
        layer = layer.resize((max(1, int(layer.width * scale)), max(1, int(layer.height * scale))),
                             Image.LANCZOS)
    if angle:
        layer = layer.rotate(angle, resample=Image.BICUBIC, expand=True)
    layer = fade_layer(layer, alpha)
    frame.alpha_composite(layer, (int(cx - layer.width / 2), int(cy - layer.height / 2)))


def text_layer(s, fnt, fill, tracking=0):
    d = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    if tracking == 0:
        l, t, r, b = d.textbbox((0, 0), s, font=fnt)
        img = Image.new("RGBA", (r - l + 8, b - t + 8), (0, 0, 0, 0))
        ImageDraw.Draw(img).text((4 - l, 4 - t), s, font=fnt, fill=fill)
        return img
    asc, desc = fnt.getmetrics()
    widths = [d.textlength(c, font=fnt) for c in s]
    tw = int(sum(widths) + tracking * (len(s) - 1))
    img = Image.new("RGBA", (tw + 8, asc + desc + 8), (0, 0, 0, 0))
    dd = ImageDraw.Draw(img)
    x = 4
    for c, w_ in zip(s, widths):
        dd.text((x, 4), c, font=fnt, fill=fill)
        x += w_ + tracking
    return img


def fit_font(s, weight, size, max_w):
    d = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    while size > 20:
        f = font(weight, size)
        l, _, r, _ = d.textbbox((0, 0), s, font=f)
        if r - l <= max_w:
            return f
        size -= 4
    return font(weight, size)


def mask_reveal(frame, layer, cx, top, p):
    """Yazı, görünmeyen bir çizginin altından yukarı doğru kayarak çıkar."""
    if p <= 0:
        return
    h = layer.height
    shift = int(h * (1 - p))
    visible = layer.crop((0, 0, layer.width, h - shift)) if shift < h else None
    if visible is None or visible.height <= 0:
        return
    frame.alpha_composite(visible, (int(cx - layer.width / 2), top + shift))


def letters_stagger(frame, s, fnt, fill, cx, top, t, start, each=0.045, dur=0.45):
    """Harf harf: her harf biraz gecikmeyle aşağıdan yükselip belirir."""
    d = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    l, tp, r, b = d.textbbox((0, 0), s, font=fnt)
    x0 = cx - (r - l) / 2 - l
    asc, _ = fnt.getmetrics()
    x = x0
    for i, c in enumerate(s):
        w_ = d.textlength(c, font=fnt)
        p = phase(t, start + i * each, dur)
        if p > 0:
            e = spring(p, damping=8, freq=1.6)
            a = ease_out(p * 1.6)
            g = Image.new("RGBA", (int(w_) + 40, asc + 60), (0, 0, 0, 0))
            ImageDraw.Draw(g).text((20, 20), c, font=fnt, fill=fill)
            g = fade_layer(g, a)
            frame.alpha_composite(g, (int(x - 20), int(top - 20 - tp + 50 * (1 - e))))
        x += w_


# ------------------------------------------------------------------- arka plan
_yy, _xx = np.mgrid[0:H, 0:W].astype(np.float32)


def background(t):
    """Lacivert zemin; üstte ve altta çok hafif, yavaş kayan altın ışık."""
    base = np.empty((H, W, 3), np.float32)
    base[:] = NAVY
    gx = W * (0.30 + 0.08 * math.sin(t * 0.6))
    gy = H * 0.28
    d1 = ((_xx - gx) ** 2 + (_yy - gy) ** 2) / (W * 0.85) ** 2
    hx = W * (0.75 - 0.06 * math.sin(t * 0.5))
    d2 = ((_xx - hx) ** 2 + (_yy - H * 0.78) ** 2) / (W * 0.75) ** 2
    blue = np.array((40, 62, 112), np.float32)
    gold = np.array(GOLD, np.float32)
    g1 = 0.55 * np.exp(-d1 * 2.2)
    g2 = 0.035 * np.exp(-d2 * 2.2)
    out = base * (1 - g1[..., None]) + blue * g1[..., None]
    out = out * (1 - g2[..., None]) + gold * g2[..., None]
    vig = ((_xx / W - 0.5) ** 2 + (_yy / H - 0.5) ** 2)
    out *= (1 - 0.25 * vig)[..., None]
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), "RGB").convert("RGBA")


LOGO = Image.open(os.path.join(HERE, "logo.png")).convert("RGBA")


def logo_block(size, ring_p, glow_a):
    """Logo, çevresinde altın halka (ring_p: 0-1 çizilme oranı) ve hafif gölge."""
    pad = 40
    S = size + 2 * pad
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    if glow_a > 0:
        sh = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        ImageDraw.Draw(sh).ellipse((pad, pad + 14, pad + size, pad + size + 14),
                                   fill=(0, 0, 0, int(140 * glow_a)))
        img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(18)))
    img.alpha_composite(LOGO.resize((size, size), Image.LANCZOS), (pad, pad))
    if ring_p > 0:
        r = 16
        ImageDraw.Draw(img).arc((pad - r, pad - r, pad + size + r, pad + size + r),
                                start=-90, end=-90 + 360 * ring_p, fill=GOLD + (255,), width=6)
    return img


class Writer:
    """Kareleri ffmpeg'e boru ile verir."""

    def __init__(self, path, alpha=False):
        self.alpha = alpha
        if alpha:
            codec = ["-c:v", "prores_ks", "-profile:v", "4444", "-pix_fmt", "yuva444p10le"]
            pix_in, audio, audio_out = "rgba", [], []
        else:
            codec = ["-c:v", "libx264", "-crf", "16", "-preset", "slow", "-pix_fmt", "yuv420p",
                     "-movflags", "+faststart"]
            pix_in = "rgb24"
            audio = ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"]
            audio_out = ["-c:a", "aac", "-shortest"]
        self.p = subprocess.Popen(
            ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", pix_in,
             "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", *audio, *codec, *audio_out, path],
            stdin=subprocess.PIPE)

    def write(self, frame):
        img = frame if self.alpha else frame.convert("RGB")
        self.p.stdin.write(img.tobytes())

    def close(self):
        self.p.stdin.close()
        if self.p.wait() != 0:
            sys.exit("ffmpeg hata verdi")


# ---------------------------------------------------------------- giriş (3 sn)
def render_intro(speed=1.0, name="00_giris.mp4"):
    w = Writer(os.path.join(OUT, name))
    l1 = text_layer("PAYAS MESLEKİ VE TEKNİK", fit_font("PAYAS MESLEKİ VE TEKNİK", "Black", 62,
                                                       SAFE_W - 60), WHITE)
    l2 = text_layer("ANADOLU LİSESİ", font("Black", 62), WHITE)
    tag = text_layer("AYIKLA SOSYAL MEDYANIN DİLİNİ", font("Bold", 30), GOLD, tracking=5)
    for i in range(round(3 * FPS / speed)):
        t = i / FPS * speed
        frame = background(t)
        d = ImageDraw.Draw(frame)
        # logo yaylanarak gelir, halka çizilir, sonra çok yavaş büyümeye devam eder
        s = spring(phase(t, 0.05, 0.9), damping=6.5, freq=1.4)
        drift = 1 + 0.025 * phase(t, 0.9, 2.1)
        lb = logo_block(460, ease_in_out(phase(t, 0.45, 0.8)), ease_out(phase(t, 0.2, 0.6)))
        paste_center(frame, lb, SAFE_CX, 600, scale=(0.72 + 0.28 * s) * drift,
                     alpha=ease_out(phase(t, 0.05, 0.35)))
        # altın çizgi ortadan iki yana açılır
        p = ease_out_expo(phase(t, 0.85, 0.6))
        lw = int(300 * p)
        if lw > 0:
            d.rectangle((SAFE_CX - lw // 2, 905, SAFE_CX + lw // 2, 910), fill=GOLD)
        # okul adı maskeyle açılır (satırlar arasında küçük gecikme)
        mask_reveal(frame, l1, SAFE_CX, 940, ease_out_expo(phase(t, 1.0, 0.6)))
        mask_reveal(frame, l2, SAFE_CX, 1020, ease_out_expo(phase(t, 1.12, 0.6)))
        # alt satır: harf aralığı daralarak oturur
        ta = ease_out(phase(t, 1.45, 0.7))
        if ta > 0:
            paste_center(frame, tag, SAFE_CX, 1140, scale=1.06 - 0.06 * ta, alpha=ta)
        # son 0.25 sn kararır
        k = ease_in(phase(t, 2.75, 0.25))
        if k > 0:
            frame = Image.blend(frame, Image.new("RGBA", (W, H), (0, 0, 0, 255)), k)
        w.write(frame)
    w.close()


# ---------------------------------------------------- kelime değişimi (2,8 sn)
BAND_CY_OVERLAY = 480  # sahne üstü: üst güvenli alanın hemen altı, karakterlerin üstünde kalır
BAND_CY_CARD = 880     # lacivert kartta güvenli alanın ortası
PAD_X, PAD_Y = 44, 26
SWAP_SECONDS = 3.6
LAND = 1.05  # yeşil kelimenin yerine oturduğu an (birlestir.py de kullanır)


def foreign_layer(word, fnt, strike_p):
    tl = text_layer(word, fnt, WHITE)
    bw, bh = tl.width + 2 * PAD_X, tl.height + 2 * PAD_Y
    img = Image.new("RGBA", (bw + 30, bh + 40), (0, 0, 0, 0))
    sh = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((15, 26, 15 + bw, 26 + bh), radius=18, fill=(0, 0, 0, 110))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10)))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((15, 15, 15 + bw, 15 + bh), radius=18, fill=RED + (255,))
    img.alpha_composite(tl, (15 + PAD_X, 15 + PAD_Y))
    if strike_p > 0:
        x0 = 15 + PAD_X - 16
        x1 = x0 + int((tl.width + 32) * strike_p)
        cy = 15 + bh // 2 + 2
        d.rounded_rectangle((x0, cy - 8, x1, cy + 8), radius=8, fill=NAVY + (255,))
    return img


def turkish_layer(word, fnt, underline_p):
    tl = text_layer(word, fnt, GREEN)
    bw, bh = tl.width + 2 * PAD_X, tl.height + 2 * PAD_Y
    img = Image.new("RGBA", (bw + 30, bh + 40), (0, 0, 0, 0))
    sh = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((15, 26, 15 + bw, 26 + bh), radius=18, fill=(0, 0, 0, 120))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10)))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((15, 15, 15 + bw, 15 + bh), radius=18, fill=NAVY + (240,),
                        outline=GOLD + (255,), width=5)
    img.alpha_composite(tl, (15 + PAD_X, 15 + PAD_Y))
    if underline_p > 0:
        uw = int(tl.width * 0.5 * underline_p)
        cx, y = 15 + bw // 2, 15 + bh - 20
        d.rounded_rectangle((cx - uw // 2, y, cx + uw // 2, y + 5), radius=3, fill=GOLD + (255,))
    return img


def swap_frame(t, foreign, turkish, f_foreign, f_turkish, BAND_CY):
    frame = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    # 1) kırmızı bant yaylanarak açılır: 0.00-0.45
    pop = spring(phase(t, 0.0, 0.45), damping=7, freq=1.8)
    # 2) çizgi soldan sağa: 0.38-0.78
    strike = ease_in_out(phase(t, 0.38, 0.40))
    # 3) düşüş: 0.92-1.35, yerçekimi gibi hızlanır, döner, söner
    fall = phase(t, 0.92, 0.43)
    if t < 1.35:
        layer = foreign_layer(foreign, f_foreign, strike)
        gy = 420 * fall ** 2
        paste_center(frame, layer, SAFE_CX, BAND_CY + gy, scale=0.6 + 0.4 * pop,
                     alpha=ease_out(phase(t, 0.0, 0.15)) * (1 - ease_in(fall)),
                     angle=-14 * ease_in(fall))
    # 4) yeşil kelime yukarıdan iner, hafif taşıp oturur: 0.98-1.6; 2.6'ya kadar kalır
    land = phase(t, LAND - 0.07, 0.6)
    out = ease_in(phase(t, SWAP_SECONDS - 0.20, 0.20))
    if land > 0 and out < 1:
        s = spring(land, damping=7.5, freq=1.7)
        layer = turkish_layer(turkish, f_turkish, ease_out_expo(phase(t, 1.35, 0.5)))
        paste_center(frame, layer, SAFE_CX, BAND_CY - 70 * (1 - s), scale=(0.92 + 0.08 * s) *
                     (1 - 0.04 * out), alpha=ease_out(phase(land, 0, 0.3)) * (1 - out))
    return frame


def render_swaps():
    max_w = SAFE_W - 2 * PAD_X - 40
    n = int(SWAP_SECONDS * FPS)
    for key, foreign, turkish in WORDS:
        ff = fit_font(foreign, "Black", 118, max_w)
        ft = fit_font(turkish, "Black", 118, max_w)
        wa = Writer(os.path.join(OUT, f"kelime_{key}_seffaf.mov"), alpha=True)
        wb = Writer(os.path.join(OUT, f"kelime_{key}_lacivert.mp4"))
        for i in range(n):
            t = i / FPS
            wa.write(swap_frame(t, foreign, turkish, ff, ft, BAND_CY_OVERLAY))
            bg = background(t)
            bg.alpha_composite(swap_frame(t, foreign, turkish, ff, ft, BAND_CY_CARD))
            wb.write(bg)
        wa.close()
        wb.close()


BAND_CY_LOW = 1290  # alt bant: yüzler ekranın üst yarısındaysa (robot sahneleri)


def render_swaps_low(keys=("download", "selfie", "filter")):
    max_w = SAFE_W - 2 * PAD_X - 40
    n = int(SWAP_SECONDS * FPS)
    for key, foreign, turkish in WORDS:
        if key not in keys:
            continue
        ff = fit_font(foreign, "Black", 118, max_w)
        ft = fit_font(turkish, "Black", 118, max_w)
        wa = Writer(os.path.join(OUT, f"kelime_{key}_seffaf_alt.mov"), alpha=True)
        for i in range(n):
            wa.write(swap_frame(i / FPS, foreign, turkish, ff, ft, BAND_CY_LOW))
        wa.close()


# ------------------------------------------------------------ kapanış (3,5 sn)
def render_outro(speed=1.0, name="99_kapanis.mp4"):
    w = Writer(os.path.join(OUT, name))
    fs = fit_font("KİMLİĞİMİZDİR", "Black", 116, SAFE_W - 30)
    name = text_layer("PAYAS MESLEKİ VE TEKNİK ANADOLU LİSESİ",
                      fit_font("PAYAS MESLEKİ VE TEKNİK ANADOLU LİSESİ", "Bold", 34, SAFE_W - 30),
                      GREY)
    for i in range(round(3.5 * FPS / speed)):
        t = i / FPS * speed
        frame = background(t + 3)
        d = ImageDraw.Draw(frame)
        letters_stagger(frame, "DİLİMİZ", fs, GOLD, SAFE_CX, 340, t, 0.10)
        letters_stagger(frame, "KİMLİĞİMİZDİR", fs, GOLD, SAFE_CX, 480, t, 0.40, each=0.035)
        # ince altın çizgi
        p = ease_out_expo(phase(t, 1.05, 0.6))
        lw = int(220 * p)
        if lw > 0:
            d.rectangle((SAFE_CX - lw // 2, 650, SAFE_CX + lw // 2, 654), fill=GOLD)
        s = spring(phase(t, 1.15, 0.9), damping=6.5, freq=1.4)
        lb = logo_block(270, ease_in_out(phase(t, 1.4, 0.8)), ease_out(phase(t, 1.2, 0.5)))
        paste_center(frame, lb, SAFE_CX, 860, scale=0.7 + 0.3 * s,
                     alpha=ease_out(phase(t, 1.15, 0.3)))
        mask_reveal(frame, name, SAFE_CX, 1060, ease_out_expo(phase(t, 1.6, 0.6)))
        w.write(frame)
    w.close()


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    only = sys.argv[1:] or ["giris", "kelime", "kapanis"]
    if "giris" in only:
        render_intro()
    if "kelime" in only:
        render_swaps()
    if "kapanis" in only:
        render_outro()
    if "kelime_alt" in only:
        render_swaps_low()
    if "kisa" in only:  # 20 sn'lik kurgu için hızlandırılmış giriş ve kapanış
        render_intro(speed=2.1, name="00_giris_kisa.mp4")
        render_outro(speed=1.9, name="99_kapanis_kisa.mp4")
    print("tamam:", OUT)
