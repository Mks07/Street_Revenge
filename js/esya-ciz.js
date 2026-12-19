// EsyaCiz: silahlar, yiyecekler, kırılan nesneler ve taşınan ağır nesnelerin piksel çizimi. Global: window.EsyaCiz
// Her şey koddan çizilir (görsel dosya yok). Kenar rengi karakterlerle aynı: "#140c18". Yalnız tam sayı fillRect.
// Sabit görünümlü nesneler (yiyecek, kasa, varil...) bir kez küçük tuvale çizilip saklanır, sonra drawImage ile basılır.
(function () {
  "use strict";
  var P = window.Piksel;
  var O = "#140c18";
  var SILAH = ["sopa", "boru", "zincir", "bicak"];
  var YIYECEK = ["tavuk", "burger", "para"];
  var NESNE = ["kasa", "varil", "cop", "kutu", "telefon"];
  var TIPLER = SILAH.concat(YIYECEK, NESNE);

  function R(c, x, y, w, h, r) { c.fillStyle = r; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function tamam(v) { return typeof v === "number" && isFinite(v) ? v : 0; }

  // Bilinmeyen tip: küçük eflatun kutu (asla hata atma)
  function bilinmeyen(c, x, y) {
    R(c, x - 4, y - 8, 8, 8, O);
    R(c, x - 3, y - 7, 6, 6, "#ff00ff");
    R(c, x - 3, y - 7, 2, 1, "#ff9cff");
  }

  // Yere düşen yumuşak gölge
  function golge(c, x, y, rx) {
    c.fillStyle = "rgba(0,0,0,0.35)";
    c.fillRect(Math.round(x - rx + 1), Math.round(y - 1), Math.round(rx * 2 - 2), 1);
    c.fillRect(Math.round(x - rx), Math.round(y), Math.round(rx * 2), 1);
    c.fillRect(Math.round(x - rx + 1), Math.round(y + 1), Math.round(rx * 2 - 2), 1);
  }

  // Parıltı: her 1,5 sn'de kısa bir yıldızcık (t saniye, faz konuma göre kaydırır)
  function parilti(c, x, y, t, faz) {
    var p = ((tamam(t) + faz) % 1.5 + 1.5) % 1.5;
    if (p > 0.32) return;
    x = Math.round(x); y = Math.round(y);
    if (p < 0.08 || p > 0.24) { R(c, x, y, 1, 1, "#ffffff"); return; }
    R(c, x - 1, y, 3, 1, "#fff6c8"); R(c, x, y - 1, 1, 3, "#fff6c8"); R(c, x, y, 1, 1, "#ffffff");
    if (p > 0.12 && p < 0.2) { R(c, x - 2, y, 1, 1, "#c8d8ff"); R(c, x + 2, y, 1, 1, "#c8d8ff"); R(c, x, y - 2, 1, 1, "#c8d8ff"); R(c, x, y + 2, 1, 1, "#c8d8ff"); }
  }

  // ---------------------------------------------------------------------------------------------
  // Çubuk silahlar: tutuştan uca doğru yön boyunca kalın piksel çizgilerle (önce koyu kenar, sonra dolgu)
  // Parça: a..b uzaklık (piksel, dipten), k kalınlık, r renk. ince: 1 px süs çizgisi, yan: dik kayma (- = üst/ışık yanı)
  var TANIM = {
    sopa: {
      boy: 14, tut: 2,
      parca: [{ a: 0, b: 0.6, k: 2, r: "#4a2c1c" }, { a: 0.5, b: 6, k: 1, r: "#3c3048" }, { a: 6, b: 9.5, k: 2, r: "#b07c40" }, { a: 9, b: 13.6, k: 3, r: "#b07c40" }],
      ince: [{ a: 6.5, b: 13, yan: -0.6, r: "#e2b878" }, { a: 10, b: 13, yan: 0.9, r: "#7a5028" }, { a: 1.5, b: 2, yan: 0, r: "#6a6080" }, { a: 3.5, b: 4, yan: 0, r: "#6a6080" }]
    },
    boru: {
      boy: 15, tut: 3,
      parca: [{ a: 0, b: 15, k: 2, r: "#7e8692" }, { a: 0, b: 0.6, k: 2, r: "#4c525e" }, { a: 14.4, b: 15, k: 2, r: "#4c525e" }],
      ince: [{ a: 1.5, b: 13.5, yan: -0.5, r: "#d0d8e2" }, { a: 7, b: 8, yan: -0.5, r: "#ffffff" }]
    },
    bicak: {
      boy: 8, tut: 1,
      parca: [{ a: 0, b: 2.5, k: 2, r: "#5a321e" }, { a: 2.8, b: 3.2, k: 3, r: "#8a8e98" }, { a: 3.6, b: 6.4, k: 2, r: "#b8c2ce" }, { a: 6.4, b: 8, k: 1, r: "#b8c2ce" }],
      ince: [{ a: 0.5, b: 1, yan: -0.5, r: "#8a5a38" }, { a: 5, b: 5, yan: -0.5, r: "#ffffff" }]
    },
    zincir: { boy: 16, tut: 1 }
  };

  // Yön vektörleri: u ileri, n "üst" dik (ışık yanı: ekranda yukarı ya da sola bakan dik)
  function yon(aci) {
    var ux = Math.cos(aci), uy = Math.sin(aci), nx = uy, ny = -ux;
    if (ny > 0.001 || (Math.abs(ny) <= 0.001 && nx > 0)) { nx = -nx; ny = -ny; }
    return { ux: ux, uy: uy, nx: nx, ny: ny };
  }

  function cubuk(c, tip, x, y, aci, bas, olcek) {
    var T = TANIM[tip], v = yon(aci), s = olcek || 1;
    function nk(d, yan) { return [x + v.ux * (bas + d * s) + v.nx * (yan || 0), y + v.uy * (bas + d * s) + v.ny * (yan || 0)]; }
    var i, p, A, B;
    for (i = 0; i < T.parca.length; i++) { p = T.parca[i]; A = nk(p.a); B = nk(p.b); P.cizgi(c, A[0], A[1], B[0], B[1], p.k + 2, O); }
    for (i = 0; i < T.parca.length; i++) { p = T.parca[i]; A = nk(p.a); B = nk(p.b); P.cizgi(c, A[0], A[1], B[0], B[1], p.k, p.r); }
    for (i = 0; i < T.ince.length; i++) { p = T.ince[i]; A = nk(p.a, p.yan); B = nk(p.b, p.yan); P.cizgi(c, A[0], A[1], B[0], B[1], 1, p.r); }
  }

  // Zincir: halkalar sırayla 2x2 ve 1x1; ortası 3 px sarkar (sarkma "aşağı" dike doğru)
  function halkalar(c, noktalar) {
    var i, q, px, py;
    for (i = 0; i < noktalar.length; i++) {
      q = noktalar[i]; px = Math.round(q[0]); py = Math.round(q[1]);
      if (i % 2 === 0) R(c, px - 2, py - 2, 4, 4, O); else R(c, px - 1, py - 1, 3, 3, O);
    }
    for (i = 0; i < noktalar.length; i++) {
      q = noktalar[i]; px = Math.round(q[0]); py = Math.round(q[1]);
      if (i % 2 === 0) { R(c, px - 1, py - 1, 2, 2, "#9aa2ae"); R(c, px - 1, py - 1, 1, 1, "#e0e6ee"); R(c, px, py, 1, 1, "#5e6470"); }
      else R(c, px, py, 1, 1, "#767e8a");
    }
  }

  function zincir(c, x, y, aci, bas, olcek, sarkma) {
    var v = yon(aci), s = olcek || 1, boy = 16 * s, adim = 1.6, n = Math.max(2, Math.round(boy / adim)), nok = [];
    var sk = sarkma == null ? 3 : sarkma;
    for (var i = 0; i <= n; i++) {
      var d = (i / n) * boy, sag = Math.sin(Math.PI * i / n) * sk;
      // aşağı dik = ışık yanının tersi
      nok.push([x + v.ux * (bas + d) - v.nx * sag, y + v.uy * (bas + d) - v.ny * sag]);
    }
    halkalar(c, nok);
  }

  function silahCiz(c, tip, x, y, aci, ortala, olcek) {
    var T = TANIM[tip], s = olcek || 1;
    var bas = ortala ? -T.boy * s / 2 : -T.tut * s;
    if (tip === "zincir") zincir(c, x, y, aci, bas, s, ortala ? 2 : 3);
    else cubuk(c, tip, x, y, aci, bas, s);
  }

  // ---------------------------------------------------------------------------------------------
  // Saklanan küçük tuvaller
  var ON = {};
  function tuval(ad, w, h, fn) {
    if (ON[ad]) return ON[ad];
    var t = P.tuval(w, h);
    fn(t.ctx, w, h);
    ON[ad] = t.tuval;
    return t.tuval;
  }

  // ---- Kasa (18x16): tahta, çerçeve, çapraz destek
  var KS = { d: "#ecc088", a: "#c8925a", b: "#9a6838", c: "#6a4224" };
  function kasaCiz(c, ev) {
    R(c, 0, 0, 18, 16, O);
    R(c, 1, 1, 16, 14, KS.b);
    // içteki tahtalar ve aralar
    R(c, 3, 3, 12, 10, KS.b);
    R(c, 3, 6, 12, 1, KS.c); R(c, 3, 10, 12, 1, KS.c);
    R(c, 3, 7, 12, 1, KS.a); R(c, 3, 11, 12, 1, KS.a);
    R(c, 3, 3, 12, 1, KS.c); R(c, 3, 3, 1, 10, KS.c);
    // çapraz destek
    P.cizgi(c, 4, 12, 14, 3, 4, KS.c);
    P.cizgi(c, 4, 12, 14, 3, 2, KS.a);
    P.cizgi(c, 4, 11, 13, 3, 1, KS.d);
    // çerçeve
    R(c, 1, 1, 16, 2, KS.a); R(c, 1, 1, 16, 1, KS.d);
    R(c, 1, 13, 16, 2, KS.a); R(c, 1, 14, 16, 1, KS.c);
    R(c, 1, 1, 2, 14, KS.a); R(c, 1, 1, 1, 13, KS.d);
    R(c, 15, 1, 2, 14, KS.b); R(c, 16, 1, 1, 14, KS.c);
    // çiviler
    R(c, 2, 2, 1, 1, KS.c); R(c, 15, 2, 1, 1, O); R(c, 2, 13, 1, 1, KS.c); R(c, 15, 13, 1, 1, O);
    if (ev >= 1) {
      // çatlak
      R(c, 9, 3, 1, 2, O); R(c, 10, 5, 1, 2, O); R(c, 9, 7, 1, 2, O); R(c, 8, 9, 1, 1, O);
      R(c, 10, 3, 1, 1, KS.d); R(c, 11, 6, 1, 1, KS.d);
      R(c, 5, 12, 2, 1, O);
    }
    if (ev >= 2) {
      // kırık delik ve kopan köşe
      R(c, 5, 7, 5, 3, O); R(c, 6, 6, 3, 1, O); R(c, 6, 10, 2, 1, O);
      R(c, 5, 6, 1, 1, KS.d); R(c, 10, 8, 1, 1, KS.d); R(c, 7, 11, 1, 1, KS.d);
      c.clearRect(15, 0, 3, 2); c.clearRect(17, 2, 1, 1);
      R(c, 15, 2, 2, 1, O); R(c, 14, 1, 1, 1, O); R(c, 17, 3, 1, 1, O);
      R(c, 12, 13, 1, 2, O);
    }
  }

  // ---- Varil (14x20): kırmızı çelik, kaburgalar, sarı-siyah tehlike şeridi
  var VR = { h: "#f2967a", l: "#d65a44", m: "#ac3a2e", d: "#6e1e1e", y: "#e8c030", yd: "#b08a18", s: "#2a1c1c" };
  var VRS = ["d", "m", "l", "h", "l", "m", "m", "m", "m", "m", "d", "d"];
  function varilCiz(c, ev) {
    R(c, 1, 0, 12, 20, O); R(c, 0, 1, 14, 18, O);
    for (var i = 0; i < 12; i++) {
      var k = VRS[i], x = i + 1;
      R(c, x, 1, 1, 18, VR[k]);
      // kaburgalar: bir açık bir koyu satır
      var ust = k === "d" ? "m" : k === "m" ? "l" : "h";
      R(c, x, 5, 1, 1, VR[ust]); R(c, x, 6, 1, 1, VR.d);
      R(c, x, 14, 1, 1, VR[ust]); R(c, x, 15, 1, 1, VR.d);
      // tehlike şeridi
      for (var y = 8; y <= 11; y++) {
        var sari = (x + y) % 4 < 2;
        var r = sari ? (k === "d" ? VR.yd : VR.y) : VR.s;
        R(c, x, y, 1, 1, r);
      }
    }
    // kapak: üst ağız ve tapa
    R(c, 1, 1, 12, 1, VR.l); R(c, 3, 1, 6, 1, VR.h); R(c, 1, 2, 12, 1, VR.d); R(c, 9, 1, 2, 1, O);
    R(c, 1, 18, 12, 1, VR.d);
    if (ev >= 1) {
      // göçük
      R(c, 7, 3, 3, 2, VR.d); R(c, 8, 4, 1, 1, O); R(c, 7, 5, 3, 1, VR.h);
      R(c, 3, 12, 2, 1, VR.d); R(c, 3, 13, 2, 1, VR.h);
    }
    if (ev >= 2) {
      // delik, sızıntı, eğik ağız
      R(c, 5, 12, 3, 2, O); R(c, 6, 14, 1, 3, "#1a1414"); R(c, 6, 17, 2, 1, "#1a1414"); R(c, 5, 11, 1, 1, VR.h);
      R(c, 2, 7, 3, 1, VR.d); R(c, 2, 8, 2, 2, O);
      c.clearRect(0, 0, 4, 1); c.clearRect(0, 1, 2, 1);
      R(c, 2, 1, 2, 1, O); R(c, 1, 2, 1, 1, O);
    }
  }

  // ---- Çöp kutusu (14x20; asıl şekil 13x18 alt kısımda, kapak kalkınca üstte yer kalır)
  var CP = { h: "#dfe6ec", l: "#b4bcc6", m: "#8a929c", d: "#5a626c", e: "#3c424c" };
  var CPS = ["d", "m", "l", "h", "l", "m", "d", "m", "m", "d", "m", "e"];
  function copCiz(c, ev) {
    var kk = ev >= 2 ? -1 : 0; // kapak kalkması
    // gövde (y 7..19), alta doğru biraz daralır
    R(c, 1, 7, 12, 12, O); R(c, 2, 19, 10, 1, O);
    for (var i = 0; i < 10; i++) {
      var k = CPS[i + 1], x = i + 2;
      R(c, x, 7, 1, 12, CP[k]);
      if (i % 2 === 1) R(c, x, 9, 1, 8, CP[k === "h" ? "l" : k === "l" ? "m" : "d"]);
    }
    R(c, 2, 8, 10, 1, CP.h); R(c, 2, 17, 10, 1, CP.l); R(c, 2, 18, 10, 1, CP.e);
    // hafif göçük (hep var)
    R(c, 9, 11, 2, 2, CP.e); R(c, 9, 13, 2, 1, CP.h);
    // kapak
    var y0 = 2 + kk;
    R(c, 0, y0 + 2, 14, 4, O); R(c, 2, y0 + 1, 10, 1, O); R(c, 5, y0 - 1, 4, 2, O);
    R(c, 6, y0, 2, 1, CP.l);
    R(c, 3, y0 + 2, 8, 1, CP.l); R(c, 1, y0 + 3, 12, 1, CP.h); R(c, 1, y0 + 4, 12, 1, CP.m); R(c, 11, y0 + 3, 2, 2, CP.d);
    R(c, 3, y0 + 2, 3, 1, CP.h);
    if (ev >= 1) {
      R(c, 4, 13, 2, 3, CP.e); R(c, 4, 16, 2, 1, CP.h); R(c, 3, 12, 1, 1, CP.h);
    }
    if (ev >= 2) {
      R(c, 6, 9, 3, 3, CP.e); R(c, 7, 10, 1, 1, O); R(c, 6, 12, 3, 1, CP.h);
      // kalkan kapağın altında boşluk: gövde ağzı karanlık
      R(c, 2, 6, 10, 1, O); R(c, 2, 7, 10, 1, "#24202c");
    }
  }

  // ---- Karton kutular (16x18): iki kutu üst üste
  var KT = { l: "#dcae6c", m: "#b8884a", d: "#86602e", e: "#5e4020", b: "#e8d4a0" };
  function kartonKutu(c, x, y, w, h) {
    R(c, x, y, w, h, O);
    R(c, x + 1, y + 1, w - 2, h - 2, KT.m);
    R(c, x + 1, y + 1, w - 2, 2, KT.l);
    R(c, x + 1, y + 3, w - 2, 1, KT.d);
    R(c, x + w - 2, y + 4, 1, h - 5, KT.d);
    R(c, (x + w / 2) | 0, y + 1, 2, 4, KT.b);
    R(c, x + 2, y + 5, 3, 1, KT.e); R(c, x + 3, y + 6, 1, 2, KT.e);
  }
  function kutuCiz(c, ev) {
    kartonKutu(c, 0, 8, 16, 10);
    if (ev < 2) kartonKutu(c, 2, 0, 12, 9);
    else {
      // ezilen üst kutu: basık ve yırtık
      kartonKutu(c, 2, 3, 12, 6);
      R(c, 6, 3, 4, 1, O); R(c, 7, 4, 2, 1, KT.e); R(c, 3, 6, 1, 1, KT.l);
      R(c, 11, 12, 3, 3, O); R(c, 11, 11, 1, 1, KT.l); R(c, 14, 15, 1, 1, KT.l);
    }
    if (ev >= 1) {
      R(c, 9, 10, 1, 1, KT.e); R(c, 10, 11, 1, 2, KT.e); R(c, 9, 13, 1, 1, KT.e); R(c, 11, 11, 1, 1, KT.l);
      if (ev < 2) { R(c, 4, 4, 1, 1, KT.e); R(c, 5, 5, 2, 1, KT.e); R(c, 7, 6, 1, 1, KT.e); }
    }
  }

  // ---- Ankesörlü telefon (14x30): özgün tasarım, mavi-yeşil kutu, sarı başlık, direk
  var TL = { h: "#6cb8d2", l: "#3e8aa8", m: "#2c6a86", d: "#1a4258", y: "#f0c848", yd: "#b8901c", g: "#9aa2ae", gd: "#5a626c" };
  function telefonCiz(c, ev) {
    // direk ve taban
    R(c, 5, 16, 4, 13, O); R(c, 6, 16, 2, 13, TL.g); R(c, 7, 16, 1, 13, TL.gd);
    R(c, 3, 27, 8, 3, O); R(c, 4, 27, 6, 1, TL.g); R(c, 4, 28, 6, 1, TL.gd);
    // kutu
    R(c, 1, 0, 12, 18, O); R(c, 0, 1, 14, 16, O);
    R(c, 1, 1, 12, 16, TL.m); R(c, 1, 1, 1, 16, TL.l); R(c, 12, 1, 1, 16, TL.d); R(c, 1, 16, 12, 1, TL.d);
    // başlık: sarı şerit, ahize işareti
    R(c, 2, 1, 10, 3, TL.y); R(c, 2, 3, 10, 1, TL.yd);
    R(c, 5, 2, 4, 1, O); R(c, 4, 2, 1, 2, O); R(c, 9, 2, 1, 2, O);
    R(c, 1, 4, 12, 1, O);
    // iç panel
    R(c, 2, 5, 10, 10, TL.d); R(c, 2, 5, 10, 1, O);
    // ahize (solda asılı) ve kablo
    R(c, 2, 6, 3, 8, O); R(c, 3, 6, 1, 1, "#3a3440"); R(c, 3, 13, 1, 1, "#3a3440"); R(c, 3, 7, 1, 6, "#24202c");
    // ekran, jeton yuvası, tuşlar
    R(c, 6, 6, 5, 2, "#7ad08c"); R(c, 6, 6, 5, 1, "#b0f0b8");
    R(c, 6, 9, 1, 1, TL.g); R(c, 8, 9, 1, 1, TL.g); R(c, 10, 9, 1, 1, TL.g);
    R(c, 6, 11, 1, 1, TL.g); R(c, 8, 11, 1, 1, TL.g); R(c, 10, 11, 1, 1, TL.g);
    R(c, 6, 13, 1, 1, TL.g); R(c, 8, 13, 1, 1, "#e85848"); R(c, 10, 13, 1, 1, TL.g);
    R(c, 11, 2, 1, 1, "#fff0a0");
    if (ev >= 1) {
      R(c, 7, 6, 1, 1, O); R(c, 8, 7, 1, 1, O); R(c, 9, 6, 1, 1, "#1a4a2a");
      R(c, 12, 9, 1, 2, O); R(c, 11, 10, 1, 1, TL.h);
    }
    if (ev >= 2) {
      // ahize düşmüş, kablodan sarkıyor; başlık kırık
      R(c, 2, 6, 3, 8, TL.d); R(c, 3, 14, 1, 2, "#24202c"); R(c, 2, 16, 1, 2, "#24202c");
      R(c, 1, 18, 3, 6, O); R(c, 2, 19, 1, 4, "#3a3440");
      R(c, 2, 1, 4, 2, TL.yd); R(c, 3, 1, 1, 3, O); R(c, 4, 2, 1, 1, O);
      R(c, 6, 9, 5, 1, O); R(c, 9, 12, 2, 2, O);
    }
  }

  var NES = {
    kasa: { w: 18, h: 16, f: kasaCiz },
    varil: { w: 14, h: 20, f: varilCiz },
    cop: { w: 14, h: 20, f: copCiz },
    kutu: { w: 16, h: 18, f: kutuCiz },
    telefon: { w: 14, h: 30, f: telefonCiz }
  };
  function nesneTuval(tip, ev) {
    var N = NES[tip];
    return tuval(tip + ev, N.w, N.h, function (c) { N.f(c, ev); });
  }

  // ---- Yiyecek ve para
  function tavukCiz(c) {
    // tabak
    R(c, 3, 7, 10, 1, O); R(c, 1, 8, 14, 2, O); R(c, 3, 10, 10, 1, O);
    R(c, 2, 8, 12, 1, "#f2f4f8"); R(c, 3, 9, 10, 1, "#a8b2c0"); R(c, 4, 8, 2, 1, "#ffffff");
    // gövde
    P.elips(c, 7, 5, 6, 4, O);
    P.elips(c, 7, 5, 5, 3, "#b8622a");
    P.elips(c, 6, 4, 4, 2, "#dc8a40");
    R(c, 4, 3, 3, 1, "#f4c070"); R(c, 4, 3, 1, 1, "#fff0c0");
    R(c, 3, 7, 9, 1, "#7c3e18");
    // butlar ve kemikler
    P.cizgi(c, 11, 4, 14, 1, 4, O); P.cizgi(c, 11, 4, 13, 2, 2, "#c46c30");
    R(c, 13, 0, 3, 2, O); R(c, 14, 0, 1, 1, "#ffffff"); R(c, 15, 1, 1, 1, "#d8d0c0"); R(c, 14, 1, 1, 1, "#efe8dc");
  }
  function burgerCiz(c) {
    R(c, 2, 0, 8, 1, O); R(c, 1, 1, 10, 1, O); R(c, 0, 2, 12, 8, O); R(c, 1, 10, 10, 1, O);
    // üst ekmek
    R(c, 2, 1, 8, 1, "#f0a850"); R(c, 1, 2, 10, 2, "#d88a38"); R(c, 1, 4, 10, 1, "#a8621e");
    R(c, 3, 1, 3, 1, "#ffd090"); R(c, 3, 2, 1, 1, "#fff4d8"); R(c, 6, 2, 1, 1, "#fff4d8"); R(c, 8, 3, 1, 1, "#fff4d8"); R(c, 4, 3, 1, 1, "#fff4d8");
    // marul, peynir, köfte
    R(c, 1, 5, 10, 1, "#5cc040"); R(c, 2, 5, 1, 1, "#9ce860"); R(c, 6, 5, 1, 1, "#9ce860"); R(c, 0, 5, 1, 1, "#3c8a2c"); R(c, 11, 5, 1, 1, "#3c8a2c");
    R(c, 1, 6, 10, 1, "#f4c830"); R(c, 7, 7, 2, 1, "#f4c830");
    R(c, 1, 7, 6, 1, "#5a2e1a"); R(c, 9, 7, 2, 1, "#5a2e1a"); R(c, 1, 8, 10, 1, "#3e1e12");
    // alt ekmek
    R(c, 1, 9, 10, 1, "#c8782c"); R(c, 2, 9, 3, 1, "#e8a050");
  }
  function paraCiz(c) {
    // kese ağzı ve ip
    R(c, 3, 0, 5, 3, O); R(c, 4, 1, 3, 1, "#d8c088"); R(c, 2, 0, 1, 1, O); R(c, 8, 0, 1, 1, O);
    R(c, 3, 3, 5, 1, O); R(c, 4, 3, 3, 1, "#7a4a24");
    // gövde
    R(c, 2, 4, 7, 1, O); R(c, 1, 5, 9, 1, O); R(c, 0, 6, 11, 5, O); R(c, 1, 11, 9, 1, O);
    R(c, 3, 5, 5, 1, "#b49a5c"); R(c, 2, 6, 7, 1, "#d8c088"); R(c, 1, 7, 9, 3, "#c4a868"); R(c, 1, 10, 9, 1, "#8a7038");
    R(c, 1, 7, 2, 2, "#e6d4a0"); R(c, 8, 7, 1, 3, "#9a8048");
    // $ işareti
    var g = "#2e7a3a";
    R(c, 4, 6, 3, 1, g); R(c, 4, 7, 1, 1, g); R(c, 4, 8, 3, 1, g); R(c, 6, 9, 1, 1, g); R(c, 4, 10, 3, 1, g); R(c, 5, 5, 1, 1, g); R(c, 5, 11, 1, 1, "#1e5a2a");
    // yanında bir deste banknot
    R(c, 9, 9, 6, 3, O); R(c, 10, 10, 4, 1, "#7cc878"); R(c, 10, 9, 4, 1, O); R(c, 11, 10, 2, 1, "#3c8a40");
  }
  var YY = {
    tavuk: { w: 16, h: 11, f: tavukCiz, p: [4, 3] },
    burger: { w: 12, h: 11, f: burgerCiz, p: [3, 2] },
    para: { w: 15, h: 12, f: paraCiz, p: [2, 7] }
  };

  // ---- Döndürme (havada dönen ağır nesneler): 8 yön, en yakın piksel; sonuç saklanır
  function dondur(tip, adim) {
    var ad = tip + "r" + adim;
    if (ON[ad]) return ON[ad];
    var src = nesneTuval(tip, 0), w = src.width, h = src.height;
    if (adim === 0) { ON[ad] = src; return src; }
    var a = adim * Math.PI / 4, ca = Math.cos(a), sa = Math.sin(a);
    var d = Math.ceil(Math.sqrt(w * w + h * h)) + 2;
    var sd = src.getContext("2d").getImageData(0, 0, w, h).data;
    var t = P.tuval(d, d), od = t.ctx.createImageData(d, d), cx = d / 2, cy = d / 2;
    for (var j = 0; j < d; j++) for (var i = 0; i < d; i++) {
      var dx = i + 0.5 - cx, dy = j + 0.5 - cy;
      var u = Math.floor(ca * dx + sa * dy + w / 2 + 1e-6), v = Math.floor(-sa * dx + ca * dy + h / 2 + 1e-6);
      if (u < 0 || v < 0 || u >= w || v >= h) continue;
      var s = (v * w + u) * 4, o = (j * d + i) * 4;
      od.data[o] = sd[s]; od.data[o + 1] = sd[s + 1]; od.data[o + 2] = sd[s + 2]; od.data[o + 3] = sd[s + 3];
    }
    t.ctx.putImageData(od, 0, 0);
    ON[ad] = t.tuval;
    return t.tuval;
  }

  function guvenli(fn) {
    return function () { try { return fn.apply(null, arguments); } catch (e) { if (window.console) console.error("EsyaCiz:", e); } };
  }

  // ---------------------------------------------------------------------------------------------
  // 1. Yerde duran alınabilir eşya; (sx, sy) alt orta
  function yerde(c, tip, sx, sy, t) {
    sx = Math.round(tamam(sx)); sy = Math.round(tamam(sy));
    var faz = (sx * 0.013) % 1.5;
    if (SILAH.indexOf(tip) >= 0) {
      golge(c, sx, sy, 8);
      if (tip === "zincir") {
        // gevşek kıvrılmış zincir
        var nok = [];
        for (var i = 0; i <= 13; i++) {
          var u = i / 13, th = u * Math.PI * 2.4;
          nok.push([sx + (u - 0.5) * 9 + Math.cos(th) * 4, sy - 3 + Math.sin(th) * 1.6]);
        }
        halkalar(c, nok);
        parilti(c, sx - 3, sy - 4, t, faz);
        return;
      }
      var aci = tip === "bicak" ? -0.25 : -0.12;
      silahCiz(c, tip, sx, sy - 3, aci, true);
      var T = TANIM[tip];
      parilti(c, sx + T.boy * 0.25, sy - 4 - T.boy * 0.06, t, faz);
      return;
    }
    var Y = YY[tip];
    if (Y) {
      var im = tuval(tip, Y.w, Y.h, Y.f);
      golge(c, sx, sy, Math.ceil(Y.w / 2));
      var x = sx - (Y.w >> 1), y = sy - Y.h;
      c.drawImage(im, x, y);
      parilti(c, x + Y.p[0], y + Y.p[1], t, faz);
      return;
    }
    if (NES[tip]) { kirilir(c, tip, sx, sy, 1); return; }
    bilinmeyen(c, sx, sy);
  }

  // 2. Elde tutulan silah: (hx, hy) yumruk, aci ekran açısı (0 sağ, PI/2 aşağı)
  function elde(c, tip, hx, hy, aci) {
    if (!TANIM[tip]) { bilinmeyen(c, hx, hy + 4); return; }
    silahCiz(c, tip, tamam(hx), tamam(hy), tamam(aci), false);
  }

  // 3. Havada uçan eşya; (sx, sy) orta, donus dönme açısı
  function havada(c, tip, sx, sy, donus) {
    sx = Math.round(tamam(sx)); sy = Math.round(tamam(sy)); donus = tamam(donus);
    if (TANIM[tip]) { silahCiz(c, tip, sx, sy, donus, true); return; }
    if (NES[tip]) {
      var adim = ((Math.round(donus / (Math.PI / 4)) % 8) + 8) % 8;
      // varil 45 derecede çirkinleşir: yalnız 4 yön
      if (tip !== "kasa" && adim % 2) adim = (adim + 1) % 8;
      var im = dondur(tip, adim);
      c.drawImage(im, sx - (im.width >> 1), sy - (im.height >> 1));
      return;
    }
    if (YY[tip]) { var Y = YY[tip], m = tuval(tip, Y.w, Y.h, Y.f); c.drawImage(m, sx - (Y.w >> 1), sy - (Y.h >> 1)); return; }
    bilinmeyen(c, sx, sy + 4);
  }

  // 4. Kırılır dünya nesnesi; oran kalan dayanıklılık 0..1
  function kirilir(c, tip, sx, sy, oran) {
    sx = Math.round(tamam(sx)); sy = Math.round(tamam(sy));
    var N = NES[tip];
    if (!N) { bilinmeyen(c, sx, sy); return; }
    var o = oran == null ? 1 : tamam(oran), ev = o < 0.4 ? 2 : o < 0.7 ? 1 : 0;
    golge(c, sx, sy, Math.ceil(N.w / 2) + 1);
    c.drawImage(nesneTuval(tip, ev), sx - (N.w >> 1), sy - N.h);
  }

  // 5. Baş üstünde taşınan ağır nesne; (sx, sy) iki elin arası = nesnenin alt ortası
  function tasinan(c, tip, sx, sy) {
    sx = Math.round(tamam(sx)); sy = Math.round(tamam(sy));
    var N = NES[tip];
    if (!N) { bilinmeyen(c, sx, sy); return; }
    c.drawImage(nesneTuval(tip, 0), sx - (N.w >> 1), sy - N.h);
  }

  // 6. Kırılınca saçılan parçaların renkleri
  var PARCA = {
    kasa: [KS.d, KS.a, KS.b, KS.c], varil: [VR.l, VR.m, VR.y, "#8a929c"], cop: [CP.h, CP.l, CP.m, CP.d],
    kutu: [KT.l, KT.m, KT.d, KT.b], telefon: [TL.l, TL.m, TL.y, "#9aa2ae"],
    sopa: ["#e2b878", "#b07c40", "#7a5028"], boru: ["#d0d8e2", "#7e8692", "#4c525e"], zincir: ["#e0e6ee", "#9aa2ae", "#5e6470"],
    bicak: ["#ffffff", "#b8c2ce", "#5a321e"], tavuk: ["#dc8a40", "#b8622a", "#f2f4f8"], burger: ["#d88a38", "#5cc040", "#5a2e1a"],
    para: ["#7cc878", "#3c8a40", "#d8c088"]
  };
  function parcaRenk(tip) { return (PARCA[tip] || ["#ff00ff", "#ff9cff"]).slice(); }

  // 7. HUD simgesi: sol üst (x, y), 12x8 içine sığar
  function ikon(c, tip, x, y) {
    x = Math.round(tamam(x)); y = Math.round(tamam(y));
    if (!TANIM[tip]) { R(c, x + 2, y + 1, 6, 6, O); R(c, x + 3, y + 2, 4, 4, "#ff00ff"); return; }
    if (tip === "zincir") { zincir(c, x + 2, y + 4, 0, 0, 0.5, 2); return; }
    if (tip === "bicak") { silahCiz(c, tip, x + 6, y + 4, -0.5, true, 1.1); return; }
    silahCiz(c, tip, x + 6, y + 4, -0.42, true, tip === "sopa" ? 0.68 : 0.62);
  }

  window.EsyaCiz = {
    TIPLER: TIPLER.slice(),
    SILAHLAR: SILAH.slice(),
    yerde: guvenli(yerde),
    elde: guvenli(elde),
    havada: guvenli(havada),
    kirilir: guvenli(kirilir),
    tasinan: guvenli(tasinan),
    parcaRenk: function (tip) { try { return parcaRenk(tip); } catch (e) { return ["#ff00ff"]; } },
    ikon: guvenli(ikon),
    // Boyutlar (çarpışma ve el konumu için): genişlik, yükseklik (piksel)
    boyut: function (tip) {
      if (NES[tip]) return { w: NES[tip].w, h: NES[tip].h };
      if (YY[tip]) return { w: YY[tip].w, h: YY[tip].h };
      if (TANIM[tip]) return { w: TANIM[tip].boy, h: 5 };
      return { w: 8, h: 8 };
    }
  };
})();
