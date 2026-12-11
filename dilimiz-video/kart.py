#!/usr/bin/env python3
"""Sergi kartı biçiminde kelime değişimi (2. video).

Sergideki kartların görsel dili: lacivert zemin, altın çerçeve, kırmızı
"TÜRKÇE BİLİNCİ VE DİL SERGİSİ" bandı, "YABANCI SÖZCÜK" / "TÜRKÇE KARŞILIĞI" etiketleri.

Hareket (yeşil kelime LAND = 1,05. saniyede oturur; birlestir.py ile aynı):
  0,00-0,40  kart aşağıdan yaylanarak gelir, beyaz yabancı sözcük görünür
  0,40-0,80  kırmızı çizgi sözcüğün üstünü soldan sağa çizer
  0,85-1,20  yabancı sözcük ve etiketi aşağı düşerek söner
  0,98-1,50  "TÜRKÇE KARŞILIĞI" ve yeşil kelime yukarıdan inip oturur, altında altın çizgi açılır
  son 0,30   kart aşağı kayarak çıkar
Çıktı: parcalar/kelime_<anahtar>_kart.mov (şeffaf, 1080x1920, 24 fps)
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFilter

from giris import ffont
from render import (FPS, GOLD, GREEN, GREY, NAVY, OUT, RED, SAFE_CX, SAFE_W, H, W, WHITE, Writer, clamp,
                    ease_in, ease_in_out, ease_out, ease_out_expo, fade_layer, phase, spring)

SECONDS = 3.6
CARD_CY = 1175           # robot sahnelerinde yüzlerin altında, gövde hizası
CARD_W = SAFE_W - 20     # güvenli alanın içinde
PAD = 36

# anahtar: (yabancı, Türkçe)
KELIMELER = {
    "link": ("LINK", "BAĞLANTI"),
    "hashtag": ("HASHTAG", "ETİKET"),
    "scroll": ("SCROLL", "KAYDIRMA"),
    "notification": ("NOTIFICATION", "BİLDİRİM"),
    "upload": ("UPLOAD", "YÜKLEME"),
    "post": ("POST", "GÖNDERİ"),
    "screenshot": ("SCREENSHOT", "EKRAN GÖRÜNTÜSÜ"),
    "edit": ("EDIT", "KURGU"),
    "story": ("STORY", "HİKÂYE"),
    "selfie": ("SELFIE", "ÖZÇEKİM"),
    "filter": ("FILTER", "SÜZGEÇ"),
    "download": ("DOWNLOAD", "İNDİR"),
}


def text_img(s, fnt, fill, tracking=0):
    d = ImageDraw.Draw(Image.new("L", (1, 1)))
    widths = [d.textlength(c, font=fnt) for c in s]
    asc, desc = fnt.getmetrics()
    img = Image.new("RGBA", (int(sum(widths) + tracking * (len(s) - 1)) + 8, asc + desc + 8), (0, 0, 0, 0))
    dd = ImageDraw.Draw(img)
    x = 4
    for c, w_ in zip(s, widths):
        dd.text((x, 4), c, font=fnt, fill=fill)
        x += w_ + tracking
    bb = img.getchannel("A").getbbox()
    return img.crop(bb) if bb else img


def fitted(s, weight, size, max_w, fill, tracking=0):
    while True:
        img = text_img(s, ffont(weight, size), fill, tracking)
        if img.width <= max_w or size <= 30:
            return img
        size -= 4


def card_base(h):
    """Çerçeve, gölge ve kırmızı bant (kartın sabit kısmı)."""
    pad = 30
    img = Image.new("RGBA", (CARD_W + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    sh = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((pad, pad + 14, pad + CARD_W, pad + h + 14), radius=22,
                                         fill=(0, 0, 0, 150))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(14)))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((pad, pad, pad + CARD_W, pad + h), radius=22, fill=NAVY + (242,),
                        outline=GOLD + (255,), width=5)
    band_h = 46
    d.rectangle((pad + 14, pad + 16, pad + CARD_W - 14, pad + 16 + band_h), fill=RED + (255,))
    t = text_img("TÜRKÇE BİLİNCİ VE DİL SERGİSİ", ffont("montserrat-800", 24), WHITE + (255,), tracking=3)
    img.alpha_composite(t, (pad + (CARD_W - t.width) // 2, pad + 16 + (band_h - t.height) // 2))
    return img, pad, pad + 16 + band_h


def render_word(key):
    foreign, turkish = KELIMELER[key]
    max_w = CARD_W - 2 * PAD
    lab_f = text_img("YABANCI SÖZCÜK", ffont("montserrat-700", 26), GREY + (255,), tracking=4)
    lab_t = text_img("TÜRKÇE KARŞILIĞI", ffont("montserrat-700", 26), GREEN + (255,), tracking=4)
    w_f = fitted(foreign, "montserrat-900", 104, max_w, WHITE + (255,), tracking=2)
    w_t = fitted(turkish, "montserrat-900", 104, max_w, GREEN + (255,), tracking=2)
    word_h = max(w_f.height, w_t.height)
    body_top = 26          # bandın altından etikete
    gap = 18               # etiketten kelimeye
    h = 16 + 46 + body_top + lab_f.height + gap + word_h + 40
    base, pad, band_bottom = card_base(h)
    lab_y = band_bottom + body_top
    word_y = lab_y + lab_f.height + gap
    cx = base.width // 2

    out = Writer(os.path.join(OUT, f"kelime_{key}_kart.mov"), alpha=True)
    for i in range(int(SECONDS * FPS)):
        t = i / FPS
        card = base.copy()
        inner = Image.new("RGBA", card.size, (0, 0, 0, 0))
        # yabancı sözcük ve etiketi
        fall = phase(t, 0.85, 0.35)
        if fall < 1:
            a = ease_out(phase(t, 0.12, 0.25)) * (1 - ease_in(fall))
            dy = int(70 * ease_in(fall))
            inner.alpha_composite(fade_layer(lab_f, a), (cx - lab_f.width // 2, lab_y + dy))
            wf = w_f.copy()
            s = ease_in_out(phase(t, 0.40, 0.40))
            if s > 0:
                d = ImageDraw.Draw(wf)
                cy = wf.height // 2
                d.rounded_rectangle((0, cy - 8, int(wf.width * s), cy + 8), radius=8, fill=RED + (255,))
            inner.alpha_composite(fade_layer(wf, a), (cx - wf.width // 2, word_y + (word_h - wf.height) // 2 + dy))
        # Türkçe karşılığı
        land = phase(t, 0.98, 0.55)
        if land > 0:
            sp = spring(land, damping=7.5, freq=1.6)
            a = ease_out(land * 2.2)
            dy = int(-50 * (1 - sp))
            inner.alpha_composite(fade_layer(lab_t, a), (cx - lab_t.width // 2, lab_y + dy))
            inner.alpha_composite(fade_layer(w_t, a),
                                  (cx - w_t.width // 2, word_y + (word_h - w_t.height) // 2 + dy))
            u = ease_out_expo(phase(t, 1.35, 0.5))
            if u > 0:
                uw = int(w_t.width * 0.45 * u)
                uy = word_y + word_h + 14
                ImageDraw.Draw(inner).rounded_rectangle((cx - uw // 2, uy, cx + uw // 2, uy + 5), radius=3,
                                                        fill=GOLD + (255,))
        # içerik kartın dışına taşmasın
        mask = Image.new("L", card.size, 0)
        ImageDraw.Draw(mask).rounded_rectangle((pad + 8, band_bottom + 4, pad + CARD_W - 8, pad + h - 8),
                                               radius=16, fill=255)
        inner.putalpha(Image.composite(inner.getchannel("A"), Image.new("L", card.size, 0), mask))
        card.alpha_composite(inner)
        # kartın girişi ve çıkışı
        enter = spring(phase(t, 0.0, 0.5), damping=7, freq=1.4)
        leave = ease_in(phase(t, SECONDS - 0.3, 0.3))
        y_off = int(160 * (1 - enter) + 220 * leave)
        alpha = ease_out(phase(t, 0.0, 0.18)) * (1 - leave)
        frame = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        frame.alpha_composite(fade_layer(card, alpha),
                              (SAFE_CX - card.width // 2, CARD_CY - card.height // 2 + y_off))
        out.write(frame)
    out.close()


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    keys = sys.argv[1:] or list(KELIMELER)
    for k in keys:
        render_word(k)
        print("tamam:", k)
