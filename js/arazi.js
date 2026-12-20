// Arazi: bölüm kısmının zemini (yükseltiler, çukur/su, merdiven), tehlikeler (diken, dişli, pres, yürüyen bant, ateş, rüzgâr/sarsıntı),
// kapılar (düşman çıkar) ve karanlık. Global: window.Arazi
// Yükselti (blok): x0..x1, z0..z1 aralığında h yüksekliğinde zemin. Çukur: zemin yok (düşen hak kaybeder). Merdiven: bloğun ön yüzünde.
(function () {
  "use strict";
  var D = window.Dunya, P = window.Piksel, W = 384, H = 216;
  var CUKUR = -1000;
  function ses(ad) { if (window.Ses) window.Ses.cal(ad); }

  var A = {
    CUKUR: CUKUR,
    bloklar: [], cukurlar: [], merdivenler: [], tehlikeler: [], kapilar: [], stil: null, karanlik: null, ruzgar: null, isik: 1, t: 0,

    kur: function (k) {
      k = k || {};
      A.stil = k.stil || { ust: "#5a5670", on: "#3a364c", kenar: "#14101e", desen: "#6c6884" };
      A.bloklar = (k.bloklar || []).map(function (b) { return { x0: b[0], x1: b[1], z0: b[2], z1: b[3], h: b[4] }; });
      // Ön ya da arka kenara dayanan çukur kenar şeridini de kapsar (z = 0 ya da ZM çukurun dışında kalmasın)
      A.cukurlar = (k.cukurlar || []).map(function (c) { return { x0: c[0], x1: c[1], z0: c[2] <= 0 ? -1 : c[2], z1: c[3] >= D.ZM ? D.ZM + 1 : c[3], su: !!c[4] }; });
      A.merdivenler = (k.merdivenler || []).map(function (m) {
        var b = A.bloklar[m[1]];
        return { x: m[0], b: b };
      });
      A.tehlikeler = (k.tehlikeler || []).map(function (t) { var o = {}; for (var a in t) o[a] = t[a]; o.t = o.faz || 0; return o; });
      A.kapilar = (k.kapilar || []).map(function (x) { return { x: x, acik: 0 }; });
      A.karanlik = k.karanlik || null; A.ruzgar = k.ruzgar || null; A.isik = 1; A.t = 0;
    },

    // (x, z) noktasındaki zemin yüksekliği
    zemin: function (x, z) {
      for (var i = 0; i < A.cukurlar.length; i++) {
        var c = A.cukurlar[i];
        if (x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1) return CUKUR;
      }
      var h = 0;
      for (var j = 0; j < A.bloklar.length; j++) {
        var b = A.bloklar[j];
        if (x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1 && b.h > h) h = b.h;
      }
      return h;
    },
    cukurMu: function (x, z) { return A.zemin(x, z) === CUKUR; },
    suMu: function (x, z) {
      return A.cukurlar.some(function (c) { return c.su && x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1; });
    },
    // Yakındaki merdiven (alttan ya da üstten)
    merdiven: function (s) {
      for (var i = 0; i < A.merdivenler.length; i++) {
        var m = A.merdivenler[i];
        if (Math.abs(s.x - m.x) < 9 && Math.abs(s.z - (m.b.z1 + 2)) < 6 && s.y < 2) return { m: m, alt: true };
        if (Math.abs(s.x - m.x) < 9 && Math.abs(s.z - (m.b.z1 - 3)) < 6 && Math.abs(s.y - m.b.h) < 2) return { m: m, alt: false };
      }
      return null;
    },

    guncelle: function (dt) {
      A.t += dt;
      // Karanlık: ışık belirli aralıklarla yanıp söner
      if (A.karanlik) {
        var k = A.karanlik, dong = k.dongu || 3.2, ac = k.acik || 0.45, f = A.t % dong;
        A.isik = f < ac ? (Math.floor(f * 20) % 3 === 0 ? 0.6 : 1) : (k.taban || 0.12);
      } else A.isik = 1;
      A.kapilar.forEach(function (k) { if (k.acik > 0) k.acik -= dt; });
      A.tehlikeler.forEach(function (t) { t.t += dt; tehlikeGuncelle(t, dt); });
      // Rüzgâr / tren sarsıntısı: herkesi yatay iter
      if (A.ruzgar) {
        var r = A.ruzgar, g = r.guc * Math.sin(A.t * (r.hiz || 0.7));
        A.itme = g;
        D.varliklar.forEach(function (v) { if (!v.yok && v.durum !== "tutuldu" && v.durum !== "tirman") v.x += g * dt * (v.y > v.zemin + 1 ? 1.4 : 1); });
      } else A.itme = 0;
    },

    // Kapı açılır, düşman çıkar
    kapiAc: function (i) { var k = A.kapilar[i]; if (k) { k.acik = 1.2; ses("blok"); return k.x; } return null; },

    // ---------- Çizim ----------
    // Zemin üstü: çukurlar ve zemindeki tehlikeler (dövüşçülerden önce)
    zeminCiz: function (c) {
      A.cukurlar.forEach(function (cu) {
        var x0 = D.ex(cu.x0), x1 = D.ex(cu.x1), y0 = D.ey(Math.max(0, cu.z0), 0), y1 = D.ey(Math.min(D.ZM, cu.z1), 0);
        if (x1 < 0 || x0 > W) return;
        if (cu.su) {
          P.kutu(c, x0, y0, x1 - x0, y1 - y0, "#0d2a4a");
          for (var y = y0; y < y1; y += 3) {
            var kay = Math.floor((D.zaman * 18 + y * 7) % 14);
            for (var x = x0 - 14 + kay; x < x1; x += 14) P.kutu(c, Math.max(x0, x), y, Math.min(6, x1 - Math.max(x0, x)), 1, y % 2 ? "#1f5a8a" : "#2f7ab0");
          }
          P.kutu(c, x0, y0, x1 - x0, 2, "#0a1a30");
        } else {
          P.kutu(c, x0, y0, x1 - x0, y1 - y0, "#05040a");
          P.kutu(c, x0, y0, x1 - x0, 4, "#1a1626");
          P.kutu(c, x0, y0 + 4, x1 - x0, 2, "#0e0c16");
          P.kutu(c, x0, y1 - 1, x1 - x0, 1, "#2a2638");
        }
        P.kutu(c, x0 - 1, y0, 1, y1 - y0, "#000"); P.kutu(c, x1, y0, 1, y1 - y0, "#000");
      });
      A.tehlikeler.forEach(function (t) { if (t.tip === "diken" || t.tip === "bant" || t.tip === "ates") zeminTehlike(c, t); });
      // Kapılar (arka duvar çizgisinde)
      A.kapilar.forEach(function (k) {
        var x = D.ex(k.x) - 11, y = D.ey(0, 0) - 40;
        if (x < -30 || x > W) return;
        P.kutu(c, x - 2, y - 2, 26, 42, "#14101e");
        P.kutu(c, x, y, 22, 40, k.acik > 0 ? "#0a0810" : "#4a3a5a");
        if (k.acik > 0) { P.kutu(c, x + 1, y + 1, 20, 38, "#120e18"); P.kutu(c, x + 1, y + 1, 4, 38, "#5a4a6a"); }
        else { P.kutu(c, x + 2, y + 2, 18, 36, "#5c4a6e"); P.kutu(c, x + 16, y + 20, 2, 3, "#d8c070"); P.kutu(c, x + 4, y + 6, 14, 10, "#3a2e46"); }
      });
    },

    // Blok, merdiven ve havadaki tehlikeler derinliğe göre sıralanır (Savas.ciz listesine girer)
    cizilecekler: function () {
      var l = [];
      A.bloklar.forEach(function (b) { l.push({ z: b.z0 - 0.5, ciz: function (c) { blokCiz(c, b); }, golgeCiz: function () {} }); });
      A.tehlikeler.forEach(function (t) {
        if (t.tip === "disli" || t.tip === "pres") l.push({ z: (t.z1 != null ? t.z1 : t.z) + 0.2, ciz: function (c) { havaTehlike(c, t); }, golgeCiz: function () {} });
      });
      return l;
    },

    // Karanlık örtü: oyuncuların çevresi ve ateşler aydınlık kalır; düşmanların gözleri parlar
    karanlikCiz: function (c) {
      if (!A.karanlik || A.isik >= 0.99) return;
      if (!A.ort) A.ort = P.tuval(W, H);
      var o = A.ort.ctx;
      o.globalCompositeOperation = "source-over";
      o.clearRect(0, 0, W, H);
      o.fillStyle = "rgba(2,2,10," + (0.92 * (1 - A.isik)).toFixed(3) + ")";
      o.fillRect(0, 0, W, H);
      o.globalCompositeOperation = "destination-out";
      D.varliklar.forEach(function (v) {
        if (v.takim !== "oyuncu" || v.yok) return;
        var x = D.ex(v.x), y = D.ey(v.z, v.y) - 22;
        P.elips(o, x, y, 44, 40, "rgba(0,0,0,0.55)"); P.elips(o, x, y, 30, 28, "rgba(0,0,0,0.8)");
      });
      A.tehlikeler.forEach(function (t) { if (t.tip === "ates" && t.yaniyor) P.elips(o, D.ex((t.x0 + t.x1) / 2), D.ey((t.z0 + t.z1) / 2, 10), 34, 26, "rgba(0,0,0,0.7)"); });
      o.globalCompositeOperation = "source-over";
      c.drawImage(A.ort.tuval, 0, 0);
      // Göz parıltısı
      D.varliklar.forEach(function (v) {
        if (v.takim !== "dusman" || v.yok || v.yerde() || !v.sonNokta) return;
        var b = v.sonNokta.B, x = D.ex(v.x) + Math.round(b[0] * v.yon) + v.yon * 2, y = D.ey(v.z, v.y) + Math.round(b[1]) - 1;
        P.kutu(c, x, y, 1, 1, "#ff3030"); P.kutu(c, x - v.yon * 2, y, 1, 1, "#ff3030");
      });
    }
  };

  // ---------- Tehlikeler ----------
  // diken: {tip, x0,x1,z0,z1, dongu, acik}  yerden çıkıp batar; ayaktakini devirir
  // disli: {tip, x0,x1, z, hiz}  zeminde yuvarlanan testere dişli, iki uç arasında gider gelir
  // pres:  {tip, x0,x1, z0,z1, dongu, faz}  tavandan inen pres; önce gölge, sonra çarpar
  // bant:  {tip, x0,x1,z0,z1, hiz}  yürüyen bant: üstündekini iter
  // ates:  {tip, x0,x1,z0,z1, dongu, acik}  yerdeki ızgaradan alev
  function icinde(v, t, pay) {
    pay = pay || 0;
    return v.x > t.x0 - pay && v.x < t.x1 + pay && v.z > (t.z0 != null ? t.z0 : t.z - 6) - 2 && v.z < (t.z1 != null ? t.z1 : t.z + 6) + 2;
  }
  function vur(v, t, hasar, yon) {
    if (v.yok || v.yerde() || v.durum === "dus" || v.dokunulmaz > 0 || v.durum === "tirman") return;
    v.hasarAl({ takim: "tehlike" }, { hasar: hasar, dusur: 1.1, ses: "agir", agir: true }, yon || (Math.random() < 0.5 ? 1 : -1));
    v.dokunulmaz = Math.max(v.dokunulmaz, 0.2);
  }
  function tehlikeGuncelle(t, dt) {
    var dong = t.dongu || 2.6, f = t.t % dong;
    if (t.tip === "diken" || t.tip === "ates") {
      var acik = t.acik || 1;
      t.uyari = f > dong - 0.5; t.yaniyor = f < acik;
      if (t.yaniyor) D.varliklar.forEach(function (v) { if (icinde(v, t) && v.y <= v.zemin + 3) vur(v, t, t.tip === "ates" ? 9 : 8); });
      if (t.yaniyor && !t.sesli) { t.sesli = true; ses(t.tip === "ates" ? "ozel" : "blok"); }
      if (!t.yaniyor) t.sesli = false;
    } else if (t.tip === "disli") {
      if (t.x == null) { t.x = t.x0; t.y0n = 1; }
      t.x += (t.hiz || 70) * t.y0n * dt;
      if (t.x > t.x1) { t.x = t.x1; t.y0n = -1; } if (t.x < t.x0) { t.x = t.x0; t.y0n = 1; }
      D.varliklar.forEach(function (v) { if (Math.abs(v.x - t.x) < 12 && Math.abs(v.z - t.z) < 8 && v.y < v.zemin + 14) vur(v, t, 10, t.y0n); });
    } else if (t.tip === "pres") {
      var inis = dong - 0.25;
      t.uyari = f > dong - 1.1 && f < inis; t.asagi = f >= inis || f < 0.35;
      if (f >= inis && !t.carpti) {
        t.carpti = true; D.sars(3, 0.2); ses("agir"); D.toz((t.x0 + t.x1) / 2, (t.z0 + t.z1) / 2, 8);
        D.varliklar.forEach(function (v) { if (icinde(v, t)) vur(v, t, 14); });
      }
      if (f < inis) t.carpti = false;
    } else if (t.tip === "bant") {
      // Ekrana giren düşman itilmez (dışarıda takılıp dalgayı kilitlemesin)
      D.varliklar.forEach(function (v) { if (icinde(v, t) && v.y <= v.zemin + 1 && v.durum !== "tutuldu" && v.niyet !== "giris") v.x += (t.hiz || 40) * dt; });
      D.esyalar.forEach(function (e) { if (icinde(e, t)) e.x += (t.hiz || 40) * dt; });
    }
  }

  function zeminTehlike(c, t) {
    var x0 = D.ex(t.x0), x1 = D.ex(t.x1), y0 = D.ey(t.z0, 0), y1 = D.ey(t.z1, 0);
    if (x1 < 0 || x0 > W) return;
    if (t.tip === "bant") {
      P.kutu(c, x0, y0, x1 - x0, y1 - y0, "#26242e");
      var kay = Math.floor((A.t * (t.hiz || 40)) % 8);
      for (var x = x0 + kay - 8; x < x1; x += 8) if (x >= x0) P.kutu(c, x, y0 + 1, 2, y1 - y0 - 2, "#3c3a48");
      P.kutu(c, x0, y0, x1 - x0, 1, "#8a8898"); P.kutu(c, x0, y1 - 1, x1 - x0, 1, "#0e0c14");
      for (var ok = x0 + 10; ok < x1 - 6; ok += 40) { P.kutu(c, ok, (y0 + y1) >> 1, 5, 1, "#e0b030"); P.kutu(c, ok + 3, ((y0 + y1) >> 1) - 1, 1, 3, "#e0b030"); }
      return;
    }
    // Izgara / diken yuvası
    P.kutu(c, x0, y0, x1 - x0, y1 - y0, "#1c1a24");
    for (var yy = y0 + 1; yy < y1; yy += 3) P.kutu(c, x0 + 1, yy, x1 - x0 - 2, 1, "#2e2c3a");
    if (t.uyari && Math.floor(A.t * 12) % 2) P.kutu(c, x0, y0, x1 - x0, 1, "#ff4040");
    if (t.tip === "diken" && t.yaniyor) {
      for (var dy = y0 + 2; dy < y1; dy += 5) for (var dx = x0 + 2 + (dy % 2) * 3; dx < x1 - 2; dx += 6) {
        P.kutu(c, dx, dy - 5, 1, 6, "#c8ccd8"); P.kutu(c, dx - 1, dy - 1, 3, 2, "#7a7e8a"); P.kutu(c, dx, dy - 5, 1, 1, "#ffffff");
      }
    } else if (t.tip === "ates" && t.yaniyor) {
      for (var fx = x0 + 2; fx < x1 - 2; fx += 4) {
        var hgt = 14 + Math.floor(Math.abs(Math.sin(A.t * 17 + fx)) * 16), fy = y1 - 2;
        P.kutu(c, fx, fy - hgt, 3, hgt, "#ff5a1a"); P.kutu(c, fx + 1, fy - hgt + 4, 1, hgt - 4, "#ffd040"); P.kutu(c, fx, fy - hgt - 2, 1, 2, "#ff9a30");
      }
    }
  }

  function havaTehlike(c, t) {
    if (t.tip === "disli") {
      var x = D.ex(t.x), y = D.ey(t.z, 0) - 12, r = 11, a = A.t * (t.hiz || 70) / 11 * t.y0n;
      if (x < -20 || x > W + 20) return;
      P.elips(c, x, y, r + 1, r + 1, "#14101e"); P.elips(c, x, y, r, r, "#8a8e9a"); P.elips(c, x, y, r - 3, r - 3, "#5a5e6a");
      for (var i = 0; i < 8; i++) {
        var aa = a + i * Math.PI / 4, dx = Math.cos(aa), dy = Math.sin(aa);
        P.kutu(c, Math.round(x + dx * (r + 1)) - 1, Math.round(y + dy * (r + 1)) - 1, 3, 3, "#c8ccd8");
      }
      P.kutu(c, x - 2, y - 2, 4, 4, "#e0b030"); P.kutu(c, x - 1, y - 1, 2, 2, "#14101e");
      // Ray
      P.kutu(c, D.ex(t.x0) - 6, D.ey(t.z, 0), D.ex(t.x1) - D.ex(t.x0) + 12, 2, "#3a3848");
    } else if (t.tip === "pres") {
      var x0 = D.ex(t.x0), x1 = D.ex(t.x1), ya = D.ey(t.z0, 0), yb = D.ey(t.z1, 0), dong = t.dongu || 2.6, f = t.t % dong, inis = dong - 0.25;
      if (x1 < 0 || x0 > W) return;
      // Gölge uyarısı
      if (t.uyari) { var g = (f - (dong - 1.1)) / 0.85; P.kutu(c, x0 + 4, ya, x1 - x0 - 8, yb - ya, "rgba(0,0,0," + (0.2 + 0.4 * g).toFixed(2) + ")"); }
      var alt = t.asagi ? yb : 40 + Math.round(Math.max(0, (f < inis ? 0 : 1)) * 0);
      if (!t.asagi && t.uyari) alt = 40 + Math.round(((f - (dong - 1.1)) / 0.85) * 10);
      var ust = 26;
      // Mil ve pres başı
      P.kutu(c, ((x0 + x1) >> 1) - 4, ust, 8, Math.max(0, alt - ust - 16), "#5a5e6a");
      P.kutu(c, ((x0 + x1) >> 1) - 2, ust, 2, Math.max(0, alt - ust - 16), "#8a8e9a");
      P.kutu(c, x0 - 1, alt - 17, x1 - x0 + 2, 18, "#14101e");
      P.kutu(c, x0, alt - 16, x1 - x0, 16, "#6a6e7a");
      for (var sx = x0 + 2; sx < x1 - 4; sx += 8) P.kutu(c, sx, alt - 4, 4, 3, (sx / 8) % 2 ? "#e0b030" : "#14101e");
      P.kutu(c, x0, alt - 16, x1 - x0, 2, "#9a9eaa");
    }
  }

  function blokCiz(c, b) {
    var s = A.stil, x0 = D.ex(b.x0), x1 = D.ex(b.x1);
    if (x1 < -10 || x0 > W + 10) return;
    var ust0 = D.ey(b.z0, b.h), ust1 = D.ey(b.z1, b.h), alt = D.ey(b.z1, 0);
    P.kutu(c, x0 - 1, ust0 - 1, x1 - x0 + 2, alt - ust0 + 2, s.kenar);
    P.kutu(c, x0, ust0, x1 - x0, ust1 - ust0, s.ust);
    P.kutu(c, x0, ust0, x1 - x0, 1, P.ton(s.ust, 1.25));
    P.kutu(c, x0, ust1, x1 - x0, alt - ust1, s.on);
    P.kutu(c, x0, ust1, x1 - x0, 1, P.ton(s.on, 1.35));
    for (var y = ust1 + 6; y < alt - 1; y += 7) P.kutu(c, x0 + 1, y, x1 - x0 - 2, 1, s.desen);
    for (var x = x0 + 12; x < x1 - 2; x += 24) P.kutu(c, x, ust1 + 1, 1, alt - ust1 - 2, s.desen);
    // Merdivenler
    A.merdivenler.forEach(function (m) {
      if (m.b !== b) return;
      var mx = D.ex(m.x);
      P.kutu(c, mx - 6, ust1 - 2, 2, alt - ust1 + 2, "#14101e"); P.kutu(c, mx + 4, ust1 - 2, 2, alt - ust1 + 2, "#14101e");
      P.kutu(c, mx - 5, ust1 - 2, 1, alt - ust1 + 2, "#b0a070"); P.kutu(c, mx + 5, ust1 - 2, 1, alt - ust1 + 2, "#b0a070");
      for (var yy = ust1 + 2; yy < alt; yy += 5) P.kutu(c, mx - 5, yy, 11, 1, "#c8b880");
    });
  }

  window.Arazi = A;
})();
