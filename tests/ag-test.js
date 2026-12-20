// Ağ testi: 1) api/oda.js (sahte Redis) 2) aynı sayfada ev sahibi ile katılan arasında gerçek WebRTC bağlantısı.
// Bağlantı gerçek zamanlı olduğu için sonuç konsola "SRAG ..." satırlarıyla yazılır: bash tests/calistir.sh ag
// Önce tests/ag-sahte.js ve api/oda.js yüklenir (calistir.sh "ag" kipi bunları ekler).
(function () {
  "use strict";
  if (location.hash.indexOf("#test") !== 0) return;
  var handler = window.module && window.module.exports; delete window.module;
  var srv = window.__ag, satir = [], hata = 0;
  function yaz(s) { satir.push(s); console.log("SRAG " + s); }
  function ok(k, ad, ek) { if (!k) hata++; yaz((k ? "OK   " : "HATA ") + ad + (ek != null ? "  (" + ek + ")" : "")); }
  function bekle(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  // Koşul doğru olana kadar (en çok ms) bekle
  function olana(f, ms) {
    var t0 = Date.now();
    return new Promise(function (r) { (function d() { if (f() || Date.now() - t0 > ms) r(f()); else setTimeout(d, 50); })(); });
  }

  // Sunucu çağrısı: Vercel'in req/res nesnelerinin sahtesi. Hata durumunda error metniyle reddeder (istemcideki gibi).
  function cagir(govde, ip) {
    return new Promise(function (iyi, kotu) {
      var res = { statusCode: 0, setHeader: function () {}, end: function (s) { var j = JSON.parse(s); j.__durum = this.statusCode; if (this.statusCode === 200) iyi(j); else { var e = new Error(j.error); e.durum = this.statusCode; kotu(e); } } };
      handler({ method: "POST", body: typeof govde === "string" ? govde : JSON.stringify(govde), headers: { "x-real-ip": ip || "1.1.1.1" } }, res);
    });
  }
  function durumu(p) { return p.then(function (j) { return j.__durum; }, function (e) { return e.durum + " " + e.message; }); }
  var SDP = "v=0\r\no=- 1 2 IN IP4 127.0.0.1\r\n";

  async function sunucuTestleri() {
    ok(typeof handler === "function", "api/oda.js yüklendi");
    var ice = await cagir({ op: "ice" });
    ok(ice.iceServers && ice.iceServers.length === 1 && /^stun:/.test(ice.iceServers[0].urls[0]), "ice: TURN yoksa yalnız STUN", JSON.stringify(ice.iceServers).slice(0, 60));
    srv.env.TURN_URLS = "turn:a.example:3478, turns:a.example:5349"; srv.env.TURN_USERNAME = "u"; srv.env.TURN_CREDENTIAL = "p";
    ice = await cagir({ op: "ice" });
    ok(ice.iceServers.length === 2 && ice.iceServers[1].urls.length === 2 && ice.iceServers[1].username === "u", "ice: sabit TURN eklenir");
    delete srv.env.TURN_URLS;
    var kur = await cagir({ op: "kur", teklif: SDP });
    ok(/^[A-HJ-NP-Z]{4}$/.test(kur.kod), "kur: 4 harfli kod (I ve O yok)", kur.kod);
    var t = await cagir({ op: "katil", kod: kur.kod });
    ok(t.teklif === SDP, "katil: teklifi alır");
    ok((await durumu(cagir({ op: "katil", kod: "ZZZZ" }))) === "404 oda-yok", "yanlış kod: oda yok");
    ok((await durumu(cagir({ op: "katil", kod: "abc" }))) === "400 kod", "bozuk kod reddedilir");
    var b0 = await cagir({ op: "bekle", kod: kur.kod });
    ok(b0.cevap === null, "bekle: cevap yokken boş");
    ok((await durumu(cagir({ op: "cevap", kod: kur.kod, cevap: "merhaba" }))) === "400 cevap", "SDP olmayan cevap reddedilir");
    await cagir({ op: "cevap", kod: kur.kod, cevap: SDP + "c" });
    var b1 = await cagir({ op: "bekle", kod: kur.kod });
    ok(b1.cevap === SDP + "c", "bekle: cevabı alır");
    ok((await durumu(cagir({ op: "cevap", kod: kur.kod, cevap: SDP }))) === "409 dolu", "ikinci katılan: dolu");
    ok((await durumu(cagir({ op: "katil", kod: kur.kod }))) === "409 dolu", "dolu odaya katılınmaz");
    await cagir({ op: "kapat", kod: kur.kod });
    ok((await durumu(cagir({ op: "bekle", kod: kur.kod }))) === "404 oda-yok", "kapat: oda silinir");
    ok((await durumu(cagir({ op: "kur", teklif: "x".repeat(17000) }))) === "400 teklif", "çok büyük teklif reddedilir");
    ok((await durumu(cagir("{bozuk"))) === "400 govde", "bozuk gövde reddedilir");
    var son = "";
    for (var i = 0; i < 42; i++) son = await durumu(cagir({ op: "bekle", kod: "ABCD" }, "9.9.9.9"));
    ok(son === "429 cok-istek", "IP başına dakikada en çok 40 istek", son);
    srv.kapali = true;
    ok((await durumu(cagir({ op: "kur", teklif: SDP }))) === "503 veritabani-yok", "veritabanı yoksa 503");
    srv.kapali = false;
  }

  // Gerçek WebRTC: STUN olmadan (aynı makine); tanıştırma gerçek sunucu kodundan
  function sinyal(govde) {
    if (govde.op === "ice") return Promise.resolve({ iceServers: [] });
    return cagir(govde, "2.2.2.2");
  }
  async function baglantiTestleri() {
    var C = Cevrimici, ev = new C.Baglanti("ev", sinyal), mi = new C.Baglanti("misafir", sinyal);
    // Ev sahibinin ekranı değişsin diye tuval düzenli çizilir
    var cizT = setInterval(function () { Motor.ilerlet(1); Motor.cizdir(); }, 16);
    // Oyundaki gibi: kare kare (requestFrame), her çizimden sonra
    var akis = Motor.canvas.captureStream(0), vt = akis.getVideoTracks()[0]; vt.contentHint = "motion";
    try { Ses.hazirla(); var ctx = Ses.baglam(), h = ctx.createMediaStreamDestination(); Ses.cikis().connect(h); h.stream.getAudioTracks().forEach(function (t) { akis.addTrack(t); }); } catch (e) { yaz("ses izi eklenemedi: " + e.message); }
    var gelen = [];
    ev.gSira = 0;
    ev.on("mesaj", function (m) { gelen.push(m); if (m.t === "g") C.tusAl(ev, m); });
    // Ev sahibi her karede gecikme işaretini (son tuş paketinin numarası) çizer
    Motor.sonra = function (c) { if (ev.durum === "bagli") C.isaretCiz(c, ev.gSira & 63); vt.requestFrame(); };
    var video = null;
    mi.on("akis", function (a) {
      if (!video) { video = document.createElement("video"); video.muted = true; video.autoplay = true; video.playsInline = true; document.body.appendChild(video); }
      video.srcObject = a; var p = video.play(); if (p && p.catch) p.catch(function () {});
    });
    ev.evKur(akis);
    await olana(function () { return ev.durum === "bekliyor"; }, 6000);
    ok(ev.durum === "bekliyor" && /^[A-Z]{4}$/.test(ev.kod), "ev sahibi oda kodu alır", ev.durum + " " + ev.kod);
    var t0 = Date.now();
    mi.katil(ev.kod);
    await olana(function () { return ev.durum === "bagli" && mi.durum === "bagli"; }, 15000);
    ok(ev.durum === "bagli" && mi.durum === "bagli", "iki taraf bağlanır", "ev " + ev.durum + ", katılan " + mi.durum + ", " + (Date.now() - t0) + " ms");
    if (mi.durum !== "bagli") return;

    // Tuşlar: basılı tutma ve kare arasında basılıp bırakılan tuş
    clearInterval(cizT);  // adımları yalnız test ilerletsin
    Girdi.temizle();
    await olana(function () { return mi.gKanal && mi.gKanal.readyState === "open"; }, 3000);
    ok(mi.gKanal && mi.gKanal.readyState === "open" && mi.gKanal.ordered === false && ev.gKanal.maxRetransmits === 0, "tuşlar ayrı hızlı kanaldan (sırasız, yeniden göndermesiz)");
    var S = function (ad) { return C.maske(ad); }, sayac = function (o) { return ["sol", "sag", "yukari", "asagi", "a", "b", "zipla", "baslat", "kos", "dur"].map(function (e) { return o[e] || 0; }); };
    async function yolla(m) { var n = gelen.length; mi.gonder(m, true); await olana(function () { return gelen.length > n; }, 3000); Motor.ilerlet(1); }
    await yolla({ t: "g", s: 1, d: S({ sag: true }), c: sayac({ sag: 1 }) });
    ok(Girdi.oyuncu(1).sag && Girdi.oyuncu(1).sagBas, "katılanın basılı tuşu 2P olarak işlenir");
    await yolla({ t: "g", s: 2, d: 0, c: sayac({ sag: 1, a: 1 }) });
    var ilk = Girdi.oyuncu(1).aBas; Motor.ilerlet(1);
    ok(ilk && !Girdi.oyuncu(1).aBas && !Girdi.oyuncu(1).sag, "kare arasında basılıp bırakılan tuş kaybolmaz, bir kez sayılır");
    await yolla({ t: "g", s: 1, d: S({ sag: true }), c: sayac({ sag: 1 }) });
    ok(!Girdi.oyuncu(1).sag, "geç gelen eski paket atılır");
    await yolla({ t: "g", s: 4, d: 0, c: sayac({ sag: 1, a: 2 }) });
    ok(Girdi.oyuncu(1).aBas, "kaybolan paketteki basış sonraki paketle gelir (sayaç)");

    cizT = setInterval(function () { Motor.ilerlet(1); Motor.cizdir(); }, 16);
    // Görüntü ve ses
    await olana(function () { return video && video.videoWidth > 0; }, 8000);
    ok(video && video.videoWidth === 384 && video.videoHeight === 216, "ev sahibinin ekranı katılana gelir (384x216)", video ? video.videoWidth + "x" + video.videoHeight : "video yok");
    await olana(function () { return mi.sesAkis; }, 3000);
    ok(mi.sesAkis && mi.sesAkis.getAudioTracks().length === 1 && mi.akis.getAudioTracks().length === 0, "ses ayrı akışla katılana gelir (görüntü sesi beklemez)");
    var c2 = document.createElement("canvas"); c2.width = 384; c2.height = 216;
    var ctx2 = c2.getContext("2d"); C.video = video;
    ok(C.misafirCiz(ctx2), "katılanın tuvaline görüntü çizilir");
    // Gerçek gecikme: yeni tuş paketi gönder, numarası görüntüde görünene kadar geçen süre
    C.gonderT = []; C.sonIsaret = -1; C.olcumler = []; C.gecikmeOrt = 0;
    C.gonderT[5] = performance.now();
    mi.gonder({ t: "g", s: 5, d: 0, c: sayac({ sag: 1, a: 2 }) }, true);
    await olana(function () { C.misafirCiz(ctx2); return C.gecikmeOrt > 0; }, 6000);
    ok(C.sonIsaret === 5 && C.gecikmeOrt > 0 && C.gecikmeOrt < 1000, "gecikme işareti görüntüden okunur, gerçek gecikme ölçülür", C.sonIsaret + ", " + C.gecikmeOrt + " ms");
    C.video = null;

    // Ping
    await bekle(2500);
    ok(typeof ev.ping === "number" && typeof mi.ping === "number" && ev.ping >= 0 && ev.ping < 500, "ping ölçülür ve katılana da gider", ev.ping + " / " + mi.ping + " ms");

    // Üçüncü kişi aynı odaya giremez
    var ucuncu = new C.Baglanti("misafir", sinyal);
    ucuncu.katil(ev.kod);
    await olana(function () { return ucuncu.durum === "hata"; }, 5000);
    ok(ucuncu.durum === "hata" && ucuncu.hata === "dolu", "üçüncü kişi: oda dolu", ucuncu.durum + " " + ucuncu.hata);

    // Ev sahibi çıkarsa katılan haberdar olur
    ev.kapat();
    await olana(function () { return mi.durum === "koptu"; }, 8000);
    ok(mi.durum === "koptu", "ev sahibi ayrılınca katılan 'koptu' olur", mi.durum + " " + mi.hata);
    clearInterval(cizT); Motor.sonra = null;
    mi.kapat();
  }

  (async function () {
    try { await sunucuTestleri(); } catch (e) { ok(false, "sunucu testi istisna", e.message); }
    try { await baglantiTestleri(); } catch (e) { ok(false, "bağlantı testi istisna", e.message + " " + (e.stack || "").split("\n")[1]); }
    yaz("konsol hatalari " + __errs.length);
    __errs.forEach(function (h) { yaz("HATA konsol: " + h); });
    yaz("BITTI");
    var pre = document.getElementById("SONUC"); pre.textContent = satir.join("\n"); pre.hidden = false;
  })();
})();
