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
ap.add_argument("-o", "--cikti", default=os.path.join(HERE, "dilimiz_kimligimizdir.mp4"))
a = ap.parse_args()

norm = "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=24,setsar=1,format=yuv420p"
aud = "aresample=48000,aformat=channel_layouts=stereo"

inputs, filters, labels = [], [], []


def add_input(*args):
    inputs.extend(args)
    return inputs.count("-i") - 1


def plain(path):
    i = add_input("-i", path)
    n = len(labels)
    filters.append(f"[{i}:v]{norm}[v{n}]")
    filters.append(f"[{i}:a]{aud}[a{n}]")
    labels.append(n)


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
plain(os.path.join(P, a.kapanis or ("99_kapanis_kisa.mp4" if a.kisa else "99_kapanis.mp4")))

filters.append("".join(f"[v{n}][a{n}]" for n in labels) + f"concat=n={len(labels)}:v=1:a=1[v][a]")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(filters),
                "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "18", "-preset", "slow",
                "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", a.cikti], check=True)
print("tamam:", a.cikti)
