#!/usr/bin/env python3
"""Gemini sahnelerini giriş, kelime değişimi ve kapanışla tek videoda birleştirir.

Kullanım:
  python3 birlestir.py sahne1.mp4 sahne2.mp4 sahne3.mp4 sahne4.mp4 \
      --zaman 5.2 5.0 5.4 [--kelime story selfie filter] [-o dilimiz_kimligimizdir.mp4]

--zaman: Usta böceğin Türkçe kelimeyi söylemeye başladığı saniye (sahne 1, 2, 3 için).
Yeşil kelime bu saniyede yerine oturur. Sahne 4'te yazı yok.
"""
import argparse
import os
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
P = os.path.join(HERE, "parcalar")
LAND = 1.05  # kelime parçasında yeşil kelimenin geldiği an

ap = argparse.ArgumentParser()
ap.add_argument("sahneler", nargs=4)
ap.add_argument("--zaman", nargs=3, type=float, required=True)
ap.add_argument("--kelime", nargs=3, default=["story", "selfie", "filter"])
ap.add_argument("-o", "--cikti", default=os.path.join(HERE, "dilimiz_kimligimizdir.mp4"))
a = ap.parse_args()

inputs = ["-i", os.path.join(P, "00_giris.mp4")]
for s in a.sahneler:
    inputs += ["-i", s]
for k in a.kelime:
    inputs += ["-i", os.path.join(P, f"kelime_{k}_seffaf.mov")]
inputs += ["-i", os.path.join(P, "99_kapanis.mp4")]

norm = "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=24,setsar=1,format=yuv420p"
aud = "aresample=48000,aformat=channel_layouts=stereo"
f = [f"[0:v]{norm}[v0]", f"[0:a]{aud}[a0]"]
for i in range(1, 5):
    f.append(f"[{i}:v]{norm}[s{i}]")
    f.append(f"[{i}:a]{aud}[a{i}]")
for j in range(3):
    t = max(0.0, a.zaman[j] - LAND)
    f.append(f"[{5 + j}:v]setpts=PTS-STARTPTS+{t}/TB[k{j}]")
    f.append(f"[s{j + 1}][k{j}]overlay=0:0:eof_action=pass:format=auto,format=yuv420p[v{j + 1}]")
f.append("[s4]null[v4]")
f.append(f"[8:v]{norm}[v5]")
f.append(f"[8:a]{aud}[a5]")
f.append("".join(f"[v{i}][a{i}]" for i in range(6)) + "concat=n=6:v=1:a=1[v][a]")

subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(f),
                "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "18", "-preset", "slow",
                "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", a.cikti], check=True)
print("tamam:", a.cikti)
