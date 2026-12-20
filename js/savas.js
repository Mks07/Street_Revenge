// Savas: hareket tablosu, ortak dövüşçü (Savasci), isabet denetimi (x + derinlik + yükseklik), yakalama ve fırlatma.
// Global: window.Savas, window.Savasci. Oyuncu ve düşmanlar Savasci'den türer.
(function () {
  "use strict";
  var D = window.Dunya, I = window.Iskelet;
  var G = 700;           // yerçekimi (px/sn²)
  function ses(ad) { if (window.Ses) window.Ses.cal(ad); }

  // Hareketler. Süreler saniye. aktif: isabet penceresi. menzil: önündeki erişim (px). dz: derinlik toleransı.
  // dusur: yere düşürür (sayı = güç). zincir: bu hareket sürerken basılan tuşla geçilen hareket (iptal anından sonra).
  // arka: arkaya vurur. etraf: iki yana vurur. hava: inene kadar etkin. tutma: yakalanan rakip kilitli kalır.
  var H = {
    // ---- Oyuncu ----
    yumruk1: { anim: "yumruk1", sure: 0.26, aktif: [0.07, 0.13], menzil: 26, hasar: 3, sersem: 0.34, itme: 10, ileri: 30, iptal: 0.12, zincir: { a: "yumruk2", b: "tekme1" }, ses: "vur" },
    yumruk2: { anim: "yumruk2", sure: 0.28, aktif: [0.07, 0.14], menzil: 27, hasar: 4, sersem: 0.36, itme: 10, ileri: 32, iptal: 0.13, zincir: { a: "yumruk3", b: "tekme2" }, ses: "vur" },
    yumruk3: { anim: "yumruk3", sure: 0.32, aktif: [0.09, 0.16], menzil: 27, hasar: 5, sersem: 0.42, itme: 14, ileri: 32, iptal: 0.15, zincir: { b: "ejder" }, ses: "vur" },
    tekme1: { anim: "tekme1", sure: 0.34, aktif: [0.09, 0.17], menzil: 31, hasar: 5, sersem: 0.38, itme: 36, ileri: 14, iptal: 0.18, zincir: { a: "yumruk1" }, ses: "tekme" },
    tekme2: { anim: "tekme2", sure: 0.42, aktif: [0.1, 0.2], menzil: 33, hasar: 8, dusur: 1, ileri: 16, ses: "agir", agir: true },
    ejder: { anim: "ejder", sure: 0.52, aktif: [0.08, 0.24], menzil: 31, hasar: 12, dusur: 1.35, vy: 110, ileri: 30, ses: "agir", agir: true },
    arkaTekme: { anim: "arkaTekme", sure: 0.4, aktif: [0.09, 0.2], menzil: 33, arka: true, hasar: 8, dusur: 1, ses: "tekme", agir: true },
    arkaDirsek: { anim: "arkaDirsek", sure: 0.3, aktif: [0.08, 0.15], menzil: 24, arka: true, hasar: 5, sersem: 0.45, itme: 30, ses: "vur" },
    havaTekme: { anim: "havaTekme", sure: 0.7, hava: true, menzil: 31, hasar: 7, dusur: 1, ses: "tekme" },
    havaArka: { anim: "havaArka", sure: 0.7, hava: true, arka: true, menzil: 31, hasar: 8, dusur: 1, ses: "tekme" },
    kosuTekme: { anim: "kosuTekme", sure: 0.46, aktif: [0.05, 0.3], menzil: 30, hasar: 8, dusur: 1.1, ileri: 150, ileriSure: 0.3, vy: 80, ses: "agir", agir: true },
    kosuOmuz: { anim: "kosuOmuz", sure: 0.42, aktif: [0.05, 0.28], menzil: 25, hasar: 6, dusur: 1, ileri: 140, ileriSure: 0.28, ses: "agir" },
    ozel: { anim: "ozel", sure: 0.58, aktif: [0.1, 0.44], etraf: true, menzil: 36, dz: 12, hasar: 10, dusur: 1.25, bedel: 6, dokunulmaz: true, vy: 60, ses: "agir", agir: true, savurSes: "ozel" },
    diz: { anim: "diz", sure: 0.3, tutma: true, etki: 0.12, hasar: 6, ses: "vur" },
    firlat: { anim: "firlat", sure: 0.5, tutma: true, etki: 0.26, hasar: 10, savurSes: "firlat" },

    // ---- Silah, alma, fırlatma (js/esyalar.js) ----
    sSopa: { anim: "sopa1", sure: 0.4, aktif: [0.14, 0.24], menzil: 40, hasar: 9, sersem: 0.45, itme: 18, ileri: 10, iptal: 0.24, zincir: { a: "sSopa2" }, ses: "agir", silahli: true },
    sSopa2: { anim: "sopa2", sure: 0.46, aktif: [0.14, 0.25], menzil: 40, hasar: 11, dusur: 1.1, ileri: 12, ses: "agir", agir: true, silahli: true },
    sBoru: { anim: "sopa1", sure: 0.46, aktif: [0.17, 0.27], menzil: 41, hasar: 11, sersem: 0.5, itme: 18, ileri: 8, iptal: 0.28, zincir: { a: "sBoru2" }, ses: "agir", silahli: true },
    sBoru2: { anim: "sopa2", sure: 0.52, aktif: [0.17, 0.28], menzil: 41, hasar: 13, dusur: 1.2, ileri: 10, ses: "agir", agir: true, silahli: true },
    sZincir: { anim: "zincir1", sure: 0.44, aktif: [0.16, 0.28], menzil: 50, hasar: 8, sersem: 0.45, itme: 16, iptal: 0.28, zincir: { a: "sZincir2" }, ses: "vur", silahli: true },
    sZincir2: { anim: "sopa2", sure: 0.48, aktif: [0.15, 0.27], menzil: 50, hasar: 9, dusur: 1, ses: "agir", agir: true, silahli: true },
    sBicak: { anim: "yumruk1", sure: 0.28, aktif: [0.07, 0.14], menzil: 31, hasar: 7, sersem: 0.4, itme: 10, ileri: 26, iptal: 0.13, zincir: { a: "sBicak2" }, ses: "vur", silahli: true },
    sBicak2: { anim: "yumruk2", sure: 0.32, aktif: [0.07, 0.15], menzil: 31, hasar: 9, dusur: 1, ileri: 26, ses: "agir", silahli: true },
    al: { anim: "egil", sure: 0.26, etki: 0.13, al: true },
    at: { anim: "atis", sure: 0.38, etki: 0.14, at: true },
    agirAt: { anim: "agirAt", sure: 0.42, etki: 0.16, at: true },
    dSopa: { anim: "sopa1", sure: 0.66, aktif: [0.3, 0.4], menzil: 38, hasar: 9, dusur: 1, ses: "agir", agir: true, silahli: true },
    dZincir: { anim: "zincir1", sure: 0.66, aktif: [0.3, 0.42], menzil: 48, hasar: 7, sersem: 0.45, itme: 20, ses: "vur", silahli: true },
    dBicak: { anim: "yumruk1", sure: 0.44, aktif: [0.2, 0.27], menzil: 29, hasar: 7, sersem: 0.4, itme: 14, ileri: 16, ses: "vur", silahli: true },
    dAt: { anim: "atis", sure: 0.6, etki: 0.32, at: true },

    // ---- Düşman ----
    dYumruk: { anim: "yumruk1", sure: 0.44, aktif: [0.2, 0.27], menzil: 25, hasar: 4, sersem: 0.34, itme: 22, ileri: 14, ses: "vur" },
    dYumruk2: { anim: "yumruk2", sure: 0.46, aktif: [0.2, 0.28], menzil: 26, hasar: 5, sersem: 0.36, itme: 24, ileri: 18, ses: "vur" },
    dTekme: { anim: "tekme1", sure: 0.52, aktif: [0.22, 0.31], menzil: 30, hasar: 6, sersem: 0.4, itme: 32, ileri: 10, ses: "tekme" },
    dSavur: { anim: "savur", sure: 0.72, aktif: [0.3, 0.4], menzil: 29, hasar: 9, dusur: 1, ileri: 20, ses: "agir", agir: true },
    dHizli: { anim: "kosuTekme", sure: 0.62, aktif: [0.1, 0.42], menzil: 28, hasar: 7, dusur: 1, ileri: 155, ileriSure: 0.4, vy: 70, ses: "tekme" },
    dKafa: { anim: "kafa", sure: 0.6, tutma: true, etki: 0.3, hasar: 5, ses: "vur" },
    dFirlat: { anim: "firlat", sure: 0.5, tutma: true, etki: 0.26, hasar: 8, savurSes: "firlat" },
    // ---- Patron ----
    bYumruk: { anim: "yumruk2", sure: 0.5, aktif: [0.2, 0.28], menzil: 33, hasar: 7, sersem: 0.42, itme: 34, ileri: 20, ses: "vur" },
    bSavur: { anim: "savur", sure: 0.78, aktif: [0.33, 0.43], menzil: 35, hasar: 12, dusur: 1.25, ileri: 26, ses: "agir", agir: true },
    bHucum: { anim: "kosuOmuz", sure: 1.15, aktif: [0.12, 0.95], menzil: 27, hasar: 12, dusur: 1.4, ileri: 200, ileriSure: 0.95, ses: "agir", agir: true },
    bYereVur: { anim: "yereVur", sure: 0.95, aktif: [0.4, 0.48], menzil: 0, dalga: 85, dz: 22, hasar: 8, dusur: 1, vy: 120, ses: "agir", agir: true }
  };

  var Z = { alinan: 1, verilen: 1, saldiriMaks: 2, dusmanHiz: 1, bekleme: 1 }; // zorluk çarpanları (aşama 10'da 3 seviye)

  // ---------------- Savasci ----------------
  function Savasci(o) {
    this.x = 0; this.z = 30; this.y = 0; this.vx = 0; this.vz = 0; this.vy = 0; this.yon = 1;
    this.can = 50; this.canMaks = 50; this.takim = "dusman"; this.gen = 16; this.isim = "";
    this.durum = "bekle"; this.t = 0; this.anim = "durus"; this.animT = 0; this.animSure = 0;
    this.hareket = null; this.vurulan = []; this.zincirSira = null;
    this.beyaz = 0; this.dokunulmaz = 0; this.kombo = 0; this.komboT = 0; this.zirh = false;
    this.tutan = null; this.tutulan = null; this.tutT = 0; this.dizSay = 0;
    this.mermi = null; this.inisHasar = 0; this.sekti = false; this.sil = false; this.yok = false; this.zemin = 0;
    for (var k in o) this[k] = o[k];
  }
  var S = Savasci.prototype;

  S.durumAyarla = function (d, anim, sure) {
    this.durum = d; this.t = 0; this.anim = anim || "durus"; this.animT = 0; this.animSure = sure || 0;
  };
  S.serbest = function () { return this.durum === "bekle" || this.durum === "yuru" || this.durum === "kos"; };
  S.yerde = function () { return this.durum === "yerde" || this.durum === "kalk" || this.durum === "olu"; };
  S.oldu = function () { return this.durum === "olu" || (this.can <= 0 && (this.durum === "dus" || this.durum === "yerde")); };

  S.saldir = function (ad) {
    var h = H[ad];
    if (!h) return;
    if (h.bedel) { if (this.can <= h.bedel) return false; this.can -= h.bedel; }
    this.hareket = h; this.hareketAd = ad; this.vurulan = []; this.zincirSira = null; this.sesCaldi = false; this.etkiOldu = false;
    this.durumAyarla("saldiri", h.anim, h.sure);
    if (h.vy) { this.vy = h.vy; this.y = Math.max(this.y, (this.zemin || 0) + 0.1); }
    if (h.dokunulmaz) this.dokunulmaz = Math.max(this.dokunulmaz, h.sure * 0.85);
    if (!h.ileri && this.yerdeMi()) this.vx = 0;
    return true;
  };

  S.yerdeMi = function () { return this.y <= this.zemin + 0.01 && this.vy <= 0; };

  // Fizik: zemin yüksekliği Arazi'den gelir (yükselti, çukur). 7 px'ten yüksek basamak yürüyerek aşılmaz.
  S.fizik = function (dt) {
    if (this.durum === "tutuldu" || this.durum === "tirman") return;
    var Ar = window.Arazi;
    var nx = Math.max(8, Math.min(D.uzunluk - 8, this.x + this.vx * dt)), nz = Math.max(0, Math.min(D.ZM, this.z + this.vz * dt));
    this.engelYuksek = false;
    if (Ar) {
      var tepe = this.y + 7;
      if (Ar.zemin(nx, this.z) > tepe) { nx = this.x; this.engelYuksek = true; }
      if (Ar.zemin(nx, nz) > tepe) { nz = this.z; this.engelYuksek = true; }
      // Düşman yürürken çukura kendiliğinden girmez
      // Kenar boyunca kayar: yalnız çukura giren eksen durur (yoksa çukur kıyısında takılı kalır)
      if (this.takim === "dusman" && (this.durum === "yuru" || this.durum === "bekle") && Ar.cukurMu(nx, nz) && !Ar.cukurMu(this.x, this.z)) {
        if (!Ar.cukurMu(nx, this.z)) nz = this.z; else if (!Ar.cukurMu(this.x, nz)) nx = this.x; else { nx = this.x; nz = this.z; }
      }
    }
    this.x = nx; this.z = nz;
    var f = Ar ? Ar.zemin(this.x, this.z) : 0;
    this.zemin = f;
    if (this.y > f + 0.01 || this.vy > 0) {
      this.vy -= G * dt; this.y += this.vy * dt;
      if (this.y <= f) { var v = this.vy; this.y = f; this.vy = 0; this.indi(v); }
    } else {
      if (this.y < f) this.y = f;
      // Zeminin 0,01 içinde aşağı hızla kalan (blok kenarı) havada sayılmaz: iner, yoksa "dus" durumunda donar
      if (this.vy < 0) { var v2 = this.vy; this.y = f; this.vy = 0; this.indi(v2); }
    }
    if (this.y < -45 && !this.dustu) { this.dustu = true; this.cukuraDustu(); }
    // Yerde sürtünme (yürüme dışındaki durumlarda)
    if (this.yerdeMi() && this.durum !== "yuru" && this.durum !== "kos" && this.durum !== "saldiri") this.vx -= this.vx * Math.min(1, dt * 10);
  };

  // Çukura ya da suya düştü: hak/can gider
  S.cukuraDustu = function () {
    var su = window.Arazi && Arazi.suMu(this.x, this.z);
    if (su) D.parcaSac(this.x, this.z, -20, ["#9fd8ff", "#4aa0e0", "#ffffff"], 14);
    ses(this.takim === "oyuncu" ? "oyuncuKo" : "ko");
    if (window.Esyalar) Esyalar.dusur(this);
    this.can = 0; this.vx = 0; this.vz = 0; this.vy = 0; this.gizli = true;
    if (this.tutulan) this.birak(false);
    if (this.takim === "oyuncu") this.durumAyarla("olu", "yerde");
    else { this.sil = true; if (this.sonVuran && this.sonVuran.puanEkle) this.sonVuran.puanEkle(this.puan || 500, this); }
  };

  S.indi = function (v) {
    if (this.durum === "dus") {
      if (!this.sekti && v < -170) { this.sekti = true; this.vy = 70; this.y = this.zemin + 0.1; this.vx *= 0.5; D.toz(this.x, this.z, 5); ses("yere"); D.sars(1.5, 0.1); return; }
      D.toz(this.x, this.z, 4);
      if (!this.sekti) ses("yere");
      if (this.inisHasar) { this.can = Math.max(0, this.can - this.inisHasar); this.inisHasar = 0; D.sars(2.5, 0.15); ses("agir"); }
      this.mermi = null; this.vx *= 0.3;
      this.durumAyarla("yerde", "yerde");
    } else if (this.durum === "saldiri" && this.hareket && this.hareket.hava) {
      this.durumAyarla("bekle", "ziplaHazir", 0.1); this.inis = 0.1; ses("in");
    } else if (this.durum === "zipla") {
      this.durumAyarla("bekle", "ziplaHazir", 0.1); this.inis = 0.1; ses("in");
    } else if (this.durum === "saldiri") {
      ses("in");
    }
  };

  // Ortak durum güncellemesi; oyuncu/düşman kendi kararlarını bundan önce verir
  S.guncelle = function (dt) {
    this.t += dt; this.animT += dt;
    if (this.beyaz > 0) this.beyaz -= dt;
    if (this.dokunulmaz > 0) this.dokunulmaz -= dt;
    if (this.komboT > 0) { this.komboT -= dt; if (this.komboT <= 0) this.kombo = 0; }
    if (this.inis > 0) this.inis -= dt;
    switch (this.durum) {
      case "saldiri": this.saldiriGuncelle(dt); break;
      case "sersem": if (this.t >= this.sersemSure) this.durumAyarla("bekle", "durus"); break;
      case "blok": if (this.t >= (this.blokSure || 0.5)) this.durumAyarla("bekle", "durus"); break;
      case "dus": if (this.mermi) this.mermiCarp(); break;
      case "yerde":
        if (this.can <= 0) { if (this.t >= 0.45) { this.durumAyarla("olu", "yerde"); ses(this.takim === "oyuncu" ? "oyuncuKo" : "ko"); this.oldu && this.olunce && this.olunce(); } }
        else if (this.t >= (this.yerdeSure || 0.8)) { this.durumAyarla("kalk", "kalk", 0.5); }
        break;
      case "kalk": if (this.t >= 0.5) { this.durumAyarla("bekle", "durus"); this.dokunulmaz = Math.max(this.dokunulmaz, 0.25); } break;
      case "olu": if (this.t >= 1.2 && this.takim !== "oyuncu") this.sil = true; break;
      case "tut": this.tutGuncelle(dt); break;
      case "tutuldu": if (!this.tutan || this.tutan.tutulan !== this) { this.tutan = null; this.durumAyarla("bekle", "durus"); } break;
    }
    this.fizik(dt);
  };

  S.saldiriGuncelle = function (dt) {
    var h = this.hareket, t = this.t;
    if (h.ileri && t < (h.ileriSure || h.aktif[1])) this.vx = this.yon * h.ileri;
    else if (this.yerdeMi()) this.vx -= this.vx * Math.min(1, dt * 12);
    var basla = h.hava ? 0.02 : h.aktif ? h.aktif[0] : h.etki;
    if (!this.sesCaldi && t >= basla - 0.04) { this.sesCaldi = true; ses(h.savurSes || "savur"); }
    // Özel etkili hareket (düşman türleri): etki anında h.fn(savasci) çağrılır
    if (h.fn) {
      if (h.ileri && t < (h.ileriSure || h.etki)) this.vx = this.yon * h.ileri;
      if (!this.etkiOldu && t >= h.etki) { this.etkiOldu = true; h.fn(this, h); }
      if (h.aktif && t >= h.aktif[0] && t <= h.aktif[1]) Savas.vurusKontrol(this, h);
      if (t >= h.sure) this.durumAyarla("bekle", "durus");
      return;
    }
    // Alma ve fırlatma: etki anında Esyalar çalışır
    if (h.al || h.at) {
      if (!this.etkiOldu && t >= h.etki) { this.etkiOldu = true; if (h.al) Esyalar.al(this, this.alHedef); else Esyalar.at(this); this.alHedef = null; }
      if (t >= h.sure) this.durumAyarla("bekle", "durus");
      return;
    }
    if (h.tutma) {
      this.kilitle();
      if (!this.etkiOldu && t >= h.etki) { this.etkiOldu = true; this.tutmaEtki(h); }
      if (t >= h.sure) {
        if (this.tutulan && this.tutulan.durum === "tutuldu") { this.durum = "tut"; this.anim = "tutus"; this.animT = 0; this.t = 0; }
        else this.durumAyarla("bekle", "durus");
      }
      return;
    }
    if (h.hava) {
      if (this.y > this.zemin || t < 0.05) Savas.vurusKontrol(this, h);
      return; // iniş indi() içinde biter
    }
    if (h.dalga) {
      if (!this.etkiOldu && t >= h.aktif[0] && this.yerdeMi()) { this.etkiOldu = true; Savas.dalga(this, h); }
    } else if (t >= h.aktif[0] && t <= h.aktif[1]) Savas.vurusKontrol(this, h);
    if (this.zincirSira && t >= h.iptal) { this.saldir(this.zincirSira); return; }
    if (t >= h.sure) this.durumAyarla("bekle", "durus");
  };

  // ---- Yakalama ----
  S.tut = function (hedef) {
    if (window.Esyalar) { Esyalar.dusur(hedef); }
    this.tutulan = hedef; hedef.tutan = this; this.tutT = 0; this.dizSay = 0;
    this.durumAyarla("tut", "tutus"); this.vx = 0;
    if (hedef.tutulan) hedef.birak(true);
    hedef.durumAyarla("tutuldu", this.takim === "oyuncu" ? "egik" : "tutuldu", 0.3); hedef.yon = -this.yon; hedef.vx = 0; hedef.vy = 0; hedef.y = 0;
    hedef.kurtul = hedef.takim === "oyuncu" ? 5 + Math.round(2 * Z.alinan) : 0;
    this.kilitle(); ses("tut");
  };
  S.kilitle = function () {
    var h = this.tutulan;
    if (!h) return;
    h.x = this.x + this.yon * (h.anim === "tutuldu" ? 15 : 22) * (this.olcek || 1); h.z = this.z; h.y = this.y; h.zemin = this.zemin; h.yon = -this.yon;
  };
  S.tutGuncelle = function (dt) {
    this.tutT += dt;
    var h = this.tutulan;
    if (!h || h.durum !== "tutuldu") { this.tutulan = null; this.durumAyarla("bekle", "durus"); return; }
    this.kilitle();
    if (this.tutT > (this.tutmaSure || 2.2)) this.birak(true);
  };
  // kurtuldu: rakip silkinip kurtulur (ikisi de biraz itilir)
  S.birak = function (kurtuldu) {
    var h = this.tutulan;
    this.tutulan = null;
    if (h) {
      h.tutan = null;
      if (h.durum === "tutuldu") {
        h.durumAyarla("bekle", "durus");
        if (kurtuldu) { h.vx = -this.yon * -70; h.dokunulmaz = 0.3; }
      }
    }
    if (this.durum === "tut" || (this.durum === "saldiri" && this.hareket && this.hareket.tutma)) {
      if (kurtuldu) { this.durumAyarla("sersem", "sersem", 0.5); this.sersemSure = 0.5; this.vx = -this.yon * 70; }
      else this.durumAyarla("bekle", "durus");
    }
  };
  S.tutmaEtki = function (h) {
    var r = this.tutulan;
    if (!r || r.durum !== "tutuldu") return;
    if (h.anim === "firlat") {
      // Fırlatma: oyuncu geri basıyorsa arkaya (omuz üstünden), yoksa ileri
      var yon = this.firlatGeri ? -this.yon : this.yon;
      this.tutulan = null; r.tutan = null;
      r.durumAyarla("dus", "dus"); r.y = 22; r.vy = 150; r.vx = yon * 135; r.yon = -yon; r.sekti = false;
      r.x = this.x + yon * 6;
      r.inisHasar = Math.round(h.hasar * (r.takim === "oyuncu" ? Z.alinan : Z.verilen)); r.mermi = this.takim; r.atan = this;
      this.puanEkle && this.puanEkle(300, r);
      return;
    }
    // Diz / kafa: doğrudan hasar
    this.dizSay++;
    r.hasarDogrudan(h.hasar, this, h);
    if (h.anim === "diz") { r.anim = "dizYedi"; r.animT = 0; r.animSure = 0.45; }
    this.puanEkle && this.puanEkle(100, r);
    if (r.can <= 0 || this.dizSay >= 3) {
      this.tutulan = null; r.tutan = null;
      r.dus(this.yon, 1);
    }
  };

  S.hasarDogrudan = function (miktar, kaynak, h) {
    var c = this.takim === "oyuncu" ? Z.alinan : Z.verilen;
    this.can = Math.max(0, this.can - Math.round(miktar * c));
    this.beyaz = 0.08;
    var x = this.x - this.yon * -4, y = this.y + 30 * (this.olcek || 1);
    D.kivilcim(x, this.z + 0.5, y, true); D.dondur(4); ses(h && h.ses || "vur");
    D.kanDamla(x, this.z, y, -this.yon, Math.random() < 0.5 ? 1 : 2);
    if (this.takim === "oyuncu" && this.kurtul != null) {}
  };

  // Vurulma. yonV: itilme yönü (dünya). Dönüş: false | 'blok' | 'vur' | 'dus' | 'ko'
  S.hasarAl = function (s, h, yonV) {
    if (this.T && this.T.vurulunca && this.T.vurulunca.call(this, s, h, yonV) === false) return false;
    if (this.dokunulmaz > 0 || this.yerde() || this.durum === "dus") return false;
    if (this.durum === "blok" && this.yon === -yonV && !h.dusur) {
      D.kivilcim(this.x + this.yon * 8, this.z + 0.5, this.y + 32 * (this.olcek || 1), false, true);
      ses("blok"); this.vx = yonV * 50; this.t = Math.min(this.t, 0.15); D.dondur(2);
      return "blok";
    }
    this.sonVuran = s;
    // hasarCarp: vuranın türüne özel (DOPPEL oyuncunun güçlü hamlelerini kullanır)
    var c = (this.takim === "oyuncu" ? Z.alinan : Z.verilen) * (s && s.T && s.T.hasarCarp || 1);
    this.can = Math.max(0, this.can - Math.round(h.hasar * c));
    this.beyaz = 0.08; this.kombo++; this.komboT = 0.9;
    var agir = !!(h.agir || h.dusur), x = this.x - yonV * 5, y = this.y + (h.anim && h.anim.indexOf("tekme") >= 0 ? 24 : 32) * (this.olcek || 1);
    D.kivilcim(x, this.z + 0.5, y, agir); D.dondur(agir ? 5 : 3); ses(h.ses || "vur");
    if (h.hasar >= 7) D.kanDamla(x, this.z, y, yonV, h.hasar >= 10 ? 3 : 2);
    else if (Math.random() < 0.12) D.kanDamla(x, this.z, y, yonV, 1);
    if (agir) D.sars(2, 0.12);
    if (this.tasinan && window.Esyalar) { var sl = this.silah; this.silah = null; Esyalar.dusur(this); this.silah = sl; }
    if (this.tutulan) this.birak(false);
    if (this.tutan) { var t = this.tutan; t.tutulan = null; this.tutan = null; t.durumAyarla("bekle", "durus"); }
    if (this.can <= 0) {
      // Patron yenildi: ağır çekim, beyaz parlama, "K.O.!" (son patron daha uzun)
      if (this.T && this.T.patron && !this.klon) {
        D.yavas = this.tip === "kane" ? 2.2 : 1.4;
        if (window.Hava) Hava.parla(0.7, 0.3);
        if (window.Oyun) Oyun.koYazi = this.tip === "kane" ? 2.6 : 1.8;
        D.sars(4, 0.3);
      }
      this.dus(yonV, Math.max(1.1, h.dusur || 1)); return "ko";
    }
    if (h.dusur || this.kombo >= 5) { this.dus(yonV, h.dusur || 1); return "dus"; }
    if (this.zirh && this.durum === "saldiri") return "vur";
    this.durumAyarla("sersem", Math.random() < 0.5 ? "sersem" : "sersem2", Math.max(0.3, h.sersem || 0.35));
    this.sersemSure = (h.sersem || 0.35) * (this.sersemCarp || 1);
    this.vx = yonV * (h.itme || 25); this.yon = -yonV;
    return "vur";
  };

  S.dus = function (yonV, guc) {
    if (this.tutulan) this.birak(false);
    if (window.Esyalar) Esyalar.dusur(this);
    this.durumAyarla("dus", "dus");
    this.vy = 120 + 40 * guc; this.vx = yonV * 62 * guc; this.vz = 0; this.yon = -yonV;
    this.y = Math.max(this.y, (this.zemin || 0) + 1); this.kombo = 0; this.sekti = false;
  };

  // Fırlatılan beden: yoldaki aynı takımdan dövüşçüleri devirir
  S.mermiCarp = function () {
    var ben = this;
    D.varliklar.forEach(function (o) {
      if (o === ben || o.takim !== ben.takim || o.durum === "dus" || o.yerde() || o.dokunulmaz > 0) return;
      if (Math.abs(o.x - ben.x) < 18 && Math.abs(o.z - ben.z) < 10 && ben.y < 34) {
        o.hasarAl(ben.atan || ben, { hasar: 6, dusur: 1, ses: "agir", agir: true }, ben.vx >= 0 ? 1 : -1);
        if (ben.atan && ben.atan.puanEkle) ben.atan.puanEkle(500, o);
      }
    });
  };

  S.ciz = function (c) {
    if (this.yok) return;
    if (this.gizli || this.y < -30) return;
    if (this.dokunulmaz > 0 && this.durum !== "kalk" && this.durum !== "saldiri" && Math.floor(D.zaman * 20) % 2) return;
    if (this.durum === "olu" && this.t > 0.4 && Math.floor(this.t * 14) % 2) return;
    if (this.T && this.T.ciz && this.T.ciz.call(this, c) === false) return;
    var p = I.poz(this.anim, this.animT, this.animSure);
    this.sonNokta = I.ciz(c, D.ex(this.x), D.ey(this.z, this.y), this.yon, p, this.gor, { beyaz: this.beyaz > 0 });
    if ((this.silah || this.tasinan) && window.Esyalar) Esyalar.eldeCiz(c, this, this.sonNokta);
  };
  S.golgeCiz = function (c) { if (!this.yok && !this.gizli) D.golge(c, this.x, this.z, this.y, this.gen * (this.olcek || 1) * 1.2, this.zemin); };

  // ---------------- İsabet ----------------
  var Savas = {
    H: H, Z: Z, G: G,
    vurusKontrol: function (s, h) {
      var ol = s.olcek || 1;
      D.varliklar.forEach(function (t) {
        if (t === s || t.takim === s.takim || t.yok || s.vurulan.indexOf(t) >= 0) return;
        if (t.dokunulmaz > 0 || t.yerde() || t.durum === "dus") return;
        var dx = (t.x - s.x) * s.yon, men = h.menzil * ol + t.gen * 0.35 * (t.olcek || 1);
        var ok = h.etraf ? Math.abs(dx) <= men : h.arka ? (dx <= 6 && dx >= -men) : (dx >= -6 && dx <= men);
        if (!ok || Math.abs(t.z - s.z) > (h.dz || 9)) return;
        if (Math.abs(s.y - t.y) > 34) return;
        s.vurulan.push(t);
        var yonV = h.etraf ? (t.x >= s.x ? 1 : -1) : h.arka ? -s.yon : s.yon;
        var r = t.hasarAl(s, h, yonV);
        if (r && s.vurdu) s.vurdu(t, h, r);
        if (r && h.silahli && window.Esyalar) Esyalar.silahVurdu(s);
      });
      if (s.takim === "oyuncu" && window.Esyalar) Esyalar.nesneVur(s, h);
    },
    // Yer sarsıntısı: yerdeki rakipleri devirir
    dalga: function (s, h) {
      D.sars(4, 0.35); D.toz(s.x - 20, s.z, 6); D.toz(s.x + 20, s.z, 6);
      D.varliklar.forEach(function (t) {
        if (t.takim === s.takim || t.yok || t.y > t.zemin + 4 || t.yerde() || t.dokunulmaz > 0) return;
        if (Math.abs(t.x - s.x) <= h.dalga && Math.abs(t.z - s.z) <= h.dz) {
          var r = t.hasarAl(s, h, t.x >= s.x ? 1 : -1);
          if (r && s.vurdu) s.vurdu(t, h, r);
        }
      });
    },
    // Derinliğe göre sıralı çizim
    ciz: function (c) {
      var l = D.varliklar.concat(D.nesneler, D.esyalar, D.mermiler, window.Arazi ? Arazi.cizilecekler() : []).sort(function (a, b) { return (a.z - (a.durum === "tutuldu" ? 0.1 : 0)) - (b.z - (b.durum === "tutuldu" ? 0.1 : 0)); });
      l.forEach(function (v) { v.golgeCiz(c); });
      l.forEach(function (v) { v.ciz(c); });
    }
  };

  window.Savas = Savas;
  window.Savasci = Savasci;
})();
