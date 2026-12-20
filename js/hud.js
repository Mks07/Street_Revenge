// Hud: oyuncu adı, can çubuğu, hak, puan; bölüm adı ve süre; son vurulan düşman; patron çubuğu; "GO" oku. Global: window.Hud
(function () {
  "use strict";
  var P = window.Piksel, W = 384, H = 216;

  function cubuk(c, x, y, w, h, oran, renk, arka) {
    P.kutu(c, x - 1, y - 1, w + 2, h + 2, "#000");
    P.kutu(c, x, y, w, h, arka || "#3a0d12");
    var d = Math.max(0, Math.round(w * Math.max(0, Math.min(1, oran))));
    P.kutu(c, x, y, d, h, renk);
    if (d > 2) P.kutu(c, x, y, d, 1, P.ton(renk, 1.4));
    for (var i = 8; i < w; i += 8) P.kutu(c, x + i, y, 1, h, "rgba(0,0,0,0.35)");
  }

  function oyuncuKutu(c, o, x, sag) {
    // Hakkı biten oyuncu: yeniden katılma çağrısı
    if (o.yok) {
      if (Math.floor(Date.now() / 600) % 2) P.yazi(c, (o.no + 1) + "P PRESS START", sag ? x + 122 : x, 8, o.no === 0 ? "#4fc3ff" : "#ff9a80", { golge: "#000", hiza: sag ? "sag" : null });
      return;
    }
    var hz = sag ? "sag" : null, rk = o.no === 0 ? "#4fc3ff" : "#ff7a59";
    P.yazi(c, (o.no + 1) + "P " + o.isim, sag ? x + 110 : x, 4, rk, { golge: "#000", hiza: hz });
    P.yazi(c, ("000000" + o.puan).slice(-6), sag ? x : x + 110, 4, "#ffe14d", { golge: "#000", hiza: sag ? null : "sag" });
    var oran = o.can / o.canMaks, renk = oran > 0.5 ? "#f6d32d" : oran > 0.25 ? "#ff9f1c" : "#ff3b3b";
    if (oran <= 0.25 && Math.floor(Date.now() / 200) % 2) renk = "#ffffff";
    cubuk(c, x, 14, 92, 5, oran, renk);
    // Vuruş sayacı
    if (o.seri >= 3 && o.seriT > 0) P.yazi(c, o.seri + " HITS!", sag ? x + 122 : x, 28, o.seri >= 8 ? "#ff7a3f" : "#ffe14d", { kenar: "#3a1a00", hiza: sag ? "sag" : null });
    P.yazi(c, "x" + Math.max(0, o.hak), x + 97, 13, "#fff", { golge: "#000" });
    // Eldeki silah: simge ve dayanıklılık noktaları
    if (o.silah && window.EsyaCiz) {
      var sx = sag ? x - 22 : x + 122;
      EsyaCiz.ikon(c, o.silah.tip, sx, 3);
      for (var i = 0; i < o.silah.dayanik; i++) P.kutu(c, sx + (i % 6) * 2, 13 + Math.floor(i / 6) * 3, 1, 2, i < 2 ? "#ff5252" : "#9ef01a");
    }
  }

  var Hud = {
    ciz: function (c, oyun) {
      P.kutu(c, 0, 0, W, 24, "rgba(8,6,16,0.72)");
      P.kutu(c, 0, 24, W, 1, "rgba(255,255,255,0.12)");
      var o1 = oyun.oyuncular[0];
      if (o1) oyuncuKutu(c, o1, 6, false);
      var o2 = oyun.oyuncular[1];
      if (o2) oyuncuKutu(c, o2, W - 128, true);
      // Orta: bölüm ve süre
      var b = oyun.bolum;
      if (b) {
        P.yazi(c, "STAGE " + b.no, W / 2, 3, "#c9c3e6", { hiza: "orta", golge: "#000" });
        var s = Math.max(0, Math.ceil(oyun.sure));
        P.yazi(c, s, W / 2, 12, s <= 20 && Math.floor(oyun.sure * 3) % 2 ? "#ff3b3b" : "#ffffff", { hiza: "orta", golge: "#000" });
      }
      // Son vurulan düşman (1P için)
      if (!o2 && o1 && o1.sonHedef && o1.sonHedefT > 0 && !o1.sonHedef.T.patron) {
        var e = o1.sonHedef;
        P.yazi(c, e.isim, W - 6, 4, "#ff8a8a", { hiza: "sag", golge: "#000" });
        cubuk(c, W - 66, 14, 60, 4, e.can / e.canMaks, "#e53935");
      } else if (!o2) {
        if (Math.floor(Date.now() / 600) % 2) P.yazi(c, "2P PRESS START", W - 6, 8, "#ff9a80", { hiza: "sag", golge: "#000" });
      }
      // Patron çubuğu
      // (ikizlerde iki çubuk yan yana)
      var pl = b && b.patronlar ? b.patronlar.filter(function (q) { return !q.sil && !q.klon; }) : [];
      if (pl.length) {
        P.kutu(c, 0, H - 17, W, 17, "rgba(8,6,16,0.72)");
        var gw = (W - 8) / pl.length;
        pl.forEach(function (p, i) {
          var x0 = 4 + i * gw, iw = Math.max(36, P.genislik(p.isim) + 6);
          P.yazi(c, p.isim, x0 + 4, H - 13, "#ff5252", { golge: "#000" });
          cubuk(c, x0 + iw, H - 12, gw - iw - 8, 6, Math.max(0, p.can) / p.canMaks, p.ofke ? "#ff1744" : "#d81b60", "#2a0710");
        });
      }
      // İlerle oku
      if (b && b.git > 0 && Math.floor(b.git * 3) % 2) {
        P.yazi(c, "GO", W - 34, 70, "#ffe14d", { olcek: 2, kenar: "#000" });
        for (var i = 0; i < 6; i++) P.kutu(c, W - 30 + i, 88 + i, 1, 13 - i * 2, "#ffe14d");
      }
      // Patron girişi
      if (b && b.patronYazi > 0 && !(oyun.koYazi > 0) && (b.yeniPatron || b.patron)) {
        var a = Math.min(1, b.patronYazi * 2), yp = b.yeniPatron || b.patron;
        c.globalAlpha = a;
        P.kutu(c, 0, 72, W, 34, "rgba(0,0,0,0.6)");
        P.yazi(c, yp.isim, W / 2, 76, "#ff5252", { olcek: 2, hiza: "orta", kenar: "#000" });
        P.yazi(c, yp.T.unvan || "", W / 2, 94, "#ffffff", { hiza: "orta", golge: "#000" });
        c.globalAlpha = 1;
      }
      if (b && b.ofkeYazi > 0 && b.ofkeEden) {
        P.yazi(c, b.ofkeEden.isim + ": GET HIM, BOYS!", W / 2, 40, "#ffb4b4", { hiza: "orta", kenar: "#000" });
      }
    }
  };
  window.Hud = Hud;
})();
