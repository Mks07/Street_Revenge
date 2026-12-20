// Dusman: düşman türleri ve yapay zekâ (giriş, çevreleme, sıra ile saldırı, geri çekilme, blok, yakalama), patronlar. Global: window.Dusman
// Aynı anda en çok Savas.Z.saldiriMaks düşman saldırır; ötekiler oyuncunun iki yanında boşluk tutar.
(function () {
  "use strict";
  var D = window.Dunya, Sv = window.Savas, W = 384;
  function ses(ad) { if (window.Ses) window.Ses.cal(ad); }
  function r(a, b) { return a + Math.random() * (b - a); }
  function sec(l) { return l[Math.floor(Math.random() * l.length)]; }

  var TIP = {
    rat: {
      isim: "RAT", can: 30, hiz: 46, puan: 1000, menzil: 25, saldirgan: 0.55, kacar: 0.35,
      hareketler: ["dYumruk", "dYumruk", "dYumruk2", "dTekme"],
      gor: { ten: "#e0ac80", sac: "#3a2a20", sacTip: "sapka", sapka: "#c62828", ust: "#5d6472", kol: "uzun", alt: "#30405e", ayak: "#262626", kemer: "#1b1b1b" }
    },
    spike: {
      isim: "SPIKE", can: 24, hiz: 80, puan: 1200, menzil: 25, saldirgan: 0.75, kacar: 0.6, hizliSaldiri: true,
      hareketler: ["dYumruk", "dYumruk2", "dHizli"],
      gor: { ten: "#c98d5e", sac: "#38e07b", sacTip: "ibik", ust: "#1d1d24", desen: "#38e07b", kol: "yok", alt: "#6a3d8f", ayak: "#d8d8d8", kemer: "#38e07b" }
    },
    brick: {
      isim: "BRICK", can: 58, hiz: 34, puan: 2000, olcek: 1.12, kalin: 1.35, gen: 20, menzil: 28, saldirgan: 0.45, kacar: 0.1,
      blok: 0.4, tutar: 0.35, zirh: true, sersemCarp: 0.7,
      hareketler: ["dSavur", "dYumruk2", "dSavur"],
      gor: { ten: "#8d5a3b", sac: "#111111", sacTip: "kel", sakal: "#1a120c", ust: "#e8e4da", kol: "yok", alt: "#4f5b34", ayak: "#3b2a1a", kemer: "#2a1d10" }
    },
    bruno: {
      isim: "BRUNO", unvan: "THE BUTCHER", patron: true, can: 200, hiz: 42, puan: 10000, olcek: 1.3, kalin: 1.55, gen: 24, menzil: 32,
      saldirgan: 0.75, kacar: 0.15, blok: 0.3, tutar: 0.28, zirh: true, sersemCarp: 0.5, tutulamaz: true,
      hareketler: ["bYumruk", "bSavur"],
      gor: { ten: "#d39b72", sac: "#222222", sacTip: "kel", gozluk: true, sakal: "#2b1d14", ust: "#26201f", ic: "#b71c1c", kol: "yok", alt: "#1c2233", ayak: "#111111", kemer: "#8a6d1f", yara: true }
    }
  };

  function Dusman(tip, x, z, silah) {
    var t = TIP[tip];
    Savasci.call(this, {
      tip: tip, T: t, takim: "dusman", isim: t.isim, gor: t.gor, can: t.can, canMaks: t.can, puan: t.puan,
      olcek: t.olcek || 1, gen: t.gen || 16, zirh: !!t.zirh, sersemCarp: t.sersemCarp || 1, tutulamaz: !!t.tutulamaz,
      x: x, z: z, niyet: "giris", karar: r(0.2, 0.6), slotX: 70, slotZ: z, sonBlok: null, saldirT: 0, kafaT: 0, kafaSay: 0
    });
    this.yon = x > D.kam.x + W / 2 ? -1 : 1;
    if (silah && window.Esyalar) this.silah = { tip: silah, dayanik: Esyalar.SILAH[silah].dayanik };
  }
  var E = Dusman.prototype = Object.create(Savasci.prototype);
  E.constructor = Dusman;

  // Şu an saldırma sırası alan düşman sayısı
  function saldiranSay() {
    return D.varliklar.filter(function (v) { return v.takim === "dusman" && (v.niyet === "saldir" || (v.durum === "saldiri" && !v.hareket.al) || v.durum === "tut"); }).length;
  }

  // Aynı anda saldırabilecek düşman sayısı: zorluk + patron + iki oyuncuda bir fazla
  function jetonMaks(patron) {
    var n = window.Oyun ? Oyun.oyuncular.filter(function (o) { return !o.yok; }).length : 1;
    return Sv.Z.saldiriMaks + (patron ? 1 : 0) + (n >= 2 ? 1 : 0);
  }

  function hedefSec(ben, oyuncular) {
    var en = null, ed = 1e9;
    oyuncular.forEach(function (p) {
      if (p.yok || p.durum === "olu") return;
      var d = Math.abs(p.x - ben.x) + Math.abs(p.z - ben.z) * 2;
      if (d < ed) { ed = d; en = p; }
    });
    return en;
  }

  E.yuruYon = function (tx, tz, hiz) {
    var dx = tx - this.x, dz = tz - this.z, h = hiz * Sv.Z.dusmanHiz * (this.ofke ? 1.3 : 1);
    this.vx = Math.abs(dx) > 3 ? Math.sign(dx) * h : 0;
    this.vz = Math.abs(dz) > 2 ? Math.sign(dz) * h * 0.65 : 0;
    // Yükseltiye takıldıysa zıplayarak çık
    if (this.engelYuksek && this.yerdeMi() && this.serbest() && Math.random() < 0.1) { this.durumAyarla("zipla", "havada", 0.66); this.vy = 255; this.y += 0.1; return false; }
    var yuruyor = this.vx || this.vz;
    if (yuruyor && this.durum !== "yuru") this.durumAyarla("yuru", "yuru", 0.6 / Math.max(0.6, h / 50));
    if (!yuruyor && this.durum !== "bekle") this.durumAyarla("bekle", "durus", 1.6);
    return !yuruyor;
  };

  E.kontrol = function (dt, oyuncular) {
    var T = this.T;
    if (T.kontrol && T.kontrol.call(this, dt, oyuncular) === true) return; // türün kendi yapay zekâsı
    // Oyuncuyu tutuyorsa: kafa at, üçüncüde fırlat
    if (this.durum === "tut") {
      this.kafaT += dt;
      if (this.kafaT > 0.7) {
        this.kafaT = 0; this.kafaSay++;
        if (this.kafaSay >= 3) { this.kafaSay = 0; this.firlatGeri = false; this.saldir("dFirlat"); }
        else this.saldir("dKafa");
      }
      return;
    }
    if (this.durum === "saldiri" || this.durum === "tutuldu") return;
    if (this.niyet === "sonra" && this.serbest()) {
      this.niyet = Math.random() < T.kacar ? "geri" : "cevre";
      this.geriT = r(0.5, 0.9); this.karar = r(0.5, 1.2) * Sv.Z.bekleme * (this.ofke ? 0.6 : 1);
      if (this.sonraki) { var s = this.sonraki; this.sonraki = null; this.niyet = "sonra"; this.saldir(s); return; }
    }
    if (!this.serbest()) return;

    var p = hedefSec(this, oyuncular);
    if (!p) { this.yuruYon(this.x, this.z, 0); return; }
    var dx = p.x - this.x, dz = p.z - this.z, adx = Math.abs(dx);
    this.karar -= dt;

    // Blok: oyuncu yüzüne dönük saldırı başlatınca (her saldırıya bir kez bakılır)
    if (T.blok && p.durum === "saldiri" && p.hareket !== this.sonBlok && p.t < 0.08) {
      this.sonBlok = p.hareket;
      if (adx < 48 && Math.abs(dz) < 10 && (this.x - p.x) * p.yon > 0 && !p.hareket.dusur && Math.random() < T.blok) {
        this.yon = dx > 0 ? 1 : -1; this.vx = 0; this.vz = 0;
        this.durumAyarla("blok", "blok", 1); this.blokSure = r(0.35, 0.6);
        return;
      }
    }

    var kx = D.kam.x;
    if (this.niyet === "giris") {
      // Ekrana gir
      var ic = Math.max(kx + 24, Math.min(kx + W - 24, this.x));
      // Güvenlik: 5 sn içinde giremeyen (bant, engel) düşman ekranın kenarına alınır; yoksa dalga bitmez, kamera kilitli kalır
      this.girisT = (this.girisT || 0) + dt;
      if (this.girisT > 5 && this.yerdeMi() && !(window.Arazi && Arazi.zemin(ic, this.z) !== 0)) { this.x = ic; this.niyet = "cevre"; return; }
      this.yuruYon(ic, this.z, T.hiz);
      this.yon = dx > 0 ? 1 : -1;
      if (this.x > kx + 20 && this.x < kx + W - 20) this.niyet = "cevre";
      return;
    }

    // Oyuncu yerdeyse ya da yakalanmışsa yalnız bekleyenler sıra almaz
    var musait = !p.yerde() && p.durum !== "dus";

    if (this.niyet === "geri") {
      this.geriT -= dt;
      this.yuruYon(this.x - Math.sign(dx || 1) * 40, this.z + (dz > 0 ? -10 : 10), T.hiz * 0.8);
      this.yon = dx > 0 ? 1 : -1;
      if (this.geriT <= 0) this.niyet = "cevre";
      return;
    }

    // Yerdeki silaha git, al
    if (this.niyet === "al") {
      var hs = this.alHedef;
      if (!hs || hs.sil || this.silah) { this.niyet = "cevre"; this.alHedef = null; }
      else {
        var vardiA = this.yuruYon(hs.x - Math.sign(hs.x - this.x || 1) * 8, hs.z, T.hiz);
        if (vardiA || (Math.abs(hs.x - this.x) < 12 && Math.abs(hs.z - this.z) < 5)) { this.yon = hs.x >= this.x ? 1 : -1; this.saldir("al"); this.niyet = "sonra"; }
        return;
      }
    }

    if (this.niyet === "cevre") {
      if (this.karar <= 0) {
        if (!this.silah && !T.patron && window.Esyalar && Math.random() < 0.6) {
          var ben0 = this, yakin = D.esyalar.filter(function (e) {
            return Esyalar.SILAH[e.tip] && e.y < 2 && Math.abs(e.x - ben0.x) < 150 && !D.varliklar.some(function (v) { return v.alHedef === e; });
          })[0];
          if (yakin) { this.niyet = "al"; this.alHedef = yakin; return; }
        }
        this.karar = r(0.5, 1.3) * Sv.Z.bekleme * (this.ofke ? 0.6 : 1);
        if (musait && saldiranSay() < jetonMaks(T.patron) && Math.random() < T.saldirgan) { this.niyet = "saldir"; this.saldirT = 0; }
        else {
          // Boşluk seç: kalabalık olmayan yana geç
          var sag = 0, sol = 0, ben = this;
          D.varliklar.forEach(function (v) { if (v.takim === "dusman" && v !== ben) { if (v.x > p.x) sag++; else sol++; } });
          var yan = sag > sol ? -1 : sol > sag ? 1 : (this.x > p.x ? 1 : -1);
          this.slotX = yan * r(52, 85); this.slotZ = Math.max(0, Math.min(D.ZM, p.z + r(-22, 22)));
        }
      }
      if (this.niyet === "cevre") {
        var tx = Math.max(kx + 14, Math.min(kx + W - 14, p.x + this.slotX));
        this.yuruYon(tx, this.slotZ, T.hiz * 0.6);
        this.yon = dx > 0 ? 1 : -1;
        return;
      }
    }

    if (this.niyet === "saldir") {
      this.saldirT += dt;
      if (!musait || this.saldirT > 3.5) { this.niyet = "cevre"; this.karar = r(0.3, 0.8); return; }
      var yanS = this.x >= p.x ? 1 : -1;
      // Patron: uzaktaysa hücum, yakında bazen yeri sarsar
      if (T.patron) {
        if (adx > 95 && Math.abs(dz) < 6 && Math.random() < 0.04) { this.yon = dx > 0 ? 1 : -1; this.saldir("bHucum"); this.niyet = "sonra"; return; }
        if (adx < 60 && Math.abs(dz) < 16 && Math.random() < 0.012) { this.yon = dx > 0 ? 1 : -1; this.saldir("bYereVur"); this.niyet = "sonra"; return; }
      }
      // Bıçaklı: uzaktan fırlatır
      if (this.silah && this.silah.tip === "bicak" && adx > 70 && adx < 170 && Math.abs(dz) < 5 && Math.random() < 0.03) { this.yon = dx > 0 ? 1 : -1; this.saldir("dAt"); this.niyet = "sonra"; return; }
      // Hızlı tür: uzaktan koşarak tekme
      if (T.hizliSaldiri && adx > 55 && adx < 95 && Math.abs(dz) < 4 && Math.random() < 0.05) { this.yon = dx > 0 ? 1 : -1; this.saldir("dHizli"); this.niyet = "sonra"; return; }
      var dH = this.silah ? Esyalar.SILAH[this.silah.tip].dHamle : null;
      var ideal = (dH ? Sv.H[dH].menzil : (T.menzil || 25)) * (this.olcek || 1) - 4;
      var vardi = this.yuruYon(p.x + yanS * ideal, p.z, T.hiz);
      this.yon = dx > 0 ? 1 : -1;
      if (vardi || (Math.abs(adx - ideal) < 6 && Math.abs(dz) < 4)) {
        this.vx = 0; this.vz = 0;
        if (T.tutar && p.serbest() && adx < ideal + 6 && Math.random() < T.tutar) { this.tut(p); this.kafaT = 0.3; this.kafaSay = 0; this.niyet = "sonra"; return; }
        var ad = dH && Math.random() < 0.8 ? dH : sec(T.hareketler.filter(function (h) { return h !== "dHizli"; }));
        this.saldir(ad);
        if (T.patron && ad === "bYumruk" && Math.random() < 0.5) this.sonraki = "bSavur";
        this.niyet = "sonra";
      }
    }
  };

  // Patron canı yarıya inince öfkelenir (hızlanır); Oyun yardımcı düşman çağırır
  E.guncelle = function (dt) {
    Savasci.prototype.guncelle.call(this, dt);
    if (this.T.guncelle) this.T.guncelle.call(this, dt);
    if (this.T.patron && !this.ofke && this.can <= this.canMaks / 2 && this.can > 0) { this.ofke = true; this.ofkeYeni = true; }
  };

  window.Dusman = Dusman;
  Dusman.TIP = TIP;
  Dusman.saldiranSay = saldiranSay;
  Dusman.jetonMaks = jetonMaks;
})();
