# Bulanıklaştırılmış videoda hâlâ net profil fotoğrafı kalan kareleri listeler
import sys, importlib.util, subprocess, numpy as np
sys.argv = ['x', sys.argv[1], '/dev/null']
src = open('araclar/profil_bulanik.py').read().split('# 1. geçiş')[0]
exec(src)
for i, f in enumerate(kareler()):
    t = bul(f)
    if t: print(i, round(i/30, 2), t)
