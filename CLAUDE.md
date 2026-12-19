# Street Revenge: Rise of the Dragons

Özgün 2D yandan kaydırmalı dövüş oyunu (beat 'em up). Saf HTML/CSS/JS, canvas; derleme yok, `index.html` çift tıklanınca açılır.
Kaynak istek: masaüstündeki "Oyun promptu yazma ... double dragon.pdf" (tür ve mekanikler; isim, karakter, görsel ve müzik **kopyalanmaz**).
Oyun içi yazılar İngilizce, kod yorumları ve belgeler Türkçe.

## Durum (2026-12-20)

Demo: aşama 1-5 + 1. bölüm (DARK STREETS, patron BRUNO) + dokunmatik düğmeler. Kalan plan sırası:
6 sekiz bölüm ve patron, 7 iki oyuncu, 8 grafik cilası ve müzik, 9 menüler ve kayıt, 10 denge, zorluk ve testler. Her aşamadan sonra kullanıcı onayı.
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
| `js/dokunma.js` | Telefon: sanal çubuk, A, B, zıpla, A+B, duraklat; dik ekranda "çevir" uyarısı (`Dokunma`) |
| `js/dunya.js` | x/z/y koordinatı, kamera ve kilit, sarsıntı, vuruş donması, parçacık, kan (`Dunya`) |
| `js/iskelet.js` | Eklemli piksel karakter, ~30 animasyon (`Iskelet`) |
| `js/savas.js` | Hareket tablosu, ortak dövüşçü, isabet, yakalama, fırlatma (`Savas`, `Savasci`) |
| `js/oyuncu.js` | Karakterler (ALEX, DANIEL), girdi -> hareket, kombo, özel (`Oyuncu`, `KARAKTERLER`) |
| `js/dusmanlar.js` | Düşman türleri (RAT, SPIKE, BRICK), patron BRUNO, yapay zekâ (`Dusman`) |
| `js/esya-ciz.js` | Silah, yiyecek, kırılabilir nesne, mermi ve HUD simgesi çizimi (`EsyaCiz`) |
| `js/esyalar.js` | Silah dayanıklılığı, alma, fırlatma, kırılan nesne ve içeriği, ağır nesne taşıma (`Esyalar`) |
| `js/arka.js` | Bölüm arka planı, paralaks katmanlar (`Arka`) |
| `js/bolumler.js` | Bölüm verisi, dalgalar, kamera kilidi (`Bolumler`) |
| `js/hud.js` | Can, puan, süre, düşman ve patron çubuğu (`Hud`) |
| `js/oyun.js` | Durum makinesi ve çizim sırası (`Oyun`) |
| `tests/calistir.sh`, `tests/test.js` | Başsız Edge testi, bot oyuncu, ekran görüntüsü |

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
telefon: `WS=844,390 bash tests/calistir.sh shot-dokunma`. Çıktılar `%TEMP%\street-revenge-test`.

## Kontroller

1P: WASD yürü (çift dokunuş koş), J yumruk, K tekme, L zıpla, J+K özel (can yer), P duraklat. Geri + saldırı arkaya vurur.
Seriler: J,J,K ve J,J,J,K (bitirici). Sersem rakibe yürü: yakala; J diz, K fırlat (geri basılıysa arkaya).
Yakalanınca tuşlara art arda bas.
Önündeki eşyayı J ile al: yiyecek can, para puan verir; kasa ve varil kaldırılır, J ya da K ile fırlatılır.
Silahla J vurur (iki vuruşluk seri), K silahı fırlatır. Her isabet dayanıklılığı azaltır (HUD'da noktalar), biterse silah kırılır.
Yere düşen silahını bırakır. Düşmanlar yerdeki silahı alır, bıçaklı düşman uzaktan fırlatır.
Görüntü sahneleri ayrıca: `shot-silah shot-tasi`. 2P (aşama 7): yön tuşları + Num1/2/3. Gamepad desteklenir.
