// Cevrimici: iki tarayıcı arasında doğrudan WebRTC bağlantısı. Global: window.Cevrimici
// Ev sahibi oyunu çalıştırır; katılan tuşlarını gönderir, ev sahibinin ekranını ve sesini canlı görüntü olarak alır.
// Tanıştırma (oda kodu, bağlantı bilgisi) /api/oda üzerinden; oyun verisi sunucudan geçmez. Ayrıntı: docs/CEVRIMICI.md
// Projenin "dış bağlantı yok" kuralının bilinçli istisnası: yalnız bu dosya ağa çıkar; file:// açılışta çevrim içi kapalıdır.
(function () {
  "use strict";
  var EYLEM = ["sol", "sag", "yukari", "asagi", "a", "b", "zipla", "baslat", "kos", "dur"];
  var BEKLE_MS = 1500, BAGLAN_SN = 25, SESSIZ_SN = 5;

  function noop() {}
  // Eylem nesnesi <-> bit maskesi (her karede küçük ileti)
  function maske(d) { var m = 0; EYLEM.forEach(function (e, i) { if (d && d[e]) m |= 1 << i; }); return m; }
  function coz(m) { var d = {}; EYLEM.forEach(function (e, i) { d[e] = !!(m & (1 << i)); }); return d; }

  // ICE toplama bitene kadar (en çok sn ms) bekle: teklif ve cevap tek parça gider (parça parça aday yok)
  function iceBitir(pc, ms) {
    return new Promise(function (ok) {
      if (pc.iceGatheringState === "complete") return ok();
      var t = setTimeout(ok, ms);
      pc.addEventListener("icegatheringstatechange", function () { if (pc.iceGatheringState === "complete") { clearTimeout(t); ok(); } });
    });
  }

  // ---------- Tek bağlantı (ev sahibi ya da katılan) ----------
  // durum: hazirlaniyor, bekliyor (ev sahibi kodu gösterir), baglaniyor, bagli, koptu, hata, kapali
  function Baglanti(rol, sinyal) {
    this.rol = rol; this.sinyal = sinyal; this.durum = "hazirlaniyor"; this.hata = null;
    this.ping = 0; this.sonMesaj = 0; this.olay = {}; this.kod = null; this.akis = null;
  }
  var B = Baglanti.prototype;
  B.on = function (ad, f) { this.olay[ad] = f; return this; };
  B.yay = function (ad, x) { if (this.olay[ad]) try { this.olay[ad](x); } catch (e) { console.error(e); } };
  B.durumYap = function (d, hata) {
    if (this.durum === d) return;
    this.durum = d; this.hata = hata || null; this.durumT = Date.now(); this.yay("durum", d);
  };
  B.pcKur = function (ice) {
    var s = this, pc = this.pc = new RTCPeerConnection({ iceServers: ice || [] });
    pc.addEventListener("connectionstatechange", function () {
      if (pc.connectionState === "failed") s.kopar("baglanti");
      else if (pc.connectionState === "disconnected") s.kopukT = s.kopukT || Date.now();
      else s.kopukT = 0;
    });
    this.saat = setInterval(function () { s.tik(); }, 1000);
    return pc;
  };
  B.kanalKur = function (k) {
    var s = this; this.kanal = k;
    k.onopen = function () { s.sonMesaj = Date.now(); s.durumYap("bagli"); s.yay("acik"); };
    k.onclose = function () { s.kopar("kapandi"); };
    k.onmessage = function (e) {
      s.sonMesaj = Date.now();
      var m; try { m = JSON.parse(e.data); } catch (x) { return; }
      if (m.t === "p") s.gonder({ t: "q", z: m.z });                                  // ping yankısı
      else if (m.t === "q") { s.ping = Math.round(performance.now() - m.z); s.gonder({ t: "r", v: s.ping }); }
      else if (m.t === "r") s.ping = m.v;
      else if (m.t === "x") s.kopar("ayrildi");
      else s.yay("mesaj", m);
    };
  };
  B.gonder = function (m) {
    if (this.kanal && this.kanal.readyState === "open") try { this.kanal.send(JSON.stringify(m)); } catch (e) {}
  };
  // Saniyede bir: ping, bağlanma süresi, kopma denetimi
  B.tik = function () {
    var simdi = Date.now();
    if (this.durum === "bagli") {
      if (this.rol === "ev") this.gonder({ t: "p", z: performance.now() });
      if (simdi - this.sonMesaj > SESSIZ_SN * 1000) this.kopar("sessiz");
      else if (this.kopukT && simdi - this.kopukT > SESSIZ_SN * 1000) this.kopar("baglanti");
    } else if (this.durum === "baglaniyor" && simdi - this.durumT > BAGLAN_SN * 1000) {
      this.durumYap("hata", "baglanamadi"); this.temizle();
    }
  };
  B.temizle = function () {
    clearInterval(this.saat); clearTimeout(this.bekleT);
    try { if (this.pc) this.pc.close(); } catch (e) {}
  };
  B.kopar = function (neden) {
    if (this.durum === "koptu" || this.durum === "kapali" || this.durum === "hata") return;
    var bagliydi = this.durum === "bagli" || this.durum === "baglaniyor";
    this.temizle();
    if (bagliydi) this.durumYap("koptu", neden);
    else this.durumYap("hata", neden);
  };
  // İsteyerek kapat: karşıya haber ver, odayı sil
  B.kapat = function () {
    if (this.durum === "kapali") return;
    this.gonder({ t: "x" });
    if (this.rol === "ev" && this.kod && this.durum !== "bagli") this.sinyal({ op: "kapat", kod: this.kod }).catch(noop);
    this.temizle();
    this.durumYap("kapali");
  };

  // Ev sahibi: akış (ekran + ses) ekle, teklifi gönder, oda kodu al, cevabı bekle
  B.evKur = function (akis) {
    var s = this;
    return s.sinyal({ op: "ice" }).then(function (j) {
      var pc = s.pcKur(j.iceServers);
      s.kanalKur(pc.createDataChannel("sr", { ordered: true }));
      if (akis) akis.getTracks().forEach(function (t) {
        var g = pc.addTrack(t, akis);
        if (t.kind === "video") s.videoGonderici = g;
      });
      return pc.createOffer();
    }).then(function (o) { return s.pc.setLocalDescription(o); })
      .then(function () { return iceBitir(s.pc, 3000); })
      .then(function () { return s.sinyal({ op: "kur", teklif: s.pc.localDescription.sdp }); })
      .then(function (j) { s.kod = j.kod; s.durumYap("bekliyor"); s.bekle(); })
      .catch(function (e) { s.durumYap("hata", e && e.message || "hata"); s.temizle(); });
  };
  B.bekle = function () {
    var s = this;
    if (s.durum !== "bekliyor") return;
    s.sinyal({ op: "bekle", kod: s.kod }).then(function (j) {
      if (s.durum !== "bekliyor") return;
      if (!j.cevap) { s.bekleT = setTimeout(function () { s.bekle(); }, BEKLE_MS); return; }
      s.durumYap("baglaniyor");
      return s.pc.setRemoteDescription({ type: "answer", sdp: j.cevap }).then(function () { s.kaliteAyarla(); });
    }).catch(function (e) {
      if (s.durum !== "bekliyor") return;
      if (e && e.message === "oda-yok") { s.durumYap("hata", "sure"); s.temizle(); }
      else s.bekleT = setTimeout(function () { s.bekle(); }, BEKLE_MS * 2); // geçici ağ hatası: yeniden dene
    });
  };
  // Küçük ekran (384x216): yüksek bit hızı, yüksek kare hızı; çözünürlük düşürülmesin
  B.kaliteAyarla = function () {
    var g = this.videoGonderici;
    if (!g || !g.getParameters) return;
    try {
      var p = g.getParameters();
      if (!p.encodings || !p.encodings.length) p.encodings = [{}];
      p.encodings[0].maxBitrate = 2500000; p.encodings[0].maxFramerate = 60; p.encodings[0].scaleResolutionDownBy = 1;
      p.degradationPreference = "maintain-resolution";
      var r = g.setParameters(p); if (r && r.catch) r.catch(noop);
    } catch (e) {}
  };

  // Katılan: teklifi al, cevabı gönder; ekran ve ses akışı ontrack ile gelir
  B.katil = function (kod) {
    var s = this; s.kod = kod;
    return s.sinyal({ op: "ice" }).then(function (j) {
      var pc = s.pcKur(j.iceServers);
      pc.ondatachannel = function (e) { s.kanalKur(e.channel); };
      pc.ontrack = function (e) {
        if (!s.akis) s.akis = e.streams && e.streams[0] ? e.streams[0] : new MediaStream();
        if (s.akis.getTracks().indexOf(e.track) < 0) s.akis.addTrack(e.track);
        s.yay("akis", s.akis);
      };
      return s.sinyal({ op: "katil", kod: kod });
    }).then(function (j) { return s.pc.setRemoteDescription({ type: "offer", sdp: j.teklif }); })
      .then(function () { return s.pc.createAnswer(); })
      .then(function (a) { return s.pc.setLocalDescription(a); })
      .then(function () { return iceBitir(s.pc, 3000); })
      .then(function () { return s.sinyal({ op: "cevap", kod: kod, cevap: s.pc.localDescription.sdp }); })
      .then(function () { if (s.durum === "hazirlaniyor") s.durumYap("baglaniyor"); })
      .catch(function (e) { s.durumYap("hata", e && e.message || "hata"); s.temizle(); });
  };

  // ---------- Oyuna bağlı tek bağlantı ----------
  var C = { Baglanti: Baglanti, maske: maske, coz: coz, b: null, video: null };

  // Yalnız web adresinden (http/https) ve WebRTC olan tarayıcıda
  C.kullanilabilir = function () { return /^https?:$/.test(location.protocol) && !!window.RTCPeerConnection && !!window.fetch; };

  // Tanıştırma sunucusu; test sahte bir fonksiyon koyar
  C.sinyal = function (govde) {
    return fetch("/api/oda", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(govde) })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok) throw new Error((j && j.error) || "http-" + r.status);
          return j;
        });
      });
  };

  C.rol = function () { return C.b && C.b.durum !== "kapali" ? C.b.rol : null; };
  C.durum = function () { return C.b ? C.b.durum : "yok"; };
  C.evBagli = function () { return !!(C.b && C.b.rol === "ev" && C.b.durum === "bagli"); };
  C.ping = function () { return C.b ? C.b.ping : 0; };

  C.kapat = function () {
    if (C.b) C.b.kapat();
    C.b = null;
    if (window.Girdi && Girdi.uzak) Girdi.uzak(1, null);
    if (C.video) { try { C.video.srcObject = null; C.video.remove(); } catch (e) {} C.video = null; }
  };

  // Ev sahibinin ekranı (canvas) ve sesi (efekt + müzik, sıkıştırıcı çıkışı) tek akış
  function evAkisi() {
    var akis = Motor.canvas.captureStream ? Motor.canvas.captureStream(60) : new MediaStream();
    try {
      if (window.Ses && Ses.hazirla) Ses.hazirla();
      var ctx = Ses.baglam && Ses.baglam(), cikis = Ses.cikis && Ses.cikis();
      if (ctx && cikis && ctx.createMediaStreamDestination) {
        var hedef = ctx.createMediaStreamDestination();
        cikis.connect(hedef);
        hedef.stream.getAudioTracks().forEach(function (t) { akis.addTrack(t); });
      }
    } catch (e) {}
    return akis;
  }

  C.evAc = function () {
    C.kapat();
    var b = C.b = new Baglanti("ev", C.sinyal);
    b.on("mesaj", function (m) { if (m.t === "g") Girdi.uzak(1, coz(m.d), coz(m.b || 0)); });
    b.on("durum", function (d) { if (d === "koptu" || d === "kapali") Girdi.uzak(1, null); });
    b.evKur(evAkisi());
    return b;
  };

  C.katilAc = function (kod) {
    C.kapat();
    var b = C.b = new Baglanti("misafir", C.sinyal);
    C.oncekiMaske = 0; C.basildi = 0; C.sonGonder = 0;
    b.on("akis", function (akis) {
      if (!C.video) {
        var v = C.video = document.createElement("video");
        v.autoplay = true; v.playsInline = true; v.setAttribute("playsinline", "");
        // Görünmez ama çalışır (display:none bazı tarayıcılarda çözmeyi durdurur)
        v.style.cssText = "position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none";
        document.body.appendChild(v);
      }
      C.video.srcObject = akis;
      var p = C.video.play(); if (p && p.catch) p.catch(noop);
    });
    b.katil(kod);
    return b;
  };

  // Katılan her adımda: iki oyuncu tuşlarını birleştir (klavye ya da dokunma), değişince ya da 100 ms'de bir gönder.
  // Kare arasında basılıp bırakılan tuş kaybolmasın: basış anları ayrıca birikir.
  C.misafirAdim = function () {
    var b = C.b;
    if (!b || b.rol !== "misafir" || b.durum !== "bagli") return;
    var a = Girdi.oyuncu(0), c = Girdi.oyuncu(1), d = {};
    EYLEM.forEach(function (e) { d[e] = a[e] || c[e]; });
    var m = maske(d), simdi = Date.now();
    C.basildi |= m & ~C.oncekiMaske;
    if (m !== C.oncekiMaske || simdi - C.sonGonder > 100) {
      b.gonder({ t: "g", d: m, b: C.basildi });
      C.basildi = 0; C.sonGonder = simdi;
    }
    C.oncekiMaske = m;
  };
  // Katılanın ekranı: gelen görüntüyü oyun tuvaline çiz (aynı ölçek ve keskin piksel)
  C.misafirCiz = function (c) {
    var v = C.video;
    if (v && v.readyState >= 2 && v.videoWidth) { c.imageSmoothingEnabled = false; c.drawImage(v, 0, 0, Motor.W, Motor.H); return true; }
    return false;
  };

  window.addEventListener("pagehide", function () { if (C.b) C.b.kapat(); });
  window.Cevrimici = C;
})();
