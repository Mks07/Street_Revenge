// Muzik: WebAudio ile anında üretilen özgün arka plan müziği (dosya yok). Global: window.Muzik
// Muzik.cal(ad) parçayı başlatır (aynı parça çalıyorsa bir şey yapmaz); ses bağlamı hazır değilse istek saklanır, hazır olunca başlar.
// Muzik.kis(true) sesi kısar (duraklat), Muzik.ac(bool) açar/kapatır; M tuşu açar/kapatır (tarayıcıda hatırlanır).
// Parçalar veri olarak yazılır: akor, bas, davul, melodi, arp. Bütün ezgiler bu oyun için yazılmıştır.
(function () {
  "use strict";

  var OLCEK = {
    minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], frig: [0, 1, 3, 5, 7, 8, 10],
    major: [0, 2, 4, 5, 7, 9, 11], harm: [0, 2, 3, 5, 7, 8, 11]
  };
  // Davul kalıpları (16 adım = 1 ölçü). k: bas davul, s: trampet (g: hafif), h: zil (o: açık zil)
  var DAVUL = {
    rock: { k: "x.....x.x.......", s: "....x.......x...", h: "x.x.x.x.x.x.x.x." },
    rock2: { k: "x.....x.x..x....", s: "....x.......x..g", h: "x.x.x.x.x.x.x.xo" },
    dort: { k: "x...x...x...x...", s: "....x.......x...", h: "..o...o...o...o." },
    yari: { k: "x.........x..x..", s: "........x.......", h: "x.x.x.x.x.x.x.x." },
    hizli: { k: "x.x...x.x.x...x.", s: "....x..g....x.g.", h: "xxxxxxxxxxxxxxxx" },
    yuruyus: { k: "x.......x.......", s: "....x.......x...", h: "x...x...x...x..." },
    sakin: { k: "x.........x.....", s: "....x.......x...", h: "x...x...x...x..." },
    yok: { k: "", s: "", h: "" }
  };

  // Parça alanları: bpm, kok (MIDI), olcek, akor (ölçü başına kök derecesi), bas (16 adım; x kök, o oktav üstü, 5 beşli, - uzat, . sus),
  // davul (DAVUL adı ya da adlar dizisi: ölçü ölçü), melodi (8'lik notalar: derece 0-13, - uzat, . sus), lead (dalga), arp (derece dizisi, 16'lık),
  // ped (akor yayılımı), tek (bir kez çalar)
  var PARCALAR = {
    baslik: {
      bpm: 112, kok: 57, olcek: "minor", akor: [0, 5, 2, 6], bas: "x.x.o.x.x.x.o.x.", davul: "rock", lead: "sawtooth", ped: true,
      melodi: "4 - 7 - 6 4 2 - 5 - - 4 5 7 9 - 9 - 8 7 6 - 4 - 6 - - - 8 . . . " +
              "7 - 9 - 11 - 9 7 10 - 9 - 7 - 5 - 9 - 7 - 6 - 4 - 6 - 8 - 7 - - -"
    },
    // 1: karanlık sokaklar, sürükleyici gitar-bas gibi
    b1: {
      bpm: 132, kok: 52, olcek: "minor", akor: [0, 0, 5, 6], bas: "x.xox.xox.xox.xo", davul: ["rock", "rock", "rock", "rock2"], lead: "square",
      melodi: "7 - 7 6 7 - 9 - 10 - 9 7 6 - 4 - 5 - - 4 5 - 7 - 6 - 4 - 2 - 4 - " +
              "7 - 7 6 7 - 11 - 10 - 9 - 7 - 9 - 8 - 7 - 5 - 4 - 6 - - - . . 4 6"
    },
    // 2: metro, düz 16'lık bas ve arp
    b2: {
      bpm: 140, kok: 50, olcek: "dorian", akor: [0, 3, 5, 4], bas: "xxoxxxoxxxoxxxox", davul: "hizli", lead: "square", arp: [0, 2, 4, 7],
      melodi: ". . 4 - 5 - 7 - 9 - 7 - 5 4 2 - . . 4 - 5 - 7 - 8 - 7 - 5 - 4 - " +
              "11 - 9 - 7 - 9 - 10 - 9 - 7 - 5 - 7 - - - . . 4 5 7 - 6 - 4 - . ."
    },
    // 3: demir fabrikası, ağır yarı tempo
    b3: {
      bpm: 118, kok: 48, olcek: "harm", akor: [0, 0, 5, 4], bas: "x-----x-x-----5-", davul: "yari", lead: "sawtooth", ped: true,
      melodi: "0 - - - 2 - 3 - 4 - - - 3 2 0 - 5 - - - 4 - 3 - 6 - - - 4 - - - " +
              "7 - - - 6 - 4 - 5 - - - 4 3 2 - 3 - 4 - 5 - 6 - 7 - - - . . . ."
    },
    // 4: neon kulüp, dört vuruş
    b4: {
      bpm: 124, kok: 53, olcek: "minor", akor: [0, 5, 2, 6], bas: "..x...x...x...x.", davul: "dort", lead: "square", arp: [0, 4, 2, 7], ped: true,
      melodi: "7 . 7 . 9 - 7 . 5 . 5 . 7 - 5 . 4 . 4 . 6 - 4 . 2 . 4 - 6 - 8 - " +
              "9 - . 9 10 - 9 - 7 - . 7 9 - 7 - 6 - . 6 7 - 6 - 4 - - - . . . ."
    },
    // 5: liman, geniş ve dalgalı
    b5: {
      bpm: 128, kok: 55, olcek: "minor", akor: [0, 6, 5, 4], bas: "x.x.x.x.x.x.x.x.", davul: ["rock", "rock2"], lead: "sawtooth", ped: true,
      melodi: "4 - - 2 4 - 7 - 6 - - 4 6 - 9 - 8 - - 7 5 - 4 - 4 - - - . . 2 4 " +
              "7 - - 9 7 - 4 - 6 - - 7 6 - 3 - 5 - 7 - 8 - 7 - 6 - - - 4 - - -"
    },
    // 6: şirket kulesi, gergin ve hızlı
    b6: {
      bpm: 136, kok: 47, olcek: "minor", akor: [0, 2, 5, 4], bas: "xoxoxoxoxoxoxoxo", davul: "rock2", lead: "square", arp: [0, 2, 4, 2],
      melodi: "0 2 4 - 0 2 4 - 5 4 2 - 4 - - - 2 4 6 - 2 4 6 - 7 6 4 - 6 - - - " +
              "7 - 6 - 4 - 2 - 4 - 2 - 0 - - - 5 - 4 - 2 - 0 - 1 - - - 4 - - -"
    },
    // 7: yeraltı üssü, karanlık ve hızlı
    b7: {
      bpm: 145, kok: 49, olcek: "frig", akor: [0, 1, 0, 6], bas: "x.xxx.xxx.xxx.x5", davul: "hizli", lead: "sawtooth",
      melodi: "4 - 5 - 4 - 2 - 1 - 0 - - - . . 4 - 5 - 7 - 8 - 7 - 5 - 4 - - - " +
              "7 - 8 - 7 - 5 - 4 - 5 - 4 - 1 - 0 - 1 - 2 - 4 - 1 - - - 0 - - -"
    },
    // 8: fırtınada çatı, destansı
    b8: {
      bpm: 150, kok: 45, olcek: "harm", akor: [0, 5, 3, 4], bas: "xxoxxxoxxxoxxxox", davul: ["hizli", "rock2"], lead: "sawtooth", ped: true, arp: [0, 2, 4, 7],
      melodi: "7 - - - 6 - 7 - 9 - - - 7 - 5 - 8 - - - 7 - 5 - 4 - - - 6 - - - " +
              "9 - 10 - 11 - 9 - 7 - - - 5 - 7 - 8 - - - 7 - 6 - 7 - - - - - - -"
    },
    patron: {
      bpm: 154, kok: 52, olcek: "frig", akor: [0, 0, 1, 0], bas: "xxxxxxxoxxxxxx5o", davul: "hizli", lead: "square",
      melodi: "7 - 8 - 7 - 4 - 5 - 4 - 1 - 0 - . . 0 1 4 - 5 - 7 - 8 - 10 - 8 - " +
              "7 - 8 - 7 - 4 - 8 - 7 - 4 - 1 - 2 - 1 - 0 - - - . . . . 0 1 2 -"
    },
    kane: {
      bpm: 162, kok: 45, olcek: "harm", akor: [0, 5, 0, 4], bas: "xoxoxoxoxoxoxoxo", davul: "hizli", lead: "sawtooth", ped: true, arp: [0, 4, 7, 4],
      melodi: "7 - 6 - 7 - 4 - 5 - 4 - 2 - 4 - 7 - 6 - 7 - 9 - 10 - 9 - 7 - 6 - " +
              "11 - 10 - 9 - 7 - 8 - 7 - 6 - 4 - 5 - 6 - 7 - 9 - 7 - - - - - - -"
    },
    temiz: {
      bpm: 150, kok: 60, olcek: "major", akor: [0, 4, 0], bas: "x.x.x.x.x.x.x.x.", davul: ["hizli", "hizli", "yok"], lead: "square", tek: true,
      melodi: "0 2 4 7 - 4 7 - 8 - 7 - 8 9 10 - 11 - - - - - - ."
    },
    bitti: {
      bpm: 100, kok: 57, olcek: "minor", akor: [0, 5, 0], bas: "x-------x-------", davul: "yok", lead: "triangle", ped: true, tek: true,
      melodi: "7 - 6 - 5 - 4 - 3 - 2 - 1 - - - 0 - - - - - - -"
    },
    son: {
      bpm: 98, kok: 50, olcek: "major", akor: [0, 5, 3, 4], bas: "x...x.x.x...x.x.", davul: "sakin", lead: "triangle", ped: true, arp: [0, 2, 4, 2],
      melodi: "4 - - 2 4 - 5 - 7 - - - 5 - 4 - 3 - - 2 3 - 4 - 5 - - - 4 - - - " +
              "7 - - 8 9 - 7 - 5 - - 4 5 - 7 - 8 - 7 - 5 - 4 - 4 - - - - - - -"
    }
  };

  var acik = true, kisik = false, istenen = null, simdiki = null;
  try { acik = localStorage.getItem("sr-muzik") !== "0"; } catch (e) {}

  var ctx = null, ana = null, gurultu = null, calan = null, zamanlayici = null;
  var SES = 0.3;

  function hazirMi() {
    if (ctx) return ctx.state === "running";
    var c = window.Ses && Ses.baglam && Ses.baglam(), cikis = c && Ses.cikis();
    if (!c || !cikis) return false;
    ctx = c;
    ana = ctx.createGain(); ana.gain.value = hedefSes(); ana.connect(cikis);
    gurultuYap();
    return ctx.state === "running";
  }
  function hedefSes() { return acik ? SES * (kisik ? 0.35 : 1) : 0; }
  function sesGuncelle() { if (ana) try { ana.gain.setTargetAtTime(hedefSes(), ctx.currentTime, 0.08); } catch (e) {} }

  function frek(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  // Ölçekte derece -> MIDI (derece 7 ve üstü bir oktav yukarı)
  function nota(p, derece, oktav) {
    var o = OLCEK[p.olcek] || OLCEK.minor, n = o.length;
    var ok = Math.floor(derece / n), d = ((derece % n) + n) % n;
    return p.kok + o[d] + 12 * (ok + (oktav || 0));
  }

  // ---------- Çalgılar ----------
  function zarf(g, t, atak, tepe, sure) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(tepe, t + atak);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
  }
  function osil(hat, t, tur, f, sure, tepe, atak, suzgec, f2) {
    var o = ctx.createOscillator(), g = ctx.createGain(), son = g;
    o.type = tur; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + sure * 0.6);
    zarf(g, t, atak || 0.005, tepe, sure);
    o.connect(g);
    if (suzgec) { var s = ctx.createBiquadFilter(); s.type = "lowpass"; s.frequency.value = suzgec; s.Q.value = 2; g.connect(s); son = s; }
    son.connect(hat);
    o.start(t); o.stop(t + sure + 0.03);
  }
  function gurul(hat, t, sure, tepe, tur, f, q) {
    var s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = gurultu; fl.type = tur; fl.frequency.value = f; fl.Q.value = q || 0.8;
    zarf(g, t, 0.002, tepe, sure);
    s.connect(fl); fl.connect(g); g.connect(hat);
    s.start(t, Math.random() * 0.5); s.stop(t + sure + 0.03);
  }
  var CALGI = {
    k: function (h, t) { osil(h, t, "sine", 150, 0.24, 0.9, 0.002, 0, 42); },
    s: function (h, t) { gurul(h, t, 0.15, 0.42, "bandpass", 1900, 0.7); osil(h, t, "triangle", 200, 0.09, 0.28, 0.002, 0, 150); },
    g: function (h, t) { gurul(h, t, 0.07, 0.12, "bandpass", 2200, 0.7); },
    h: function (h, t) { gurul(h, t, 0.035, 0.1, "highpass", 7500); },
    o: function (h, t) { gurul(h, t, 0.22, 0.08, "highpass", 6500); }
  };

  // ---------- Sıralayıcı ----------
  function hazirla(p) {
    if (p._hazir) return p;
    p._mel = (p.melodi || "").trim().split(/\s+/);
    p._davul = (Array.isArray(p.davul) ? p.davul : [p.davul || "yok"]).map(function (a) { return DAVUL[a] || DAVUL.yok; });
    var olcu = Math.max(p.akor.length, Math.ceil(p._mel.length / 8), p._davul.length);
    p._adim = olcu * 16;
    p._hazir = true;
    return p;
  }

  // Parçanın çıkış hattı ve melodi yankısı (synthwave havası)
  function hatKur(p) {
    var hat = ctx.createGain(); hat.gain.value = 1; hat.connect(ana);
    var yanki = ctx.createDelay(1), geri = ctx.createGain(), yg = ctx.createGain();
    yanki.delayTime.value = 60 / p.bpm * 0.75; geri.gain.value = 0.28; yg.gain.value = 0.3;
    yanki.connect(geri); geri.connect(yanki); yanki.connect(yg); yg.connect(hat);
    return { hat: hat, yanki: yanki };
  }
  function gurultuYap() {
    gurultu = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    var d = gurultu.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  function baslat(ad) {
    var p = PARCALAR[ad];
    durdur(0.35);
    if (!p) return;
    hazirla(p);
    var h = hatKur(p);
    calan = { p: p, ad: ad, hat: h.hat, yanki: h.yanki, adim: 0, zaman: ctx.currentTime + 0.08 };
    if (!zamanlayici) zamanlayici = setInterval(tik, 30);
  }

  function durdur(sure) {
    if (!calan) return;
    var h = calan.hat, y = calan.yanki;
    try { h.gain.setTargetAtTime(0.0001, ctx.currentTime, (sure || 0.2) / 3); } catch (e) {}
    setTimeout(function () { try { h.disconnect(); y.disconnect(); } catch (e) {} }, (sure || 0.2) * 1000 + 600);
    calan = null;
  }

  function adimCal(c, i, t) {
    var p = c.p, adimSure = 60 / p.bpm / 4, olcu = Math.floor(i / 16), a = i % 16;
    var kok = p.akor[olcu % p.akor.length];
    // Davul
    var dv = p._davul[olcu % p._davul.length];
    ["k", "s", "h"].forEach(function (tur) {
      var ch = dv[tur] && dv[tur][a];
      if (ch === "x") CALGI[tur](c.hat, t);
      else if (ch === "g" || ch === "o") CALGI[ch](c.hat, t);
    });
    // Bas
    var b = p.bas[a];
    if (b && b !== "." && b !== "-") {
      var uz = 1; while (p.bas[a + uz] === "-") uz++;
      var bn = nota(p, kok + (b === "5" ? 4 : 0), -1) + (b === "o" ? 12 : 0);
      osil(c.hat, t, "sawtooth", frek(bn), adimSure * uz * 0.92, 0.26, 0.004, 520 + (uz > 1 ? 300 : 0));
      osil(c.hat, t, "square", frek(bn - 12), adimSure * uz * 0.9, 0.08, 0.004, 300);
    }
    // Akor yayılımı: her ölçü başında
    if (p.ped && a === 0) {
      [0, 2, 4].forEach(function (d) {
        var f = frek(nota(p, kok + d, 0));
        osil(c.hat, t, "sawtooth", f * 1.003, adimSure * 16, 0.03, 0.25, 1300);
        osil(c.hat, t, "sawtooth", f * 0.997, adimSure * 16, 0.03, 0.25, 1300);
      });
    }
    // Arp
    if (p.arp) {
      var ad = p.arp[i % p.arp.length];
      osil(c.hat, t, "square", frek(nota(p, kok + ad, 1)), adimSure * 0.8, 0.045, 0.003, 2400);
    }
    // Melodi (8'lik: çift adımlarda)
    if (a % 2 === 0) {
      var mi = (i / 2) % Math.max(1, p._mel.length), tk = p._mel[mi];
      if (tk && tk !== "-" && tk !== ".") {
        var n = 1; while (p._mel[(mi + n) % p._mel.length] === "-" && n < 16) n++;
        var mf = frek(nota(p, +tk, 1)), ms = adimSure * 2 * n * 0.95;
        var g = ctx.createGain(); g.gain.value = 1; g.connect(c.hat); g.connect(c.yanki);
        osil(g, t, p.lead || "square", mf, ms, 0.12, 0.01, 3200);
        osil(g, t, p.lead || "square", mf * 1.006, ms, 0.05, 0.01, 2000);
      }
    }
  }

  function tik() {
    if (!calan) { if (istenen && acik && hazirMi()) baslat(istenen); return; }
    if (!ctx || ctx.state !== "running") return;
    var c = calan, adimSure = 60 / c.p.bpm / 4;
    if (c.zaman < ctx.currentTime - 0.5) c.zaman = ctx.currentTime + 0.05; // sekme arka plandaydıysa
    while (c.zaman < ctx.currentTime + 0.15) {
      if (c.p.tek && c.adim >= c.p._adim) { durdur(1.2); istenen = null; return; }
      adimCal(c, c.adim % c.p._adim, c.zaman);
      c.zaman += adimSure; c.adim++;
    }
  }

  // ---------- Dışarıya açık ----------
  var Muzik = {
    PARCALAR: PARCALAR,
    // ad: parça adı ya da null (sus)
    cal: function (ad) {
      if (ad === simdiki) return;
      simdiki = ad; istenen = ad;
      try {
        if (!ad) { if (ctx) durdur(0.4); return; }
        if (acik && hazirMi()) baslat(ad);
        else if (!zamanlayici) zamanlayici = setInterval(tik, 30);
      } catch (e) {}
    },
    simdiki: function () { return simdiki; },
    // Ayarlardan ses düzeyi (0..1; 0,7 varsayılan)
    seviye: function (v) { SES = Math.max(0, Math.min(1, v)) * 0.42; sesGuncelle(); },
    kis: function (k) { if (kisik === !!k) return; kisik = !!k; sesGuncelle(); },
    acik: function () { return acik; },
    ac: function (a) {
      acik = !!a;
      try { localStorage.setItem("sr-muzik", acik ? "1" : "0"); } catch (e) {}
      sesGuncelle();
      try { if (!acik && ctx) { durdur(0.2); } else if (acik && simdiki && hazirMi() && !calan) baslat(simdiki); } catch (e) {}
    },
    // Test: parçayı çevrim dışı işler (ses kartı gerekmez); Promise<AudioBuffer>. Çalan müziği etkilemez.
    isle: function (ad, sure) {
      var OAC = window.OfflineAudioContext, p = PARCALAR[ad];
      if (!OAC || !p) return null;
      var eski = { ctx: ctx, ana: ana, gurultu: gurultu }, oc = new OAC(1, Math.ceil(22050 * sure), 22050);
      try {
        ctx = oc; ana = oc.createGain(); ana.gain.value = SES; ana.connect(oc.destination); gurultuYap();
        hazirla(p);
        var h = hatKur(p), c = { p: p, hat: h.hat, yanki: h.yanki }, adimSure = 60 / p.bpm / 4;
        for (var i = 0, t = 0.02; t < sure - 0.05; i++, t += adimSure) { if (p.tek && i >= p._adim) break; adimCal(c, i % p._adim, t); }
      } finally { ctx = eski.ctx; ana = eski.ana; gurultu = eski.gurultu; }
      return oc.startRendering();
    },
    // Test: parçanın ölçü sayısı ve süresi (ses olmadan)
    bilgi: function (ad) { var p = PARCALAR[ad]; if (!p) return null; hazirla(p); return { adim: p._adim, sure: p._adim * 60 / p.bpm / 4 }; }
  };
  window.addEventListener("keydown", function (e) { if (e.code === "KeyM" && !e.repeat) Muzik.ac(!acik); });
  window.Muzik = Muzik;
})();
