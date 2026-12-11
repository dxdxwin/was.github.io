#!/usr/bin/env python3
"""Gemini sahnelerini giriş, kelime değişimi ve kapanışla tek videoda birleştirir.

Giriş başa, kapanış sona kendiliğinden eklenir. Aradaki parçalar sırayla verilir:

  sahne.mp4                          sahneyi olduğu gibi koyar
  sahne.mp4,kelime=story,zaman=5.25  Usta'nın Türkçe kelimeyi söylediği saniyede yazıyı bindirir
  sahne.mp4,bas=1.0,son=7.5          sahneyi kırpar (saniye)
  ...,konum=alt                      kelime yazısını alt banda koyar (yüzler üstteyse)
  ...,konum=kart                     sergi kartı biçiminde kelime değişimi (kart.py)
  kart:selfie                        lacivert zeminli kelime kartı (2,8 sn)

Örnek:
  python3 birlestir.py "carsi.mp4,kelime=story,zaman=5.25,son=7.5" kart:selfie kart:filter \
      "sahil.mp4,son=7.5" -o dilimiz_kimligimizdir.mp4
"""
import argparse
import os
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
P = os.path.join(HERE, "parcalar")
LAND = 1.05  # kelime parçasında yeşil kelimenin yerine oturduğu an (render.py ile aynı)

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("parcalar", nargs="+")
ap.add_argument("--kisa", action="store_true", help="kısa giriş ve kapanışı kullan")
ap.add_argument("--giris", help="giriş dosyası (parcalar/ içinde), örn. 00_giris_duman.mp4")
ap.add_argument("--kapanis", help="kapanış dosyası (parcalar/ içinde), örn. 99_kapanis_altin.mp4")
ap.add_argument("--gecis", type=float, default=0.0,
                help="sahneler arası yumuşak geçiş süresi (sn); 0 ise düz kesme")
ap.add_argument("-o", "--cikti", default=os.path.join(HERE, "dilimiz_kimligimizdir.mp4"))
a = ap.parse_args()

norm = "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=24,setsar=1,format=yuv420p"
aud = "aresample=48000,aformat=channel_layouts=stereo"

inputs, filters, labels, durs = [], [], [], []


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                         capture_output=True, text=True, check=True).stdout
    return float(out)


def fix_len(n, d):
    """Görüntü ve sesi tam aynı süreye getirir (geçişlerin zamanlaması kaymasın)."""
    filters.append(f"[v{n}]trim=duration={d:.4f},setpts=PTS-STARTPTS[V{n}]")
    filters.append(f"[a{n}]apad,atrim=duration={d:.4f},asetpts=PTS-STARTPTS[A{n}]")
    durs.append(d)


def add_input(*args):
    inputs.extend(args)
    return inputs.count("-i") - 1


def plain(path):
    i = add_input("-i", path)
    n = len(labels)
    filters.append(f"[{i}:v]{norm}[v{n}]")
    filters.append(f"[{i}:a]{aud}[a{n}]")
    labels.append(n)
    fix_len(n, probe(path))


plain(os.path.join(P, a.giris or ("00_giris_kisa.mp4" if a.kisa else "00_giris.mp4")))
for spec in a.parcalar:
    if spec.startswith("kart:"):
        plain(os.path.join(P, f"kelime_{spec[5:]}_lacivert.mp4"))
        continue
    path, *opts = spec.split(",")
    o = dict(x.split("=", 1) for x in opts)
    trim = []
    if "bas" in o:
        trim += ["-ss", o["bas"]]
    if "son" in o:
        trim += ["-to", o["son"]]
    i = add_input(*trim, "-i", path)
    n = len(labels)
    if "kelime" in o:
        t = float(o["zaman"]) - float(o.get("bas", 0)) - LAND
        k = add_input("-i", os.path.join(P, {"alt": f"kelime_{o['kelime']}_seffaf_alt.mov", "kart": f"kelime_{o['kelime']}_kart.mov"}.get(
            o.get("konum"), f"kelime_{o['kelime']}_seffaf.mov")))
        filters.append(f"[{i}:v]{norm}[s{n}]")
        filters.append(f"[{k}:v]setpts=PTS-STARTPTS+{max(0.0, t)}/TB[k{n}]")
        filters.append(f"[s{n}][k{n}]overlay=0:0:eof_action=pass:format=auto,format=yuv420p[v{n}]")
    else:
        filters.append(f"[{i}:v]{norm}[v{n}]")
    af = f"[{i}:a]{aud},afade=t=in:d=0.08"
    if "son" in o:
        af += f",afade=t=out:st={float(o['son']) - float(o.get('bas', 0)) - 0.2}:d=0.2"
    filters.append(af + f"[a{n}]")
    labels.append(n)
    fix_len(n, (float(o["son"]) if "son" in o else probe(path)) - float(o.get("bas", 0)))
plain(os.path.join(P, a.kapanis or ("99_kapanis_kisa.mp4" if a.kisa else "99_kapanis.mp4")))

# Yumuşak geçiş: eski sahne biraz yukarı kayıp sönerken yeni sahne alttan süzülerek gelir
# (Reels'te kaydırma hissi). Hareket yumuşak hızlanıp yavaşlar; kayma ekran boyunun %6'sı.
SLIDE = 0.06
# Not: st()/ld() kullanılmaz; ffmpeg kareyi paralel dilimlerde işler, ortak değişkenler karışır.
_E = "((1-P)*(1-P)*(3-2*(1-P)))"  # yumuşak ilerleme 0->1 (ffmpeg'de P 1'den 0'a iner)
_YA = f"min(Y+H*{SLIDE}*{_E},H-1)"
_YB = f"max(Y-H*{SLIDE}*(1-{_E}),0)"


def _pick(src, y):
    return (f"if(eq(PLANE,0),{src}0(X,{y}),if(eq(PLANE,1),{src}1(X,{y}),"
            f"if(eq(PLANE,2),{src}2(X,{y}),{src}3(X,{y}))))")


PUSH = f"{_pick('a', _YA)}*(1-{_E})+{_pick('b', _YB)}*{_E}"

if a.gecis > 0:
    g = a.gecis
    cv, ca, off = "V0", "A0", 0.0
    for k, n in enumerate(labels[1:], start=1):
        off += durs[k - 1] - g
        filters.append(f"[{cv}][V{n}]xfade=transition=custom:duration={g}:offset={off:.4f}:expr='{PUSH}'[X{n}]")
        filters.append(f"[{ca}][A{n}]acrossfade=d={g}:c1=tri:c2=tri[Y{n}]")
        cv, ca = f"X{n}", f"Y{n}"
    filters.append(f"[{cv}]format=yuv420p[v]")
    filters.append(f"[{ca}]anull[a]")
else:
    filters.append("".join(f"[V{n}][A{n}]" for n in labels) + f"concat=n={len(labels)}:v=1:a=1[v][a]")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(filters),
                "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "18", "-preset", "slow",
                "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", a.cikti], check=True)
print("tamam:", a.cikti)
