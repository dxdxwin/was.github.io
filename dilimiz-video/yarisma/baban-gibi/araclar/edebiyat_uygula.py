import sys, subprocess, cv2, numpy as np
sys.argv=['x', sys.argv[1], sys.argv[2], sys.argv[3]]
REF, GIR, CIK = sys.argv[1], sys.argv[2], sys.argv[3]
exec(open(__import__('os').path.join(__import__('os').path.dirname(__file__), 'edebiyat.py')).read().replace('sys.argv[1]','REF'))
BAR=1791
T=ref[1505:1592,330:700]
cap=cv2.VideoCapture(GIR)
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-crf','14','-preset','slow','-pix_fmt','yuv420p',CIK],stdin=subprocess.PIPE)
n=0; yam=0
while True:
    ok,fr=cap.read()
    if not ok: break
    m=cv2.matchTemplate(fr[:,300:730],T,cv2.TM_CCOEFF_NORMED); _,mx,_,loc=cv2.minMaxLoc(m)
    if mx>0.95 and loc[0]==30:
        dy=loc[1]-1505
        o=yama(fr,dy); o[BAR:]=fr[BAR:]; fr=o; yam+=1
    p.stdin.write(fr.tobytes()); n+=1
p.stdin.close(); p.wait(); print('kare',n,'yamali',yam)
