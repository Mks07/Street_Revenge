// Dunya: x (yatay) + z (derinlik) + y (yükseklik) koordinatları, kamera, sarsıntı, vuruş donması, parçacıklar. Global: window.Dunya
// Ekranda ayak çizgisi: ekranY = ZU + z - y. z büyüdükçe karakter öne (aşağı) gelir ve önde çizilir.
(function () {
  "use strict";
  var P = window.Piksel, W = 384;

  var D = {
    ZU: 146,          // z = 0 (en arka) ayak çizgisi
    ZM: 58,           // en büyük z (en ön)
    uzunluk: 2560,
    kam: { x: 0, kilit: Infinity, sx: 0, sy: 0, sars: 0, sarsGuc: 0 },
    varliklar: [],    // dövüşçüler (oyuncular + düşmanlar)
    parca: [],        // kıvılcım, kan damlası, toz, puan yazısı
    leke: [],         // yerdeki küçük kan lekeleri (zamanla silinir)
    esyalar: [],      // yerdeki alınabilir eşyalar (silah, yiyecek, para)
    nesneler: [],     // kırılabilir nesneler (kasa, varil, çöp kutusu...)
    mermiler: [],     // havada giden fırlatılmış silah ve ağır nesneler
    durak: 0,         // vuruş donması (kare)
    zaman: 0,
    kan: true,        // ayarlardan kapatılabilir; az kan: yalnız ağır vuruşta birkaç damla

    sifirla: function (uzunluk) {
      D.uzunluk = uzunluk;
      D.kam = { x: 0, kilit: Infinity, sx: 0, sy: 0, sars: 0, sarsGuc: 0 };
      D.varliklar = []; D.parca = []; D.leke = []; D.durak = 0; D.zaman = 0; D.yavas = 0;
      D.esyalar = []; D.nesneler = []; D.mermiler = [];
    },

    ex: function (x) { return Math.round(x - D.kam.x + D.kam.sx); },
    ey: function (z, y) { return Math.round(D.ZU + z - (y || 0) + D.kam.sy); },

    sars: function (guc, sure) { D.kam.sarsGuc = Math.max(D.kam.sarsGuc, guc); D.kam.sars = Math.max(D.kam.sars, sure); },
    dondur: function (kare) { D.durak = Math.max(D.durak, kare); },

    // Kamera yalnız ileri gider (sağa), kilit varken kilide kadar
    kamera: function (dt, oyuncular) {
      var canli = oyuncular.filter(function (o) { return !o.yok; });
      if (canli.length) {
        var ort = canli.reduce(function (s, o) { return s + o.x; }, 0) / canli.length;
        var enSol = Math.min.apply(null, canli.map(function (o) { return o.x; }));
        // İki oyuncuda kamera en gerideki oyuncuyu ekrandan atmaz (öndeki sağ kenarda bekler)
        var hedef = Math.min(ort - W * 0.42, enSol - 14, D.kilit(), D.uzunluk - W);
        if (hedef > D.kam.x) D.kam.x += Math.max(0.5, (hedef - D.kam.x) * Math.min(1, dt * 5));
        if (D.kam.x > D.kam.kilit) D.kam.x = D.kam.kilit;
        D.kam.x = Math.max(0, Math.min(D.kam.x, D.uzunluk - W));
      }
      var k = D.kam;
      if (k.sars > 0) {
        k.sars -= dt;
        var g = k.sarsGuc * Math.min(1, k.sars * 8);
        k.sx = Math.round((Math.random() * 2 - 1) * g); k.sy = Math.round((Math.random() * 2 - 1) * g);
        if (k.sars <= 0) { k.sx = k.sy = 0; k.sarsGuc = 0; }
      }
    },
    kilit: function () { return D.kam.kilit; },

    // ---------- Parçacıklar ----------
    kivilcim: function (x, z, y, agir, blok) {
      D.parca.push({ tip: "yildiz", x: x, z: z, y: y, t: 0, sure: agir ? 0.2 : 0.14, agir: agir, blok: blok });
      var n = agir ? 6 : 3;
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2, h = 60 + Math.random() * 80;
        D.parca.push({ tip: "kivilcim", x: x, z: z, y: y, vx: Math.cos(a) * h, vy: Math.sin(a) * h, t: 0, sure: 0.15 + Math.random() * 0.1, renk: blok ? "#9cf" : (i % 2 ? "#fff6a0" : "#fff") });
      }
    },
    kanDamla: function (x, z, y, yon, n) {
      if (!D.kan) return;
      for (var i = 0; i < n; i++) {
        D.parca.push({ tip: "kan", x: x, z: z, y: y, vx: yon * (30 + Math.random() * 60), vy: 40 + Math.random() * 70, t: 0, sure: 3 });
      }
    },
    toz: function (x, z, n) {
      for (var i = 0; i < (n || 4); i++) {
        D.parca.push({ tip: "toz", x: x + (Math.random() * 16 - 8), z: z, y: 2, vx: (Math.random() * 2 - 1) * 30, vy: 10 + Math.random() * 15, t: 0, sure: 0.35 + Math.random() * 0.2 });
      }
    },
    // Kırılan nesne parçaları: renkli, yerçekimli, sekerek dağılır
    parcaSac: function (x, z, y, renkler, n) {
      for (var i = 0; i < n; i++) {
        D.parca.push({ tip: "parca", x: x + (Math.random() * 10 - 5), z: z + Math.random() * 3, y: y + Math.random() * 8, vx: (Math.random() * 2 - 1) * 90, vy: 60 + Math.random() * 110, t: 0, sure: 0.7 + Math.random() * 0.4, renk: renkler[i % renkler.length], b: Math.random() < 0.5 ? 2 : 1 });
      }
    },
    puanYazi: function (x, z, y, metin, renk) {
      D.parca.push({ tip: "yazi", x: x, z: z, y: y, vy: 30, t: 0, sure: 0.8, metin: metin, renk: renk || "#ffe14d" });
    },

    parcaGuncelle: function (dt) {
      D.zaman += dt;
      for (var i = D.parca.length - 1; i >= 0; i--) {
        var p = D.parca[i];
        p.t += dt;
        if (p.tip === "kivilcim") { p.x += p.vx * dt; p.y -= p.vy * dt * 0.6; p.vx *= 0.9; p.vy *= 0.9; }
        else if (p.tip === "toz") { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.92; }
        else if (p.tip === "yazi") { p.y += p.vy * dt; p.vy *= 0.95; }
        else if (p.tip === "parca") { p.x += p.vx * dt; p.vy -= 420 * dt; p.y += p.vy * dt; if (p.y < 0) { p.y = 0; p.vy = -p.vy * 0.35; p.vx *= 0.6; } }
        else if (p.tip === "kan") {
          p.x += p.vx * dt; p.vy -= 400 * dt; p.y += p.vy * dt;
          if (p.y <= 0) {
            if (D.leke.length < 40) D.leke.push({ x: p.x, z: p.z + (Math.random() * 4 - 2), t: 0, w: 1 + (Math.random() < 0.4 ? 1 : 0) });
            p.t = p.sure;
          }
        }
        if (p.t >= p.sure) D.parca.splice(i, 1);
      }
      for (var j = D.leke.length - 1; j >= 0; j--) { D.leke[j].t += dt; if (D.leke[j].t > 6) D.leke.splice(j, 1); }
    },

    // Zemindeki lekeler: dövüşçülerden önce
    lekeCiz: function (c) {
      D.leke.forEach(function (l) {
        if (l.t > 5 && Math.floor(l.t * 10) % 2) return;
        P.kutu(c, D.ex(l.x), D.ey(l.z, 0), l.w + 1, 1, "#7a0f14");
      });
    },
    // Üstteki parçacıklar: dövüşçülerden sonra
    parcaCiz: function (c) {
      D.parca.forEach(function (p) {
        var x = D.ex(p.x), y = D.ey(p.z, p.y);
        if (p.tip === "yildiz") {
          var r = Math.round((p.agir ? 9 : 6) * (1 - p.t / p.sure) + 2), r2 = Math.round(r * 0.45);
          var renk = p.blok ? "#8cf" : "#fff";
          P.kutu(c, x - r, y, r * 2 + 1, 1, renk); P.kutu(c, x, y - r, 1, r * 2 + 1, renk);
          P.kutu(c, x - r2, y - r2, r2 * 2 + 1, r2 * 2 + 1, p.blok ? "#4af" : "#ffe14d");
          P.kutu(c, x - 1, y - 1, 3, 3, "#fff");
        } else if (p.tip === "kivilcim") {
          P.kutu(c, x, y, 1, 1, p.renk);
        } else if (p.tip === "parca") {
          if (p.t > p.sure * 0.75 && Math.floor(p.t * 20) % 2) return;
          P.kutu(c, x, y, p.b, 1, p.renk);
        } else if (p.tip === "kan") {
          P.kutu(c, x, y, 1, 2, "#b3121c");
        } else if (p.tip === "toz") {
          var s = p.t / p.sure;
          P.kutu(c, x, y, s < 0.5 ? 2 : 1, s < 0.5 ? 2 : 1, s < 0.5 ? "#9a95a8" : "#6d6878");
        } else if (p.tip === "yazi") {
          if (p.t > p.sure * 0.7 && Math.floor(p.t * 20) % 2) return;
          P.yazi(c, p.metin, x, y, p.renk, { hiza: "orta", golge: "#000" });
        }
      });
    },

    // Gölge: karakterin ayak izdüşümü, yükseldikçe küçülür
    golge: function (c, x, z, y, gen, zm) {
      zm = zm || 0;
      if (zm < -100) return;
      var k = Math.max(0.4, 1 - (y - zm) / 120);
      P.elips(c, D.ex(x), D.ey(z, zm), Math.round(gen * 0.55 * k), 2, "rgba(0,0,0,0.45)");
    }
  };

  window.Dunya = D;
})();
