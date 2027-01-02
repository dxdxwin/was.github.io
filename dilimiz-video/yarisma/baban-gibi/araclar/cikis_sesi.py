"""Gruptan çıkış efekti: yumuşak, inen iki nota (sıfırdan üretilir, telif yok).
Komik değil, sakin bir "ayrıldı" hissi verir. Çıktı: public/sesler/cikis.wav"""
import os
import wave
import numpy as np

SR = 48000


def nota(frekans, sure, baslangic):
    t = np.arange(int(sure * SR)) / SR
    zarf = (1 - np.exp(-t / 0.006)) * np.exp(-t / 0.16)  # yumuşak atak, doğal sönüm
    # temel + hafif harmonikler (marimba/çan benzeri yumuşak tını)
    ses = np.sin(2 * np.pi * frekans * t) + 0.25 * np.sin(2 * np.pi * 2 * frekans * t) * np.exp(-t / 0.05)
    x = np.zeros(int((baslangic + sure) * SR))
    x[int(baslangic * SR):] += ses * zarf
    return x


a = nota(659.25, 0.5, 0.0)    # Mi5
b = nota(493.88, 0.6, 0.13)   # Si4 (iner)
n = max(len(a), len(b))
x = np.zeros(n)
x[:len(a)] += a
x[:len(b)] += 0.9 * b
# hafif oda hissi: kısa, kısık yankılar
for gecikme, kazanc in [(0.045, 0.18), (0.09, 0.09)]:
    g = int(gecikme * SR)
    x[g:] += kazanc * x[:-g].copy()
x *= 0.5 / np.abs(x).max()
x[-int(0.02 * SR):] *= np.linspace(1, 0, int(0.02 * SR))

cikti = os.path.join(os.path.dirname(__file__), '..', 'public', 'sesler', 'cikis.wav')
with wave.open(cikti, 'wb') as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((x * 32767).astype(np.int16).tobytes())
print(cikti, round(n / SR, 2), 'sn')
