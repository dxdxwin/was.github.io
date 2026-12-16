"""Videodaki kısa efekt seslerini sıfırdan üretir (telif sorunu yok)."""
import numpy as np, wave, os
SR = 48000
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sesler")

def yaz(ad, x):
    x = np.clip(x / (np.abs(x).max() + 1e-9) * 0.8, -1, 1)
    with wave.open(os.path.join(OUT, ad), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

def t(s): return np.arange(int(SR * s)) / SR

# gelen mesaj: yumuşak iki tonlu "tık-pop"
a = t(0.16)
pop = np.sin(2*np.pi*(880 - 300*a/0.16)*a) * np.exp(-a*38)
b = t(0.14)
pop2 = np.sin(2*np.pi*1320*b) * np.exp(-b*45) * 0.6
gelen = np.concatenate([pop, np.zeros(int(SR*0.03))]); gelen[:len(pop2)] += 0
gelen = np.concatenate([pop[:int(SR*0.07)], pop2])
yaz("gelen.wav", gelen)

# giden mesaj: kısa yükselen "fşu"
c = t(0.22)
rng = np.random.default_rng(1)
n = rng.standard_normal(len(c))
k = np.ones(40)/40
n = np.convolve(n, k, "same")
env = np.sin(np.pi*c/0.22)**2
yaz("giden.wav", n*env*0.7 + np.sin(2*np.pi*(500+900*c/0.22)*c)*env*0.25)

# yazıyor tıkırtısı: 3 küçük tık
d = t(0.5); tik = np.zeros_like(d)
for i, s in enumerate([0.0, 0.13, 0.27]):
    j = int(s*SR); m = t(0.03)
    tik[j:j+len(m)] += np.sin(2*np.pi*2400*m)*np.exp(-m*220)*(0.8 if i else 1)
yaz("yaziyor.wav", tik)

# donma: alçalan derin "bum" + bant geri sarma hissi
e = t(1.4)
f = 90*np.exp(-e*1.8)+28
bum = np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-e*2.2)
yaz("donma.wav", bum)

# sistem bildirimi: tok tek nota
g = t(0.45)
yaz("sistem.wav", (np.sin(2*np.pi*330*g)+0.4*np.sin(2*np.pi*660*g))*np.exp(-g*9))

# çizme: hızlı "cırt"
h = t(0.18)
nn = rng.standard_normal(len(h))
yaz("cizme.wav", nn*np.exp(-h*18)*np.sin(np.pi*h/0.18))

# yeşil damga: parlak "ding"
i_ = t(0.9)
yaz("damga.wav", (np.sin(2*np.pi*1046*i_)+0.5*np.sin(2*np.pi*1568*i_)+0.25*np.sin(2*np.pi*2093*i_))*np.exp(-i_*5))
print(sorted(os.listdir(OUT)))

# virgül yerine oturunca: metalik "tak"
j = t(0.35)
tak = (np.sin(2*np.pi*1800*j)*np.exp(-j*60) + 0.6*np.sin(2*np.pi*620*j)*np.exp(-j*25)
       + 0.3*rng.standard_normal(len(j))*np.exp(-j*120))
yaz("tak.wav", tak)

# virgül havalanırken: kısa yükselen ıslık
k_ = t(0.5)
yaz("havalan.wav", np.sin(2*np.pi*np.cumsum(300+900*(k_/0.5)**2)/SR)*np.sin(np.pi*k_/0.5)**2*0.6)

# kâğıt hışırtısı
l_ = t(0.6)
nz = np.convolve(rng.standard_normal(len(l_)), np.ones(6)/6, "same")
yaz("kagit.wav", nz*(np.abs(np.sin(2*np.pi*7*l_))**3)*np.exp(-l_*2.5))

# yumuşak geçiş "fşş"
m_ = t(0.6)
nz2 = np.convolve(rng.standard_normal(len(m_)), np.ones(60)/60, "same")
yaz("gecis.wav", nz2*np.sin(np.pi*m_/0.6)**3)
print(sorted(os.listdir(OUT)))
