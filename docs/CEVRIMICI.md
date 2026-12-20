# Çevrim içi iki oyuncu

İki ayrı cihazdan birlikte oynamak. Ücretsiz: oyun verisi sunucudan geçmez, iki tarayıcı WebRTC ile doğrudan bağlanır.

## Yöntem: ev sahibi

- **Ev sahibi** (HOST GAME) oyunun tek gerçek kopyasını çalıştırır ve 1P'dir. Kendi tarafında gecikme yoktur.
- **Katılan** (JOIN GAME) yalnız tuşlarını gönderir, ev sahibinin tuvalini (384x216) ve sesini (efekt + müzik, `Ses.cikis()` sıkıştırıcı çıkışı)
  canlı görüntü olarak alır, kendi tuvaline keskin pikselle çizer.
- Katılanın tuşları ev sahibinde 2P'dir: `Girdi.uzak(1, basili, basilanlar)`. İki adım arasında basılıp bırakılan tuş `uzakBas` ile bir adım sayılır.
- Ev sahibi bağlıyken ana menüde "START ONLINE GAME" ve "LEAVE ONLINE" görünür; karakter seçiminde 2P hep vardır (`karakterAc`).
  Katılan ekranı görerek seçimini kendi tuşlarıyla yapar.
- Katılan P (duraklat) tuşunu 1,5 sn basılı tutarak çıkar; kısa basış ev sahibinin oyununu duraklatır.

## Gecikmeyi düşüren ayarlar

- **Tuşlar ayrı hızlı kanaldan** ("g": sırasız, yeniden göndermesiz). Paket `{s, d, c}`: `s` değişiklik sırası (geç gelen eski paket atılır),
  `d` basılı tuş maskesi, `c` her tuşun basış sayacı (0-255). Kaybolan paket beklenmez: değişmese de 50 ms'de bir bütün durum gider,
  sayaç artmışsa arada basış vardır (`Cevrimici.tusAl`).
- **Görüntü kare kare**: `captureStream(0)` + her yeni oyun karesinden sonra `requestFrame` (`Motor.sonra` kancası; adım yoksa kare gitmez).
  `requestFrame` olmayan tarayıcıda `captureStream(60)`. İz `contentHint = "motion"`, kodlayıcı `maintain-framerate` (ağ zorlanınca takılma yerine bir an bulanıklık).
- **Katılan görüntüyü bekletmez**: alıcıda `playoutDelayHint = 0`, `jitterBufferTarget = 0` (ses 20 ms).
- **Ses ayrı akışta**: görüntü, sesle eşlenmek için beklemez. Katılanda görüntü sessiz `<video>`, ses ayrı `<audio>`.

## Gecikme ölçümü (DELAY)

Ev sahibi ekranın sol alt köşesine son tuş paketinin sırasını (6 bit) 3x3 piksellik siyah / beyaz karelerle çizer (`Cevrimici.isaretCiz`;
baş kare beyaz, son kare siyah). Katılan gelen görüntüde okur (`isaretOku`); paketi gönderdiği an ile numaranın ekranına geldiği an arası gerçek
gecikmedir (tuş + oyun adımı + kodlama + ağ + çözme). Son 8 ölçümün ortalaması saniyede bir ev sahibine gider. Ev sahibinin ekranında
"PING x  DELAY y MS" (oyun içinde sağ altta, menüde üstte); görüntüyle katılana da gider. DELAY yalnız katılan tuşa bastıkça ölçülür.

## Sınırlar

- Ev sahibinin sekmesi önde ve açık kalmalı: arka plandaki sekmede `requestAnimationFrame` durur, oyun ve görüntü donar.
- Yalnız web adresinden (http/https) çalışır; `file://` açılışta ONLINE ekranı uyarı gösterir. Oyunun geri kalanı ağsız çalışır.
- Okul ve şirket ağları WebRTC'yi engelleyebilir. TURN sunucusu tanımlıysa bağlantı onun üstünden geçer (aşağıda).

## Tanıştırma sunucusu: `api/oda.js`

Vercel Function, POST `/api/oda`. Upstash Redis REST (Vercel Marketplace). Ortam değişkeni adları `*_REST_API_URL/_TOKEN`
ya da `*_REDIS_REST_URL/_TOKEN` kendiliğinden bulunur; Kelime Koşusu'nun deposu paylaşılabilir (anahtarlar `sr:` önekli).

| op | Gövde | Yanıt |
|---|---|---|
| `ice` | - | `iceServers`: Google STUN, varsa TURN |
| `kur` | `teklif` (SDP) | `kod`: 4 harf, I ve O yok; oda 10 dakika yaşar |
| `katil` | `kod` | `teklif`; 404 `oda-yok`, 409 `dolu` |
| `cevap` | `kod`, `cevap` | yalnız ilk katılan; sonra 409 `dolu` |
| `bekle` | `kod` | `cevap` ya da null (ev sahibi 1,5 sn'de bir sorar) |
| `kapat` | `kod` | oda silinir |

Korumalar: IP başına dakikada 40 istek (429), SDP `v=0` ile başlamalı ve en çok 16000 karakter, gövde en çok 20000.
ICE adayları ayrı gönderilmez: teklif ve cevap toplama bittikten sonra (en çok 3 sn) tek parça gider.

TURN (isteğe bağlı, Vercel ortam değişkeni; dosyaya yazılmaz):
- Cloudflare: `CF_TURN_KEY_ID`, `CF_TURN_API_TOKEN` (her istekte kısa ömürlü kimlik üretilir).
- Ya da sabit sunucu: `TURN_URLS` (virgüllü), `TURN_USERNAME`, `TURN_CREDENTIAL`.

## İstemci: `js/cevrimici.js`

`Cevrimici.Baglanti(rol, sinyal)` tek bağlantı; test aynı sayfada iki tane kurar. Durumlar: hazirlaniyor, bekliyor (ev sahibi kodu
gösterir), baglaniyor, bagli, koptu, hata, kapali. Veri kanalı "sr" iletileri: `p`/`q`/`r` ping, `l` ölçülen gecikme, `x` ayrılma; "g" kanalı: `g` tuşlar.
Ev sahibi saniyede bir ping atar; 5 sn ileti gelmezse ya da bağlantı 5 sn kopuk kalırsa "koptu". 25 sn'de bağlanamazsa "hata: baglanamadi".

Oyun durumları (`js/menu.js`): `online` (HOST / JOIN / BACK), `oda` (ev sahibi kodu ve bekleme), `katil` (kod girişi; bilgisayarda harfler
klavyeden yazılır, telefonda yukarı / aşağı), `baglan`, `misafir` (katılanın oyun ekranı).

## Test

`bash tests/calistir.sh ag`: `tests/ag-sahte.js` (bellekte Redis, sahte Node ortamı) ile `api/oda.js` kuralları, sonra aynı sayfada gerçek
WebRTC bağlantısı: kod, bağlanma, hızlı kanal, tuş aktarımı (eski paket, kayıp basış), 384x216 görüntü, ayrı ses,
gecikme işaretinin okunması ve ölçüm, ping, dolu oda, ev sahibi ayrılınca kopma. Aynı makinede ölçülen gecikme yaklaşık 70 ms.
Sonuç gerçek zamanlıdır; `SRAG` konsol satırlarından okunur. Ekranlar: `shot-online shot-oda shot-katil shot-baglan shot-onlinemenu shot-misafir`.
