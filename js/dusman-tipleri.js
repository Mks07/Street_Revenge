// Dusman tipleri (aşama 6): 7 yeni sıradan düşman ve 8 patron. js/esyalar.js'den sonra yüklenir.
// Var olan dosyalara dokunmaz: Dusman.TIP, Savas.H ve Iskelet.A tablolarına ekler; TIP kancalarını kullanır
// (kontrol: kendi yapay zekâsı, guncelle: fizikten sonra, vurulunca: blok / kaçış / zırh, ciz: kendi çizimi).
// Yeni mermi: "sise" (yay çizerek giden, yere çarpınca kırılan şişe); EsyaCiz.havada "sise" için sarılır.
(function () {
  "use strict";
  var D = window.Dunya, Sv = window.Savas, H = Sv.H, I = window.Iskelet, P = window.Piksel, TIP = window.Dusman.TIP, W = 384;
  function ses(ad) { if (window.Ses) window.Ses.cal(ad); }
  function r(a, b) { return a + Math.random() * (b - a); }
  function sec(l) { return l[Math.floor(Math.random() * l.length)]; }
  function sinir(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function zm(e) { return e.zemin || 0; }
  function havada(e) { return e.y - zm(e) > 6; }

  // ---------------------------------------------------------------- Animasyonlar
  function pz(o) { var p = {}; for (var a in I.TEMEL) p[a] = o && o[a] != null ? o[a] : I.TEMEL[a]; return p; }
  function ayni(o, ek) { var s = {}, a; for (a in o) s[a] = o[a]; for (a in ek || {}) s[a] = ek[a]; return s; }
  function anim(ad, adimlar, dongu) { I.A[ad] = { dongu: !!dongu, k: adimlar.map(function (s) { return [s[0], pz(s[1])]; }) }; }

  var SARMA = { g: 8, b: 4, o1: 92, o2: 8, a1: 86, a2: 14, l1: 20, l2: -16, r1: -16, r2: -6 };
  anim("sarma", [[1, SARMA]]);                                                        // arkadan kollarla sarma
  anim("sik", [[0.3, ayni(SARMA, { g: -12, b: -14, o1: 84, o2: 34, a1: 80, a2: 38 })], [0.7, SARMA]]);
  anim("arkadanTutuldu", [[0.5, { g: -6, b: -18, o1: 18, o2: 30, a1: -12, a2: 30, l1: 34, l2: -40, r1: -20, r2: -10 }],
    [0.5, { g: -2, b: -8, o1: 12, o2: 26, a1: -6, a2: 26, l1: 8, l2: -6, r1: 10, r2: -30 }]], true);
  var ATIS = { g: 22, o1: 95, o2: 0, a1: 10, a2: 90, l1: 34, r1: -26 };
  anim("bicakAt", [[0.45, { g: -14, b: -6, o1: 178, o2: 55, a1: 40, a2: 70, l1: 26, r1: -24 }], [0.1, ATIS], [0.2, ATIS], [0.25, {}]]);
  var HAZIR = { g: 30, b: -12, l1: 62, l2: -100, r1: -35, r2: -50, o1: 40, o2: 70, a1: -40, a2: 40 };
  anim("hazir", [[0.4, HAZIR], [0.6, ayni(HAZIR, { g: 34, l1: 66, l2: -106 })]]);
  var KESIK = { g: 40, b: -15, o1: 100, o2: 0, a1: -70, a2: 20, l1: 70, l2: -40, r1: -50, r2: -10 };
  anim("kesik", [[0.12, KESIK], [0.68, KESIK], [0.2, {}]]);
  var KESIK2 = { g: 26, o1: 70, o2: -10, a1: 20, a2: 60, l1: 32, r1: -26 };
  anim("kesik2", [[0.3, { g: -6, o1: 165, o2: 40, a1: 40, a2: 80 }], [0.15, KESIK2], [0.3, KESIK2], [0.25, {}]]);
  var TOP = { g: 30, b: 20, l1: 115, l2: -140, r1: 105, r2: -140, o1: 110, o2: 60, a1: 100, a2: 60 };
  anim("takla", [[0.12, { g: 20, l1: 60, l2: -100, r1: 30, r2: -80, o1: 150, a1: 150 }], [0.3, ayni(TOP, { don: -170 })], [0.3, ayni(TOP, { don: -340 })], [0.28, { don: -360 }]]);
  anim("taklaTekme", [[0.15, ayni(TOP, { don: 0 })], [0.3, ayni(TOP, { don: -200 })], [0.25, { g: -20, l1: 100, l2: 0, r1: -10, r2: -20, o1: 120, a1: -50, don: -360 }],
    [0.3, { g: -20, l1: 100, l2: 0, r1: -10, r2: -20, o1: 120, a1: -50, don: -360 }]]);
  var DON_ON = { g: -25, l1: 100, l2: 0, r1: -10, o1: 120, a1: -60 }, DON_ARKA = { g: 30, r1: -100, r2: 0, l1: 10, o1: -40, a1: 120 };
  anim("donTekme", [[0.16, { g: 10, l1: 40, l2: -80, r1: 30, r2: -70 }], [0.14, DON_ON], [0.14, DON_ARKA], [0.14, DON_ON], [0.14, DON_ARKA], [0.28, {}]]);
  anim("buyu", [[0.4, { g: -10, b: -15, o1: 150, o2: 30, a1: 140, a2: 40, l1: 24, r1: -22 }], [0.6, { g: -12, b: -18, o1: 165, o2: 20, a1: 155, a2: 30, l1: 24, r1: -22 }]]);
  var KUKRE = { g: -18, b: -28, o1: 50, o2: 70, a1: 40, a2: 80, l1: 26, l2: -12, r1: -24, r2: -6 };
  anim("kukre", [[0.3, KUKRE], [0.7, ayni(KUKRE, { b: -32, o1: 56, a1: 46 })]]);
  var YORGUN = { g: 44, b: 22, o1: 30, o2: -20, a1: 20, a2: -10, l1: 30, l2: -24, r1: -20, r2: -10 };
  anim("yorgun", [[0.3, YORGUN], [0.35, ayni(YORGUN, { g: 38, b: 14 })], [0.35, YORGUN]]);
  var APAR = { g: -22, b: -18, o1: 172, o2: 10, a1: 10, a2: 80, l1: 20, l2: -10, r1: -30 };
  anim("aparkat", [[0.2, { g: 22, o1: 20, o2: 120, l1: 40, l2: -60, r1: -20, r2: -40 }], [0.15, APAR], [0.35, APAR], [0.3, {}]]);
  var KAMCI = { g: 20, o1: 96, o2: 0, a1: 20, a2: 70, l1: 34, r1: -28 };
  anim("kamci", [[0.34, { g: -16, b: -6, o1: 200, o2: 40, a1: 30, a2: 80, l1: 18, r1: -24 }], [0.1, KAMCI], [0.31, KAMCI], [0.25, {}]]);
  var SUPUR = { g: 45, b: 15, l1: 75, l2: -115, r1: -30, r2: -70, o1: 55, o2: 0, a1: -10, a2: 40 };
  anim("supur", [[0.3, { g: 30, b: 10, l1: 70, l2: -110, r1: -25, r2: -70, o1: -40, o2: 20, a1: 40, a2: 50 }], [0.1, SUPUR], [0.35, SUPUR], [0.25, {}]]);
  var DURT = { g: 20, o1: 90, o2: 0, a1: 80, a2: 10, l1: 36, r1: -26 };
  anim("durt", [[0.35, { g: -4, o1: 50, o2: 100, a1: 40, a2: 100 }], [0.12, DURT], [0.28, DURT], [0.25, {}]]);
  var ANAHTAR = { g: 34, b: 10, o1: 80, o2: -5, a1: 70, a2: 0, l1: 36, r1: -28 };
  anim("anahtarVur", [[0.5, { g: -16, b: -8, o1: 190, o2: 20, a1: 175, a2: 30 }], [0.12, ANAHTAR], [0.2, ANAHTAR], [0.18, {}]]);
  anim("gard", [[1, { g: 4, b: 4, o1: 70, o2: 100, a1: 62, a2: 108, l1: 26, l2: -20, r1: -20, r2: -6 }],
    [1, { g: 9, b: 6, o1: 76, o2: 96, a1: 66, a2: 104, l1: 18, l2: -16, r1: -14, r2: -10 }]], true);

  // ---------------------------------------------------------------- Yardımcılar
  function kur(e) {
    if (e._kur) return;
    e._kur = true; e.sira = []; e.cd = r(0.4, 1); e.istat = {}; e.izler = []; e.izT = 0;
    if (e.T.kurulum) e.T.kurulum.call(e);
  }
  function say(e, ad) { if (e.istat) e.istat[ad] = (e.istat[ad] || 0) + 1; }
  function hedef(e, ol) {
    var en = null, ed = 1e9;
    (ol || []).forEach(function (p) {
      if (p.yok || p.durum === "olu") return;
      var d = Math.abs(p.x - e.x) + Math.abs(p.z - e.z) * 2;
      if (d < ed) { ed = d; en = p; }
    });
    return en;
  }
  function yonel(e, p) { if (p) e.yon = p.x >= e.x ? 1 : -1; }
  function kamX(x) { return sinir(x, D.kam.x + 16, D.kam.x + W - 16); }
  function yuru(e, tx, tz, hiz) { return e.yuruYon(kamX(tx), sinir(tz, 0, D.ZM), hiz); }
  function jeton(e) {
    if (e.niyet === "saldir") return true;
    if (window.Dusman.saldiranSay() < window.Dusman.jetonMaks(e.T.patron)) { e.niyet = "saldir"; e.saldirT = 0; return true; }
    return false;
  }
  // Sıra: hareket adı, { ad, sabit } (dönmeden) ya da fonksiyon (p ile çağrılır)
  function siradaki(e, p) {
    var s = e.sira.shift();
    if (typeof s === "function") s.call(e, p);
    else if (typeof s === "object") e.saldir(s.ad);
    else { yonel(e, p); e.saldir(s); }
  }
  function ata(e, liste, cd, p) {
    e.sira = liste.slice(); e.niyet = "sonra"; e.sonrakiCd = cd; e.vx = 0; e.vz = 0;
    siradaki(e, p);
  }
  function yonelFn(p) { yonel(this, p); }

  // Ortak ön işlem. Dönüş: false = varsayılan yapay zekâ (giriş), true = bu kare bitti, nesne = karar bağlamı
  function basla(e, dt, ol) {
    kur(e);
    if (e.niyet === "giris") return false;
    e.cd -= dt;
    var d = e.durum;
    if (d === "sersem" || d === "dus" || d === "yerde" || d === "kalk" || d === "olu" || d === "tutuldu") {
      e.sira.length = 0; if (e.niyet === "saldir" || e.niyet === "sonra") { e.niyet = "cevre"; e.cd = Math.max(e.cd, 0.4); }
      return true;
    }
    if (!e.serbest()) return true;
    var p = hedef(e, ol);
    if (!p) { e.yuruYon(e.x, e.z, 0); return true; }
    if (e.sira.length) { siradaki(e, p); return true; }
    if (e.niyet === "sonra") { e.niyet = "cevre"; e.cd = e.sonrakiCd || 0.8; }
    if (e.niyet === "saldir") { e.saldirT = (e.saldirT || 0) + dt; if (e.saldirT > 4) { e.niyet = "cevre"; e.cd = 0.5; } }
    return { p: p, dx: p.x - e.x, dz: p.z - e.z, adx: Math.abs(p.x - e.x), adz: Math.abs(p.z - e.z), yan: e.x >= p.x ? 1 : -1,
      musait: !p.yerde() && p.durum !== "dus" };
  }
  function cevrele(e, c, dt, uzak, yakin, hizK) {
    e.slotT = (e.slotT || 0) - dt;
    if (e.slotT <= 0) {
      e.slotT = r(0.8, 1.6);
      var sag = 0, sol = 0, p = c.p;
      D.varliklar.forEach(function (v) { if (v.takim === "dusman" && v !== e) { if (v.x > p.x) sag++; else sol++; } });
      var yan = sag > sol ? -1 : sol > sag ? 1 : c.yan;
      e.slotX = yan * r(yakin, uzak); e.slotZ = sinir(c.p.z + r(-20, 20), 0, D.ZM);
    }
    yuru(e, c.p.x + e.slotX, e.slotZ, e.T.hiz * (hizK || 0.6) * (e.hizK || 1));
    yonel(e, c.p);
  }
  // Yaklaş: p'nin yanında ideal uzaklığa. Vardıysa true
  function yaklas(e, c, ideal, hizK) {
    var tx = c.p.x + c.yan * ideal;
    if (kamX(tx) !== tx) tx = c.p.x - c.yan * ideal;
    yuru(e, tx, c.p.z, e.T.hiz * (hizK || 1) * (e.hizK || 1));
    yonel(e, c.p);
    return Math.abs(c.adx - ideal) < 7 && c.adz < 4;
  }
  function serbestHedef(p) { return p.serbest() && !p.tutan; }

  // Öfke türevi: hasar x1.15, süreler x0.92 (ikizlerden biri düşünce)
  function ofkeli(ad) {
    var n = ad + "_O";
    if (!H[n] && H[ad]) {
      var h = H[ad], o = {}, k;
      for (k in h) o[k] = h[k];
      o.hasar = Math.round((h.hasar || 0) * 1.15); o.sure = h.sure * 0.92;
      if (h.aktif) o.aktif = [h.aktif[0] * 0.92, h.aktif[1] * 0.92];
      if (h.ileriSure) o.ileriSure = h.ileriSure * 0.92;
      if (h.etki) o.etki = h.etki * 0.92;
      if (h.iptal) o.iptal = h.iptal * 0.92;
      H[n] = o;
    }
    return n;
  }

  // Zırh: hafif vuruş saldırıyı ya da yürüyüşü bozmaz (yalnız can gider); güçlü vuruş (dusur >= esik) normal işler
  function zirhli(e, s, h, yonV, esik) {
    if (e.dokunulmaz > 0 || e.yerde() || e.durum === "dus") return;
    if (h.dusur && h.dusur >= (esik || 1.25)) return;          // varsayılan: devrilir
    if (h.tutma) return;
    var c = Sv.Z.verilen, ol = e.olcek || 1;
    e.can = Math.max(0, e.can - Math.round(h.hasar * c)); e.beyaz = 0.08; e.sonVuran = s;
    var agir = !!(h.agir || h.dusur), x = e.x - yonV * 5, y = e.y + 32 * ol;
    D.kivilcim(x, e.z + 0.5, y, agir); D.dondur(agir ? 5 : 3); ses(h.ses || "vur");
    if (h.hasar >= 7) D.kanDamla(x, e.z, y, yonV, 2);
    if (agir) D.sars(1.5, 0.1);
    e.vx += yonV * 10;
    say(e, "zirh");
    var ko = e.can <= 0;
    if (ko) e.dus(yonV, 1.2);
    else if (h.dusur && e.durum !== "saldiri") { e.durumAyarla("sersem", "sersem", 0.3); e.sersemSure = 0.3; e.yon = -yonV; }
    if (s && s.vurdu) s.vurdu(e, h, ko ? "ko" : "vur");
    if (h.silahli && window.Esyalar && s) Esyalar.silahVurdu(s);
    return false;
  }

  // Blok: kıvılcım, ses, geri itilme
  function blokla(e, yonV, sure) {
    D.kivilcim(e.x + e.yon * 8, e.z + 0.5, e.y + 32 * (e.olcek || 1), false, true);
    ses("blok"); D.dondur(2);
    e.vx = yonV * 50; e.vz = 0;
    e.durumAyarla("blok", "blok", 1); e.blokSure = sure || 0.32;
    say(e, "blok");
  }
  // Önden gelen, bloklanabilir el / ayak vuruşu mu
  function onden(e, h, yonV) { return e.yon === -yonV && h.anim && !h.hava && !h.etraf && !h.arka && !h.tutma && !(h.ileri >= 100); }

  // Isınlanma: titreyerek kaybolur (0.35 sn), görünmez (dokunulmaz), yeni yerde titreyerek belirir (0.25 sn)
  function isinBasla(e, nokta, sonra, gizliSure) {
    e.hal = "sonuyor"; e.halT = 0; e.isinNokta = nokta; e.isinSonra = sonra; e.gizliSure = gizliSure || 0.45;
    e.vx = 0; e.vz = 0; say(e, "isin"); ses("savur");
  }
  function isinGuncelle(e, dt, p) {
    if (!e.hal) return false;
    var d = e.durum;
    if (d === "sersem" || d === "dus" || d === "yerde" || d === "kalk" || d === "olu" || d === "tutuldu" || d === "saldiri" || e.can <= 0) { e.hal = null; e.gizli = false; return false; }
    e.halT += dt; e.vx = 0; e.vz = 0;
    if (e.durum !== "bekle") e.durumAyarla("bekle", "durus", 1.6);
    if (e.hal === "sonuyor" && e.halT >= 0.35) {
      e.hal = "gizli"; e.halT = 0; e.gizli = true;
      D.parcaSac(e.x, e.z, 30, ["#3a2a5a", "#7a3ac8", "#1a1428"], 8);
    } else if (e.hal === "gizli" && e.halT >= e.gizliSure) {
      var n = p ? e.isinNokta(p) : { x: e.x, z: e.z };
      e.x = kamX(n.x); e.z = sinir(n.z, 0, D.ZM); yonel(e, p);
      e.hal = "beliriyor"; e.halT = 0; e.gizli = false;
    } else if (e.hal === "beliriyor" && e.halT >= 0.25) {
      e.hal = null;
      if (e.isinSonra && p) e.isinSonra.call(e, p);
    }
    return true;
  }
  function arkaNokta(p) {
    var x = p.x - p.yon * 26;
    if (kamX(x) !== x) x = p.x + p.yon * 30;
    return { x: x, z: p.z };
  }

  // Ardıl görüntü (hızlı hareket): son konumların soluk kopyası
  function izGuncelle(e, dt, acik) {
    e.izler = e.izler || [];
    e.izler.forEach(function (iz) { iz.a -= dt * 2.2; });
    e.izler = e.izler.filter(function (iz) { return iz.a > 0.05; });
    if (!acik) return;
    e.izT = (e.izT || 0) - dt;
    if (e.izT <= 0) {
      e.izT = 0.045;
      e.izler.push({ x: e.x, z: e.z, y: e.y, yon: e.yon, p: I.poz(e.anim, e.animT, e.animSure), a: 0.5 });
      if (e.izler.length > 5) e.izler.shift();
    }
  }

  // ---------------------------------------------------------------- Renk
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function hexYaz(c) { return "#" + c.map(function (v) { return ("0" + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2); }).join(""); }
  function renkMi(v) { return typeof v === "string" && v.length === 7 && v[0] === "#"; }
  // Görünüşün bütün renklerini dönüştür
  function gorDonustur(gr, f) {
    var o = {};
    for (var k in gr) o[k] = renkMi(gr[k]) ? hexYaz(f(hex(gr[k]))) : gr[k];
    return o;
  }
  function karistir(renk, oran) { var b = hex(renk); return function (c) { return [c[0] + (b[0] - c[0]) * oran, c[1] + (b[1] - c[1]) * oran, c[2] + (b[2] - c[2]) * oran]; }; }
  // Gölge kopya: mor-siyah tonlar
  function golgeRenk(c) { var L = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255; return [26 + L * 92, 10 + L * 34, 40 + L * 112]; }

  // ---------------------------------------------------------------- Çizim
  function figur(e, c, o) {
    o = o || {};
    var gr = e.gor, sx = D.ex(e.x), sy = D.ey(e.z, e.y);
    var izGor = e.izGor || (e.izGor = gorDonustur(gr, karistir(e.T.izRenk || "#6a4ad0", 0.55)));
    (e.izler || []).forEach(function (iz) { I.ciz(c, D.ex(iz.x), D.ey(iz.z, iz.y), iz.yon, iz.p, izGor, { alfa: Math.max(0.05, iz.a) }); });
    var p = I.poz(e.anim, e.animT, e.animSure);
    e.sonNokta = I.ciz(c, sx, sy, e.yon, p, gr, { beyaz: e.beyaz > 0 || o.beyaz, alfa: o.alfa });
    if ((e.silah || e.tasinan) && window.Esyalar) Esyalar.eldeCiz(c, e, e.sonNokta);
    var n = e.sonNokta;
    return { n: n, sx: sx, sy: sy, X: function (q) { return sx + q[0] * e.yon; }, Y: function (q) { return sy + q[1]; } };
  }
  // Ön kolun yönü (ekran açısı)
  function kolAci(e, f) { var n = f.n; return Math.atan2(n.el1[1] - n.de1[1], (n.el1[0] - n.de1[0]) * e.yon); }
  function cubukCiz(c, x0, y0, x1, y1, k, renk, kenar) {
    P.cizgi(c, x0, y0, x1, y1, k + 2, kenar || "#140c18");
    P.cizgi(c, x0, y0, x1, y1, k, renk);
  }
  // Göz parıltısı (gölge kopya, Kane'in son evresi)
  function gozCiz(c, e, f, renk) {
    var ol = e.gor.olcek || 1, w = Math.round(7 * Math.sqrt(ol)), h = Math.round(8 * Math.sqrt(ol));
    var x0 = Math.round(f.X(f.n.B) - w / 2), y0 = Math.round(f.Y(f.n.B) - h / 2);
    var gx = e.yon > 0 ? x0 + w - 2 : x0 + 1;
    P.kutu(c, gx, y0 + 3, 1, 2, renk);
    if (Math.floor(D.zaman * 8) % 2) P.kutu(c, gx - e.yon, y0 + 3, 1, 1, renk);
  }
  // Aura: gövde çevresinde kıvılcım pikselleri
  function auraCiz(c, e, f, renk, n) {
    var ol = e.olcek || 1;
    for (var i = 0; i < (n || 6); i++) {
      var a = Math.random() * Math.PI * 2, rr = 10 + Math.random() * 10 * ol;
      P.kutu(c, Math.round(f.sx + Math.cos(a) * rr * 0.7), Math.round(f.sy - 22 * ol + Math.sin(a) * rr * 1.2), 1, Math.random() < 0.5 ? 2 : 1, renk);
    }
  }
  function bicakElde(c, e, f) { if (window.EsyaCiz) EsyaCiz.elde(c, "bicak", Math.round(f.X(f.n.el1)), Math.round(f.Y(f.n.el1)), kolAci(e, f)); }

  // Şişe: (x, y) orta, a açı; elde = boyun elde
  function siseCiz(c, x, y, a) {
    var cx = Math.cos(a), cy = Math.sin(a);
    function N(u) { return [x + cx * u, y + cy * u]; }
    var b0 = N(-4), b1 = N(1), n1 = N(5);
    P.cizgi(c, b0[0], b0[1], b1[0], b1[1], 4, "#0b2214"); P.cizgi(c, b1[0], b1[1], n1[0], n1[1], 3, "#0b2214");
    P.cizgi(c, b0[0], b0[1], b1[0], b1[1], 2, "#2f9a56"); P.cizgi(c, b1[0], b1[1], n1[0], n1[1], 1, "#58c47c");
    var h = N(-2); P.kutu(c, Math.round(h[0]), Math.round(h[1]) - 1, 1, 1, "#d8fff0");
    var t = N(5.5); P.kutu(c, Math.round(t[0]), Math.round(t[1]), 1, 1, "#c08a4a");
  }
  if (window.EsyaCiz) {
    var eskiHavada = EsyaCiz.havada;
    EsyaCiz.havada = function (c, tip, sx, sy, donus) {
      if (tip === "sise") { siseCiz(c, Math.round(sx), Math.round(sy), donus || 0); return; }
      return eskiHavada.apply(this, arguments);
    };
  }

  // ---------------------------------------------------------------- Mermiler
  function mermiZGuncelle(dt) { this.z += this.vz * dt; if (this.z < 0 || this.z > D.ZM) { this.z = sinir(this.z, 0, D.ZM); this.vz = 0; } Esyalar.Mermi.prototype.guncelle.call(this, dt); }
  function bicakAt(s, vz, hasar) {
    var m = new Esyalar.Mermi({ tip: "bicak", x: s.x + s.yon * 12, z: s.z, y: s.y + 32 * (s.olcek || 1), vx: s.yon * 250, vy: 0, duz: true, don: 0,
      takim: s.takim, sahip: s, hasar: hasar || 6, dusur: 0, dayanik: 0 });
    if (vz) { m.vz = vz; m.guncelle = mermiZGuncelle; }
    D.mermiler.push(m);
    say(s, "bicak");
    return m;
  }
  // Şişe: hedefin bulunduğu yere yay çizer (0.85 sn), düşünce kırılır ve çevresine vurur
  var SISE_G = 420;
  function siseAt(s, p) {
    var T = 0.85, x0 = s.x + s.yon * 8, y0 = s.y + 46 * (s.olcek || 1), tx = p ? p.x : x0 + s.yon * 100, tz = p ? p.z : s.z;
    var hedY = p ? zm(p) : 0;
    var m = new Esyalar.Mermi({ tip: "sise", x: x0, z: s.z, y: y0, vx: (tx - x0) / T, vy: (0.5 * SISE_G * T * T - (y0 - hedY)) / T, don: 9,
      takim: s.takim, sahip: s, hasar: 7 });
    m.vz = (tz - s.z) / T; m.guncelle = siseGuncelle;
    D.mermiler.push(m);
    say(s, "sise");
  }
  function siseGuncelle(dt) {
    var m = this;
    m.t += dt; m.x += m.vx * dt; m.z = sinir(m.z + m.vz * dt, 0, D.ZM); m.vy -= SISE_G * dt; m.y += m.vy * dt;
    m.donus += m.don * dt * (m.vx >= 0 ? 1 : -1);
    var f = window.Arazi ? Arazi.zemin(m.x, m.z) : 0;
    if (f < -100) { if (m.y < -40) m.sil = true; return; }
    if (m.vy < 0 && m.y <= f) { m.y = f; siseKir(m); }
    else if (m.t > 4) m.sil = true;
  }
  function siseKir(m) {
    m.sil = true;
    D.parcaSac(m.x, m.z, m.y + 2, ["#58c47c", "#2f9a56", "#d8fff0", "#1d5a34"], 12); D.toz(m.x, m.z, 2); ses("cam");
    if (m.sahip) say(m.sahip, "siseKir");
    D.varliklar.forEach(function (t) {
      if (t.takim === m.takim || t.yok || t.gizli || t.yerde() || t.durum === "dus" || t.dokunulmaz > 0) return;
      if (Math.abs(t.x - m.x) < 18 && Math.abs(t.z - m.z) < 9 && t.y - m.y < 16) {
        var rr = t.hasarAl(m.sahip || t, { hasar: m.hasar, sersem: 0.55, itme: 30, ses: "agir", agir: true }, t.x >= m.x ? 1 : -1);
        if (rr && m.sahip) say(m.sahip, "siseIsabet");
      }
    });
  }
  // Varil (Ironjack): yatay fırlatılan ağır nesne
  function varilAt(s) {
    var ol = s.olcek || 1;
    D.mermiler.push(new Esyalar.Mermi({ tip: "varil", x: s.x + s.yon * 14, z: s.z, y: s.y + 58 * ol, vx: s.yon * 205, vy: 50, agir: true,
      takim: s.takim, sahip: s, hasar: 12, dusur: 1.3 }));
    s.tasinan = null; say(s, "varil");
  }
  // Alçak vuruş: yalnız yerdeki rakibe; zıplayan kaçar
  function alcakVur(s, h) {
    var ol = s.olcek || 1;
    D.varliklar.forEach(function (t) {
      if (t === s || t.takim === s.takim || t.yok || t.gizli || t.dokunulmaz > 0 || t.yerde() || t.durum === "dus") return;
      var dx = (t.x - s.x) * s.yon;
      if (dx < -6 || dx > h.menzil * ol + t.gen * 0.35 * (t.olcek || 1) || Math.abs(t.z - s.z) > (h.dz || 9)) return;
      if (havada(t)) return;
      var rr = t.hasarAl(s, h, s.yon);
      if (rr) say(s, "alcakIsabet");
    });
    D.toz(s.x + s.yon * h.menzil * ol * 0.8, s.z, 3);
  }
  function hic() {}

  // ---------------------------------------------------------------- Hareketler
  var YENI = {
    // Bıçakçı
    kAt: { anim: "bicakAt", sure: 0.78, etki: 0.36, fn: function (s) { bicakAt(s, 0, 6); } },
    // Akrobat
    fUcan: { anim: "havaTekme", sure: 0.9, hava: true, vy: 200, menzil: 28, hasar: 7, dusur: 1, ses: "tekme" },
    fTakla: { anim: "takla", sure: 0.6, etki: 0.58, fn: hic, vy: 210, ileri: -125, ileriSure: 0.56, dokunulmaz: true },
    // Boksör
    gJab: { anim: "yumruk1", sure: 0.3, aktif: [0.08, 0.14], menzil: 26, hasar: 3, sersem: 0.3, itme: 10, ileri: 30, ses: "vur" },
    gJab2: { anim: "yumruk2", sure: 0.3, aktif: [0.08, 0.14], menzil: 26, hasar: 3, sersem: 0.3, itme: 10, ileri: 30, ses: "vur" },
    gKroshe: { anim: "yumruk3", sure: 0.44, aktif: [0.14, 0.22], menzil: 27, hasar: 6, sersem: 0.5, itme: 30, ileri: 20, ses: "agir" },
    // Gölge savaşçı
    hKesik: { anim: "kesik2", sure: 0.32, aktif: [0.09, 0.16], menzil: 28, hasar: 4, sersem: 0.4, itme: 18, ileri: 24, ses: "vur" },
    hKesik2: { anim: "tekme1", sure: 0.38, aktif: [0.1, 0.18], menzil: 30, hasar: 5, dusur: 1, ses: "tekme" },
    // Şişeci
    sAt: { anim: "atis", sure: 0.62, etki: 0.3, fn: function (s) { siseAt(s, s.hedefP); s.siseYok = 0.8; } },
    sVur: { anim: "sopa1", sure: 0.62, aktif: [0.26, 0.36], menzil: 32, hasar: 7, sersem: 0.5, itme: 24, ileri: 10, ses: "agir" },
    // Kamçıcı
    kKamci: { anim: "kamci", sure: 0.84, aktif: [0.3, 0.4], menzil: 55, hasar: 6, sersem: 0.5, itme: 30, ses: "vur" },
    kSupur: { anim: "supur", sure: 1.0, etki: 0.32, fn: alcakVur, menzil: 52, hasar: 5, dusur: 0.8, ses: "tekme" },
    // RAZOR
    rKes: { anim: "kesik2", sure: 0.38, aktif: [0.12, 0.2], menzil: 32, hasar: 6, sersem: 0.38, itme: 16, ileri: 24, ses: "vur" },
    rKes2: { anim: "yumruk2", sure: 0.42, aktif: [0.12, 0.2], menzil: 32, hasar: 7, dusur: 1, ileri: 20, ses: "agir" },
    rHazir: { anim: "hazir", sure: 0.42, etki: 0.41, fn: hic },
    rHazir2: { anim: "hazir", sure: 0.24, etki: 0.23, fn: hic },
    rDash: { anim: "kesik", sure: 0.62, aktif: [0.03, 0.36], menzil: 30, hasar: 9, dusur: 1, ileri: 270, ileriSure: 0.36, ses: "agir", agir: true },
    rYelpaze: { anim: "bicakAt", sure: 0.8, etki: 0.38, fn: function (s) { bicakAt(s, -34, 6); bicakAt(s, 0, 6); bicakAt(s, 34, 6); } },
    rHop: { anim: "havada", sure: 0.46, etki: 0.45, fn: hic, vy: 160, ileri: -150, ileriSure: 0.44 },
    // IRONJACK
    jSavur: { anim: "anahtarVur", sure: 1.05, aktif: [0.52, 0.64], menzil: 33, dz: 11, hasar: 13, dusur: 1.2, ileri: 18, ses: "agir", agir: true },
    jYatay: { anim: "savur", sure: 0.92, aktif: [0.42, 0.54], menzil: 33, dz: 11, hasar: 10, dusur: 1, ileri: 18, ses: "agir", agir: true },
    jYereVur: { anim: "yereVur", sure: 1.2, etki: 0.58, menzil: 0, dalga: 115, dz: 24, hasar: 9, dusur: 1, vy: 140, ses: "agir", agir: true,
      fn: function (s, h) { Sv.dalga(s, h); for (var i = -4; i <= 4; i++) D.toz(s.x + i * h.dalga / 4, s.z, 2); say(s, "dalga"); } },
    jKaldir: { anim: "egil", sure: 0.5, etki: 0.22, fn: function (s) { s.tasinan = { tip: "varil" }; } },
    jVaril: { anim: "agirAt", sure: 0.62, etki: 0.2, fn: varilAt },
    // VIPER
    vTekme: { anim: "tekme1", sure: 0.36, aktif: [0.1, 0.18], menzil: 31, hasar: 6, sersem: 0.4, itme: 30, ileri: 16, ses: "tekme" },
    vTekme2: { anim: "tekme2", sure: 0.44, aktif: [0.11, 0.2], menzil: 33, hasar: 8, dusur: 1, ileri: 16, ses: "agir", agir: true },
    vDon: { anim: "donTekme", sure: 0.62, aktif: [0.15, 0.45], etraf: true, menzil: 32, dz: 10, hasar: 8, dusur: 1, ses: "agir", agir: true },
    vTakla: { anim: "taklaTekme", sure: 0.72, aktif: [0.18, 0.5], menzil: 28, hasar: 9, dusur: 1.2, ileri: 120, ileriSure: 0.5, vy: 190, ses: "agir", agir: true },
    vNefes: { anim: "hazir", sure: 0.75, etki: 0.74, fn: hic },
    // DOPPEL: seri öncesi hazırlık ve seri sonu nefes
    dHazir: { anim: "hazir", sure: 0.14, etki: 0.13, fn: hic },
    dNefes: { anim: "hazir", sure: 0.4, etki: 0.39, fn: hic },
    vKarsi: { anim: "tekme2", sure: 0.42, aktif: [0.08, 0.2], menzil: 33, hasar: 7, dusur: 1, ileri: 50, ses: "agir", agir: true },
    // BRUTUS
    brFirlat: { anim: "firlat", sure: 0.5, tutma: true, etki: 0.26, hasar: 12, savurSes: "firlat" },
    brKukre: { anim: "kukre", sure: 1.1, etki: 0.3, dokunulmaz: true, fn: function (s) {
      D.sars(4, 0.5); D.puanYazi(s.x, s.z, 78, "RAAARGH!", "#ff5252"); ses("patron"); say(s, "kukre"); s.kukredi = true;
    } },
    // SHADOW
    sKes: { anim: "kesik2", sure: 0.36, aktif: [0.1, 0.18], menzil: 30, hasar: 6, sersem: 0.4, itme: 18, ileri: 24, ses: "vur" },
    sKes2: { anim: "tekme1", sure: 0.42, aktif: [0.12, 0.2], menzil: 31, hasar: 7, dusur: 1, ses: "tekme" },
    sBicak: { anim: "bicakAt", sure: 0.72, etki: 0.34, fn: function (s) { bicakAt(s, -20, 5); bicakAt(s, 20, 5); } },
    sBuyu: { anim: "buyu", sure: 0.9, etki: 0.5, fn: function (s) { klonYap(s); } },
    sKlonKes: { anim: "kesik2", sure: 0.5, aktif: [0.2, 0.27], menzil: 28, hasar: 3, sersem: 0.3, itme: 14, ileri: 14, ses: "vur" },
    sKlonBicak: { anim: "bicakAt", sure: 0.8, etki: 0.38, fn: function (s) { bicakAt(s, 0, 3); } },
    // KANE
    kBaston: { anim: "sopa1", sure: 0.62, aktif: [0.27, 0.37], menzil: 44, hasar: 8, sersem: 0.45, itme: 30, ileri: 10, ses: "agir" },
    kDurt: { anim: "durt", sure: 0.56, aktif: [0.22, 0.32], menzil: 48, hasar: 7, sersem: 0.4, itme: 45, ileri: 40, ses: "vur" },
    kAlcak: { anim: "supur", sure: 0.86, etki: 0.3, fn: alcakVur, menzil: 46, hasar: 6, dusur: 0.9, ses: "tekme" },
    kFaz: { anim: "kukre", sure: 1.3, etki: 0.35, dokunulmaz: true, fn: function (s) { kaneFaz(s); } },
    kpYumruk: { anim: "yumruk1", sure: 0.28, aktif: [0.07, 0.13], menzil: 27, hasar: 4, sersem: 0.32, itme: 8, ileri: 30, ses: "vur" },
    kpYumruk2: { anim: "yumruk2", sure: 0.3, aktif: [0.07, 0.14], menzil: 27, hasar: 5, sersem: 0.34, itme: 10, ileri: 30, ses: "vur" },
    kpTekme: { anim: "tekme1", sure: 0.36, aktif: [0.1, 0.18], menzil: 31, hasar: 6, sersem: 0.38, itme: 30, ileri: 14, ses: "tekme" },
    kpTekme2: { anim: "tekme2", sure: 0.44, aktif: [0.11, 0.2], menzil: 33, hasar: 9, dusur: 1, ileri: 16, ses: "agir", agir: true },
    kpAparkat: { anim: "aparkat", sure: 0.55, aktif: [0.08, 0.3], menzil: 30, hasar: 10, dusur: 1.35, vy: 100, ileri: 20, ses: "agir", agir: true },
    kHazir: { anim: "hazir", sure: 0.45, etki: 0.44, fn: hic },
    kHucum: { anim: "kesik", sure: 0.75, aktif: [0.03, 0.45], menzil: 28, hasar: 12, dusur: 1.3, ileri: 290, ileriSure: 0.45, ses: "agir", agir: true },
    kSimsekHazir: { anim: "hazir", sure: 0.6, etki: 0.59, fn: hic },
    kSimsekHazir2: { anim: "hazir", sure: 0.32, etki: 0.31, fn: hic },
    kSimsek: { anim: "kesik", sure: 0.5, aktif: [0.02, 0.36], menzil: 30, hasar: 9, dusur: 1.2, ileri: 340, ileriSure: 0.36, dokunulmaz: true, ses: "agir", agir: true },
    kYorgun: { anim: "yorgun", sure: 1.2, etki: 1.19, fn: hic },
    // Gölge kopya: oyuncunun özel saldırısı, can bedeli yok
    dOzel: (function () { var o = {}, k; for (k in H.ozel) o[k] = H.ozel[k]; delete o.bedel; return o; })()
  };
  for (var hk in YENI) H[hk] = YENI[hk];

  // ---------------------------------------------------------------- Türler
  var T = {};

  // 1. SLICK: bıçak fırlatan; 90-160 px uzakta durur, derinliği eşitler, yaklaşınca kaçar
  T.slick = {
    isim: "SLICK", can: 26, hiz: 58, puan: 1500, menzil: 25, kalin: 0.9,
    gor: { ten: "#e2b48c", sac: "#121212", sacTip: "kisa", ust: "#7a1a2a", ic: "#e8e8e8", kol: "uzun", alt: "#1a1a1a", ayak: "#8a5a2a", kemer: "#c8a040" },
    kontrol: function (dt, ol) {
      var c = basla(this, dt, ol), e = this;
      if (typeof c !== "object") return c;
      if (c.adx < 58 && c.adz < 14) {
        var tx = kamX(c.p.x + c.yan * 140);
        if (Math.abs(tx - e.x) < 8 && c.adx < 34 && c.adz < 6 && e.cd <= 0 && c.musait && jeton(e)) { ata(e, [sec(["dYumruk", "dTekme"])], r(0.6, 1), c.p); say(e, "yakin"); return true; }
        yuru(e, tx, e.z + (e.z < c.p.z ? -14 : 14), e.T.hiz * 1.15); yonel(e, c.p); say(e, "kacis");
        return true;
      }
      var ideal = e.mesafe || (e.mesafe = r(95, 150));
      yuru(e, c.p.x + c.yan * ideal, c.p.z, e.T.hiz * 0.8); yonel(e, c.p);
      if (c.adz < 4 && c.adx > 75 && c.adx < 175 && e.cd <= 0 && c.musait && jeton(e)) { e.mesafe = null; ata(e, ["kAt"], r(1.3, 2.2), c.p); }
      return true;
    },
    ciz: function (c) {
      var e = this, f = figur(e, c);
      if (e.durum === "saldiri" && e.hareketAd === "kAt" && e.t < 0.36) {
        bicakElde(c, e, f);
        if (Math.floor(e.t * 16) % 2) P.kutu(c, Math.round(f.X(f.n.el1)) - 1, Math.round(f.Y(f.n.el1)) - 3, 3, 1, "#ffffff"); // uyarı parıltısı
      }
      return false;
    }
  };

  // 2. FLEA: akrobat; uzaktan uçan tekme, ardından geri takla; vurulunca bazen taklayla kaçar
  T.flea = {
    isim: "FLEA", can: 24, hiz: 96, puan: 1500, menzil: 25, olcek: 0.92, kalin: 0.85,
    gor: { ten: "#c98d5e", sac: "#ff7a1a", sacTip: "sivri", bant: "#ff3b3b", ust: "#f2d43a", desen: "#1a1a1a", kol: "yok", alt: "#2a2a3a", ayak: "#f0f0f0", kemer: "#ff3b3b" },
    kontrol: function (dt, ol) {
      var c = basla(this, dt, ol), e = this;
      if (typeof c !== "object") return c;
      e.kacT = (e.kacT || 0) - dt;
      if (e.niyet === "saldir") {
        if (!c.musait) { e.niyet = "cevre"; e.cd = 0.5; return true; }
        if (e.mod === "ucan") {
          yuru(e, c.p.x + c.yan * 85, c.p.z, e.T.hiz); yonel(e, c.p);
          if (c.adz < 4 && c.adx > 58 && c.adx < 112) {
            e.sira = ["fTakla"]; e.niyet = "sonra"; e.sonrakiCd = r(0.8, 1.4);
            e.saldir("fUcan"); e.vx = e.yon * 175; say(e, "ucan");
          }
        } else if (yaklas(e, c, 26) || (c.adx < 30 && c.adz < 4)) ata(e, ["dTekme", "fTakla"], r(0.7, 1.2), c.p);
        return true;
      }
      cevrele(e, c, dt, 105, 70, 0.8);
      if (e.cd <= 0 && c.musait && jeton(e)) e.mod = Math.random() < 0.65 ? "ucan" : "yakin";
      return true;
    },
    vurulunca: function (s, h, yonV) {
      if (this.dokunulmaz > 0 || this.yerde() || !this.serbest() || !this._kur) return;
      if (this.kacT <= 0 && Math.random() < 0.3 && !h.etraf) {
        this.kacT = 2.5; this.yon = s.x >= this.x ? 1 : -1; this.sira = []; this.niyet = "cevre";
        this.saldir("fTakla"); say(this, "kac");
        return false;
      }
    }
  };

  // 3. GUARD: boksör; önden gelen el / ayak vuruşunu çoğunlukla bloklar, bloktan sonra hızlı karşı seri.
  // Arkadan, zıplayarak, özel saldırıyla, fırlatılan eşyayla ve sersemken yakalanarak yenilir.
  T.guard = {
    isim: "GUARD", can: 36, hiz: 52, puan: 2000, menzil: 26, olcek: 1.04, kalin: 1.2, gen: 18,
    gor: { ten: "#a86a48", sac: "#1a1a1a", sacTip: "kisa", ust: "#1e4fa8", kol: "yok", alt: "#c62828", ayak: "#f0f0f0", kemer: "#f0f0f0", eldiven: "#e02020" },
    kontrol: function (dt, ol) {
      var c = basla(this, dt, ol), e = this;
      if (typeof c !== "object") return c;
      if (e.karsi) { e.karsi = false; ata(e, ["gJab", "gJab2", "gKroshe"], r(0.6, 1), c.p); say(e, "karsi"); return true; }
      if (e.niyet === "saldir") {
        if (!c.musait) { e.niyet = "cevre"; return true; }
        if (yaklas(e, c, 23) || (c.adx < 27 && c.adz < 4)) ata(e, sec([["gJab", "gJab2"], ["gJab", "gKroshe"], ["gKroshe"], ["gJab", "gJab2", "gKroshe"]]), r(0.8, 1.4), c.p);
      } else {
        cevrele(e, c, dt, 80, 50, 0.6);
        if (e.cd <= 0 && c.musait && Math.random() < 0.7 && jeton(e)) e.saldirT = 0;
      }
      if (e.durum === "bekle" && e.anim !== "gard") { e.anim = "gard"; e.animT = 0; e.animSure = 1.2; }
      return true;
    },
    vurulunca: function (s, h, yonV) {
      if (this.dokunulmaz > 0 || this.yerde() || this.durum === "dus" || !this._kur) return;
      if (!(this.serbest() || this.durum === "blok")) return;
      if (!onden(this, h, yonV)) return;
      if (Math.random() < (h.dusur ? 0.5 : 0.82)) { blokla(this, yonV, 0.3); this.karsi = true; return false; }
    }
  };

  // 4. OCTO: arkaya dolanıp oyuncuyu arkadan sarar (oyuncu vuramaz; tuşlara basarak kurtulur), sıkar
  T.octo = {
    isim: "OCTO", can: 34, hiz: 60, puan: 1800, menzil: 25, olcek: 1.06, kalin: 1.15, gen: 18,
    gor: { ten: "#b07850", sac: "#3a2a20", sacTip: "uzun", sakal: "#3a2a20", ust: "#6a4a8a", desen: "#e8c25a", kol: "uzun", alt: "#3a3a3a", ayak: "#1a1a1a", kemer: "#e8c25a" },
    kurulum: function () {
      // Arkadan tutuş: oyuncu önüne bakar, sarılan beden önde çizilir
      this.kilitle = function () {
        var h = this.tutulan;
        if (!h) return;
        h.x = this.x + this.yon * 12 * (this.olcek || 1); h.z = this.z + 0.3; h.y = this.y; h.zemin = this.zemin; h.yon = this.yon;
      };
    },
    kontrol: function (dt, ol) {
      var e = this;
      kur(e);
      if (e.durum === "tut") {
        var t = e.tutulan;
        e.sikT = (e.sikT || 0) + dt;
        if (t && e.sikT >= 0.7) { e.sikT = 0; t.hasarDogrudan(2, e, { ses: "vur" }); e.anim = "sik"; e.animT = 0; e.animSure = 0.35; say(e, "sik"); }
        if (t && t.anim !== "arkadanTutuldu") { t.anim = "arkadanTutuldu"; t.animT = 0; t.animSure = 0.45; }
        if (e.tutT > 2.6) { e.birak(false); e.niyet = "cevre"; e.cd = r(2, 3); e.geriT = 0.8; }
        return true;
      }
      var c = basla(e, dt, ol);
      if (typeof c !== "object") return c;
      if (e.geriT > 0) { e.geriT -= dt; yuru(e, e.x - (c.dx >= 0 ? 1 : -1) * 40, e.z, e.T.hiz); yonel(e, c.p); return true; }
      if (e.niyet === "saldir") {
        var p = c.p, arka = -p.yon, benArkada = (e.x - p.x) * arka > 4;
        if (!c.musait || e.saldirT > 3.8) { e.niyet = "cevre"; e.cd = 0.8; return true; }
        var hx = p.x + arka * 17;
        if (kamX(hx) !== hx) { e.niyet = "cevre"; e.cd = 0.6; return true; } // arkası ekran dışı
        e.serit = e.serit || (p.z > D.ZM / 2 ? -1 : 1);
        var hz = benArkada ? p.z : sinir(p.z + e.serit * 20, 0, D.ZM);
        yuru(e, hx, hz, e.T.hiz * 1.1); yonel(e, p);
        if (benArkada && Math.abs(e.x - hx) < 7 && c.adz < 4 && serbestHedef(p)) {
          e.vx = e.vz = 0; e.x = p.x + arka * 14; e.z = p.z; e.yon = p.yon; e.serit = 0;
          e.tut(p); e.tutmaSure = 99; e.sikT = 0.2; e.anim = "sarma";
          p.yon = e.yon; p.anim = "arkadanTutuldu"; p.animT = 0; p.animSure = 0.45;
          e.niyet = "sonra"; e.sira = []; e.sonrakiCd = r(1.5, 2.5);
          say(e, "arkadanTut");
        } else if (!benArkada && c.adx < 28 && c.adz < 5 && Math.random() < 0.03) ata(e, ["dYumruk"], 1, p);
        return true;
      }
      cevrele(e, c, dt, 90, 55, 0.6);
      if (e.cd <= 0 && c.musait && serbestHedef(c.p) && jeton(e)) e.saldirT = 0;
      return true;
    }
  };

  // 5. GHOST: hızlı, yarı saydam gölge savaşçı; titreyip kaybolur, oyuncunun arkasında belirip hızlı vurur
  T.ghost = {
    isim: "GHOST", can: 20, hiz: 92, puan: 1800, menzil: 26, olcek: 0.97,
    gor: { ten: "#c8b8a8", sac: "#141420", sacTip: "sapka", sapka: "#1c1a2c", ust: "#1c1a2c", desen: "#7a3ac8", kol: "uzun", alt: "#1c1a2c", ayak: "#0c0c14", kemer: "#7a3ac8", eldiven: "#0c0c14" },
    kontrol: function (dt, ol) {
      var e = this;
      kur(e);
      if (e.hal && isinGuncelle(e, dt, hedef(e, ol))) return true;
      var c = basla(e, dt, ol);
      if (typeof c !== "object") return c;
      if (e.niyet === "saldir") {
        if (!c.musait) { e.niyet = "cevre"; return true; }
        if (yaklas(e, c, 24, 1.1) || (c.adx < 28 && c.adz < 4)) ata(e, ["hKesik", "hKesik2"], r(1, 1.6), c.p);
        return true;
      }
      cevrele(e, c, dt, 95, 65, 0.9);
      if (e.cd <= 0 && c.musait && jeton(e)) {
        if (Math.random() < 0.6) isinBasla(e, arkaNokta, function (p) { ata(this, ["hKesik", "hKesik2"], r(1.2, 1.8), p); });
      }
      return true;
    },
    guncelle: function (dt) { izGuncelle(this, dt, Math.abs(this.vx) > 70 || (this.durum === "saldiri" && this.hareketAd === "hKesik")); },
    vurulunca: function () { if (this.gizli) return false; },
    ciz: function (c) { hayaletCiz(this, c, 0.8); return false; }
  };
  function hayaletCiz(e, c, alfa) {
    var a = alfa, parilti = false;
    if (e.hal === "sonuyor") { a = alfa * (1 - e.halT / 0.35); parilti = true; if (Math.floor(e.halT * 30) % 2) a *= 0.4; }
    else if (e.hal === "beliriyor") { a = alfa * (e.halT / 0.25); parilti = true; if (Math.floor(e.halT * 30) % 2) a *= 0.5; }
    var f = figur(e, c, { alfa: Math.max(0.08, a) });
    if (parilti) {
      auraCiz(c, e, f, "#b07aff", 8);
      for (var i = 0; i < 4; i++) P.kutu(c, f.sx - 8 + Math.floor(Math.random() * 16), f.sy - 2 - Math.floor(Math.random() * 40), 1, 3, "#7a3ac8");
    }
    return f;
  }

  // 6. BOTTLE: şişeleri yay çizerek atar (düşünce kırılır, çevresine vurur); yakında şişeyle vurur
  T.bottle = {
    isim: "BOTTLE", can: 30, hiz: 46, puan: 1500, menzil: 25, kalin: 1.25,
    gor: { ten: "#e0a878", sac: "#5a4030", sacTip: "kel", sakal: "#5a4030", ust: "#c8b48a", kol: "yok", alt: "#4a3a2a", ayak: "#2a2a2a", kemer: "#6a2a1a" },
    kurulum: function () {
      this.vurdu = function (t, h, rr) {
        if (this.hareketAd === "sVur" && rr) { // şişe kafada kırılır
          D.parcaSac(t.x, t.z, t.y + 36, ["#58c47c", "#2f9a56", "#d8fff0"], 8); ses("cam"); this.siseYok = 1.2; say(this, "siseKafa");
        }
      };
    },
    kontrol: function (dt, ol) {
      var c = basla(this, dt, ol), e = this;
      if (typeof c !== "object") return c;
      e.hedefP = c.p;
      if (c.adx < 34 && c.adz < 6) {
        if (e.cd <= 0 && c.musait && !(e.siseYok > 0) && jeton(e)) { ata(e, ["sVur"], r(0.8, 1.2), c.p); return true; }
      }
      if (c.adx < 62) { yuru(e, c.p.x + c.yan * 110, e.z + (e.z < c.p.z ? -8 : 8), e.T.hiz * 1.05); yonel(e, c.p); return true; }
      var ideal = e.mesafe || (e.mesafe = r(85, 135));
      e.serit = e.serit != null ? e.serit : r(-16, 16);
      yuru(e, c.p.x + c.yan * ideal, c.p.z + e.serit, e.T.hiz * 0.7); yonel(e, c.p);
      if (c.adx > 65 && c.adx < 175 && c.adz < 28 && e.cd <= 0 && c.musait && !(e.siseYok > 0) && jeton(e)) { e.mesafe = null; e.serit = null; ata(e, ["sAt"], r(1.6, 2.6), c.p); }
      return true;
    },
    guncelle: function (dt) { if (this.siseYok > 0) this.siseYok -= dt; },
    ciz: function (c) {
      var e = this, f = figur(e, c);
      if (!(e.siseYok > 0) && !e.yerde() && e.durum !== "dus") {
        var a = kolAci(e, f), hx = f.X(f.n.el1), hy = f.Y(f.n.el1);
        var ea = e.yon > 0 ? a : Math.PI - a;               // ekran açısı
        siseCiz(c, Math.round(hx + Math.cos(ea) * 4), Math.round(hy + Math.sin(ea) * 4), ea + Math.PI);
      }
      return false;
    }
  };

  // 7. WHIP: zincir kamçı; ~55 px erişim, alçak süpürme (zıplayan kaçar, yerdekini düşürür); toparlanması yavaş
  T.whip = {
    isim: "WHIP", can: 32, hiz: 52, puan: 1800, menzil: 50,
    gor: { ten: "#d8a070", sac: "#c82a2a", sacTip: "uzun", ust: "#262626", desen: "#9aa2ae", kol: "uzun", alt: "#5a2a1a", ayak: "#1a1a1a", kemer: "#9aa2ae", eldiven: "#1a1a1a" },
    kontrol: function (dt, ol) {
      var c = basla(this, dt, ol), e = this;
      if (typeof c !== "object") return c;
      if (c.adx < 28 && c.adz < 8) { yuru(e, c.p.x + c.yan * 50, e.z, e.T.hiz); yonel(e, c.p); return true; }
      if (e.niyet === "saldir") {
        if (!c.musait) { e.niyet = "cevre"; return true; }
        if (yaklas(e, c, 46)) ata(e, [Math.random() < 0.35 ? "kSupur" : "kKamci"], r(1.1, 1.7), c.p);
        return true;
      }
      cevrele(e, c, dt, 95, 60, 0.6);
      if (e.cd <= 0 && c.musait && jeton(e)) e.saldirT = 0;
      return true;
    },
    ciz: function (c) { var f = figur(this, c); kamciCiz(c, this, f); return false; }
  };
  function kamciCiz(c, e, f) {
    var n = f.n, hx = f.X(n.el1), hy = f.Y(n.el1), ol = e.olcek || 1;
    var h = e.durum === "saldiri" ? e.hareket : null, ad = e.hareketAd;
    var nok = [];
    if (h && (ad === "kKamci" || ad === "kSupur")) {
      var a0 = h.aktif ? h.aktif[0] : h.etki, a1 = h.aktif ? h.aktif[1] : h.etki + 0.1, t = e.t, i, u;
      if (t < a0 - 0.06) {                                   // geride, havada kıvrılır
        for (i = 0; i <= 10; i++) { u = i / 10; nok.push([hx - e.yon * u * 22, hy - u * 12 + Math.sin(u * 6 + D.zaman * 20) * 3 * u]); }
      } else if (t <= a1 + 0.08) {                           // dümdüz ileri
        var boy = (h.menzil + 4) * ol, ty = ad === "kSupur" ? f.sy - 2 : hy + 2;
        for (i = 0; i <= 14; i++) { u = i / 14; nok.push([hx + e.yon * u * boy, hy + (ty - hy) * u + Math.sin(u * 9 + D.zaman * 40) * 1.2 * u]); }
      } else {                                               // geri toplanır
        var k = Math.max(0.15, 1 - (t - a1) / (h.sure - a1)), b2 = (h.menzil + 4) * ol * k;
        for (i = 0; i <= 10; i++) { u = i / 10; nok.push([hx + e.yon * u * b2, hy + u * u * 18 * (1 - k * 0.5)]); }
      }
    } else if (!e.yerde() && e.durum !== "dus") {          // elde sarkan kısa kamçı
      for (var j = 0; j <= 6; j++) { var v = j / 6; nok.push([hx + e.yon * Math.sin(v * 2.4) * 4, hy + v * 16]); }
    }
    for (var s = 0; s < nok.length - 1; s++) P.cizgi(c, nok[s][0], nok[s][1], nok[s + 1][0], nok[s + 1][1], 3, "#140c18");
    for (s = 0; s < nok.length - 1; s++) P.cizgi(c, nok[s][0], nok[s][1], nok[s + 1][0], nok[s + 1][1], 1, s % 2 ? "#c8ced8" : "#6a707c");
    if (nok.length) P.kutu(c, Math.round(nok[nok.length - 1][0]) - 1, Math.round(nok[nok.length - 1][1]) - 1, 2, 2, "#e8eef8");
  }

  // ================================================================ PATRONLAR

  // RAZOR (2. bölüm, metro): bıçak ustası; çömelip ekranı kesen atılış, 3 bıçaklık yelpaze, geri sıçrama. Öfke: çift atılış
  T.razor = {
    isim: "RAZOR", unvan: "THE SUBWAY BLADE", patron: true, can: 210, hiz: 72, puan: 12000, olcek: 1.06, menzil: 30, gen: 17,
    saldirgan: 0.8, kacar: 0.3, izRenk: "#a8d8ff",
    gor: { ten: "#d8b090", sac: "#e8e8f0", sacTip: "sivri", ust: "#1a3a5a", ic: "#d83a3a", kol: "uzun", alt: "#1a1a24", ayak: "#d83a3a", kemer: "#e8e8f0", yara: true },
    kontrol: function (dt, ol) {
      var c = basla(this, dt, ol), e = this;
      if (typeof c !== "object") return c;
      if (e.niyet === "saldir") {
        if (!c.musait) { e.niyet = "cevre"; return true; }
        if (e.mod === "atilis") {
          yuru(e, c.p.x + c.yan * 105, c.p.z, e.T.hiz); yonel(e, c.p);
          if (c.adz < 5 && c.adx > 68 && c.adx < 160) ata(e, e.ofke ? ["rHazir", "rDash", yonelFn, "rHazir2", "rDash"] : ["rHazir", "rDash"], r(0.8, 1.3), c.p);
        } else if (e.mod === "yelpaze") {
          if (c.adx > 62 && c.adz < 26) ata(e, ["rYelpaze"], r(0.9, 1.4), c.p);
          else { yuru(e, c.p.x + c.yan * 100, c.p.z, e.T.hiz); yonel(e, c.p); }
        } else if (yaklas(e, c, 27) || (c.adx < 30 && c.adz < 4)) ata(e, Math.random() < 0.5 ? ["rKes", "rKes2", "rHop"] : ["rKes", "rHop"], r(0.7, 1.1), c.p);
        return true;
      }
      cevrele(e, c, dt, 130, 85, 0.75);
      if (e.cd <= 0 && c.musait && jeton(e)) { var q = Math.random(); e.mod = q < 0.42 ? "atilis" : q < 0.67 ? "yelpaze" : "yakin"; }
      return true;
    },
    guncelle: function (dt) { izGuncelle(this, dt, this.durum === "saldiri" && (this.hareketAd === "rDash" || this.hareketAd === "rHop")); },
    ciz: function (c) {
      var e = this, f = figur(e, c);
      if (!e.yerde() && e.durum !== "dus") bicakElde(c, e, f);
      if (e.durum === "saldiri" && /^rHazir/.test(e.hareketAd) && Math.floor(e.t * 20) % 2) auraCiz(c, e, f, "#a8d8ff", 5);
      return false;
    }
  };

  // IRONJACK (3. bölüm, sanayi): dev, zırhlı; büyük anahtarla yavaş ağır vuruş, yer sarsan dalga, varil fırlatır
  T.ironjack = {
    isim: "IRONJACK", unvan: "THE FOUNDRY GIANT", patron: true, can: 250, hiz: 30, puan: 15000, olcek: 1.45, kalin: 1.75, gen: 28, menzil: 32,
    saldirgan: 0.7, kacar: 0, sersemCarp: 0.4, tutulamaz: true, zirh: true,
    gor: { ten: "#8d5a3b", sac: "#3a2a1a", sacTip: "sapka", sapka: "#f2c21a", sakal: "#4a3020", ust: "#e86a1a", ic: "#3a3a3a", kol: "yok", alt: "#c8561a", ayak: "#3a2a1a", kemer: "#3a3a3a", eldiven: "#5a4a3a" },
    kontrol: function (dt, ol) {
      var c = basla(this, dt, ol), e = this;
      if (typeof c !== "object") return c;
      if (e.niyet === "saldir") {
        if (!c.musait) { e.niyet = "cevre"; return true; }
        if (e.mod === "varil") {
          if (c.adx > 85 && c.adz < 7) ata(e, ["jKaldir", "jVaril"], r(1.4, 2), c.p);
          else { yuru(e, c.p.x + c.yan * 130, c.p.z, e.T.hiz * 1.2); yonel(e, c.p); }
        } else if (e.mod === "dalga") {
          if (c.adx < 75 && c.adz < 18) ata(e, e.ofke ? ["jYereVur", "jYereVur"] : ["jYereVur"], r(1.3, 1.8), c.p);
          else yaklas(e, c, 50);
        } else if (yaklas(e, c, 33 * e.olcek - 6) || (c.adx < 40 && c.adz < 4)) ata(e, e.ofke ? [sec(["jSavur", "jYatay"]), "jYatay"] : [sec(["jSavur", "jYatay"])], r(1, 1.5), c.p);
        return true;
      }
      cevrele(e, c, dt, 95, 60, 0.8);
      if (e.cd <= 0 && c.musait && jeton(e)) e.mod = c.adx > 100 ? (Math.random() < 0.6 ? "varil" : "yakin") : (Math.random() < 0.3 ? "dalga" : "yakin");
      return true;
    },
    vurulunca: function (s, h, yonV) { return zirhli(this, s, h, yonV, 1.25); },
    ciz: function (c) { var e = this, f = figur(e, c); if (!e.yerde() && e.durum !== "dus" && !e.tasinan) anahtarCiz(c, e, f); return false; }
  };
  function anahtarCiz(c, e, f) {
    var a = kolAci(e, f), ea = e.yon > 0 ? a : Math.PI - a, cx = Math.cos(ea), cy = Math.sin(ea);
    var hx = f.X(f.n.el1), hy = f.Y(f.n.el1), L = 20;
    var bx = hx - cx * 3, by = hy - cy * 3, ux = hx + cx * L, uy = hy + cy * L;
    cubukCiz(c, bx, by, ux, uy, 2, "#9aa4b0");
    // ağız: dik çubuk ve çentik
    var px = -cy, py = cx;
    cubukCiz(c, ux - px * 5, uy - py * 5, ux + px * 5, uy + py * 5, 3, "#7a848f");
    P.kutu(c, Math.round(ux + cx * 1), Math.round(uy + cy * 1), 2, 2, "#2a2230");
    P.kutu(c, Math.round(hx + cx * 8), Math.round(hy + cy * 8) - 1, 1, 1, "#d8e0ea");
  }

  // VIPER (4. bölüm, gece kulübü): tekme ustası; iki yana dönen tekme, taklalı tekme, dikkatsiz saldırıya karşılık. Öfke: 3 tekme zinciri
  T.viper = {
    isim: "VIPER", unvan: "QUEEN OF THE NEON CLUB", patron: true, can: 210, hiz: 76, puan: 15000, menzil: 30, gen: 16,
    saldirgan: 0.8, kacar: 0.3, izRenk: "#38e07b",
    gor: { ten: "#e8c0a0", sac: "#2a1a3a", sacTip: "uzun", bant: "#38e07b", ust: "#1a5a3a", desen: "#38e07b", kol: "yok", alt: "#0c2a1c", ayak: "#38e07b", kemer: "#e8c25a" },
    kontrol: function (dt, ol) {
      var c = basla(this, dt, ol), e = this;
      if (typeof c !== "object") return c;
      if (e.niyet === "saldir") {
        if (!c.musait) { e.niyet = "cevre"; return true; }
        if (e.mod === "takla") {
          yuru(e, c.p.x + c.yan * 75, c.p.z, e.T.hiz); yonel(e, c.p);
          if (c.adz < 5 && c.adx > 50 && c.adx < 100) ata(e, ["vTakla", "vNefes"], r(0.8, 1.3), c.p);
        } else if (yaklas(e, c, 26) || (c.adx < 30 && c.adz < 4)) {
          ata(e, e.ofke ? ["vTekme", "vDon", "vTakla", "vNefes"] : sec([["vTekme", "vTekme2", "vNefes"], ["vDon", "vNefes"], ["vTekme", "vDon", "vNefes"]]), r(0.8, 1.3), c.p);
          if (e.ofke) say(e, "zincir3");
        }
        return true;
      }
      cevrele(e, c, dt, 65, 45, 0.9);
      if (e.cd <= 0 && c.musait && jeton(e)) e.mod = Math.random() < 0.35 ? "takla" : "yakin";
      return true;
    },
    guncelle: function (dt) { if (this.karsiCd > 0) this.karsiCd -= dt; izGuncelle(this, dt, this.durum === "saldiri" && (this.hareketAd === "vTakla" || this.hareketAd === "vDon")); },
    vurulunca: function (s, h, yonV) {
      if (this.dokunulmaz > 0 || this.yerde() || this.durum === "dus" || !this._kur) return;
      if (this.serbest() && onden(this, h, yonV) && !(this.karsiCd > 0) && Math.random() < (this.ofke ? 0.55 : 0.38)) {
        this.karsiCd = 2.2; this.vx = -this.yon * 90; this.dokunulmaz = 0.18; this.sira = ["vKarsi"]; this.niyet = "sonra"; this.sonrakiCd = 0.9;
        D.puanYazi(this.x, this.z, 62, "COUNTER!", "#38e07b"); ses("blok"); say(this, "karsi");
        return false;
      }
    }
  };

  // BRUTUS (5. bölüm, liman): Bruno'nun ağabeyi; daha iri ve güçlü, yakalayıp fırlatır, hücum eder.
  // Canı yarıya inince kükrer ve sürekli zırh kazanır (hafif vuruşla sendelemez)
  T.brutus = {
    isim: "BRUTUS", unvan: "BRUNO'S BIG BROTHER", patron: true, can: 260, hiz: 44, puan: 18000, olcek: 1.42, kalin: 1.7, gen: 27, menzil: 33,
    saldirgan: 0.8, kacar: 0.1, blok: 0.25, tutar: 0.32, zirh: true, sersemCarp: 0.45, tutulamaz: true,
    hareketler: ["bYumruk", "bSavur", "bSavur"],
    gor: { ten: "#c48a60", sac: "#222222", sacTip: "kel", sakal: "#3a2a1a", ust: "#3a1a1a", ic: "#e8c25a", kol: "yok", alt: "#2a2a30", ayak: "#111111", kemer: "#b0b0b8", eldiven: "#3a2a1a", yara: true },
    kontrol: function (dt) {
      var e = this;
      kur(e);
      if (e.ofke && !e.kukreBasladi && (e.serbest() || e.durum === "sersem")) { e.kukreBasladi = true; e.sira = []; e.saldir("brKukre"); e.niyet = "sonra"; return true; }
      if (e.durum === "tut") {
        e.kafaT += dt;
        if (e.kafaT > 0.55) {
          e.kafaT = 0; e.kafaSay++;
          if (e.kafaSay >= 2) { e.kafaSay = 0; e.firlatGeri = Math.random() < 0.5; e.saldir("brFirlat"); say(e, "firlat"); }
          else e.saldir("dKafa");
        }
        return true;
      }
      if (e.durum === "saldiri" && e.hareketAd === "bHucum" && e.t < 0.02) say(e, "hucum");
      return false;
    },
    vurulunca: function (s, h, yonV) { if (this.kukredi) return zirhli(this, s, h, yonV, 1.25); }
  };

  // SHADOW (6. bölüm, kule): yanılsama ustası; 2 sahte kopya yaratır (tek vuruşta yok olur, az vurur), ışınlanır, bıçak atar
  T.shadow = {
    isim: "SHADOW", unvan: "MASTER OF ILLUSIONS", patron: true, can: 220, hiz: 68, puan: 18000, menzil: 28, gen: 16, izRenk: "#c8a0ff",
    saldirgan: 0.8, kacar: 0.3,
    gor: { ten: "#b8a8c0", sac: "#e8e8f0", sacTip: "uzun", ust: "#2a1a3a", ic: "#8a3ac8", kol: "uzun", alt: "#2a1a3a", ayak: "#0c0c14", kemer: "#c8a0ff", eldiven: "#2a1a3a" },
    kontrol: function (dt, ol) {
      var e = this;
      kur(e);
      if (e.hal && isinGuncelle(e, dt, hedef(e, ol))) return true;
      var c = basla(e, dt, ol);
      if (typeof c !== "object") return c;
      e.buyuT = (e.buyuT == null ? 1.5 : e.buyuT) - dt;
      if (e.buyuT <= 0 && klonSay(e) === 0) { e.buyuT = e.ofke ? 7 : 11; ata(e, ["sBuyu"], 0.3, c.p); return true; }
      if (e.niyet === "saldir") {
        if (!c.musait) { e.niyet = "cevre"; return true; }
        if (e.mod === "bicak") {
          yuru(e, c.p.x + c.yan * 110, c.p.z, e.T.hiz); yonel(e, c.p);
          if (c.adx > 70 && c.adz < 10) ata(e, ["sBicak"], r(0.9, 1.4), c.p);
        } else if (yaklas(e, c, 25) || (c.adx < 29 && c.adz < 4)) ata(e, ["sKes", "sKes2"], r(0.9, 1.4), c.p);
        return true;
      }
      cevrele(e, c, dt, 120, 80, 0.7);
      if (e.cd <= 0 && c.musait && jeton(e)) {
        var q = Math.random();
        if (q < 0.4) isinBasla(e, arkaNokta, function (p) { ata(this, ["sKes", "sKes2"], r(1, 1.5), p); }, e.ofke ? 0.3 : 0.45);
        else e.mod = q < 0.72 ? "bicak" : "yakin";
      }
      return true;
    },
    guncelle: function (dt) {
      var e = this;
      if (e.ofke && !e.ofkeBuyu) { e.ofkeBuyu = true; e.buyuT = 0; }
      izGuncelle(e, dt, Math.abs(e.vx) > 80);
      if (e.can <= 0 && !e.klonlarBitti) { e.klonlarBitti = true; D.varliklar.forEach(function (v) { if (v.efendi === e) klonYokEt(v); }); }
    },
    vurulunca: function () { if (this.gizli) return false; },
    ciz: function (c) { hayaletCiz(this, c, 1); return false; }
  };
  // Kopya: aynı görünüş, tek vuruşta duman olur
  T.golgeKlon = {
    isim: "SHADOW", can: 1, hiz: 66, puan: 300, menzil: 26, gen: 16, izRenk: "#c8a0ff",
    gor: T.shadow.gor,
    kontrol: function (dt, ol) {
      var e = this;
      kur(e);
      if (e.efendi && (e.efendi.sil || e.efendi.can <= 0)) { klonYokEt(e); return true; }
      if (e.hal && isinGuncelle(e, dt, hedef(e, ol))) return true;
      var c = basla(e, dt, ol);
      if (typeof c !== "object") return c;
      if (e.niyet === "saldir") {
        if (!c.musait) { e.niyet = "cevre"; return true; }
        if (e.mod === "bicak") {
          yuru(e, c.p.x + c.yan * 110, c.p.z, e.T.hiz); yonel(e, c.p);
          if (c.adx > 70 && c.adz < 6) ata(e, ["sKlonBicak"], r(1.5, 2.2), c.p);
        } else if (yaklas(e, c, 24) || (c.adx < 28 && c.adz < 4)) ata(e, ["sKlonKes"], r(1.2, 1.8), c.p);
        return true;
      }
      cevrele(e, c, dt, 120, 75, 0.7);
      if (e.cd <= 0 && c.musait && jeton(e)) {
        if (Math.random() < 0.25) { e.niyet = "cevre"; e.cd = 1.5; isinBasla(e, function (p) { return { x: p.x + r(-120, 120), z: r(0, D.ZM) }; }, null); }
        else e.mod = Math.random() < 0.4 ? "bicak" : "yakin";
      }
      return true;
    },
    guncelle: function (dt) { izGuncelle(this, dt, Math.abs(this.vx) > 80); },
    vurulunca: function (s) {
      if (this.gizli) return false;
      if (s && s.puanEkle) { s.puanEkle(this.puan, this); D.puanYazi(this.x, this.z, 56, "FAKE!", "#c8a0ff"); }
      klonYokEt(this);
      return false;
    },
    ciz: function (c) { hayaletCiz(this, c, 1); return false; }
  };
  function klonSay(e) { return D.varliklar.filter(function (v) { return v.efendi === e && !v.sil; }).length; }
  function klonYokEt(k) {
    if (k.sil) return;
    k.sil = true; k.can = 0;
    D.parcaSac(k.x, k.z, 30, ["#3a2a5a", "#7a3ac8", "#c8a0ff", "#1a1428"], 14); D.toz(k.x, k.z, 6); ses("savur");
  }
  function klonYap(s) {
    var p = hedef(s, window.Oyun ? Oyun.oyuncular : []), px = p ? p.x : s.x, n = 2 - klonSay(s);
    for (var i = 0; i < n; i++) {
      var yan = i === 0 ? -1 : 1, x = kamX(px + yan * r(60, 100)), z = sinir((p ? p.z : s.z) + r(-24, 24), 0, D.ZM);
      var k = new window.Dusman("golgeKlon", x, z);
      k.niyet = "cevre"; k.efendi = s; k.cd = r(0.8, 1.6); k.yon = x < px ? 1 : -1;
      D.varliklar.push(k);
      D.parcaSac(x, z, 30, ["#3a2a5a", "#7a3ac8", "#c8a0ff"], 10);
    }
    D.puanYazi(s.x, s.z, 66, "WHICH ONE IS REAL?", "#c8a0ff");
    say(s, "klon");
    // Kendisi de yer değiştirir
    s.sira.push(function (p2) { isinBasla(this, function (q) { return { x: q.x + (Math.random() < 0.5 ? -1 : 1) * r(70, 110), z: r(0, D.ZM) }; }, null, 0.3); });
  }

  // THE TWINS (7. bölüm, üs): DUKE ağır ve yavaş (yakalar), DASH hızlı (tekmeler). Biri düşünce öteki öfkelenir.
  function ikizGuncelle(dt) {
    var e = this, es = e.tip === "twinA" ? "twinB" : "twinA";
    if (e.can <= 0 || e.yalniz) return;
    var k = D.varliklar.filter(function (v) { return v.tip === es; })[0];
    if (k) e.kardesGordu = true;
    if (e.kardesGordu && (!k || k.can <= 0)) {
      e.yalniz = true; e.ofke = true; e.hizK = 1.25;
      D.puanYazi(e.x, e.z, 70 * (e.olcek || 1), "BROTHER!!", "#ff5252"); D.sars(3, 0.4); ses("patron"); say(e, "yalniz");
      if (e.tip === "twinA") {
        var t = {}, a;
        for (a in e.T) t[a] = e.T[a];
        t.hiz = e.T.hiz * 1.4; t.saldirgan = 0.95; t.tutar = 0.45;
        t.hareketler = e.T.hareketler.map(ofkeli);
        e.T = t;
      }
    }
  }
  T.twinA = {
    isim: "DUKE", unvan: "THE TWINS", patron: true, can: 180, hiz: 40, puan: 15000, olcek: 1.3, kalin: 1.6, gen: 24, menzil: 32,
    saldirgan: 0.7, kacar: 0.1, blok: 0.3, tutar: 0.35, zirh: true, sersemCarp: 0.6, tutulamaz: true,
    hareketler: ["bYumruk", "bSavur"],
    gor: { ten: "#c88a60", sac: "#1a1a1a", sacTip: "kel", sakal: "#7a3a1a", bant: "#ffd23f", ust: "#24402c", ic: "#ffd23f", kol: "yok", alt: "#2a2a30", ayak: "#3a2a1a", kemer: "#ffd23f" },
    kontrol: function () { kur(this); if (this.durum === "tut" && this.kafaT === 0.3) say(this, "tut"); return false; },
    guncelle: ikizGuncelle
  };
  T.twinB = {
    isim: "DASH", unvan: "THE TWINS", patron: true, can: 150, hiz: 84, puan: 15000, gen: 16, menzil: 28, izRenk: "#ffd23f",
    saldirgan: 0.8, kacar: 0.3,
    gor: { ten: "#c88a60", sac: "#7a3a1a", sacTip: "sivri", bant: "#ffd23f", ust: "#e8e8e0", desen: "#24402c", kol: "yok", alt: "#24402c", ayak: "#ffd23f", kemer: "#ffd23f" },
    kontrol: function (dt, ol) {
      var c = basla(this, dt, ol), e = this;
      if (typeof c !== "object") return c;
      var O = e.yalniz ? ofkeli : function (x) { return x; };
      if (e.niyet === "saldir") {
        if (!c.musait) { e.niyet = "cevre"; return true; }
        if (e.mod === "ucan") {
          yuru(e, c.p.x + c.yan * 85, c.p.z, e.T.hiz); yonel(e, c.p);
          if (c.adz < 4 && c.adx > 58 && c.adx < 112) {
            e.sira = ["fTakla"]; e.niyet = "sonra"; e.sonrakiCd = r(0.7, 1.2);
            e.saldir(O("fUcan")); e.vx = e.yon * 175; say(e, "ucan");
          }
        } else if (e.mod === "hucum") {
          yuru(e, c.p.x + c.yan * 75, c.p.z, e.T.hiz); yonel(e, c.p);
          if (c.adz < 4 && c.adx > 55 && c.adx < 95) ata(e, [O("dHizli")], r(0.8, 1.2), c.p);
        } else if (yaklas(e, c, 26) || (c.adx < 30 && c.adz < 4)) ata(e, (e.yalniz ? [O("vTekme"), O("vTekme"), O("vTekme2")] : [O("vTekme"), O("vTekme2")]).concat(["dNefes"]), r(0.8, 1.2), c.p); // seri sonu nefes
        return true;
      }
      cevrele(e, c, dt, e.yalniz ? 80 : 100, e.yalniz ? 50 : 60, 0.85); // yalnız kalınca daha yakında döner
      if (e.cd <= 0 && c.musait && jeton(e)) { var q = Math.random(); e.mod = q < 0.35 ? "ucan" : q < 0.55 ? "hucum" : "yakin"; }
      return true;
    },
    guncelle: function (dt) { ikizGuncelle.call(this, dt); izGuncelle(this, dt, this.durum === "saldiri" && /dHizli|fUcan/.test(this.hareketAd || "")); }
  };

  // VICTOR KANE (8. bölüm, son patron). 1. evre: bastonlu soğukkanlı dövüşçü (uzun erişim, blok, karşılık).
  // %60: baston ve paltoyu atar ("ENOUGH GAMES!"): çok hızlı seriler, hücum, havadakine aparkat.
  // %25: çaresiz ("NO MORE MERCY!"): şimşek seri ve uyarılı, dokunulmaz atılışlar; ardından yorulur (cezalandırma anı)
  T.kane = {
    isim: "VICTOR KANE", unvan: "LEADER OF THE BLACK COBRA", patron: true, can: 240, hiz: 56, puan: 50000, olcek: 1.12, kalin: 1.1, gen: 18, menzil: 40,
    saldirgan: 0.8, kacar: 0.2, izRenk: "#ffe14d",
    gor: { ten: "#d8a882", sac: "#c8c8d4", sacTip: "kisa", sakal: "#9a9aa8", ust: "#3b1020", ic: "#e8e0d0", kol: "uzun", alt: "#1a1420", ayak: "#0c0c0c", kemer: "#c8a040", eldiven: "#f0f0f0" },
    gor2: { ten: "#d8a882", sac: "#c8c8d4", sacTip: "kisa", sakal: "#9a9aa8", ust: "#141018", ic: "#8a1020", kol: "yok", alt: "#1a1420", ayak: "#0c0c0c", kemer: "#c8a040", eldiven: "#e8e0d0" },
    kurulum: function () { this.faz = 1; this.aaT = 0; this.simsekT = 2; },
    kontrol: function (dt, ol) {
      var e = this;
      kur(e);
      if (e.fazBekle && (e.serbest() || e.durum === "sersem" || e.durum === "blok")) {
        e.faz = e.fazBekle; e.fazBekle = 0; e.sira = []; e.vx = e.vz = 0;
        e.saldir("kFaz"); e.niyet = "sonra"; e.sonrakiCd = 0.4;
        return true;
      }
      var c = basla(e, dt, ol);
      if (typeof c !== "object") return c;
      var hk = [1, 1.45, 1.7][e.faz - 1];
      e.hizK = hk; e.aaT -= dt; e.simsekT -= dt;
      // Havadaki oyuncuya aparkat
      if (e.faz >= 2 && havada(c.p) && c.adx < 50 && c.adz < 8 && e.aaT <= 0) { e.aaT = 1.2; ata(e, ["kpAparkat"], 0.6, c.p); say(e, "aparkat"); return true; }
      if (e.karsi) { e.karsi = false; ata(e, ["kDurt"], 0.7, c.p); say(e, "karsi"); return true; }
      if (e.faz === 3 && e.simsekT <= 0 && c.musait && jeton(e)) {
        e.simsekT = 7.5; say(e, "simsek");
        ata(e, ["kSimsekHazir", "kSimsek", yonelFn, "kSimsekHazir2", "kSimsek", "kYorgun"], 0.5, c.p);
        return true;
      }
      if (e.niyet === "saldir") {
        if (!c.musait) { e.niyet = "cevre"; return true; }
        if (e.faz === 1) {
          if (yaklas(e, c, 40) || (c.adx < 44 && c.adz < 4)) ata(e, sec([["kBaston"], ["kDurt"], ["kBaston", "kDurt"], ["kAlcak"]]), r(0.8, 1.3), c.p);
        } else if (e.mod === "hucum") {
          yuru(e, c.p.x + c.yan * 110, c.p.z, e.T.hiz * hk); yonel(e, c.p);
          if (c.adz < 5 && c.adx > 80 && c.adx < 170) { ata(e, ["kHazir", "kHucum"], r(0.8, 1.2), c.p); say(e, "hucum"); }
        } else if (yaklas(e, c, 24) || (c.adx < 28 && c.adz < 4)) {
          var l = e.faz === 3 ? ["kpYumruk", "kpYumruk2", "kpTekme", "kpYumruk", "kpTekme2"]
            : sec([["kpYumruk", "kpYumruk2", "kpTekme2"], ["kpTekme", "kpAparkat"], ["kpYumruk", "kpTekme", "kpTekme2"]]);
          ata(e, l.concat(["dNefes"]), r(0.8, 1.2), c.p); // seri sonu nefes: karşılık fırsatı
        }
        return true;
      }
      cevrele(e, c, dt, 90, 55, 0.7);
      if (e.cd <= 0 && c.musait && jeton(e)) e.mod = e.faz >= 2 && Math.random() < 0.3 ? "hucum" : "yakin";
      return true;
    },
    guncelle: function (dt) {
      var e = this;
      if (!e._kur) return;
      if (e.can > 0 && e.faz === 1 && !e.fazBekle && e.can <= e.canMaks * 0.6) e.fazBekle = 2;
      if (e.can > 0 && e.faz === 2 && !e.fazBekle && e.can <= e.canMaks * 0.25) e.fazBekle = 3;
      izGuncelle(e, dt, e.durum === "saldiri" && /kHucum|kSimsek$/.test(e.hareketAd || ""));
    },
    vurulunca: function (s, h, yonV) {
      if (this.dokunulmaz > 0 || this.yerde() || this.durum === "dus" || !this._kur) return;
      if (this.faz === 1 && (this.serbest() || this.durum === "blok") && onden(this, h, yonV) && Math.random() < 0.45) {
        blokla(this, yonV, 0.28); this.karsi = true; return false;
      }
    },
    ciz: function (c) {
      var e = this, f = figur(e, c);
      if (e.faz === 1 && !e.yerde() && e.durum !== "dus") bastonCiz(c, e, f);
      if (e.durum === "saldiri" && /Hazir/.test(e.hareketAd || "")) { auraCiz(c, e, f, Math.floor(e.t * 20) % 2 ? "#ffe14d" : "#ffffff", 12); }
      if (e.faz === 3) { gozCiz(c, e, f, "#ff3b3b"); if (Math.random() < 0.3) auraCiz(c, e, f, "#ff5252", 2); }
      return false;
    }
  };
  function bastonCiz(c, e, f) {
    var a = kolAci(e, f), ea = e.yon > 0 ? a : Math.PI - a, cx = Math.cos(ea), cy = Math.sin(ea);
    var hx = f.X(f.n.el1), hy = f.Y(f.n.el1);
    cubukCiz(c, hx - cx * 4, hy - cy * 4, hx + cx * 24, hy + cy * 24, 1, "#2a1a10");
    P.kutu(c, Math.round(hx - cx * 5) - 1, Math.round(hy - cy * 5) - 1, 3, 2, "#d8d8e0");     // gümüş sap
    P.kutu(c, Math.round(hx + cx * 24), Math.round(hy + cy * 24), 1, 1, "#e8c25a");           // altın uç
  }
  function kaneFaz(s) {
    D.sars(4, 0.5); ses("patron");
    if (s.faz === 2) {
      s.gor = s.T.gor2; s.izGor = null;
      D.parcaSac(s.x + s.yon * 10, s.z, 40, ["#2a1a10", "#d8d8e0", "#e8c25a"], 8);   // baston kırılır
      D.parcaSac(s.x - s.yon * 6, s.z, 34, ["#3b1020", "#5a1a30"], 10);             // palto
      D.puanYazi(s.x, s.z, 74, "ENOUGH GAMES!", "#ffe14d");
      say(s, "faz2");
    } else {
      D.puanYazi(s.x, s.z, 74, "NO MORE MERCY!", "#ff5252");
      say(s, "faz3");
    }
  }

  // DOPPEL: son patrondan önce oyuncunun gölge kopyası; oyuncunun hareketlerini ve tarzını taklit eder
  var STIL = { yumruk1: "yumruk", yumruk2: "yumruk", yumruk3: "yumruk", arkaDirsek: "yumruk", kosuOmuz: "yumruk",
    tekme1: "tekme", tekme2: "tekme", ejder: "tekme", arkaTekme: "tekme", kosuTekme: "tekme", havaTekme: "hava", havaArka: "hava", ozel: "ozel" };
  T.doppel = {
    isim: "DOPPEL", unvan: "YOUR OWN SHADOW", patron: true, can: 150, hasarCarp: 0.9, hiz: 66, puan: 20000, menzil: 26, gen: 16, izRenk: "#ff5cf0",
    saldirgan: 0.8, kacar: 0.3,
    gor: { ten: "#5a2a6a", sac: "#1a0c24", sacTip: "sivri", ust: "#2a1438", kol: "uzun", alt: "#1a0c24", ayak: "#3a1a4a", kemer: "#0c0612" },
    kurulum: function () {
      var O = window.Oyun, kar = O && O.oyuncular && O.oyuncular[0] ? O.oyuncular[0].kar : "alex";
      var K = (window.KARAKTERLER || {})[kar] || (window.KARAKTERLER || {}).alex;
      if (K) { var g = gorDonustur(K.gor, golgeRenk); g.kenar = "#05020a"; this.gor = g; this.isim = "DARK " + K.isim; }
      this.stil = { yumruk: 2, tekme: 1, hava: 1 }; this.ozelT = 4; this.vurulSay = 0;
    },
    kontrol: function (dt, ol) {
      var c = basla(this, dt, ol), e = this;
      if (typeof c !== "object") return c;
      e.ozelT -= dt;
      // Arkasında kalan oyuncuya dönmeden arka tekme
      if (e.cd <= 0 && c.adx < 30 && c.adz < 5 && (c.p.x - e.x) * e.yon < 0 && c.musait && Math.random() < 0.08) { ata(e, [{ ad: "arkaTekme" }], r(0.9, 1.4), c.p); say(e, "arka"); return true; }
      // Sıkışınca özel (bedelsiz)
      if (e.ozelT <= 0 && c.adx < 34 && c.adz < 10 && (e.vurulSay >= 3 || Math.random() < 0.004)) { e.ozelT = 9; e.vurulSay = 0; ata(e, ["dOzel"], 1, c.p); say(e, "ozel"); return true; }
      if (e.niyet === "saldir") {
        if (!c.musait) { e.niyet = "cevre"; return true; }
        if (e.mod === "hava") {
          yuru(e, c.p.x + c.yan * 48, c.p.z, e.T.hiz); yonel(e, c.p);
          if (c.adz < 4 && c.adx > 38 && c.adx < 64) {
            ata(e, [function (p) { yonel(this, p); this.saldir("havaTekme"); this.vy = 235; this.y = zm(this) + 0.1; this.vx = this.yon * 95; }], r(0.9, 1.4), c.p);
            say(e, "hava");
          }
        } else if (yaklas(e, c, 22) || (c.adx < 26 && c.adz < 4)) {
          // Oyuncunun hızlı hamleleri: serilerin yarısında önce kısa hazırlık (görülebilsin), hep sonda nefes (karşılık verilebilsin)
          var seri = e.mod === "tekme" ? sec([["tekme1", "tekme2"], ["tekme1", "yumruk1", "tekme2"]])
            : sec([["yumruk1", "yumruk2", "yumruk3", "ejder"], ["yumruk1", "yumruk2", "tekme2"], ["yumruk1", "yumruk2"]]);
          ata(e, (Math.random() < 0.5 ? ["dHazir"] : []).concat(seri, ["dNefes"]), r(0.9, 1.5), c.p);
        }
        return true;
      }
      cevrele(e, c, dt, 85, 55, 0.7);
      if (e.cd <= 0 && c.musait && jeton(e)) {
        var s = e.stil, top = s.yumruk + s.tekme + s.hava, q = Math.random() * top;
        e.mod = q < s.yumruk ? "yumruk" : q < s.yumruk + s.tekme ? "tekme" : "hava";
      }
      return true;
    },
    guncelle: function (dt) {
      var e = this, O = window.Oyun, p = O && O.oyuncular && O.oyuncular[0];
      if (!e._kur) return;
      if (e.vurulSay > 0) e.vurulSay = Math.max(0, e.vurulSay - dt * 0.4);
      // Oyuncunun tarzını izle: en çok kullandığı saldırı türünü daha çok seçer
      if (p && p.durum === "saldiri" && p.hareket !== e.sonGorulen) {
        e.sonGorulen = p.hareket;
        var st = STIL[p.hareketAd];
        if (st && e.stil[st] != null) e.stil[st] = Math.min(12, e.stil[st] + 1);
      } else if (p && p.durum !== "saldiri") e.sonGorulen = null;
      izGuncelle(e, dt, e.durum === "saldiri" && (e.hareketAd === "dOzel" || e.hareketAd === "ejder"));
    },
    vurulunca: function () { this.vurulSay = (this.vurulSay || 0) + 1; },
    ciz: function (c) {
      var e = this, f = figur(e, c);
      if (!e.yerde() || e.durum !== "olu") gozCiz(c, e, f, "#ff5cf0");
      if (Math.random() < 0.25) auraCiz(c, e, f, "#7a3ac8", 2);
      return false;
    }
  };

  // Görünüşe ölçek ve kalınlık (Iskelet.ciz bunları görünüşten okur)
  for (var ad in T) {
    var t = T[ad];
    if (t.gor && t !== T.golgeKlon) { t.gor.olcek = t.olcek || 1; t.gor.kalin = t.kalin || 1; }
    if (t.gor2) { t.gor2.olcek = t.olcek || 1; t.gor2.kalin = t.kalin || 1; }
    TIP[ad] = t;
  }

  window.DusmanTipleri = {
    SIRADAN: ["slick", "flea", "guard", "octo", "ghost", "bottle", "whip"],
    PATRON: ["razor", "ironjack", "viper", "brutus", "shadow", "twinA", "twinB", "doppel", "kane"],
    ofkeli: ofkeli
  };
})();
