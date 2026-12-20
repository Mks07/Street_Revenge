// Iskelet: eklemli piksel karakter çizimi ve animasyon tablosu. Global: window.Iskelet
// Poz alanları (derece): g gövde eğimi (+ öne), b baş, o1/o2 öndeki kol (üst mutlak, dirsek göreli),
// a1/a2 arkadaki kol, l1/l2 öndeki bacak (uyluk mutlak, diz göreli), r1/r2 arkadaki bacak, don bütün beden (kalça çevresinde),
// hx kalça kayması. Açı 0 = dik aşağı, 90 = ileri (yüzün baktığı yön), 180 = yukarı.
(function () {
  "use strict";
  var P = window.Piksel;

  var TEMEL = { g: 6, b: 0, o1: 55, o2: 75, a1: 30, a2: 100, l1: 18, l2: -14, r1: -14, r2: -4, don: 0, hx: 0 };
  var ALAN = Object.keys(TEMEL);
  function pz(o) { var p = {}; ALAN.forEach(function (k) { p[k] = o && o[k] != null ? o[k] : TEMEL[k]; }); return p; }

  // Animasyonlar: k = [[süre payı, hedef poz], ...]; her parça bir önceki pozdan hedefe gider.
  // dongu: başa sarar. Saldırı animasyonları hareketin süresine ölçeklenir (Iskelet.poz).
  var TUT = { g: 12, o1: 78, o2: 20, a1: 72, a2: 25, l1: 22 };
  function k() { return [].slice.call(arguments).map(function (s) { return [s[0], pz(s[1])]; }); }
  function ayni(o, ek) { var r = {}; for (var a in o) r[a] = o[a]; for (var b in ek || {}) r[b] = ek[b]; return r; }
  var DUSUS = { don: -55, g: 0, b: -20, l1: 40, l2: -40, r1: 15, r2: -20, o1: 150, o2: 20, a1: 170, a2: 10 };
  var EGIK = { g: 52, b: 22, o1: 8, o2: 12, a1: -8, a2: 16, l1: 10, l2: -12, r1: -14, r2: -8 };
  var TASI = { g: 2, o1: 168, o2: 14, a1: 160, a2: 20, b: 0, l1: 14, l2: -12, r1: -12, r2: -4 };
  var YATIS = { don: -90, g: 0, b: 0, l1: 4, l2: 0, r1: -4, r2: 0, o1: 10, o2: 0, a1: -10, a2: 0 };
  var VURUS = {
    yumruk1: { g: 14, o1: 90, o2: 0, a1: 28, a2: 110, l1: 24 },
    yumruk2: { g: 22, a1: 90, a2: 0, o1: 40, o2: 100, l1: 30, l2: -22, r1: -25 },
    yumruk3: { g: 24, o1: 95, o2: 35, l1: 28, r1: -22, b: 4 },
    tekme1: { g: -14, l1: 88, l2: 0, r1: -8, r2: -6, o1: 60, o2: 70, a1: 10, a2: 90 },
    tekme2: { g: -28, l1: 110, l2: 0, r1: -8, o1: 70, o2: 80, a1: -30, a2: 60 },
    ejder: { g: -30, l1: 165, l2: 0, r1: -15, r2: -10, o1: 20, o2: 20, a1: -40, a2: 30, b: -15 },
    arkaTekme: { g: 45, b: -15, r1: -100, r2: 0, l1: 5, l2: -5, o1: 70, o2: 70, a1: 20, a2: 90 },
    arkaDirsek: { g: -10, a1: -95, a2: 150, o1: 30, o2: 90, r1: -25 },
    savur: { g: 28, o1: 110, o2: 10, l1: 32, r1: -25 }
  };

  var A = {
    durus: { dongu: true, k: k([1, {}], [1, { g: 8, o1: 52, a1: 27, l1: 20, l2: -18, r1: -16 }]) },
    yuru: { dongu: true, k: k(
      [1, { l1: 28, l2: -6, r1: -22, r2: -12, o1: 45, a1: 38 }], [1, { l1: 2, l2: -30, r1: 8, r2: -6, o1: 52, a1: 30 }],
      [1, { l1: -20, l2: -12, r1: 26, r2: -6, o1: 62, a1: 22 }], [1, { l1: 10, l2: -6, r1: -4, r2: -34, o1: 52, a1: 30 }]) },
    kos: { dongu: true, k: k(
      [1, { g: 18, l1: 50, l2: -25, r1: -40, r2: -60, o1: 80, o2: 60, a1: -30, a2: 90 }], [1, { g: 18, l1: 0, l2: -70, r1: 10, r2: -20, o1: 40, o2: 70, a1: 30, a2: 90 }],
      [1, { g: 18, l1: -40, l2: -60, r1: 50, r2: -25, o1: -20, o2: 90, a1: 80, a2: 60 }], [1, { g: 18, l1: 10, l2: -20, r1: 0, r2: -70, o1: 40, a1: 30 }]) },
    ziplaHazir: { k: k([1, { g: 14, l1: 50, l2: -90, r1: 30, r2: -80, o1: 30, o2: 80, a1: 20, a2: 80 }]) },
    havada: { k: k([0.4, { g: 4, l1: 60, l2: -100, r1: 15, r2: -95, o1: 90, o2: 50, a1: -15, a2: 90 }], [0.6, { g: 2, l1: 40, l2: -60, r1: 0, r2: -50, o1: 80, o2: 60, a1: -5, a2: 90 }]) },
    yumruk1: { k: k([0.2, { g: 8, o1: 40, o2: 95 }], [0.15, VURUS.yumruk1], [0.3, VURUS.yumruk1], [0.35, {}]) },
    yumruk2: { k: k([0.2, { g: 4, a1: 20, a2: 120 }], [0.15, VURUS.yumruk2], [0.3, VURUS.yumruk2], [0.35, {}]) },
    yumruk3: { k: k([0.25, { g: 0, o1: 30, o2: 100, b: -5 }], [0.15, VURUS.yumruk3], [0.25, VURUS.yumruk3], [0.35, {}]) },
    tekme1: { k: k([0.2, { g: 0, l1: 70, l2: -100 }], [0.15, VURUS.tekme1], [0.3, VURUS.tekme1], [0.35, {}]) },
    tekme2: { k: k([0.25, { g: -4, l1: 60, l2: -110, r1: -5 }], [0.15, VURUS.tekme2], [0.3, VURUS.tekme2], [0.3, {}]) },
    ejder: { k: k([0.2, { g: 15, l1: 50, l2: -90, r1: 30, r2: -80 }], [0.15, VURUS.ejder], [0.35, VURUS.ejder], [0.3, {}]) },
    arkaTekme: { k: k([0.2, { g: 25, r1: -40, r2: -80 }], [0.15, VURUS.arkaTekme], [0.35, VURUS.arkaTekme], [0.3, {}]) },
    arkaDirsek: { k: k([0.25, { g: 0, a1: -20, a2: 140 }], [0.15, VURUS.arkaDirsek], [0.3, VURUS.arkaDirsek], [0.3, {}]) },
    havaTekme: { k: k([0.25, { g: -15, l1: 88, l2: 0, r1: -10, r2: -100, o1: 110, o2: 40, a1: -40, a2: 60 }], [0.75, { g: -15, l1: 88, l2: 0, r1: -10, r2: -100, o1: 110, o2: 40, a1: -40, a2: 60 }]) },
    havaArka: { k: k([0.25, { g: 35, r1: -100, r2: 0, l1: 40, l2: -110, o1: 80, o2: 60 }], [0.75, { g: 35, r1: -100, r2: 0, l1: 40, l2: -110, o1: 80, o2: 60 }]) },
    kosuTekme: { k: k([0.2, { g: -40, l1: 95, l2: 0, r1: 80, r2: -10, o1: -20, o2: 40, a1: -40, a2: 40 }], [0.55, { g: -40, l1: 95, l2: 0, r1: 80, r2: -10, o1: -20, o2: 40, a1: -40, a2: 40 }], [0.25, {}]) },
    kosuOmuz: { k: k([0.2, { g: 35, o1: 60, o2: 30, a1: 40, a2: 40, l1: 40, r1: -30 }], [0.55, { g: 35, o1: 60, o2: 30, a1: 40, a2: 40, l1: 40, r1: -30 }], [0.25, {}]) },
    ozel: { k: k([0.14, { g: 10, l1: 40, l2: -80, r1: 30, r2: -70 }],
      [0.11, { g: -25, l1: 100, l2: 0, r1: -10, o1: 120, a1: -60 }], [0.11, { g: 30, r1: -100, r2: 0, l1: 10, o1: -40, a1: 120 }],
      [0.11, { g: -25, l1: 100, l2: 0, r1: -10, o1: 120, a1: -60 }], [0.11, { g: 30, r1: -100, r2: 0, l1: 10, o1: -40, a1: 120 }],
      [0.42, {}]) },
    tutus: { k: k([1, TUT]) },
    diz: { k: k([0.25, ayni(TUT, { g: 15, l1: 60, l2: -60 })], [0.2, ayni(TUT, { g: 22, l1: 100, l2: -125 })], [0.25, ayni(TUT, { g: 22, l1: 100, l2: -125 })], [0.3, TUT]) },
    firlat: { k: k([0.3, { g: -10, o1: 150, o2: 20, a1: 150, a2: 20, b: -10 }], [0.25, { g: 55, o1: 60, o2: 0, a1: 50, a2: 0, b: 20, r1: -30 }], [0.45, {}]) },
    kafa: { k: k([0.3, ayni(TUT, { g: -15, b: -20 })], [0.15, ayni(TUT, { g: 30, b: 25 })], [0.3, ayni(TUT, { g: 30, b: 25 })], [0.25, TUT]) },
    savur: { k: k([0.4, { g: -10, o1: -30, o2: 60, b: -5 }], [0.15, VURUS.savur], [0.25, VURUS.savur], [0.2, {}]) },
    yereVur: { k: k([0.35, { g: -10, o1: 175, o2: 0, a1: 175, a2: 0 }], [0.2, { g: 40, o1: 60, o2: 0, a1: 60, a2: 0, l1: 45, l2: -70, r1: -10, r2: -30 }],
      [0.25, { g: 40, o1: 60, o2: 0, a1: 60, a2: 0, l1: 45, l2: -70, r1: -10, r2: -30 }], [0.2, {}]) },
    sersem: { k: k([0.25, { g: -18, b: -25, o1: 10, o2: 20, a1: -15, a2: 25, l1: 10, l2: -5, r1: -22, r2: -5 }], [0.75, { g: -10, b: -12, o1: 20, o2: 30, a1: 0, a2: 30 }]) },
    sersem2: { k: k([0.25, { g: 28, b: 30, o1: -10, o2: 10, a1: 20, a2: 10, l1: 15, r1: -25 }], [0.75, { g: 18, b: 15 }]) },
    dus: { k: k([0.3, DUSUS], [0.7, ayni(DUSUS, { don: -80, l1: 30, l2: -30, o1: 160 })]) },
    yerde: { k: k([1, YATIS]) },
    kalk: { k: k([0.01, YATIS], [0.35, { don: -35, g: 0, l1: 80, l2: -130, r1: 60, r2: -120, o1: -30, o2: 40, a1: -50, a2: 30 }],
      [0.35, { don: 0, g: 25, l1: 50, l2: -90, r1: 20, r2: -70 }], [0.29, {}]) },
    // Oyuncunun tuttuğu rakip öne eğik durur; diz yiyince daha çok bükülüp geri gelir
    egik: { k: k([0.2, EGIK], [0.8, EGIK]) },
    dizYedi: { k: k([0.18, { g: 78, b: 40, o1: 25, o2: 20, a1: 5, a2: 25, l1: 14, l2: -22, r1: -18, r2: -14 }], [0.82, EGIK]) },
    tutuldu: { k: k([1, { g: -12, b: 10, o1: 5, o2: 10, a1: -5, a2: 10, l1: 5, l2: 0, r1: -5, r2: 0 }]) },
    blok: { k: k([0.25, { g: -6, o1: 115, o2: 55, a1: 105, a2: 65, b: 5, l1: 22, r1: -20 }], [0.75, { g: -6, o1: 115, o2: 55, a1: 105, a2: 65, b: 5, l1: 22, r1: -20 }]) },
    zafer: { k: k([0.4, { g: -5, o1: 175, o2: 0, a1: 30, a2: 100 }], [0.6, { g: -5, o1: 175, o2: 0, a1: 30, a2: 100 }]) },
    // Silahla vuruş, alma, fırlatma, ağır nesne taşıma
    sopa1: { k: k([0.35, { g: -12, o1: 165, o2: 25, a1: 150, a2: 40, b: -5 }], [0.15, { g: 24, o1: 78, o2: -5, a1: 60, a2: 30, l1: 32, r1: -24 }], [0.25, { g: 24, o1: 78, o2: -5, a1: 60, a2: 30, l1: 32, r1: -24 }], [0.25, {}]) },
    sopa2: { k: k([0.32, { g: 0, o1: 20, o2: 150, a1: 10, a2: 120 }], [0.15, { g: 18, o1: 96, o2: 0, a1: 40, a2: 60, l1: 30, r1: -22 }], [0.28, { g: 18, o1: 96, o2: 0, a1: 40, a2: 60, l1: 30, r1: -22 }], [0.25, {}]) },
    zincir1: { k: k([0.18, { g: -6, o1: 150, o2: 20 }], [0.14, { g: 0, o1: 175, o2: 0 }], [0.14, { g: 20, o1: 92, o2: 0, l1: 30, r1: -22 }], [0.29, { g: 20, o1: 92, o2: 0, l1: 30, r1: -22 }], [0.25, {}]) },
    atis: { k: k([0.35, { g: -15, o1: 170, o2: 40, a1: 60, a2: 60, r1: -24 }], [0.15, { g: 26, o1: 82, o2: 0, a1: 20, a2: 90, l1: 34, r1: -26 }], [0.25, { g: 26, o1: 82, o2: 0, a1: 20, a2: 90, l1: 34, r1: -26 }], [0.25, {}]) },
    egil: { k: k([0.45, { g: 50, b: 20, l1: 60, l2: -100, r1: 20, r2: -80, o1: 20, o2: 0, a1: 0, a2: 10 }], [0.25, { g: 50, b: 20, l1: 60, l2: -100, r1: 20, r2: -80, o1: 20, o2: 0, a1: 0, a2: 10 }], [0.3, {}]) },
    tasiDur: { dongu: true, k: k([1, TASI], [1, ayni(TASI, { l1: 16, l2: -16, r1: -12 })]) },
    tasiYuru: { dongu: true, k: k(
      [1, ayni(TASI, { l1: 24, l2: -6, r1: -18, r2: -12 })], [1, ayni(TASI, { l1: 2, l2: -26, r1: 8, r2: -6 })],
      [1, ayni(TASI, { l1: -18, l2: -12, r1: 22, r2: -6 })], [1, ayni(TASI, { l1: 10, l2: -6, r1: -4, r2: -30 })]) },
    agirAt: { k: k([0.3, ayni(TASI, { g: -14, o1: 185, a1: 180 })], [0.15, { g: 28, o1: 80, o2: 0, a1: 75, a2: 0, l1: 34, r1: -26 }], [0.3, { g: 28, o1: 80, o2: 0, a1: 75, a2: 0, l1: 34, r1: -26 }], [0.25, {}]) },
    tirman: { dongu: true, k: k([1, { g: -4, b: -10, o1: 165, o2: 15, a1: 125, a2: 40, l1: 45, l2: -85, r1: 0, r2: -15 }], [1, { g: -4, b: -10, o1: 125, o2: 40, a1: 165, a2: 15, l1: 0, l2: -15, r1: 45, r2: -85 }]) },
    alay: { dongu: true, k: k([1, { g: -8, o1: 120, o2: 80, a1: 20, a2: 110, b: -10 }], [1, { g: -4, o1: 100, o2: 100, a1: 25, a2: 110, b: -4 }]) }
  };

  function ease(f) { return 1 - (1 - f) * (1 - f); }

  // ad animasyonunun t anındaki pozu. sure verilirse (saldırılar) animasyon o süreye sığdırılır; döngülerde bir turun süresidir.
  function poz(ad, t, sure) {
    var a = A[ad] || A.durus, kk = a.k, top = 0, i;
    for (i = 0; i < kk.length; i++) top += kk[i][0];
    var olc = (sure || (a.dongu ? 1 : top)) / top;
    var u = a.dongu ? (t / olc) % top : Math.min(t / olc, top), acc = 0;
    for (i = 0; i < kk.length; i++) {
      var d = kk[i][0];
      if (u <= acc + d || i === kk.length - 1) {
        var f = d > 0 ? Math.min(1, Math.max(0, (u - acc) / d)) : 1;
        var p0 = i > 0 ? kk[i - 1][1] : (a.dongu ? kk[kk.length - 1][1] : TEMEL), p1 = kk[i][1], e = ease(f), r = {};
        ALAN.forEach(function (k) { r[k] = p0[k] + (p1[k] - p0[k]) * e; });
        return r;
      }
      acc += d;
    }
    return pz();
  }

  function yonv(a) { var r = a * Math.PI / 180; return [Math.sin(r), Math.cos(r)]; }

  // Yerel noktalar (yüz sağa, kalça 0,0; y aşağı +). En alt nokta y = 0'a oturtulur.
  function noktalar(p, ol) {
    var Lu = 11 * ol, Lb = 11 * ol, Lg = 15 * ol, K1 = 8 * ol, K2 = 8 * ol;
    function at(n, a, l) { var d = yonv(a); return [n[0] + d[0] * l, n[1] + d[1] * l]; }
    var H = [p.hx, 0], gr = p.g * Math.PI / 180, sg = Math.sin(gr), cg = Math.cos(gr);
    var N = [H[0] + sg * Lg, H[1] - cg * Lg], M = [H[0] + sg * Lg * 0.55, H[1] - cg * Lg * 0.55];
    var br = (p.g + p.b) * Math.PI / 180, B = [N[0] + Math.sin(br) * 5.5 * ol, N[1] - Math.cos(br) * 5.5 * ol];
    var O = [N[0] - sg * 1.5, N[1] + cg * 1.5];
    var n = {
      H: H, M: M, N: N, B: B, O: O,
      dz1: at(H, p.l1, Lu), dz2: at(H, p.r1, Lu),
      de1: at(O, p.o1, K1), de2: at(O, p.a1, K1)
    };
    n.ay1 = at(n.dz1, p.l1 + p.l2, Lb); n.ay2 = at(n.dz2, p.r1 + p.r2, Lb);
    n.el1 = at(n.de1, p.o1 + p.o2, K2); n.el2 = at(n.de2, p.a1 + p.a2, K2);
    n.ua1 = at(n.ay1, p.l1 + p.l2 + 90, 3.5 * ol); n.ua2 = at(n.ay2, p.r1 + p.r2 + 90, 3.5 * ol);
    var ad = Object.keys(n);
    if (p.don) {
      var r = p.don * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
      ad.forEach(function (k) { var x = n[k][0] - H[0], y = n[k][1] - H[1]; n[k] = [H[0] + x * c - y * s, H[1] + x * s + y * c]; });
    }
    var enAlt = -1e9;
    ad.forEach(function (k) { if (n[k][1] > enAlt) enAlt = n[k][1]; });
    if (p.don) enAlt = Math.max(enAlt, n.B[1] + 5 * ol);
    ad.forEach(function (k) { n[k] = [n[k][0], n[k][1] - enAlt - 1]; });
    return n;
  }

  // Çizim. sx, sy: ayak noktasının ekran konumu. gr: görünüş. o: { beyaz, alfa }
  function ciz(c, sx, sy, yon, p, gr, o) {
    o = o || {};
    var ol = gr.olcek || 1, kl = gr.kalin || 1, n = noktalar(p, ol);
    var beyaz = o.beyaz, KEN = beyaz ? "#ffffff" : (gr.kenar || "#140c18");
    function R(r, k) { return beyaz ? "#ffffff" : (k ? P.ton(r, k) : r); }
    function X(q) { return sx + q[0] * yon; }
    function Y(q) { return sy + q[1]; }
    function kal(v) { return Math.max(1, Math.round(v * kl)); }
    // Bir uzuv grubu: önce bütün kenarlar, sonra dolgular (eklemde çizgi kalmaz)
    function grup(parcalar) {
      parcalar.forEach(function (s) { P.cizgi(c, X(s[0]), Y(s[0]), X(s[1]), Y(s[1]), s[2] + 2, KEN); });
      parcalar.forEach(function (s) { P.cizgi(c, X(s[0]), Y(s[0]), X(s[1]), Y(s[1]), s[2], s[3]); });
    }
    var kolU = gr.kol === "yok" ? gr.ten : gr.ust, kolA = gr.kol === "uzun" ? gr.ust : gr.ten, el = gr.eldiven || gr.ten;
    function kol(de, ell, k) {
      grup([[n.O, de, kal(3), R(kolU, k)], [de, ell, kal(3), R(kolA, k)], [ell, ell, kal(3) + 1, R(el, k)]]);
    }
    function bacak(dz, ay, ua, k) {
      grup([[n.H, dz, kal(4), R(gr.alt, k)], [dz, ay, kal(3), R(gr.alt, k)], [ay, ua, kal(2) + 1, R(gr.ayak, k)]]);
    }
    if (o.alfa != null) c.globalAlpha = o.alfa;
    kol(n.de2, n.el2, 0.72);
    bacak(n.dz2, n.ay2, n.ua2, 0.72);
    // Gövde: bel dar, göğüs geniş; kemer ve iç gömlek şeridi
    var bel = kal(6), gogus = kal(8);
    grup([[n.H, n.M, bel, R(gr.ust)], [n.M, n.N, gogus, R(gr.ust)]]);
    if (gr.ic) { var d = 1.6 * kl; P.cizgi(c, X(n.M) + d * yon, Y(n.M), X(n.N) + d * yon, Y(n.N) + 1, Math.max(1, Math.round(2 * kl)), R(gr.ic)); }
    if (gr.desen) { P.cizgi(c, X(n.M) - yon, Y(n.M), X(n.N) - yon, Y(n.N) + 1, 1, R(gr.desen)); }
    var Hk = [n.H[0] + (n.M[0] - n.H[0]) * 0.25, n.H[1] + (n.M[1] - n.H[1]) * 0.25];
    P.cizgi(c, X(n.H), Y(n.H), X(Hk), Y(Hk), bel, R(gr.kemer || "#2a2030"));
    bacak(n.dz1, n.ay1, n.ua1, 0);
    bas(c, X(n.B), Y(n.B), yon, gr, ol, beyaz, KEN);
    kol(n.de1, n.el1, 0);
    if (o.alfa != null) c.globalAlpha = 1;
    return n;
  }

  // Baş: pikselden kutu; saç biçimi gr.sacTip
  function bas(c, cx, cy, yon, gr, ol, beyaz, KEN) {
    var w = Math.round(7 * Math.sqrt(ol)), h = Math.round(8 * Math.sqrt(ol)), x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2);
    function R(r) { return beyaz ? "#ffffff" : r; }
    // yerel kutu: lx soldan (yüzün arkası 0, önü w) -> ekrana aynalı
    function L(lx, ly, lw, lh, r) {
      var sx = yon > 0 ? x0 + lx : x0 + (w - lx - lw);
      P.kutu(c, sx, y0 + ly, lw, lh, R(r));
    }
    P.kutu(c, x0 - 1, y0 - 1, w + 2, h + 2, KEN);
    L(0, 0, w, h, gr.ten);
    L(w - 1, h - 3, 1, 1, P.ton(gr.ten, 0.8));
    var s = gr.sac, t = gr.sacTip;
    if (t === "sivri") {
      L(0, 0, w, 2, s); L(0, 0, 2, 5, s);
      L(0, -2, 2, 2, s); L(3, -2, 2, 2, s); L(w - 2, -1, 2, 1, s); L(-1, 1, 1, 3, s);
    } else if (t === "kisa") { L(0, 0, w, 2, s); L(0, 0, 2, 4, s); }
    else if (t === "uzun") { L(0, 0, w, 2, s); L(0, 0, 2, h + 3, s); L(-1, 2, 1, h, s); }
    else if (t === "ibik") { L(1, -4, 3, 4, s); L(1, 0, 3, 1, s); }
    else if (t === "sapka") { L(0, -1, w, 3, gr.sapka || s); L(w - 1, 1, 3, 1, gr.sapka || s); }
    else if (t === "kel") { L(2, 1, 2, 1, P.ton(gr.ten, 1.25)); }
    if (gr.bant) { L(0, 2, w, 1, gr.bant); L(-2, 2, 2, 1, gr.bant); L(-3, 3, 1, 1, gr.bant); }
    if (gr.gozluk) L(Math.floor(w / 2) - 1, 3, Math.ceil(w / 2) + 1, 2, "#0d0d12");
    else L(w - 2, 3, 1, 2, "#140c18");
    if (gr.sakal) L(Math.floor(w / 2), h - 2, Math.ceil(w / 2), 2, gr.sakal);
    if (gr.yara) L(w - 3, 1, 1, 3, "#c86a6a");
  }

  window.Iskelet = { poz: poz, ciz: ciz, A: A, TEMEL: TEMEL, noktalar: noktalar };
})();
