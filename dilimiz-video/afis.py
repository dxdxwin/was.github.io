#!/usr/bin/env python3
"""Ayıkla Sosyal Medyanın Dilini afişi: Gemini çizimi + gerçek yazı tipleri + orijinal logo.

Gemini'den yalnızca yazısız çizim alınır; bütün yazılar burada çizilir (Türkçe harfler bozulmaz).
Tek yazı ailesi: Montserrat. Yazılar ölçülerek üst üste dizilir, birbirine değmez.

Kullanım:
  python3 afis.py cizim.png [--kelime STORY HİKÂYE] [--kaydir 60] [-o afis]
  ->  afis_instagram.jpg (1080x1350) ve afis_baski.png (2160x2700)
"""
import argparse
import os

from PIL import Image, ImageDraw, ImageFilter

from giris import ffont, gold_text, plain_text
from render import GOLD, GREEN, LOGO, NAVY, RED, WHITE

HERE = os.path.dirname(os.path.abspath(__file__))
S = 2  # baskı için 2 kat çözünürlük
W, H = 1080 * S, 1350 * S
MARGIN = 60 * S  # kenar payı


def cover(img, w, h, shift_up=0):
    """Çizimi afişe doldurur. shift_up > 0 ise çizimi o kadar yukarı kaydırır, üstteki gökyüzünden
    kırpar; altta açılan boşluk lacivertle dolar ve çizimin alt kenarı yumuşakça erir."""
    r = max(w / img.width, h / img.height)
    img = img.resize((int(img.width * r + 0.5), int(img.height * r + 0.5)), Image.LANCZOS).convert("RGBA")
    x = (img.width - w) // 2
    y = (img.height - h) // 2 + shift_up
    img = img.crop((x, y, x + w, min(img.height, y + h)))
    canvas = Image.new("RGBA", (w, h), NAVY + (255,))
    if img.height < h:
        fade = 140 * S
        a = Image.new("L", (1, img.height), 255)
        for i in range(fade):
            a.putpixel((0, img.height - fade + i), int(255 * (1 - i / fade) ** 1.5))
        img.putalpha(a.resize(img.size))
    canvas.alpha_composite(img, (0, 0))
    return canvas


def vgrad(h, top_a, bottom_a, color=NAVY):
    g = Image.new("L", (1, h))
    for y in range(h):
        k = y / max(1, h - 1)
        k = k * k * (3 - 2 * k)
        g.putpixel((0, y), int(255 * (top_a + (bottom_a - top_a) * k)))
    layer = Image.new("RGBA", (W, h), color + (255,))
    layer.putalpha(g.resize((W, h)))
    return layer


def ink_box(img):
    """Görünen kısmın sınırları (yumuşak gölge ve parıltı hariç)."""
    return img.getchannel("A").point(lambda v: 255 if v > 90 else 0).getbbox()


def put(canvas, layer, top):
    """Yatayda ortalar, görünen üst kenarı top'a koyar; görünen alt kenarı döner."""
    l, t, r, b = ink_box(layer)
    canvas.alpha_composite(layer, ((W - (r - l)) // 2 - l, top - t))
    return top + (b - t)


def fit(layer, max_w):
    if layer.width <= max_w:
        return layer
    return layer.resize((max_w, int(layer.height * max_w / layer.width)), Image.LANCZOS)


def pill(text, fnt, fill, txt, outline=None, strike=False):
    tl = plain_text(text, fnt, txt + (255,))
    l, t, r, b = ink_box(tl)
    px, py = 34 * S, 20 * S
    w, h = (r - l) + 2 * px, (b - t) + 2 * py
    pad = 20 * S
    img = Image.new("RGBA", (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    sh = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((pad, pad + 8 * S, pad + w, pad + h + 8 * S), radius=16 * S,
                                         fill=(0, 0, 0, 120))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8 * S)))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((pad, pad, pad + w, pad + h), radius=16 * S, fill=fill,
                        outline=outline, width=4 * S if outline else 0)
    img.alpha_composite(tl, (pad + px - l, pad + py - t))
    if strike:
        cy = pad + h // 2
        d.rounded_rectangle((pad + px - 10 * S, cy - 6 * S, pad + w - px + 10 * S, cy + 6 * S),
                            radius=6 * S, fill=NAVY + (255,))
    return img


def arrow(length, color):
    img = Image.new("RGBA", (length, 40 * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    cy = 20 * S
    d.rounded_rectangle((0, cy - 4 * S, length - 22 * S, cy + 4 * S), radius=4 * S, fill=color + (255,))
    d.polygon([(length - 30 * S, cy - 16 * S), (length, cy), (length - 30 * S, cy + 16 * S)],
              fill=color + (255,))
    return img


def swap_row(foreign, turkish):
    fw = ffont("montserrat-800", 46 * S)
    a = pill(foreign, fw, RED + (255,), WHITE, strike=True)
    b = pill(turkish, fw, NAVY + (235,), GREEN, outline=GOLD + (255,))
    ar = arrow(72 * S, GOLD)
    gap = 2 * S  # pill'lerin kendi gölge payı var
    row = Image.new("RGBA", (a.width + ar.width + b.width + 2 * gap, max(a.height, b.height)), (0, 0, 0, 0))
    row.alpha_composite(a, (0, (row.height - a.height) // 2))
    row.alpha_composite(ar, (a.width + gap, (row.height - ar.height) // 2))
    row.alpha_composite(b, (a.width + ar.width + 2 * gap, (row.height - b.height) // 2))
    return row


def school_row():
    lg = LOGO.resize((88 * S, 88 * S), Image.LANCZOS)
    f = ffont("montserrat-700", 24 * S)
    n1 = plain_text("PAYAS MESLEKİ VE TEKNİK", f, WHITE + (255,), tracking=2 * S)
    n2 = plain_text("ANADOLU LİSESİ", f, (203, 213, 225, 255), tracking=2 * S)
    ring = 6 * S
    gap = 22 * S
    hgt = lg.height + 2 * ring + 4 * S
    row = Image.new("RGBA", (lg.width + 2 * ring + gap + max(n1.width, n2.width), hgt), (0, 0, 0, 0))
    d = ImageDraw.Draw(row)
    cy = hgt // 2
    d.ellipse((2 * S, 2 * S, lg.width + 2 * ring, lg.height + 2 * ring), outline=GOLD + (255,), width=3 * S)
    row.alpha_composite(lg, (ring + S, cy - lg.height // 2))
    tx = lg.width + 2 * ring + gap - 20
    row.alpha_composite(n1, (tx, cy - n1.height + 12 * S))
    row.alpha_composite(n2, (tx, cy - 10 * S))
    return row


def build(art_path, out, foreign="STORY", turkish="HİKÂYE", shift_up=0):
    art = cover(Image.open(art_path).convert("RGB"), W, H, shift_up * S)
    c = art.copy()
    c.alpha_composite(vgrad(620 * S, 0.88, 0.0), (0, 0))
    c.alpha_composite(vgrad(400 * S, 0.0, 0.96), (0, H - 400 * S))
    d = ImageDraw.Draw(c)
    max_w = W - 2 * MARGIN

    # ---------------- üst blok: yukarıdan aşağı, ölçülerek
    y = MARGIN
    top = plain_text("TÜRKÇE BİLİNCİ VE DİL SERGİSİ", ffont("montserrat-700", 21 * S), GOLD + (255,),
                     tracking=8 * S)
    l, t, r, b = ink_box(top)
    y_line = y + (b - t) // 2
    y = put(c, top, y)
    half = (r - l) // 2
    for side in (-1, 1):
        x0 = W // 2 + side * (half + 18 * S)
        x1 = x0 + side * 80 * S
        d.rectangle((min(x0, x1), y_line - S, max(x0, x1), y_line + S), fill=GOLD + (255,))

    y += 30 * S
    title = fit(gold_text("AYIKLA", ffont("montserrat-900", 172 * S), tracking=8 * S, sweep=0.35, glow=0.25),
                max_w)
    y = put(c, title, y)
    y += 24 * S
    sub = fit(plain_text("SOSYAL MEDYANIN DİLİNİ", ffont("montserrat-800", 50 * S), WHITE + (255,),
                         tracking=5 * S), max_w)
    y = put(c, sub, y)
    y += 36 * S
    put(c, fit(swap_row(foreign, turkish), max_w), y)

    # ---------------- alt blok: aşağıdan yukarı, kenardan pay bırakarak
    sr = school_row()
    l, t, r, b = ink_box(sr)
    yb = H - MARGIN - (b - t)
    put(c, sr, yb)
    slogan = fit(gold_text("DİLİMİZ KİMLİĞİMİZDİR", ffont("montserrat-900", 60 * S), tracking=3 * S,
                           glow=0.3), max_w)
    l, t, r, b = ink_box(slogan)
    put(c, slogan, yb - 30 * S - (b - t))

    c.convert("RGB").save(out + "_baski.png", optimize=True)
    c.convert("RGB").resize((1080, 1350), Image.LANCZOS).save(out + "_instagram.jpg", quality=93)
    print("tamam:", out + "_instagram.jpg", out + "_baski.png")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("cizim")
    ap.add_argument("-o", "--cikti", default=os.path.join(HERE, "afis"))
    ap.add_argument("--kelime", nargs=2, default=["STORY", "HİKÂYE"], metavar=("YABANCI", "TURKCE"))
    ap.add_argument("--kaydir", type=int, default=0,
                    help="çizimi kaç piksel yukarı kaydır (1080 genişliğe göre); altta yer açar")
    a = ap.parse_args()
    build(a.cizim, a.cikti, a.kelime[0], a.kelime[1], a.kaydir)
