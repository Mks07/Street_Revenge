# Street Revenge: Rise of the Dragons

Özgün 2D yandan kaydırmalı dövüş oyunu (beat 'em up). Saf HTML/CSS/JS, canvas; derleme yok, `index.html` çift tıklanınca açılır.
Kaynak istek: masaüstündeki "Oyun promptu yazma ... double dragon.pdf" (tür ve mekanikler; isim, karakter, görsel ve müzik **kopyalanmaz**).
Oyun içi yazılar İngilizce, kod yorumları ve belgeler Türkçe.

## Durum (2026-12-20)

Plan bitti (aşama 1-10): 8 bölüm (11 sahne kısmı), 10 sıradan düşman türü, 9 patron (BRUNO, RAZOR, IRONJACK, VIPER, BRUTUS,
SHADOW, DUKE + DASH, DOPPEL, VICTOR KANE), arazi ve tehlikeler, iki oyunculu ortak oyun, müzik (14 parça) ve hava efektleri, dokunmatik düğmeler (yalnız 1P),
menüler (karakter ve bölüm seçimi, alıştırma, ayarlar, puan tablosu, jenerik), zorluk, kayıt ve CONTINUE, görev başlıkları ve portreli konuşmalar.
Aşama 10: bölüm botu 8 bölümü 3 zorlukta bitirir; bulunan donma hataları düzeltildi, patronlar dengelendi (aşağıda "Denge"). Sırada Vercel linki.
Çevrim içi iki oyuncu (2026-12-20, kod ve testler hazır; GitHub: Mks07/Street_Revenge, Vercel ve Upstash kurulumu bekliyor): ev sahibi oyunu çalıştırır, katılan görüntüyü alır, tuşunu gönderir. `docs/CEVRIMICI.md`.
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
| `js/iskelet.js` | Eklemli piksel karakter, ~30 animasyon; 9x10 baş, animasyona göre yüz ifadesi (normal, kirp, kizgin, aci, baygin, mutlu); konuşma kutusu için ayrıntılı büst (`Iskelet.portre`) (`Iskelet`) |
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
| `js/cevrimici.js` | Çevrim içi: WebRTC bağlantısı, oda kodu, tuş gönderme, ekran ve ses akışı (`Cevrimici`); ağa çıkan tek oyun dosyası |
| `js/konusma.js` | Görev hedefleri, bölüm başı ve final konuşmaları; portreli konuşma kutusu (`Konusma`) |
| `js/menu.js` | Ana menü, karakter, zorluk, bölüm seçimi, ayarlar, kontroller, puan tablosu, isim girişi, konuşma ve jenerik ekranları (`Menu`); oyun.js bu ekranları `Menu.EKRAN` ile çağırır |
| `js/oyun.js` | Durum makinesi ve çizim sırası (`Oyun`) |
| `tests/calistir.sh`, `tests/test.js`, `tests/dusman-test.js`, `tests/bolum-bot.js` | Başsız Edge testi, bot oyuncu, ekran görüntüsü; düşman ve patron dengesi; 8 bölümü 3 zorlukta oynayan bot |
| `api/oda.js` | Vercel Function: çevrim içi oda kodu ve bağlantı bilgisi (tanıştırma); oyunun parçası değil |
| `tests/ag-test.js`, `tests/ag-sahte.js` | Ağ testi: sunucu kuralları (sahte Redis) ve aynı sayfada gerçek WebRTC bağlantısı |

## Kurallar

- ES module, `import`, `fetch`, CDN, dış yazı tipi, hazır görsel ya da ses dosyası yok. Her şey kodla çizilir ve üretilir.
  Tek istisna çevrim içi oyun: `js/cevrimici.js` (`/api/oda` ve WebRTC). Oyun onsuz, `file://` ile de çalışır.
- Karakterler, adlar, bölüm görselleri ve müzik özgündür; var olan hiçbir oyunun karakterine, sprite'ına ya da müziğine benzemez.
- Çizim yalnız tam sayı `fillRect` (Piksel yardımcıları): kenar yumuşatma yok. Mantıksal ekran 384x216.
- Mantık yalnız `Motor` adımıyla ilerler (deterministik test). Dünya koordinatı: ekranY = `Dunya.ZU + z - y`.
- İsabet hem x hem derinlik (z) hem yükseklik (y) denetler (`Savas.vurusKontrol`). Dost ateşi yok (takım).
- Yeni betik: `index.html` sırası + bu tablo.

## Test

`bash tests/calistir.sh test`: çıktıyı oku; `HATA` satırı olmamalı, sonda `SONUÇ: GEÇTİ`. Bot 1. bölümü oynar (süre, ölüm, puan yazar).
Görüntü: `bash tests/calistir.sh shot-baslik shot-oyna shot-kalabalik shot-tut shot-ozel shot-patron`;
Bölümler: `shot-b2 shot-b2t shot-b3 shot-b4 shot-b5 shot-b5g shot-b6 shot-b6a shot-b7 shot-b8 shot-final`.
Denge: `TEST_JS=tests/dusman-test.js bash tests/calistir.sh test` (bot her türe ve patrona karşı tek dövüşür; her dövüş 3 ayrı tohumla, ortalama ve en kötü süre/hasar).
Hasar kaynağı: `TEST_JS=tests/dusman-test.js TEST_ARG=iz=kane bash tests/calistir.sh test` (hangi hamle kaç kez vurdu, düşmana giden vuruşların sonucu).
Bölüm botu: `TEST_JS=tests/bolum-bot.js TEST_ARG="z=0" bash tests/calistir.sh test` (z: 0 EASY, 1 NORMAL, 2 HARD; b=1,2 bölüm seçer; s=1 başka tohum; iz=1 saniye saniye iz).
Bot çukur, blok ve tehlikeyi derinlik şeridiyle dolaşır, kasayı tekmeyle kırar, canı azalınca yiyecek alır, yüksekteki düşmana zıplar; süre, ölüm ve ölüm yerlerini yazar.
Bot takılırsa çıktıdaki "kaldığı yer" düşmanların durumunu da yazar: önce oyunda donan düşman var mı diye bakın (aşama 10 hataları böyle bulundu).
Müzik ölçümü (ses kartı gerekmez; sonuç konsolda): `TEST_JS=tests/muzik-olc.js bash tests/calistir.sh shot-x`, sonra
`msedge --headless=new --enable-logging=stderr --v=0 "file:///<TEST_OUT>/test.html#x"` çıktısında `MZ` satırları (tepe, ortalama, saniye saniye düzey).
Efekt görüntüleri: `shot-yagmur shot-ko shot-hits`.
Yüzler: `shot-yuzler shot-yuzler2 shot-yuzler3` (baş 3 kat; satırlarda normal, kızgın, acı, mutlu), portreler: `shot-portreler shot-portreler2` (bütün karakterler; iki karakterin bütün ifadeleri).
Yüz ifadesi `Iskelet.poz`un döndürdüğü `yz` alanındadır (animasyon adından, `IFADE` tablosu); yeni animasyon tabloda yoksa "kizgin" sayılır. Konuşma satırında `k.yz` ifade verir.
Menü görüntüleri: `shot-menu shot-karakter shot-zorluk shot-secim shot-ayarlar shot-kontroller shot-gorev shot-konusma shot-konusma2 shot-egitim shot-duraklat shot-skorlar shot-isim shot-jenerik shot-jenerik2`.
Ağ: `bash tests/calistir.sh ag` (sonuç `SRAG` satırları); ekranlar `shot-online shot-oda shot-katil shot-baglan shot-onlinemenu shot-misafir`. Ayrıntı `docs/CEVRIMICI.md`.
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

Başlık → ana menü (1 PLAYER, 2 PLAYERS, ONLINE, CONTINUE, STAGE SELECT, TRAINING, RANKING, OPTIONS, CREDITS) → karakter (iki oyuncu aynı kardeşi seçemez)
→ zorluk (EASY 5 hak, NORMAL, HARD; `Kayit.ZORLUK` → `Savas.Z`) → görev ekranı (MISSION, OBJECTIVE) → portreli konuşma (Enter atlar, J ilerler) → oyun.
Bölüm bitince sonraki bölüm açılır ve CONTINUE oraya yazılır; oyun bitince (GAME OVER) CONTINUE o bölümden sürer. Puan tabloya girerse 3 harfli isim.
8. bölümden sonra: final konuşması → THE END → jenerik → puan tablosu. Duraklat: RESUME / QUIT TO MENU.
Alıştırma: 1. bölüm sokağı, süre ve dalga yok, can tükenmez; Enter sıradaki düşman türünü getirir (`Oyun.egitimBaslat`).
Ayarlar: zorluk, müzik ve efekt sesi (0-10), kan, kontroller, kaydı silme (iki basış).
ONLINE (yalnız web adresinden): HOST GAME → oda kodu → 2P bağlanınca ana menü ("START ONLINE GAME"); JOIN GAME → 4 harf → ev sahibinin ekranı (`docs/CEVRIMICI.md`).

## Denge (aşama 10)

Zorluk tablosu `Kayit.ZORLUK`: hak, alınan/verilen hasar, aynı anda saldıran, düşman hızı, bekleme ve bölüm süresi çarpanı (`sure`: EASY 1,1, HARD 1,12).
Düşman türüne özel hasar çarpanı: `Dusman.TIP[ad].hasarCarp` (`Savas` `hasarAl`). DOPPEL oyuncunun hızlı hamlelerini kullanır: serilerin yarısında kısa hazırlık
(`dHazir`), hep sonda nefes (`dNefes`); KANE ve öfkeli DASH serilerinden sonra da `dNefes` gelir (karşılık fırsatı). Öfke türevi (`ofkeli`): hasar x1,15, süre x0,92.
Bot ölümü hedefi (99 hakla, zayıf bot): EASY en çok 6, NORMAL 10, HARD 14; süre hiçbir zorlukta bitmemeli. Değişiklikten sonra üç zorluğu ve `s=1` ile başka tohumu çalıştırın.
Aşama 10'da bulunan hatalar (testleri `hataTestleri`): zemine 0,01 yakın aşağı hızla kalan düşen düşman donuyordu; kenara dayanan çukur z = 0 şeridini kapsamıyordu;
düşman çukur kıyısında iki eksende birden durup takılıyordu; düşen düşman derinlikte kayıyordu.
