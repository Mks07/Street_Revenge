# Street Revenge: Rise of the Dragons

Özgün 2D yandan kaydırmalı dövüş oyunu (beat 'em up). Saf HTML/CSS/JS, canvas; derleme yok, `index.html` çift tıklanınca açılır.
Kaynak istek: masaüstündeki "Oyun promptu yazma ... double dragon.pdf" (tür ve mekanikler; isim, karakter, görsel ve müzik **kopyalanmaz**).
Oyun içi yazılar İngilizce, kod yorumları ve belgeler Türkçe.

## Durum (2026-12-20)

Aşama 1-9 bitti: 8 bölüm (11 sahne kısmı), 10 sıradan düşman türü, 9 patron (BRUNO, RAZOR, IRONJACK, VIPER, BRUTUS,
SHADOW, DUKE + DASH, DOPPEL, VICTOR KANE), arazi ve tehlikeler, iki oyunculu ortak oyun, müzik (14 parça) ve hava efektleri, dokunmatik düğmeler (yalnız 1P),
menüler (karakter ve bölüm seçimi, alıştırma, ayarlar, puan tablosu, jenerik), zorluk, kayıt ve CONTINUE, görev başlıkları ve portreli konuşmalar.
Kalan plan: 10 denge, zorluk ve bütün bölümlerin bot testi. Her aşamadan sonra kullanıcı onayı.
Vercel linki en sonda konuşulacak.
Kullanıcı kararı (2026-12-20): tür örneği videosundan şu mekanik fikirlerin hepsi alınacak (bölüm, hikâye ve görünüş kopyalanmadan):
katlı bölümler (merdiven, balkon, platform), tehlikeler (çukur/su, diken, dişli, kapanan kapı, hareketli platform), hareketli sahneler
(tren, gemi güvertesi, asansör, çatıda helikopter), karanlık bölüm (yanıp sönen ışık), kapıdan çıkan düşmanlar, portreli konuşma ekranları
ve görev başlıkları, güçlenerek dönen patron türü + hızlı gölge düşman + son patrondan önce oyuncunun gölge kopyası, başta zorluk seçimi.
Çoğu 6. aşamaya, konuşma ekranları 9. aşamaya girer. Kan az: yalnız ağır vuruşta birkaç damla (`Dunya.kan`).

## Dosyalar (betik sırası budur)

| Dosya | Sorumluluk |
|---|---|
| `js/motor.js` | Sabit adımlı döngü (1/60), ölçek, girdi: klavye + gamepad + sanal tuş (`Motor`, `Girdi`) |
| `js/piksel.js` | Keskin piksel çizimi, 5x7 yazı, tohumlu rastgele, renk tonu (`Piksel`) |
| `js/ses.js` | WebAudio ses efektleri (`Ses`) |
| `js/muzik.js` | Kodla üretilen özgün müzik: başlık, 8 bölüm, patron, son patron, bölüm sonu, oyun sonu, final; M tuşu açar/kapatır (`Muzik`) |
| `js/dokunma.js` | Telefon: sanal çubuk, A, B, zıpla, A+B, duraklat; dik ekranda "çevir" uyarısı (`Dokunma`) |
| `js/dunya.js` | x/z/y koordinatı, kamera ve kilit, sarsıntı, vuruş donması, parçacık, kan (`Dunya`) |
| `js/arazi.js` | Yükselti, çukur, merdiven, tehlike (pres, bant, dişli, diken, ateş), kapı, karanlık, rüzgâr (`Arazi`) |
| `js/iskelet.js` | Eklemli piksel karakter, ~30 animasyon (`Iskelet`) |
| `js/savas.js` | Hareket tablosu, ortak dövüşçü, isabet, yakalama, fırlatma (`Savas`, `Savasci`) |
| `js/oyuncu.js` | Karakterler (ALEX, DANIEL), girdi -> hareket, kombo, özel (`Oyuncu`, `KARAKTERLER`) |
| `js/dusmanlar.js` | Düşman türleri (RAT, SPIKE, BRICK), patron BRUNO, yapay zekâ (`Dusman`) |
| `js/esya-ciz.js` | Silah, yiyecek, kırılabilir nesne, mermi ve HUD simgesi çizimi (`EsyaCiz`) |
| `js/esyalar.js` | Silah dayanıklılığı, alma, fırlatma, kırılan nesne ve içeriği, ağır nesne taşıma (`Esyalar`) |
| `js/dusman-tipleri.js` | 7 yeni düşman türü ve 8 patron; `Dusman.TIP` kancalarıyla (`DusmanTipleri`) |
| `js/arka.js` | Bölüm arka planı, paralaks katmanlar (`Arka`) |
| `js/arka-2-4.js`, `js/arka-5-6.js`, `js/arka-6-8.js` | Bölüm 2-8 sahneleri: metro, tren, fabrika, kulüp, liman, gemi, kule, asansör, üs, çatı (`Arka.SAHNE`) |
| `js/hava.js` | Ön plan hava efektleri (yağmur, şimşek, kıvılcım, sis, serpinti, toz) ve ekran parlaması; yalnız görsel (`Hava`) |
| `js/bolumler.js` | Bölüm verisi, dalgalar, kamera kilidi (`Bolumler`) |
| `js/hud.js` | Can, puan, süre, düşman ve patron çubuğu (`Hud`) |
| `js/kayit.js` | Tarayıcı kaydı (localStorage "sr-kayit"): açılan bölümler, CONTINUE, puan tablosu, ayarlar; zorluk tablosu ve uygulanması (`Kayit`) |
| `js/konusma.js` | Görev hedefleri, bölüm başı ve final konuşmaları; portreli konuşma kutusu (`Konusma`) |
| `js/menu.js` | Ana menü, karakter, zorluk, bölüm seçimi, ayarlar, kontroller, puan tablosu, isim girişi, konuşma ve jenerik ekranları (`Menu`); oyun.js bu ekranları `Menu.EKRAN` ile çağırır |
| `js/oyun.js` | Durum makinesi ve çizim sırası (`Oyun`) |
| `tests/calistir.sh`, `tests/test.js`, `tests/dusman-test.js` | Başsız Edge testi, bot oyuncu, ekran görüntüsü; düşman ve patron dengesi |

## Kurallar

- ES module, `import`, `fetch`, CDN, dış yazı tipi, hazır görsel ya da ses dosyası yok. Her şey kodla çizilir ve üretilir.
- Karakterler, adlar, bölüm görselleri ve müzik özgündür; var olan hiçbir oyunun karakterine, sprite'ına ya da müziğine benzemez.
- Çizim yalnız tam sayı `fillRect` (Piksel yardımcıları): kenar yumuşatma yok. Mantıksal ekran 384x216.
- Mantık yalnız `Motor` adımıyla ilerler (deterministik test). Dünya koordinatı: ekranY = `Dunya.ZU + z - y`.
- İsabet hem x hem derinlik (z) hem yükseklik (y) denetler (`Savas.vurusKontrol`). Dost ateşi yok (takım).
- Yeni betik: `index.html` sırası + bu tablo.

## Test

`bash tests/calistir.sh test`: çıktıyı oku; `HATA` satırı olmamalı, sonda `SONUÇ: GEÇTİ`. Bot 1. bölümü oynar (süre, ölüm, puan yazar).
Görüntü: `bash tests/calistir.sh shot-baslik shot-oyna shot-kalabalik shot-tut shot-ozel shot-patron`;
Bölümler: `shot-b2 shot-b2t shot-b3 shot-b4 shot-b5 shot-b5g shot-b6 shot-b6a shot-b7 shot-b8 shot-final`.
Denge: `TEST_JS=tests/dusman-test.js bash tests/calistir.sh test` (tohumlu; bot her türe ve patrona karşı tek dövüşür, süre ve aldığı hasarı yazar).
Müzik ölçümü (ses kartı gerekmez; sonuç konsolda): `TEST_JS=tests/muzik-olc.js bash tests/calistir.sh shot-x`, sonra
`msedge --headless=new --enable-logging=stderr --v=0 "file:///<TEST_OUT>/test.html#x"` çıktısında `MZ` satırları (tepe, ortalama, saniye saniye düzey).
Efekt görüntüleri: `shot-yagmur shot-ko shot-hits`.
Menü görüntüleri: `shot-menu shot-karakter shot-zorluk shot-secim shot-ayarlar shot-kontroller shot-gorev shot-konusma shot-konusma2 shot-egitim shot-duraklat shot-skorlar shot-isim shot-jenerik shot-jenerik2`.
Testler başta `Kayit.sifirla()` çağırır: profil klasörü kalıcıdır, eski kayıt sonucu değiştirmesin.
telefon: `WS=844,390 bash tests/calistir.sh shot-dokunma`. Çıktılar `%TEMP%\street-revenge-test`.

## Kontroller

1P: WASD yürü (çift dokunuş koş), J yumruk, K tekme, L zıpla, J+K özel (can yer), P duraklat. Geri + saldırı arkaya vurur.
Seriler: J,J,K ve J,J,J,K (bitirici). Sersem rakibe yürü: yakala; J diz, K fırlat (geri basılıysa arkaya).
Yakalanınca tuşlara art arda bas.
M müziği açar/kapatır (tarayıcıda hatırlanır). Patron yenilince kısa ağır çekim ve "K.O.!" (`D.yavas`, `Oyun.koYazi`); 1,4 sn içindeki isabetler "N HITS!" sayar.
Önündeki eşyayı J ile al: yiyecek can, para puan verir; kasa ve varil kaldırılır, J ya da K ile fırlatılır.
Silahla J vurur (iki vuruşluk seri), K silahı fırlatır. Her isabet dayanıklılığı azaltır (HUD'da noktalar), biterse silah kırılır.
Yere düşen silahını bırakır. Düşmanlar yerdeki silahı alır, bıçaklı düşman uzaktan fırlatır.
Görüntü sahneleri ayrıca: `shot-silah shot-tasi`. 2P: yön tuşları + Num1 yumruk, Num2 tekme, Num3 zıpla, Num Enter START. Başlıkta 2P START menüyü 2 PLAYERS seçili açar; oyun sırasında 2P START
(ya da Num1) ile öteki kardeş olarak katılır, hakkı biten oyuncu öteki oyundayken START ile zorluğun hakkıyla döner (puanı sıfırlanır). Dost ateşi yok (takım).
Kamera en gerideki oyuncuyu ekrandan atmaz (`Dunya.kamera`). İki oyuncuda aynı anda 3 düşman saldırır (`Dusman.jetonMaks`), düşman canı %20, patron canı %40 fazla
(`Bolumler` `dogur`). Gamepad: 1. kol 1P, 2. kol 2P. Görüntü: `shot-iki shot-iki2 shot-temiz2`.

## Menü akışı

Başlık → ana menü (1 PLAYER, 2 PLAYERS, CONTINUE, STAGE SELECT, TRAINING, RANKING, OPTIONS, CREDITS) → karakter (iki oyuncu aynı kardeşi seçemez)
→ zorluk (EASY 5 hak, NORMAL, HARD; `Kayit.ZORLUK` → `Savas.Z`) → görev ekranı (MISSION, OBJECTIVE) → portreli konuşma (Enter atlar, J ilerler) → oyun.
Bölüm bitince sonraki bölüm açılır ve CONTINUE oraya yazılır; oyun bitince (GAME OVER) CONTINUE o bölümden sürer. Puan tabloya girerse 3 harfli isim.
8. bölümden sonra: final konuşması → THE END → jenerik → puan tablosu. Duraklat: RESUME / QUIT TO MENU.
Alıştırma: 1. bölüm sokağı, süre ve dalga yok, can tükenmez; Enter sıradaki düşman türünü getirir (`Oyun.egitimBaslat`).
Ayarlar: zorluk, müzik ve efekt sesi (0-10), kan, kontroller, kaydı silme (iki basış).
