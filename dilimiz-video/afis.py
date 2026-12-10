#!/usr/bin/env python3
"""Ayıkla Sosyal Medyanın Dilini afişi: Gemini çizimi + gerçek yazı tipleri + orijinal logo.

Gemini'den yalnızca yazısız çizim alınır; bütün yazılar burada çizilir (Türkçe harfler bozulmaz).

Kullanım:
  python3 afis.py cizim.png [-o afis]   ->  afis_instagram.jpg (1080x1350) ve afis_baski.png (2160x2700)
"""
import argparse
import os

from PIL import Image, ImageDraw, ImageFilter

from giris import ffont, gold_text, plain_text
from render import GOLD, GREEN, LOGO, NAVY, RED, WHITE

HERE = os.path.dirname(os.path.abspath(__file__))
S = 2  # baskı için 2 kat çözünürlük
W, H = 1080 * S, 1350 * S


def cover(img, w, h):
    r = max(w / img.width, h / img.height)
    img = img.resize((int(img.width * r + 0.5), int(img.height * r + 0.5)), Image.LANCZOS)
    x, y = (img.width - w) // 2, (img.height - h) // 2
    return img.crop((x, y, x + w, y + h))


def vgrad(h, top_a, bottom_a, color=NAVY):
    g = Image.new("L", (1, h))
    for y in range(h):
        k = y / max(1, h - 1)
        k = k * k * (3 - 2 * k)
        g.putpixel((0, y), int(255 * (top_a + (bottom_a - top_a) * k)))
    layer = Image.new("RGBA", (W, h), color + (255,))
    layer.putalpha(g.resize((W, h)))
    return layer


def paste_c(canvas, layer, cx, cy):
    canvas.alpha_composite(layer, (int(cx - layer.width / 2), int(cy - layer.height / 2)))


def pill(text, fnt, fill, txt, outline=None, strike=False):
    tl = plain_text(text, fnt, txt + (255,))
    px, py = 34 * S, 10 * S
    w, h = tl.width + 2 * px - 40, tl.height + 2 * py - 40
    pad = 20 * S
    img = Image.new("RGBA", (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    sh = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((pad, pad + 8 * S, pad + w, pad + h + 8 * S), radius=16 * S,
                                         fill=(0, 0, 0, 120))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8 * S)))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((pad, pad, pad + w, pad + h), radius=16 * S, fill=fill,
                        outline=outline, width=4 * S if outline else 0)
    img.alpha_composite(tl, (pad + px - 20, pad + py - 20))
    if strike:
        cy = pad + h // 2 + 2 * S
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


DUZENLER = {
    # alt: Gemini alt boşluğu bıraktıysa (kelime değişimi aşağıda)
    "alt": dict(top_grad=(560, 0.92), bottom_grad=(560, 0.96), top=74, title=222, sub=352, swap=1010,
                slogan=1128, logo=1256),
    # ust: karakterler alta kadar iniyorsa kelime değişimi gökyüzüne çıkar
    "ust": dict(top_grad=(620, 0.85), bottom_grad=(360, 0.97), top=62, title=196, sub=316, swap=438,
                slogan=1212, logo=1292),
}


def build(art_path, out, duzen="alt"):
    L = DUZENLER[duzen]
    art = cover(Image.open(art_path).convert("RGB"), W, H).convert("RGBA")
    c = art.copy()
    # üstte ve altta yazının okunması için lacivert geçiş
    th, ta = L["top_grad"]
    bh, ba = L["bottom_grad"]
    c.alpha_composite(vgrad(th * S, ta, 0.0), (0, 0))
    c.alpha_composite(vgrad(bh * S, 0.0, ba), (0, H - bh * S))

    # üst satır: süslü çizgiler arasında küçük altın yazı
    top = plain_text("TÜRKÇE BİLİNCİ VE DİL SERGİSİ", ffont("montserrat-700", 24 * S), GOLD + (255,),
                     tracking=7 * S)
    paste_c(c, top, W // 2, L["top"] * S)
    d = ImageDraw.Draw(c)
    for side in (-1, 1):
        x0 = W // 2 + side * (top.width // 2 + 6 * S)
        d.rectangle((min(x0, x0 + side * 90 * S), L["top"] * S - S, max(x0, x0 + side * 90 * S), L["top"] * S + S),
                    fill=GOLD + (255,))

    # başlık
    title = gold_text("Ayıkla", ffont("playfair-display-900", 196 * S), tracking=2 * S, sweep=0.38, glow=0.3)
    paste_c(c, title, W // 2, L["title"] * S)
    sub = plain_text("Sosyal Medyanın Dilini", ffont("playfair-display-700", 76 * S), WHITE + (255,),
                     tracking=S)
    paste_c(c, sub, W // 2, L["sub"] * S)

    # alt: kelime değişimi
    fw = ffont("montserrat-800", 58 * S)
    a = pill("STORY", fw, RED + (255,), WHITE, strike=True)
    b = pill("HİKÂYE", fw, NAVY + (235,), GREEN, outline=GOLD + (255,))
    ar = arrow(84 * S, GOLD)
    gap = 18 * S
    total = a.width + ar.width + b.width + 2 * gap - 80 * S
    x = W // 2 - total // 2
    y = L["swap"] * S
    c.alpha_composite(a, (x - 20 * S, y - a.height // 2))
    x += a.width - 40 * S + gap
    c.alpha_composite(ar, (x, y - ar.height // 2))
    x += ar.width + gap
    c.alpha_composite(b, (x - 20 * S, y - b.height // 2))

    # slogan
    slogan = gold_text("DİLİMİZ KİMLİĞİMİZDİR", ffont("cinzel-900", 66 * S), tracking=2 * S, glow=0.3)
    if slogan.width > W - 100 * S:
        slogan = slogan.resize((W - 100 * S, int(slogan.height * (W - 100 * S) / slogan.width)), Image.LANCZOS)
    paste_c(c, slogan, W // 2, L["slogan"] * S)

    # okul: logo ve ad
    lg = LOGO.resize((96 * S, 96 * S), Image.LANCZOS)
    name1 = plain_text("PAYAS MESLEKİ VE TEKNİK", ffont("montserrat-700", 27 * S), WHITE + (255,), tracking=2 * S)
    name2 = plain_text("ANADOLU LİSESİ", ffont("montserrat-700", 27 * S), WHITE + (255,), tracking=6 * S)
    block_w = lg.width + 22 * S + max(name1.width, name2.width) - 40
    x0 = W // 2 - block_w // 2
    ring = Image.new("RGBA", (lg.width + 12 * S, lg.height + 12 * S), (0, 0, 0, 0))
    ImageDraw.Draw(ring).ellipse((0, 0, ring.width - 1, ring.height - 1), outline=GOLD + (255,), width=3 * S)
    yb = L["logo"] * S
    c.alpha_composite(ring, (x0 - 6 * S, yb - ring.height // 2))
    c.alpha_composite(lg, (x0, yb - lg.height // 2))
    tx = x0 + lg.width + 22 * S - 20
    c.alpha_composite(name1, (tx, yb - name1.height + 6 * S))
    c.alpha_composite(name2, (tx, yb - 14 * S))

    c.convert("RGB").save(out + "_baski.png", optimize=True)
    c.convert("RGB").resize((1080, 1350), Image.LANCZOS).save(out + "_instagram.jpg", quality=93)
    print("tamam:", out + "_instagram.jpg", out + "_baski.png")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("cizim")
    ap.add_argument("-o", "--cikti", default=os.path.join(HERE, "afis"))
    ap.add_argument("--duzen", choices=sorted(DUZENLER), default="alt")
    a = ap.parse_args()
    build(a.cizim, a.cikti, a.duzen)
