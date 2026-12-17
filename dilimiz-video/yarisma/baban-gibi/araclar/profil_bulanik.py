# Kullanım: python3 profil_bulanik.py giris.mp4 cikis.mp4 [onizleme_klasoru]
# Sohbetteki yuvarlak profil fotoğraflarını bulur, sadece onları bulanıklaştırır.
import sys, subprocess, numpy as np, cv2, os
src, dst = sys.argv[1], sys.argv[2]
onizle = sys.argv[3] if len(sys.argv) > 3 else None
W, H = 1080, 1920
X0, X1, Y0, Y1 = 0, 340, 150, 1880

def kareler():
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
    while True:
        b = p.stdout.read(W * H * 3)
        if len(b) < W * H * 3: break
        yield np.frombuffer(b, np.uint8).reshape(H, W, 3)

def bul(f):
    g = cv2.cvtColor(f[Y0:Y1, X0:X1], cv2.COLOR_BGR2GRAY)
    g = cv2.medianBlur(g, 5)
    c = cv2.HoughCircles(g, cv2.HOUGH_GRADIENT, dp=1.2, minDist=70, param1=80, param2=24, minRadius=33, maxRadius=50)
    out = []
    if c is not None:
        hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV)
        for x, y, r in c[0]:
            x, y, r = int(x + X0), int(y + Y0), int(r)
            if not (35 <= x <= 160 and 34 <= r <= 46): continue
            m = np.zeros((H, W), np.uint8); cv2.circle(m, (x, y), int(r * .8), 1, -1)
            v = hsv[..., 2][m > 0].mean(); sd = f[m > 0].std()
            sat = hsv[..., 1][m > 0].mean(); hue = np.median(hsv[..., 0][m > 0])
            if v < 80 or sd < 35: continue           # yazı, boş zemin
            if sat > 150 and 60 < hue < 95: continue  # yeşil "A" harfli varsayılan simge (fotoğraf değil)
            if sat > 85 and 15 <= hue <= 35: continue  # sarı emoji (😳)
            halka = np.zeros((H, W), np.uint8); cv2.circle(halka, (x, y), r + 14, 1, -1); cv2.circle(halka, (x, y), r + 5, 0, -1)
            if hsv[..., 2][halka > 0].mean() > 70: continue  # etrafı koyu zemin değil (emoji içi vb.)
            out.append((x, y, r))
    return out

# 1. geçiş: tespit
tespit = [bul(f) for f in kareler()]
n = len(tespit)
print('kare', n, 'tespitli kare', sum(1 for t in tespit if t))
# 2. geçiş: komşu karelerin tespitlerini de uygula (titreme olmasın)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                        '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', '-pix_fmt', 'yuv420p', dst], stdin=subprocess.PIPE)
for i, f in enumerate(kareler()):
    f = f.copy()
    bl = cv2.GaussianBlur(f, (0, 0), 14)
    m = np.zeros((H, W), np.float32)
    for j in range(max(0, i - 3), min(n, i + 4)):
        for x, y, r in tespit[j]:
            cv2.circle(m, (x, y), r + 8, 1.0, -1)
    if m.any():
        m = cv2.GaussianBlur(m, (0, 0), 3)[..., None]
        f = (f * (1 - m) + bl * m).astype(np.uint8)
    if onizle and i % 15 == 0:
        cv2.imwrite(os.path.join(onizle, f'{i:05d}.jpg'), f[:, :420])
    enc.stdin.write(f.tobytes())
enc.stdin.close(); enc.wait()
