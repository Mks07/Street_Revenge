# Çevrim içi iki oyuncu

İki ayrı cihazdan birlikte oynamak. Ücretsiz: oyun verisi sunucudan geçmez, iki tarayıcı WebRTC ile doğrudan bağlanır.

## Yöntem: ev sahibi

- **Ev sahibi** (HOST GAME) oyunun tek gerçek kopyasını çalıştırır ve 1P'dir. Kendi tarafında gecikme yoktur.
- **Katılan** (JOIN GAME) yalnız tuşlarını gönderir (10 bitlik maske, değişince ve en geç 100 ms'de bir). Ev sahibinin tuvalini (384x216, 60 kare)
  ve sesini (efekt + müzik, `Ses.cikis()` sıkıştırıcı çıkışı) canlı görüntü olarak alır, kendi tuvaline keskin pikselle çizer.
  Gecikme yaklaşık bağlantının gidiş-dönüş süresi + görüntü kodlama (çoğu evde 80-150 ms).
- Katılanın tuşları ev sahibinde 2P'dir: `Girdi.uzak(1, basili, basilanlar)`. İki adım arasında basılıp bırakılan tuş `uzakBas` ile bir adım sayılır.
- Ev sahibi bağlıyken ana menüde "START ONLINE GAME" ve "LEAVE ONLINE" görünür; karakter seçiminde 2P hep vardır (`karakterAc`).
  Katılan ekranı görerek seçimini kendi tuşlarıyla yapar.
- Katılan P (duraklat) tuşunu 1,5 sn basılı tutarak çıkar; kısa basış ev sahibinin oyununu duraklatır.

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
gösterir), baglaniyor, bagli, koptu, hata, kapali. Veri kanalı "sr" iletileri: `g` tuşlar, `p`/`q`/`r` ping, `x` ayrılma.
Ev sahibi saniyede bir ping atar; 5 sn ileti gelmezse ya da bağlantı 5 sn kopuk kalırsa "koptu". 25 sn'de bağlanamazsa "hata: baglanamadi".

Oyun durumları (`js/menu.js`): `online` (HOST / JOIN / BACK), `oda` (ev sahibi kodu ve bekleme), `katil` (kod girişi; bilgisayarda harfler
klavyeden yazılır, telefonda yukarı / aşağı), `baglan`, `misafir` (katılanın oyun ekranı).

## Test

`bash tests/calistir.sh ag`: `tests/ag-sahte.js` (bellekte Redis, sahte Node ortamı) ile `api/oda.js` kuralları, sonra aynı sayfada gerçek
WebRTC bağlantısı: kod, bağlanma, tuş aktarımı, 384x216 görüntü, ses izi, ping, dolu oda, ev sahibi ayrılınca kopma.
Sonuç gerçek zamanlıdır; `SRAG` konsol satırlarından okunur. Ekranlar: `shot-online shot-oda shot-katil shot-baglan shot-onlinemenu shot-misafir`.
