// Esyalar: silahlar (dayanıklılık), yiyecek ve para, kırılabilir nesneler, fırlatılan silah ve ağır nesne (mermi).
// Çizim EsyaCiz'dedir (js/esya-ciz.js). Global: window.Esyalar
(function () {
  "use strict";
  var D = window.Dunya, W = 384;
  function ses(ad) { if (window.Ses) window.Ses.cal(ad); }
  function C() { return window.EsyaCiz; }

  // Silahlar: hamle = A ile seri; at = fırlatınca. Düşman hamlesi dHamle.
  var SILAH = {
    sopa: { dayanik: 8, hamle: ["sSopa", "sSopa2"], dHamle: "dSopa", at: { hasar: 10, dusur: 1, hiz: 230, don: 14 } },
    boru: { dayanik: 10, hamle: ["sBoru", "sBoru2"], dHamle: "dSopa", at: { hasar: 12, dusur: 1, hiz: 220, don: 12 } },
    zincir: { dayanik: 12, hamle: ["sZincir", "sZincir2"], dHamle: "dZincir", at: { hasar: 8, dusur: 1, hiz: 210, don: 10 } },
    bicak: { dayanik: 6, hamle: ["sBicak", "sBicak2"], dHamle: "dBicak", at: { hasar: 12, dusur: 1, hiz: 300, don: 0 } }
  };
  var YIYECEK = { tavuk: { can: 40 }, burger: { can: 20 }, para: { puan: 2000 } };
  // Kırılabilir nesneler: can, genişlik, boy; agir: kaldırılıp fırlatılabilir
  var NESNE = {
    kasa: { can: 2, gen: 18, boy: 16, agir: true, hasar: 14 },
    varil: { can: 3, gen: 14, boy: 20, agir: true, hasar: 16 },
    cop: { can: 2, gen: 13, boy: 18 },
    kutu: { can: 1, gen: 16, boy: 18 },
    telefon: { can: 4, gen: 14, boy: 30 }
  };
  var VARSAYILAN_RENK = ["#8a5a2b", "#c08a4a", "#5a3a1a"];

  // ---------- Yerdeki eşya ----------
  function Esya(tip, x, z, o) {
    this.tip = tip; this.x = x; this.z = z; this.y = 0; this.vx = 0; this.vy = 0; this.t = 0;
    this.dayanik = SILAH[tip] ? SILAH[tip].dayanik : 0;
    for (var k in o) this[k] = o[k];
  }
  Esya.prototype.guncelle = function (dt) {
    this.t += dt;
    var f = window.Arazi ? Arazi.zemin(this.x, this.z) : 0;
    if (f < -100) { this.sil = true; return; }
    if (this.y > f || this.vy > 0) {
      this.vy -= 600 * dt; this.y += this.vy * dt; this.x += this.vx * dt;
      if (this.y <= f) { this.y = f; if (this.vy < -80) { this.vy = -this.vy * 0.3; this.y = f + 0.1; this.vx *= 0.5; } else { this.vy = 0; this.vx = 0; } }
    } else this.y = f;
    this.x = Math.max(D.kam.x + 8, Math.min(D.kam.x + W - 8, this.x));
    if (this.omur && this.t > this.omur) this.sil = true;
  };
  Esya.prototype.golgeCiz = function (c) { if (this.y > 1) D.golge(c, this.x, this.z, this.y, 12); }; // yerdeyken gölgeyi EsyaCiz çizer
  Esya.prototype.ciz = function (c) {
    if (this.omur && this.t > this.omur - 3 && Math.floor(this.t * 10) % 2) return;
    if (C()) C().yerde(c, this.tip, D.ex(this.x), D.ey(this.z, this.y), D.zaman);
  };

  // ---------- Kırılabilir nesne ----------
  function Nesne(tip, x, z, icerik) {
    var n = NESNE[tip] || NESNE.kutu;
    this.tip = tip; this.x = x; this.z = z; this.y = 0; this.can = n.can; this.canMaks = n.can; this.gen = n.gen; this.boy = n.boy;
    this.agir = !!n.agir; this.icerik = icerik || null; this.titre = 0;
  }
  Nesne.prototype.guncelle = function (dt) { if (this.titre > 0) this.titre -= dt; };
  Nesne.prototype.golgeCiz = function () {}; // gölgeyi EsyaCiz.kirilir çizer
  Nesne.prototype.ciz = function (c) {
    var dx = this.titre > 0 ? (Math.floor(this.titre * 40) % 2 ? 1 : -1) : 0;
    if (C()) C().kirilir(c, this.tip, D.ex(this.x) + dx, D.ey(this.z, 0), this.can / this.canMaks);
  };
  Nesne.prototype.kir = function (yon) {
    this.sil = true;
    var renk = (C() && C().parcaRenk(this.tip)) || VARSAYILAN_RENK;
    D.parcaSac(this.x, this.z, this.boy / 2, renk, 14); D.toz(this.x, this.z, 4); ses("cam");
    if (this.icerik) birak(this.icerik, this.x, this.z, (yon || 1) * 20, 110);
  };

  // ---------- Mermi: fırlatılan silah ya da ağır nesne ----------
  function Mermi(o) { for (var k in o) this[k] = o[k]; this.t = 0; this.donus = 0; this.vurulan = []; }
  Mermi.prototype.guncelle = function (dt) {
    var m = this;
    m.t += dt; m.x += m.vx * dt; m.vy -= (m.agir ? 380 : (m.duz ? 0 : 160)) * dt; m.y += m.vy * dt;
    m.donus += (m.don || 0) * dt * Math.sign(m.vx);
    // Rakiplere çarp
    D.varliklar.forEach(function (t) {
      if (m.sil || !m.hasar || t.takim === m.takim || t.yok || t.yerde() || t.durum === "dus" || t.dokunulmaz > 0 || m.vurulan.indexOf(t) >= 0) return;
      if (Math.abs(t.x - m.x) < 12 + (m.agir ? 6 : 0) && Math.abs(t.z - m.z) < 9 && Math.abs(m.y - (t.y + 26 * (t.olcek || 1))) < 24) {
        m.vurulan.push(t);
        var r = t.hasarAl(m.sahip || t, { hasar: m.hasar, dusur: m.dusur, ses: m.agir ? "agir" : "vur", agir: true }, m.vx >= 0 ? 1 : -1);
        if (r && m.sahip && m.sahip.vurdu) m.sahip.vurdu(t, { hasar: m.hasar }, r);
        if (!m.agir) m.dus(true); // silah çarpınca düşer
        else if (m.vurulan.length >= 2) m.kir();
      }
    });
    // Oyuncunun fırlattığı mermi nesneleri de kırar
    if (!m.sil && m.takim === "oyuncu") {
      D.nesneler.forEach(function (n) {
        if (n.sil || Math.abs(n.x - m.x) > n.gen / 2 + 6 || Math.abs(n.z - m.z) > 8 || m.y > n.boy + 6) return;
        n.kir(Math.sign(m.vx)); if (m.agir) m.kir(); else m.dus(true);
      });
    }
    if (m.sil) return;
    var mz = window.Arazi ? Arazi.zemin(m.x, m.z) : 0;
    if (mz < -100 && m.y < -40) m.sil = true;
    else if (mz > -100 && m.y <= mz) { m.y = mz; if (m.agir) m.kir(); else m.dus(false); }
    else if (m.x < D.kam.x - 40 || m.x > D.kam.x + W + 40) m.sil = true;
  };
  // Silah: yere düşüp yeniden alınabilir eşya olur (çarptıysa dayanıklılığı azalır)
  Mermi.prototype.dus = function (carpti) {
    this.sil = true;
    var d = this.dayanik - (carpti ? 2 : 1);
    if (d <= 0) { D.parcaSac(this.x, this.z, Math.max(4, this.y), ["#9a9aa8", "#5d5d6a"], 6); ses("cam"); return; }
    var e = birak(this.tip, this.x, this.z, -Math.sign(this.vx) * (carpti ? 40 : 10), carpti ? 90 : 30);
    e.y = Math.max(0.1, this.y); e.dayanik = d;
  };
  Mermi.prototype.kir = function () {
    this.sil = true;
    D.parcaSac(this.x, this.z, Math.max(4, this.y), (C() && C().parcaRenk(this.tip)) || VARSAYILAN_RENK, 14);
    D.toz(this.x, this.z, 5); D.sars(2, 0.12); ses("cam");
    if (this.icerik) birak(this.icerik, this.x, this.z, 0, 100);
  };
  Mermi.prototype.golgeCiz = function (c) { D.golge(c, this.x, this.z, this.y, this.agir ? 16 : 10); };
  Mermi.prototype.ciz = function (c) { if (C()) C().havada(c, this.tip, D.ex(this.x), D.ey(this.z, this.y), this.donus); };

  function birak(tip, x, z, vx, vy) {
    var e = new Esya(tip, x, z, { vx: vx || 0, vy: vy || 0, y: vy ? 0.1 : 0 });
    if (YIYECEK[tip]) e.omur = 18;
    D.esyalar.push(e);
    return e;
  }

  var E = {
    SILAH: SILAH, YIYECEK: YIYECEK, NESNE: NESNE, Esya: Esya, Nesne: Nesne, Mermi: Mermi, birak: birak,

    // Bölüm verisinden: nesneler [tip, x, z, içerik], esyalar [tip, x, z]
    kur: function (veri) {
      (veri.nesneler || []).forEach(function (n) { D.nesneler.push(new Nesne(n[0], n[1], n[2], n[3])); });
      (veri.esyalar || []).forEach(function (e) { birak(e[0], e[1], e[2]); });
    },

    guncelle: function (dt) {
      D.esyalar.forEach(function (e) { e.guncelle(dt); });
      D.nesneler.forEach(function (n) { n.guncelle(dt); });
      D.mermiler.forEach(function (m) { m.guncelle(dt); });
      D.esyalar = D.esyalar.filter(function (e) { return !e.sil; });
      D.nesneler = D.nesneler.filter(function (n) { return !n.sil; });
      D.mermiler = D.mermiler.filter(function (m) { return !m.sil; });
    },

    // Savaşçının önündeki alınabilir şey: yerde eşya ya da kaldırılabilir nesne
    yakindaki: function (s, sadeceSilah) {
      var en = null, ed = 1e9;
      D.esyalar.forEach(function (e) {
        if (e.y > 2 || (sadeceSilah && !SILAH[e.tip])) return;
        var dx = (e.x - s.x) * s.yon;
        if (dx > -8 && dx < 18 && Math.abs(e.z - s.z) < 8 && Math.abs(dx) < ed) { ed = Math.abs(dx); en = e; }
      });
      if (!en && !sadeceSilah) D.nesneler.forEach(function (n) {
        if (!n.agir) return;
        var dx = (n.x - s.x) * s.yon;
        if (dx > 0 && dx < n.gen / 2 + 12 && Math.abs(n.z - s.z) < 8 && dx < ed) { ed = dx; en = n; }
      });
      return en;
    },

    // Almanın etkisi (hareketin etki anında)
    al: function (s, h) {
      if (!h || h.sil) return false;
      if (h instanceof Nesne) {
        h.sil = true; s.tasinan = { tip: h.tip, icerik: h.icerik };
        ses("tut");
        return true;
      }
      h.sil = true;
      var y = YIYECEK[h.tip];
      if (y) {
        if (y.can) { s.can = Math.min(s.canMaks, s.can + y.can); D.puanYazi(s.x, s.z, 52, "+" + y.can, "#7dff8a"); }
        if (y.puan && s.puanEkle) { s.puanEkle(y.puan); D.puanYazi(s.x, s.z, 52, String(y.puan)); }
        ses("para");
        return true;
      }
      s.silah = { tip: h.tip, dayanik: h.dayanik || SILAH[h.tip].dayanik };
      ses("tut");
      return true;
    },

    // Silahı ya da taşınan nesneyi fırlat
    at: function (s) {
      var x = s.x + s.yon * 10;
      if (s.tasinan) {
        var n = NESNE[s.tasinan.tip];
        D.mermiler.push(new Mermi({ tip: s.tasinan.tip, x: x, z: s.z, y: s.y + 50, vx: s.yon * 210, vy: 70, agir: true, takim: s.takim, sahip: s, hasar: n.hasar, dusur: 1.3, icerik: s.tasinan.icerik }));
        s.tasinan = null;
      } else if (s.silah) {
        var a = SILAH[s.silah.tip].at;
        D.mermiler.push(new Mermi({ tip: s.silah.tip, x: x, z: s.z, y: s.y + 34, vx: s.yon * a.hiz, vy: a.don ? 40 : 0, duz: !a.don, don: a.don, takim: s.takim, sahip: s, hasar: a.hasar, dusur: a.dusur, dayanik: s.silah.dayanik }));
        s.silah = null;
      }
      ses("firlat");
    },

    // Düşünce ya da yakalanınca elindekini düşürür
    dusur: function (s) {
      if (s.silah) { var e = birak(s.silah.tip, s.x, s.z, -s.yon * 30, 90); e.dayanik = s.silah.dayanik; s.silah = null; }
      if (s.tasinan) {
        D.mermiler.push(new Mermi({ tip: s.tasinan.tip, x: s.x, z: s.z, y: s.y + 44, vx: -s.yon * 20, vy: 30, agir: true, takim: "yok", hasar: 0, icerik: s.tasinan.icerik }));
        s.tasinan = null;
      }
    },

    // Silahlı vuruş isabet etti: dayanıklılık azalır, biterse kırılır
    silahVurdu: function (s) {
      if (!s.silah) return;
      s.silah.dayanik--;
      if (s.silah.dayanik <= 0) {
        D.parcaSac(s.x + s.yon * 20, s.z, 34, (C() && C().parcaRenk(s.silah.tip)) || ["#9a9aa8", "#c08a4a"], 8);
        ses("cam"); s.silah = null;
      }
    },

    // Saldırının nesnelere isabeti (yalnız oyuncu)
    nesneVur: function (s, h) {
      var ol = s.olcek || 1;
      D.nesneler.forEach(function (n) {
        if (n.sil || s.vurulan.indexOf(n) >= 0) return;
        var dx = (n.x - s.x) * s.yon, men = (h.menzil || 0) * ol + n.gen / 2;
        var ok = h.etraf ? Math.abs(dx) <= men : h.arka ? (dx <= 6 && dx >= -men) : (dx >= -6 && dx <= men);
        if (!ok || Math.abs(n.z - s.z) > (h.dz || 9) + 2 || s.y > n.boy + 20) return;
        s.vurulan.push(n);
        n.can -= h.agir || h.dusur || h.silahli ? 2 : 1;
        D.kivilcim(n.x - s.yon * n.gen / 3, n.z + 0.5, n.boy * 0.6, false);
        if (n.can <= 0) { n.kir(s.yon); if (s.puanEkle) s.puanEkle(100); }
        else { n.titre = 0.2; ses("tekme"); D.dondur(2); }
      });
    },

    // Elde tutulan silahı / taşınan nesneyi çiz (Iskelet noktalarıyla)
    eldeCiz: function (c, s, n) {
      var cz = C();
      if (!cz || !n) return;
      var sx = D.ex(s.x), sy = D.ey(s.z, s.y);
      function X(q) { return sx + q[0] * s.yon; } function Y(q) { return sy + q[1]; }
      if (s.silah) {
        var dx = (n.el1[0] - n.de1[0]) * s.yon, dy = n.el1[1] - n.de1[1];
        cz.elde(c, s.silah.tip, Math.round(X(n.el1)), Math.round(Y(n.el1)), Math.atan2(dy, dx));
      }
      if (s.tasinan) {
        cz.tasinan(c, s.tasinan.tip, Math.round((X(n.el1) + X(n.el2)) / 2), Math.round(Math.min(Y(n.el1), Y(n.el2)) + 1));
      }
    }
  };

  window.Esyalar = E;
})();
