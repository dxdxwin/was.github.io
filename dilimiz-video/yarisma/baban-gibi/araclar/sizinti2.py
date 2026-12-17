# Sol profil sütununda (ve yazıyor balonu yanında) yüksek detaylı (net fotoğraf) bölge kalan kareleri bulur
import sys, subprocess, numpy as np, cv2
W, H = 1080, 1920
p = subprocess.Popen(['ffmpeg','-v','error','-i',sys.argv[1],'-f','rawvideo','-pix_fmt','bgr24','-'], stdout=subprocess.PIPE)
i = 0
while True:
    b = p.stdout.read(W*H*3)
    if len(b) < W*H*3: break
    f = np.frombuffer(b, np.uint8).reshape(H, W, 3)
    hsv = cv2.cvtColor(f[150:1880, 20:170], cv2.COLOR_BGR2HSV).astype(np.float32)
    # renkli + parlak pikseller (fotoğraf); yeşil A ve beyaz yazı hariç tutmak için doygunluk ve ton
    renkli = ((hsv[...,1] > 40) & (hsv[...,2] > 60) & ((hsv[...,0] < 55) | (hsv[...,0] > 100))).astype(np.float32)
    g = cv2.cvtColor(f[150:1880, 20:170], cv2.COLOR_BGR2GRAY).astype(np.float32)
    lap = np.abs(cv2.Laplacian(g, cv2.CV_32F))
    keskin = cv2.boxFilter(lap * renkli, -1, (60, 60))
    m = keskin.max()
    if m > float(sys.argv[2]): print(i, round(i/30,2), round(float(m),1), np.unravel_index(keskin.argmax(), keskin.shape))
    i += 1
