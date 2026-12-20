// Oyuncu: karakterler, girdiden harekete (yürüme, koşma, zıplama, yönlü saldırı, kombo, A+B özel, yakalama). Global: window.Oyuncu, window.KARAKTERLER
(function () {
  "use strict";
  var D = window.Dunya, Gi = window.Girdi;
  function ses(ad) { if (window.Ses) window.Ses.cal(ad); }

  // Özgün karakterler: Carter kardeşler
  var KARAKTERLER = {
    alex: {
      isim: "ALEX", can: 80, hiz: 1,
      gor: { ten: "#e8b48a", sac: "#5a3018", sacTip: "sivri", ust: "#b8262f", ic: "#1c1c22", kol: "uzun", alt: "#2c3e66", ayak: "#f0f0f0", kemer: "#141414", eldiven: "#1c1c22" }
    },
    daniel: {
      isim: "DANIEL", can: 80, hiz: 1,
      gor: { ten: "#d9a37a", sac: "#e8c25a", sacTip: "kisa", bant: "#2f7de1", ust: "#f2f2ea", kol: "yok", alt: "#1d1d26", ayak: "#2f7de1", kemer: "#2f7de1" }
    }
  };

  function Oyuncu(no, kar) {
    var k = KARAKTERLER[kar] || KARAKTERLER.alex;
    Savasci.call(this, {
      no: no, kar: kar, takim: "oyuncu", isim: k.isim, gor: k.gor, can: k.can, canMaks: k.can,
      puan: 0, hak: 3, saat: 0, sonBas: null, kosHazir: false, bekleyen: null, sonHedef: null, sonHedefT: 0, gen: 16
    });
  }
  Oyuncu.KARAKTERLER = KARAKTERLER;
  var O = Oyuncu.prototype = Object.create(Savasci.prototype);
  O.constructor = Oyuncu;

  O.puanEkle = function (n, hedef) {
    this.puan += n;
    if (hedef && hedef.takim === "dusman") { this.sonHedef = hedef; this.sonHedefT = 2.5; }
  };
  O.vurdu = function (t, h, r) {
    if (r === "blok") return;
    // Vuruş sayacı: 1,4 sn içinde gelen isabetler zincirlenir (HUD "N HITS")
    this.seri = this.seriT > 0 ? (this.seri || 0) + 1 : 1; this.seriT = 1.4;
    this.puanEkle(h.hasar * 10, t);
    if (r === "ko") { this.puanEkle(t.puan || 500, t); D.puanYazi(t.x, t.z, 60 * (t.olcek || 1), String(t.puan || 500)); }
  };

  O.kontrol = function (dt) {
    var d = Gi.oyuncu(this.no);
    if (this.tampon) { d = Object.assign({}, d, this.tampon); this.tampon = null; }
    this.saat += dt;
    if (this.sonHedefT > 0) this.sonHedefT -= dt;
    if (this.seriT > 0) this.seriT -= dt;
    if (this.yok) return;

    var yatay = (d.sag ? 1 : 0) - (d.sol ? 1 : 0), dikey = (d.asagi ? 1 : 0) - (d.yukari ? 1 : 0);
    if (d.solBas || d.sagBas) {
      var y = d.sagBas ? 1 : -1;
      if (this.sonBas && this.sonBas.y === y && this.saat - this.sonBas.t < 0.28) this.kosHazir = true;
      this.sonBas = { y: y, t: this.saat };
    }
    if (!yatay) this.kosHazir = false;
    var kos = (this.kosHazir || d.kos) && yatay !== 0;
    var geri = (this.yon === 1 && d.sol) || (this.yon === -1 && d.sag);

    // Yakalanınca tuşlara art arda basarak kurtul
    if (this.durum === "tutuldu") {
      if (d.aBas || d.bBas || d.ziplaBas || d.solBas || d.sagBas || d.yukariBas || d.asagiBas) {
        this.kurtul--; this.beyaz = 0.03;
        if (this.kurtul <= 0 && this.tutan) { var t = this.tutan; t.birak(true); this.dokunulmaz = 0.6; ses("blok"); }
      }
      return;
    }

    // Saldırı tuşları: A ile B iki kare içinde birlikte basılırsa özel saldırı
    var tus = null;
    if ((d.aBas && (d.bBas || d.b)) || (d.bBas && d.a)) { tus = "ab"; this.bekleyen = null; }
    else if (this.bekleyen) {
      this.bekleyen.k++;
      if ((this.bekleyen.t === "a" && d.bBas) || (this.bekleyen.t === "b" && d.aBas)) { tus = "ab"; this.bekleyen = null; }
      else if (this.bekleyen.k >= 2) { tus = this.bekleyen.t; geri = this.bekleyen.geri; this.bekleyen = null; }
    } else if (d.aBas || d.bBas) this.bekleyen = { t: d.aBas ? "a" : "b", k: 0, geri: geri };

    // Tutarken: A diz, B fırlat (geri basılıysa arkaya)
    if (this.durum === "tut") {
      if (tus === "a" || tus === "ab") this.saldir("diz");
      else if (tus === "b") { this.firlatGeri = geri; this.saldir("firlat"); }
      return;
    }

    // Merdivende: yukarı / aşağı tırman
    if (this.durum === "tirman") {
      var m = this.merd, v = (d.yukari ? 1 : 0) - (d.asagi ? 1 : 0);
      this.y += v * 50 * dt; this.animT -= v ? 0 : dt;
      if (this.y >= m.b.h) { this.y = m.b.h; this.z = m.b.z1 - 4; this.zemin = m.b.h; this.durumAyarla("bekle", "durus", 1.6); }
      else if (this.y <= 0) { this.y = 0; this.z = m.b.z1 + 4; this.zemin = 0; this.durumAyarla("bekle", "durus", 1.6); }
      return;
    }

    if (this.durum === "saldiri") {
      var h = this.hareket;
      if (tus && tus !== "ab" && h.zincir && h.zincir[tus]) this.zincirSira = h.zincir[tus];
      return;
    }

    if (this.durum === "zipla") {
      if (this.ziplaHazir > 0) {
        this.ziplaHazir -= dt;
        if (this.ziplaHazir <= 0) {
          this.vy = 235; this.y += 0.1; this.vx = yatay * (this.ziplaKos ? 140 : 78); this.vz = dikey * 20;
          this.anim = "havada"; this.animT = 0; this.animSure = 0.66; ses("zipla");
          if (yatay) this.yon = yatay;
        }
      } else if (tus && tus !== "ab") {
        this.saldir(geri ? "havaArka" : "havaTekme");
      }
      return;
    }

    if (!this.serbest()) return;
    // Bekleyen saldırı tuşu (A+B için iki kare) varken dönme: geri saldırısı yönünü korur
    if (this.inis > 0 || this.bekleyen) { this.vx = 0; this.vz = 0; return; }

    if (tus === "ab" && !this.tasinan) { if (!this.saldir("ozel")) ses("blok"); else if (window.Hava) Hava.parla(0.25, 0.12, "#fff6c0"); return; }
    if (tus) {
      var Es = window.Esyalar;
      // Taşırken: her saldırı tuşu fırlatır
      if (this.tasinan) { this.saldir("agirAt"); return; }
      // A: önde alınacak bir şey varsa ve önünde rakip yoksa al
      if (tus === "a" && Es && this.durum !== "kos" && !geri) {
        var al = Es.yakindaki(this, false);
        if (al && this.silah && (Es.SILAH[al.tip] || al instanceof Es.Nesne)) al = null;
        if (al && !this.onundeRakip()) { this.alHedef = al; this.saldir("al"); return; }
      }
      if (this.durum === "kos") this.saldir(tus === "a" ? "kosuOmuz" : "kosuTekme");
      else if (geri) this.saldir(tus === "a" ? "arkaDirsek" : "arkaTekme");
      else if (this.silah) this.saldir(tus === "a" ? Es.SILAH[this.silah.tip].hamle[0] : "at");
      else this.saldir(tus === "a" ? "yumruk1" : "tekme1");
      return;
    }
    if (d.ziplaBas && !this.tasinan) {
      this.ziplaKos = this.durum === "kos";
      this.durumAyarla("zipla", "ziplaHazir", 0.07); this.ziplaHazir = 0.07; this.vx = 0; this.vz = 0;
      return;
    }

    // Merdivene çık / in
    if ((d.yukari || d.asagi) && window.Arazi && !this.tasinan) {
      var md = Arazi.merdiven(this);
      if (md && ((md.alt && d.yukari) || (!md.alt && d.asagi))) {
        this.merd = md.m; this.x = md.m.x; this.z = md.m.b.z1 + 1; this.vx = this.vz = this.vy = 0;
        if (!md.alt) this.y = md.m.b.h - 1;
        this.durumAyarla("tirman", "tirman", 0.5);
        return;
      }
    }
    if (this.tasinan) kos = false;
    var hizK = this.tasinan ? 0.65 : 1;
    this.vx = yatay * (kos ? 128 : 70) * hizK; this.vz = dikey * 44 * hizK;
    if (yatay) this.yon = yatay;
    var dur = this.tasinan ? "tasiDur" : "durus";
    if (this.vx || this.vz) {
      var yeni = kos ? "kos" : "yuru", an = kos ? "kos" : this.tasinan ? "tasiYuru" : "yuru";
      if (this.durum !== yeni || this.anim !== an) this.durumAyarla(yeni, an, yeni === "kos" ? 0.4 : 0.56 / hizK);
    } else if (this.durum !== "bekle" || this.anim !== dur) this.durumAyarla("bekle", dur, 1.6);

    // Sersemlemiş rakibe doğru yürüyünce yakala (elde bir şey yokken)
    if (this.durum === "yuru" && yatay && !this.tasinan) {
      var ben = this;
      var hedef = D.varliklar.filter(function (e) {
        var dx = (e.x - ben.x) * ben.yon;
        return e.takim === "dusman" && e.durum === "sersem" && !e.tutulamaz && dx >= 6 && dx <= 21 && Math.abs(e.z - ben.z) < 7;
      })[0];
      if (hedef) this.tut(hedef);
    }
  };

  // Önünde yakın, ayakta bir rakip var mı (varsa A almak yerine vurur)
  O.onundeRakip = function () {
    var ben = this;
    return D.varliklar.some(function (e) {
      var dx = (e.x - ben.x) * ben.yon;
      return e.takim === "dusman" && !e.yerde() && e.durum !== "dus" && dx > -4 && dx < 34 && Math.abs(e.z - ben.z) < 9;
    });
  };

  // Vuruş donması sırasında basılan tuşlar kaybolmasın: sonraki adımda işlenir
  O.tamponla = function () {
    var d = Gi.oyuncu(this.no), ben = this;
    ["aBas", "bBas", "ziplaBas", "solBas", "sagBas", "yukariBas", "asagiBas"].forEach(function (k) {
      if (d[k]) { ben.tampon = ben.tampon || {}; ben.tampon[k] = true; }
    });
  };

  // Can bitince: hak düşer, yukarıdan yeniden iner
  O.canlan = function () {
    this.can = this.canMaks; this.durumAyarla("zipla", "havada", 0.66); this.ziplaHazir = 0;
    this.y = 110; this.vy = 0; this.vx = 0; this.vz = 0; this.dokunulmaz = 2.5; this.kombo = 0;
    this.tutan = null; this.tutulan = null; this.yok = false; this.gizli = false; this.dustu = false; this.zemin = 0;
  };

  window.Oyuncu = Oyuncu;
  window.KARAKTERLER = KARAKTERLER;
})();
