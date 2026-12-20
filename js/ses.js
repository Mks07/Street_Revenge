// Ses: WebAudio ile anında üretilen ses efektleri (dosya yok). Global: window.Ses
// Ses.cal(ad, opts) efekt çalar; opts: { ses: 0..1, perde: çarpan }. WebAudio yoksa sessizce hiçbir şey yapmaz.
(function () {
  "use strict";

  var ctx = null, ana = null, gurultu = null, son = null;
  var efekt = 0.8;           // ana efekt sesi
  var aktif = 0, SINIR = 12; // aynı anda en çok ses

  // İlk kullanıcı hareketinde ses bağlamını kur ya da uyandır
  function hazirla() {
    try {
      if (!ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        ctx = new AC();
        ana = ctx.createGain();
        ana.gain.value = efekt;
        // Hafif sıkıştırıcı: üst üste binen vuruşlar patlamasın
        var sik = ctx.createDynamicsCompressor();
        sik.threshold.value = -14; sik.ratio.value = 6;
        ana.connect(sik); sik.connect(ctx.destination); son = sik;
        // 1 saniyelik beyaz gürültü tamponu
        gurultu = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        var d = gurultu.getChannelData(0);
        for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === "suspended" && ctx.resume) { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); }
      return true;
    } catch (e) { ctx = null; return false; }
  }
  ["keydown", "pointerdown", "touchstart", "mousedown"].forEach(function (t) {
    window.addEventListener(t, hazirla, { passive: true, capture: true });
  });

  function rasgele(m) { return m * (0.95 + Math.random() * 0.1); } // ±%5 perde

  // Zarf: hızlı atak, üstel sönüm
  function zarf(g, t, atak, tepe, sure) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(tepe, t + atak);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
  }

  // Osilatör: tür, başlangıç ve bitiş frekansı
  function ton(cikis, t, tur, f1, f2, sure, tepe, atak) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tur;
    o.frequency.setValueAtTime(f1, t);
    if (f2 && f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(1, f2), t + sure);
    zarf(g, t, atak || 0.004, tepe, sure);
    o.connect(g); g.connect(cikis);
    o.start(t); o.stop(t + sure + 0.02);
  }

  // Süzgeçli gürültü: süzgeç türü, frekans başı-sonu
  function hisirti(cikis, t, sure, tepe, tur, f1, f2, q, atak) {
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = gurultu;
    f.type = tur || "lowpass";
    f.frequency.setValueAtTime(f1, t);
    if (f2 && f2 !== f1) f.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + sure);
    f.Q.value = q || 1;
    zarf(g, t, atak || 0.003, tepe, sure);
    s.connect(f); f.connect(g); g.connect(cikis);
    s.start(t, Math.random() * 0.5); s.stop(t + sure + 0.02);
  }

  // Kısa ezgi: notalar [frekans, başlangıç, süre]
  function ezgi(cikis, t, notalar, tur, tepe) {
    notalar.forEach(function (n) { ton(cikis, t + n[1], tur, n[0], n[0], n[2], tepe, 0.01); });
  }

  // Nota frekansı (A4 = 69)
  function nf(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  var EFEKTLER = {
    savur: function (c, t, p) { hisirti(c, t, 0.16, 0.5, "bandpass", 900 * p, 2600 * p, 1.5, 0.05); return 0.2; },
    vur: function (c, t, p) {
      hisirti(c, t, 0.08, 0.9, "lowpass", 2400 * p, 400, 1);
      ton(c, t, "square", 220 * p, 70, 0.08, 0.35); return 0.12;
    },
    tekme: function (c, t, p) {
      hisirti(c, t, 0.12, 0.9, "lowpass", 1600 * p, 200, 1);
      ton(c, t, "triangle", 160 * p, 45, 0.14, 0.7); return 0.16;
    },
    agir: function (c, t, p) {
      hisirti(c, t, 0.3, 1, "lowpass", 3000 * p, 120, 0.8);
      ton(c, t, "sawtooth", 130 * p, 35, 0.3, 0.5);
      ton(c, t, "sine", 90 * p, 30, 0.35, 0.9); return 0.36;
    },
    blok: function (c, t, p) {
      ton(c, t, "square", 1800 * p, 1500 * p, 0.06, 0.25);
      ton(c, t, "triangle", 2700 * p, 2600 * p, 0.09, 0.2);
      hisirti(c, t, 0.03, 0.4, "highpass", 4000, 4000, 1); return 0.1;
    },
    zipla: function (c, t, p) { ton(c, t, "square", 260 * p, 620 * p, 0.12, 0.18); return 0.14; },
    in: function (c, t, p) { hisirti(c, t, 0.07, 0.6, "lowpass", 600 * p, 150, 1); return 0.08; },
    yere: function (c, t, p) {
      ton(c, t, "sine", 110 * p, 38, 0.28, 0.9);
      hisirti(c, t, 0.22, 0.7, "lowpass", 900 * p, 80, 1);
      hisirti(c, t + 0.09, 0.12, 0.35, "lowpass", 500 * p, 80, 1); return 0.3;
    },
    tut: function (c, t, p) {
      hisirti(c, t, 0.06, 0.6, "bandpass", 1200 * p, 700, 2);
      ton(c, t, "square", 180 * p, 140 * p, 0.05, 0.2); return 0.08;
    },
    firlat: function (c, t, p) {
      hisirti(c, t, 0.32, 0.6, "bandpass", 500 * p, 2400 * p, 1.2, 0.12);
      ton(c, t, "triangle", 200 * p, 90, 0.3, 0.2, 0.05); return 0.34;
    },
    ko: function (c, t, p) {
      hisirti(c, t, 0.25, 1, "lowpass", 2600 * p, 150, 1);
      ton(c, t, "square", 440 * p, 55, 0.45, 0.3);
      ton(c, t + 0.05, "sine", 80 * p, 30, 0.4, 0.8); return 0.5;
    },
    oyuncuKo: function (c, t, p) {
      ezgi(c, t, [[nf(64), 0, 0.14], [nf(60), 0.14, 0.14], [nf(57), 0.28, 0.14], [nf(52), 0.42, 0.4]], "square", 0.22);
      ton(c, t, "sine", 120, 40, 0.5, 0.6); return 0.85;
    },
    sec: function (c, t, p) { ton(c, t, "square", 880 * p, 880 * p, 0.05, 0.15); return 0.06; },
    onay: function (c, t, p) {
      ezgi(c, t, [[nf(76), 0, 0.07], [nf(83), 0.07, 0.14]], "square", 0.18); return 0.22;
    },
    baslat: function (c, t, p) {
      hisirti(c, t, 0.15, 0.8, "lowpass", 3000, 200, 1);
      ton(c, t, "sine", 110, 40, 0.25, 0.8);
      ezgi(c, t + 0.05, [[nf(69), 0, 0.08], [nf(76), 0.08, 0.08], [nf(81), 0.16, 0.3]], "sawtooth", 0.15); return 0.5;
    },
    patron: function (c, t, p) {
      ton(c, t, "sawtooth", 55, 50, 1.4, 0.35, 0.2);
      ton(c, t, "sawtooth", 58, 52, 1.4, 0.3, 0.2);  // hafif kayık iki ses: uğultu
      ton(c, t + 0.6, "square", nf(41), nf(40), 0.8, 0.18, 0.05);
      hisirti(c, t, 1.2, 0.3, "lowpass", 300, 80, 4, 0.3); return 1.5;
    },
    kazan: function (c, t, p) {
      // Özgün kısa zafer ezgisi (yaklaşık 1,5 sn)
      var n = [[72, 0, 0.1], [76, 0.1, 0.1], [79, 0.2, 0.1], [84, 0.3, 0.2], [81, 0.55, 0.1], [84, 0.65, 0.1], [88, 0.8, 0.6]];
      ezgi(c, t, n.map(function (x) { return [nf(x[0]), x[1], x[2]]; }), "square", 0.16);
      ezgi(c, t, [[nf(48), 0, 0.3], [nf(55), 0.3, 0.25], [nf(53), 0.55, 0.25], [nf(48), 0.8, 0.6]], "triangle", 0.35);
      return 1.5;
    },
    bitti: function (c, t, p) {
      var n = [[67, 0, 0.25], [66, 0.25, 0.25], [65, 0.5, 0.25], [64, 0.75, 0.7]];
      ezgi(c, t, n.map(function (x) { return [nf(x[0]), x[1], x[2]]; }), "square", 0.18);
      ezgi(c, t, [[nf(43), 0, 0.5], [nf(40), 0.5, 1]], "triangle", 0.35); return 1.5;
    },
    para: function (c, t, p) {
      ezgi(c, t, [[nf(88) * p, 0, 0.05], [nf(95) * p, 0.05, 0.12]], "square", 0.12); return 0.18;
    },
    ozel: function (c, t, p) {
      hisirti(c, t, 0.5, 0.7, "bandpass", 300 * p, 3500 * p, 1.5, 0.15);
      ton(c, t, "sawtooth", 110 * p, 440 * p, 0.45, 0.25, 0.05);
      ton(c, t + 0.05, "square", 220 * p, 880 * p, 0.4, 0.12, 0.05);
      ton(c, t + 0.35, "sine", 100 * p, 35, 0.3, 0.8); return 0.7;
    },
    cam: function (c, t, p) {
      hisirti(c, t, 0.35, 0.7, "highpass", 3000 * p, 6000, 1);
      for (var i = 0; i < 5; i++) {
        var f = (2000 + Math.random() * 3000) * p;
        ton(c, t + Math.random() * 0.15, "triangle", f, f * 0.98, 0.18, 0.12);
      }
      return 0.4;
    }
  };

  var ONEMLI = { oyuncuKo: 1, onay: 1, baslat: 1, patron: 1, kazan: 1, bitti: 1, sec: 1 };

  function cal(ad, opts) {
    try {
      if (!ctx || !EFEKTLER[ad] || efekt <= 0) return false;
      if (ctx.state === "suspended") return false;
      // Sınır dolunca sıradan vuruşlar düşer; menü ve ezgi sesleri her zaman çalar
      if (aktif >= SINIR && !ONEMLI[ad]) return false;
      opts = opts || {};
      var p = rasgele(opts.perde || 1);
      var t = ctx.currentTime + 0.005;
      var h = opts.ses == null ? 1 : Math.max(0, Math.min(1, opts.ses));
      // Efektin çıkış ucu; efektin döndürdüğü süre bitince sayaçtan düşer
      var g = ctx.createGain();
      g.gain.value = h;
      g.connect(ana);
      aktif++;
      var sure = EFEKTLER[ad](g, t, p) || 0.5;
      setTimeout(function () { aktif = Math.max(0, aktif - 1); try { g.disconnect(); } catch (e) {} }, (sure + 0.15) * 1000);
      return true;
    } catch (e) { return false; }
  }

  window.Ses = {
    cal: cal,
    hazirla: hazirla,
    acik: function () { return !!ctx && ctx.state === "running"; },
    ayar: function (o) {
      if (o && typeof o.efekt === "number") {
        efekt = Math.max(0, Math.min(1, o.efekt));
        try { if (ana) ana.gain.setValueAtTime(efekt, ctx.currentTime); } catch (e) {}
      }
    },
    efektSes: function () { return efekt; },
    // Müzik modülü için: ortak ses bağlamı ve sıkıştırıcı girişi (hazır değilse null)
    baglam: function () { return ctx; },
    cikis: function () { return son; },
    adlar: Object.keys(EFEKTLER)
  };
})();
