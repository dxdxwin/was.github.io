# DEVİR: "Baban Gibi" kısa video projesi

Bu dosya projeyi devralacak kişi ya da yapay zekâ için yazıldı. Projenin ne olduğunu, hangi kurallara uyması gerektiğini, nerede kaldığını ve nasıl devam edileceğini anlatır.
Son güncelleme: 2 Ocak 2027. Son teslim edilen dosya: `baban_gibi_final.mp4`.

---

## 1. Proje nedir?

- **Yarışma:** Hatay İl Millî Eğitim Müdürlüğünün düzenlediği yarışma. Tam adı: Dilimizin Zenginlikleri Projesi, Liseler Arası **"En Doğru Dijital İçerik" Kısa Video Yarışması**. Öğrenciler bireysel katılıyor.
- **Hazırlayan ve seslendiren:** Ahmet Çınar Çardak, 16 yaşında bir lise öğrencisi. Yapay zekâyla Türkçe ve samimi bir dille konuşuyor ("knk" diye hitap ediyor). Ona da Türkçe ve samimi cevap ver.
- **Video:** "Baban Gibi", bir virgülün cümlenin anlamını nasıl değiştirdiğini anlatıyor.
  - Aile WhatsApp grubunda anneanne şunu yazar: "Oku da adam ol, baban gibi eşek olma." Virgül yanlış yerde olduğu için cümle babaya hakaret gibi okunur ve baba gruptan çıkar.
  - Doğrusu: "Oku da adam ol baban gibi, eşek olma."
  - Sonra internetten örnekler, izleyiciye mini bir test ve buzdolabına bırakılmış bir not gelir. Baba gruba geri döner.
  - Final cümlesi: **"Bir virgül bir aileyi küstürür de barıştırır da."**

### Takvim (şartnameden)

| Aşama | Tarih |
|---|---|
| Okulun eserleri ilçeye teslimi | 8 Ocak 2027 |
| İlçede ilk 3'ün seçilmesi | 12 Ocak 2027 |
| İlçe birincisinin ile teslimi | 15 Ocak 2027 |
| İl derecelerinin belirlenmesi | 18 Ocak 2027 |

Ödülün ne olduğu şartnamede yazmıyor, "daha sonra duyurulacak" deniyor. Veli izin formları (EK-3, EK-4, EK-5) **zorunlu**; velinin imzası olmadan başvuru geçersiz sayılıyor.

---

## 2. Bozulmaması gereken kurallar

### Şartname
- **Süre:** En az **120**, en fazla 300 saniye. Şu an yaklaşık **127,3 sn**. Kısaltacak bir değişiklik yaparsan 120'nin altına düşmediğini mutlaka kontrol et.
- **Format:** Dikey 9:16, **1080×1920**.
- **Türkçe:** Yazım ve noktalama kusursuz olmalı. TDK ile doğrulanmalı.
- **Yapay zekâ:** Sadece yardımcı araç olabilir. "Tamamen yapay zekâ" ile yapılan eserler elenir. Videodaki ekran kaydı, el yazısı ve sesin hepsi öğrencinin kendi çekimi. Yapay zekâ ile görüntü ya da ses üretme.
- **Telif:** Müzik, görsel ve efektlerin telif sorunu olmamalı. Kaynakça videonun sonunda duruyor.
- **Telif hakkı devri:** Gönderilen eserin telif hakkı Hatay İl MEM'e geçer.

### Öğretmenin istekleri
- **Logo ve okul bilgisi:** Okul logosu veya amblemi olmayacak. Videoda okul adı ve sınıf da geçmeyecek.
- **İsim:** Öğrencinin adı **yalnızca kaynakçada** geçebilir. Şu an kaynakçada "Hazırlayan: Ahmet Çınar Çardak" ve "Seslendiren: Ahmet Çınar Çardak" yazıyor.
- **Test örneği:** İlk örnek değiştirildi. Yerine hitap örneği geldi: "Anne, babam geldi."
- **Karne mesajı:** "Karnemi aldım. Edebiyat 90! 🎉" olmalı. Eskiden "Türkçe 5" yazıyordu. Bu metin gerçek ekran kaydının üstüne yama olarak işlendi, ayrıntısı 6. bölümde.

### Öğrencinin istekleri
- **"AI slop" yok:** Gereksiz yazı olmayacak. Neon, parlama, gradyan ya da yapay zekâ işi gibi görünen efektler kullanılmayacak. Sade ve temiz olacak.
- **Renkler:** Üç renk var:
  - `MUREKKEP #191919`: zemin, yaklaşık %60
  - `KAGIT #EEEBE3`: yazı, yaklaşık %30
  - `KALEM #D62828`: yaklaşık %10, **sadece virgül ve "yanlış" için**
- **Barış sahnesinden sonrası:** **Ses efekti yok**, sadece anlatıcının sesi ve piyano var. Daha önce burada olan "osuruk gibi" bildirim sesi, kâğıt hışırtısı ve vuş sesleri kaldırıldı.
- **Geçişler:** Yumuşak: yeni sahne aşağıdan hafifçe kayarak gelir, eski sahne hafifçe küçülerek söner (`src/ortak/YumusakGecis.tsx`).
- **Kare hızı ve kalite:** 60 fps, yüksek kalite (render'da `--crf=15`).
- **Metin:** İnternet örnekleri ("Komşu, kızına seslendi." ve "Yaşlı, adama baktı.") **aynı kalacak**. Öğrenci değişmesin dedi.

---

## 3. Dosyalar nerede?

```
dilimiz-video/yarisma/
├── DEVIR.md                  ← bu dosya
├── baban_gibi_final.mp4      ← SON TESLİM EDİLEN VİDEO
├── baban_gibi_taslak*.mp4    ← eski taslaklar (1–12)
├── SENARYO.md                ← ESKİ senaryo (güncel değil; güncel metin koddaki altyazılarda)
└── baban-gibi/               ← Remotion projesi
    ├── src/
    │   ├── zamanlama.ts      ← FPS=60, sahne süreleri (sn), geçiş (33 kare)
    │   ├── tema.ts           ← 3 renk + yazı tipleri
    │   ├── Video.tsx         ← sahne sırası, geçiş sesleri, müzik ve müziğin kısılması (ANLATIM listesi)
    │   ├── Root.tsx          ← kompozisyonlar (BabanGibi + her sahne ayrı: Sahne5-Test vb.)
    │   ├── sahneler/         ← Sahne0Kanca, Sahne1Grup, Sahne2Ders, Sahne3Internet,
    │   │                       Sahne5Test, Sahne4Baris, Sahne6Cumle, Sahne8Kaynakca, TdkKarti
    │   ├── ortak/            ← Altyazi (altyazı + ses), Efekt (ses efekti), GercekKayit, YumusakGecis
    │   └── sohbet/           ← zaman.ts (useKare/useOran), Zemin (arka plan)
    ├── public/
    │   ├── anlatim/          ← İŞLENMİŞ seslendirme (1–14, A–D .wav) — videoda bunlar çalar
    │   ├── hazir/            ← gerçek ekran kayıtları (grup_gercek.mp4 = Edebiyat 90 yamalı), yazi_net.mp4, arka_plan.mp4
    │   ├── muzik/            ← carefree.mp3, heartwarming.mp3 (Kevin MacLeod, CC BY 4.0)
    │   └── sesler/           ← efektler (Kenney, CC0)
    ├── ham_ses/              ← HAM ses kayıtları (telefon, .m4a) — öğrencinin numaralarıyla
    └── araclar/              ← Python araçları (ses_isle.py, edebiyat*.py, ...)
```

---

## 4. Videonun akışı (sahneler ve replikler)

Süreler `src/zamanlama.ts` dosyasında. Her sahne geçişi 0,55 sn sürer. Videodaki zamanlar yaklaşıktır.

| Video | Sahne (süre) | Ne oluyor | Seslendirme (`public/anlatim/` dosyası) |
|---|---|---|---|
| 0:00 | kanca (3,7) | "Bir virgül yüzünden babam gruptan çıktı." yazısı | **3**: Bir virgül yüzünden babam gruptan çıktı. |
| 0:03 | grup (29,9) | Gerçek WhatsApp ekran kaydı | **1**: Bu, bizim aile grubu. Genelde sessizdir. Ta ki karne gününe kadar. · **2**: Anneannem yazım konusunda ailenin en titiz insanıdır. Ama o gün… |
| 0:32 | ders (23,6) | El yazısı, iki cümle karşılaştırması, virgül uçuyor, TDK kartı | **4**: Anneannem babama hakaret etmedi. Sadece virgülü yanlış yere koydu. · **5**: Virgülü iki kelime öteye taşıyınca anlam değişiyor: "Baban gibi adam ol." · **6**: Kelimeler aynı, anlam tam tersi. · **A**: TDK'ye göre sıralı cümleleri ayırmak için virgül kullanılır. |
| 0:55 | internet (22,8) | Komşu ve Yaşlı örnek kartları, TDK kartı | **7**: Sosyal medyada her gün binlerce cümle yanlış virgülle paylaşılıyor. · **B**: Virgül yoksa biri komşunun kızına seslenmiş. Virgül gelince seslenen komşu oluyor. · **8**: Virgül, cümlede kimin ne yaptığını belirler. · **C**: "Yaşlı, adama baktı." Burada da bakan kişi yaşlı. |
| 1:18 | test (19,6) | "Anne babam geldi." Soru, 3-2-1, yanlış kart, virgül düşer, doğru kart, TDK kartı | **12**: Sence bu cümlede virgül nereye gelmeli? · **13**: Virgül olmazsa annem de babam da gelmiş oluyor. · **D**: Virgülle ise anneme sesleniyorum. · **14**: Seslendiğimiz kişiden sonra virgül konur. Tıpkı benim mesajımdaki gibi. |
| 1:36 | baris (14,5) | Buzdolabı notu (el yazısı), sonra Babam gruba döner (gerçek kayıt) | **9**: Ertesi sabah buzdolabında bu not vardı. |
| 1:50 | cumle (9) | Final cümlesi satır satır | **10**: Bir virgül bir aileyi küstürür de barıştırır da. · **11**: Göndermeden önce bir kez daha oku. |
| 1:59 | kaynakca (8) | Kaynakça + Hazırlayan + Seslendiren | yok |

Sahnelerin sırası şöyle: kanca → grup → ders → internet → **test → barış** → cümle → kaynakça. Dosya numaraları (Sahne4, Sahne5) bu sırayla uyuşmuyor, karıştırma.

**Zamanlama kuralı:** Altyazıların `bas` ve `bit` değerleri ile `Video.tsx` içindeki `ANLATIM` listesi (müziğin kısıldığı aralıklar) **birlikte** güncellenmeli. Bir sesin süresi değişirse ikisine de bak, yoksa sesler üst üste biner ya da müzik yanlış yerde kısılır.

**Ekranla senkron:**
- **İnternet sahnesi:** Virgülün düştüğü an (`virgulZamani`) seslendirmeyle eşleşiyor. B'deki "virgül gelince" sözü 9,1 sn'de, C'de ise virgül "baktı" kelimesi bittikten sonra düşüyor (16,45 sn).
- **Test sahnesi:** Virgül (`DUS = 9.5`), "virgül olmazsa…" anlatımı **bittikten sonra** düşer.

---

## 5. Ses işleme

### Numara eşlemesi (önemli)
Öğrencinin kayıt numaraları (`ham_ses/` klasörü) ile videodaki dosya numaraları (`public/anlatim/` klasörü) **farklı**:

| ham_ses | anlatim | | ham_ses | anlatim |
|---|---|---|---|---|
| 1 | 3 | | 10 | 12 |
| 2 | 1 | | 11 | 14 |
| 3 | 2 | | 12 | 9 |
| 4–8 | 4–8 (aynı) | | 13 | 10 |
| 9 | 13 | | 14 | 11 |

**Uyarı:** Öğrencinin son 14'lü gönderisinde 9 ve 10 yer değiştirmişti. "Virgül olmazsa…" kaydı o gönderide `10.m4a` adıyla gelmişti. Artık `ham_ses/9.m4a` doğru kayıt ("Virgül olmazsa…"). `ham_ses/10.m4a` yeniden okunan "Sence…". `ham_ses/10_eski_sence.m4a` ise kullanılmayan eski bir "Sence…" kaydı. Bir kaydın içeriğinden şüphelenirsen, MFCC ve DTW ile bilinen bir kayıtla karşılaştırarak kontrol et.
| A, B, C, D | A, B, C, D | | | |

Eşleme `araclar/ses_isle.py` içindeki `HARITA` sözlüğünde tanımlı.

### Kullanım
```bash
cd dilimiz-video/yarisma/baban-gibi
mkdir -p /tmp/cikti
python3 -I araclar/ses_isle.py ham_ses /tmp/cikti 1 2 3 4 5 6 7 8 9 10 11 12 13 14 A B C D
# Sonra ince ayar (seviye eşitleme, elle yapıldı):
#   9.wav +3.3 dB, 3.wav +0.8 dB, 11.wav +0.8 dB  →  volume=XdB,alimiter=limit=0.89:level=false
cp /tmp/cikti/*.wav public/anlatim/
```

**Betik ne yapıyor:**
1. Konuşma parçalarını buluyor. Aralardaki nefes ve tıkırtıları **-24 dB** kısıyor; tamamen silmiyor, yoksa ses doğal durmuyor.
2. Kayıt başındaki ve sonundaki sessizliği, tıkırtıları kesiyor.
3. Uzun durakları dosyaya özel bir üst sınıra kadar kısaltıyor:
   - B: 0,3 sn
   - 3'teki "Ama o gün…" durağı ve 5'teki dramatik durak bilerek korunuyor.
4. C'ye **hiçbir durak eklenmiyor**, kayıt kesintisiz kullanılıyor. 1,25 sn ve 1,46 sn'ye durak eklemek iki kez denendi, ikisinde de kelime bölündü ("Yaş… şlı", sonra "adama"). Kelimelerin içine durak ekleme.
5. ffmpeg zinciri:
   - hafif gürültü azaltma (`afftdn nr=6`)
   - S ve Ş yumuşatma (`deesser`)
   - tokluk için 170 Hz'de +1,5 dB, boğukluğu azaltmak için 420 Hz'de -1 dB
   - **ton eşitleme:** 4 numaralı kaydın spektrumuna göre ±3 dB'lik eşleştirme EQ'su
   - hafif kompresör
   - iki geçişli `loudnorm` ile -16 LUFS, ardından limitleyici

**Dikkat:** Sesi yapay zekâ modelleriyle dinleten değerlendiriciler (ChatGPT) **ağır gürültü temizliği yapılmamasını ve sesin hızlandırılmamasını** söyledi. Ses hiçbir zaman hızlandırılmadı, böyle kalsın.

**Kayıt ipuçları (öğrenciye verilen):**
- Küçük, eşyalı bir oda seç, fanı ve klimayı kapat.
- Telefonu ağızdan bir karış uzakta, hafif yandan tut.
- Kayıttan önce ve sonra 2 sn sus.
- Her repliği 2 kez oku.
- 4 numaralı kaydın tonu referans.

---

## 6. Diğer araçlar (`baban-gibi/araclar/`)

- **`edebiyat.py`, `edebiyat_uygula.py`:** Gerçek ekran kaydındaki "Türkçe 5!" yazısını "Edebiyat 90!" yapan yama (OpenCV).
  - Her karede balonu arıyor (şablon eşleme), balonu 71 px sola genişletiyor ve yeni yazıyı Inter-600 fontuyla yazıyor.
  - Sonuç `public/hazir/grup_gercek.mp4` dosyasında: 886 karenin 550'si yamalı, yama 18–567. kareler arasında.
  - Yamasız orijinal kayıt depoda yok.
- **`edebiyat_uygula.py` kullanımı:** `python3 araclar/edebiyat_uygula.py <referans_kare.png> <giris.mp4> <cikis.mp4>`
- **`profil_bulanik.py`:** Ekran kaydındaki yuvarlak profil fotoğraflarını bulup sadece onları bulanıklaştırıyor. Öğrencinin isteği: sansür **sadece profillere** uygulanacak.
- **`sizinti.py`, `sizinti2.py`:** Bulanıklaştırmadan sonra net profil fotoğrafı kalan kareleri buluyor.
- **`sesler.py`:** Kısa efekt seslerini sıfırdan üretiyor (telif yok). `public/sesler/` içindeki seslerin bir kısmı buradan geliyor. Kaynakçada efektler için "Kenney (kenney.nl), CC0" yazıyor. Yeni bir efekt eklenirse kaynağı kaynakçayla uyumlu olmalı.
- **`cikis_sesi.py`:** 0:26'daki gruptan çıkış sesini (`public/sesler/cikis.wav`) üretiyor. Yumuşak, inen iki nota kullanıyor; eski "sistem" sesi komik bulunduğu için değiştirildi.
- **`muzik.py`:** Eski, sıfırdan müzik üreten araç. **Artık kullanılmıyor**, videodaki müzik Kevin MacLeod'un.

---

## 7. Render

```bash
cd dilimiz-video/yarisma/baban-gibi
npm install
# bulut ortamında proxy için: export NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt
npx tsc --noEmit                                   # tip kontrolü
npx remotion still Sahne5-Test /tmp/t.jpg --frame=400 --scale=0.33   # tek kare kontrol (60 fps kare numarası)
npx remotion render BabanGibi out/baban_gibi.mp4 --crf=15
# son adım: ses tepelerini sınırla (görüntüye dokunmaz)
cd .. && ffmpeg -y -i baban-gibi/out/baban_gibi.mp4 -c:v copy \
  -af "alimiter=limit=0.84:attack=2:release=50:level=false" -c:a aac -b:a 320k \
  -movflags +faststart baban_gibi_final.mp4
```

- **Render süresi:** 4 çekirdekli bulut makinesinde yaklaşık 13 dakika. Öğrencinin bilgisayarında (Ryzen 5 5600X, RX 6700 XT) yaklaşık 4–6 dakika sürmesi bekleniyor.
- **Kontrol:** Her render'dan sonra şunlara bak:
  - `ffprobe` ile süre 120 sn'nin üstünde mi, çözünürlük 1080×1920 ve kare hızı 60 mı?
  - `ebur128` ile ses seviyesi yaklaşık -15 LUFS mı, tepe -1,5 dB'nin altında mı?
  - 2 saniyede bir kare alıp oluşturduğun özet görselde yazılar üst üste biniyor mu?

**Kod notu:** Sahneler 30 fps birimiyle yazılmış (`useKare()`, `TEMEL = 30`). Gerçek kare gereken her yerde (Sequence `from`, `durationInFrames`, `trimBefore`) değer `useOran()` ile çarpılıyor. Yeni kod eklerken bu düzene uy.

---

## 8. Geri bildirim geçmişi (özet)

- **Öğretmen:**
  - Logo kaldırılsın, isim sadece kaynakçada olsun.
  - Test örnekleri değişsin.
  - 9:16 ve 1080×1920 olsun, kaynakça şart.
  - Değiştirilen yerde ses "tuhaf" geliyordu, yeni kayıtla düzeldi.
  - "Türkçe 5" yerine "Edebiyat 90" olsun.
  - "Ses dışında her şey güzel."
- **ChatGPT değerlendirmeleri** (öğrenci aracılığıyla; bu ortamda OpenAI erişimi yok ve Codex ses dinleyemiyor):
  - Efektler duyguyu bozuyordu, barıştan sonrası temizlendi.
  - 0:50 ve 1:01–1:13 arasında uzun sessizlik vardı, A, B ve C replikleriyle dolduruldu.
  - "…adam ol oluyor" kulağa garip geliyordu, 5'in metni değişti.
  - "Virgül olmazsa" anlatılırken ekranda virgül görünüyordu, düzeltildi.
  - 8'de "yapacağını" okunmuştu, doğru metinle ("yaptığını") yeniden kaydedildi.
  - Son değerlendirme: genel 8/10. Ses tokluğu 8,5, kurgu ritmi 7 (bu değerlendirme ritim düzeltmesinden önce yapıldı).
- **Kabul edilmeyen öneriler:** 0:29, 1:40 ve kaynakçada kısaltma önerildi, yapılmadı. Sebep 120 sn alt sınırı. Boşluklar kesilmedi, sesle dolduruldu.

---

## 9. Açık işler

1. **Öğrenci finali kulaklıkla dinlemedi.** Özellikle iki yeri dinlesin:
   - C'deki "Yaşlı, adama baktı." (yaklaşık 1:11, artık kesintisiz)
   - Ton eşitlemesinin doğal olup olmadığı
2. **TDK kural metinleri** (doğru adres: yazim.tdk.gov.tr/content/09-noktalama-isaretleri.html). Devralan yapay zekâ 2026 kılavuzuyla karşılaştırdı: sıralı cümleler 2. madde, hitap 11. madde ile uyuşuyor. İnternet kartının metni 10. maddeye göre "Anlam karışıklığını önlemek için virgül kullanılır." olarak değiştirildi. Kaynakçadaki adres de `yazim.tdk.gov.tr` olarak düzeltildi. Kartlardaki metinler:
   - "Sıralı cümleleri birbirinden ayırmak için virgül konur."
   - "Anlam karışıklığını önlemek için virgül kullanılır."
   - "Hitap için kullanılan kelimelerden sonra virgül konur."
3. **Buzdolabı notu şu an dijital el yazısı.** Anneannenin gerçek not fotoğrafı gelirse `Sahne4Baris.tsx` içinde `<Not fotograf="foto/not.jpg" />` kullanılabilir.
4. **Veli izin formları** (EK-3/4/5) doldurulup imzalanmalı.
5. **Teslim:** Okul, videoyu 8 Ocak 2027'ye kadar ilçeye teslim edecek.

---

## 10. Çalışma kuralları (önceki yapay zekânın uyduğu)

- **Kontrol:** Videoyu teslim etmeden önce kare kare kontrol et: özet görsel, kritik anlardan tek kareler, ses seviyeleri. Sesler kaymasın, yazılar üst üste binmesin.
- **Git:** Her değişikliği commit edip `claude/trusting-brown-cvmz2k` dalına push et.
- **Gizlilik:** Öğrencinin kişisel bilgilerini (e-posta vb.) dış servislere gönderme.
- **Dürüstlük:** Sesi duyamıyorsan bunu söyle. Sadece ölçümle yorum yap, kulakla onayı öğrenciden ya da öğretmenden iste.
