# "Karnemi aldım. Türkçe 5! 🎉" balonunu "Karnemi aldım. Edebiyat 90! 🎉" yapan yama
import cv2, numpy as np, sys
from PIL import ImageFont, Image, ImageDraw
F=__import__('os').path.join(__import__('os').path.dirname(__file__), '..', 'public', 'fonts', 'Inter-600.ttf')
ref=cv2.imread(sys.argv[1])  # referans kare (BGR)
X0,X1,Y0,Y1=318,1050,1498,1650     # balon (kuyruk dahil) kutusu
YM=1593                            # metin satırı / saat satırı sınırı
CUT_A,CUT_B=700,928                # üst bantta değiştirilecek sütunlar ("Türkçe 5!")
TIME_X=840                         # alt bantta saat buradan başlar
BUB=ref[1625,600].astype(np.uint8) # balon rengi
br=ref.mean(2)>150
txt=ref[1505:1595,359:541][br[1505:1595,359:541]]
COL=np.percentile(txt,85,axis=0)   # yazı rengi (BGR)

def ciz(metin,boy=52):
    f=ImageFont.truetype(F,boy)
    W=f.getbbox(metin)[2]+20; H=90
    im=Image.new('L',(W,H),0); d=ImageDraw.Draw(im); d.text((0,0),metin,font=f,fill=255)
    return np.array(im).astype(np.float32)/255, f
# ölçek: Inter'de "Karnemi" mürekkep genişliği orijinaldeki 182 px'e eşitlensin
a,f=ciz('Karnemi'); cols=np.where((a>0.59).any(0))[0]; rows=np.where((a>0.59).any(1))[0]
SX=182/(cols.max()-cols.min()+1); 
cap=rows.max()-rows.min()+1; SY=38/cap
def maske(metin):
    a,_=ciz(metin)
    a=cv2.resize(a,(int(a.shape[1]*SX),int(a.shape[0]*SY)),interpolation=cv2.INTER_AREA)
    return a
# "K"nin tepesi 1531, sol 359 → Inter kutusundaki konumu bul
ak=maske('Karnemi'); r=np.where((ak>0.59).any(1))[0]; c=np.where((ak>0.59).any(0))[0]
OFY=1531-r.min(); OFX0=-c.min()
yeni=maske('Edebiyat 90!')
cn=np.where((yeni>0.59).any(0))[0]
ink_w=cn.max()-cn.min()+1
L=(710-CUT_A)+ink_w+(CUT_B-915)
D=L-(CUT_B-CUT_A)                   # balon sola doğru bu kadar uzar

def yama(fr, dy):
    """fr: kare, dy: balonun referansa göre dikey kayması. Yamalı kareyi döndürür."""
    y0,y1,ym=Y0+dy,Y1+dy,YM+dy
    src=fr.copy()
    out=fr.copy()
    # üst bant: sol kısım D kadar sola, yeni metin şeridi, sağ kısım yerinde
    def koy(dst_x,src_x0,src_x1,ya,yb):
        out[ya:yb,dst_x:dst_x+(src_x1-src_x0)]=src[ya:yb,src_x0:src_x1]
    koy(X0-D,X0,CUT_A,y0,ym)
    out[y0:ym,CUT_A-D:CUT_B]=src[y0:ym,700:701]  # şerit zemini: kelime arası boş sütun (üst kenar yumuşaklığı dahil)
    # alt bant: sol köşe kayar, araya balon rengi, saat yerinde
    koy(X0-D,X0,X0+70,ym,y1)
    out[ym:y1,X0-D+70:TIME_X]=src[ym:y1,600:601]  # alt kenar dahil düz sütun
    # sol köşe dolgu kontrolü: köşe dışında kalan sütunlar balon rengi değil, sadece taşındı
    # yeni metni çiz
    m=yeni[:, cn.min():cn.max()+1]
    ty=1531-r.min()+dy - (np.where((yeni>0.59).any(1))[0].min()-np.where((yeni>0.59).any(1))[0].min())
    ty=OFY+dy
    tx=710-D
    hh,ww=m.shape
    reg=out[ty+r.min()-r.min():ty+hh, tx:tx+ww].astype(np.float32)
    reg=out[ty:ty+hh, tx:tx+ww].astype(np.float32)
    mm=m[:reg.shape[0],:reg.shape[1],None]
    out[ty:ty+hh, tx:tx+ww]=(reg*(1-mm)+COL*mm).astype(np.uint8)
    return out
