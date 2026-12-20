// Bolumler: 8 bölüm; her bölüm bir ya da birkaç kısım (sahne). Kısım: arka plan, arazi (yükselti, çukur, merdiven, tehlike, kapı,
// karanlık, rüzgâr), hareketli sahne (akış, dikey, sallanma), dalgalar, nesneler. Global: window.Bolumler
// Dalga: kamera kx'e varınca kilitlenir; d = [tür, taraf, z, gecikme sn, silah]. taraf: 1 sağ, -1 sol, "k0".. kapı, "u" yukarıdan.
(function () {
  "use strict";
  var D = window.Dunya, W = 384;

  function dl(kx, d) { return { kx: kx, d: d }; }
  var STIL = {
    beton: { ust: "#6a6678", on: "#46425a", kenar: "#14101e", desen: "#57536a" },
    celik: { ust: "#6a707e", on: "#3e434e", kenar: "#101218", desen: "#555a66" },
    ahsap: { ust: "#8a6a44", on: "#5e4630", kenar: "#1c120a", desen: "#4a3624" },
    konteyner: { ust: "#b04a3a", on: "#7a2e24", kenar: "#1a0a08", desen: "#8e3a2e" },
    sahne: { ust: "#3a2a5a", on: "#24183c", kenar: "#0a0614", desen: "#ff3fb4" },
    ofis: { ust: "#4a5670", on: "#2c3448", kenar: "#0a0e18", desen: "#3a4660" }
  };

  var LISTE = [
    // ---------------- 1 ----------------
    {
      no: 1, ad: "DARK STREETS", yer: "NEW HAVEN CITY - 2:00 AM", sure: 240,
      hikaye: ["NEW HAVEN CITY. 2:00 AM.", "THE BLACK COBRA GANG RULES THESE STREETS.", "TONIGHT THEY BURNED DOWN THE CARTER GYM.", "THE BROTHERS WANT THEIR STREETS BACK."],
      kisimlar: [{
        arka: 1, uzunluk: 2560,
        dalgalar: [
          dl(170, [["rat", 1, 18, 0], ["rat", -1, 42, 0.8]]),
          dl(560, [["rat", 1, 12, 0, "bicak"], ["spike", 1, 46, 0.9], ["rat", -1, 30, 2.4]]),
          dl(980, [["brick", 1, 30, 0, "boru"], ["rat", -1, 14, 0.6], ["rat", 1, 50, 3]]),
          dl(1420, [["spike", 1, 18, 0], ["spike", -1, 46, 0.5, "zincir"], ["rat", 1, 34, 2.2], ["brick", -1, 26, 4]]),
          dl(2176, [["bruno", 1, 30, 0.4], ["rat", -1, 16, 1.2]])
        ],
        ofkeYardim: [["rat", 1, 12], ["rat", -1, 48]],
        nesneler: [
          ["cop", 150, 4, "burger"], ["kasa", 420, 6, "sopa"], ["kutu", 520, 3, "para"], ["varil", 760, 5], ["cop", 905, 3, "tavuk"],
          ["kasa", 1250, 8, "bicak"], ["kutu", 1335, 4, "para"], ["telefon", 1560, 1], ["cop", 1700, 3, "burger"], ["kasa", 2050, 6, "tavuk"],
          ["varil", 2290, 4], ["varil", 2500, 7, "tavuk"]
        ],
        esyalar: [["sopa", 1120, 40]]
      }]
    },
    // ---------------- 2 ----------------
    {
      no: 2, ad: "SUBWAY", yer: "CANAL LINE - 2:40 AM", sure: 270,
      hikaye: ["BRUNO TALKED BEFORE HE PASSED OUT:", "THE COBRAS MOVE THEIR MONEY BY TRAIN.", "THEIR BLADE MAN, RAZOR, GUARDS THE LAST CAR.", "MIND THE GAP."],
      kisimlar: [
        {
          arka: "metro", uzunluk: 2300, stil: STIL.beton,
          arazi: {
            cukurlar: [[640, 760, 0, 16], [1480, 1590, 44, 58]],
            bloklar: [[1020, 1140, 0, 18, 22]],
            kapilar: [330, 1250, 1900]
          },
          dalgalar: [
            dl(140, [["rat", 1, 30, 0], ["slick", 1, 10, 0.8], ["rat", "k0", 0, 1.6]]),
            dl(560, [["flea", 1, 40, 0], ["rat", -1, 20, 0.6], ["bottle", 1, 8, 1.8]]),
            dl(1060, [["guard", 1, 30, 0], ["rat", "k1", 0, 0.5], ["slick", -1, 50, 1.5], ["rat", "k1", 0, 3]]),
            dl(1640, [["whip", 1, 26, 0], ["flea", -1, 46, 1], ["rat", "k2", 0, 2], ["bottle", 1, 12, 3]])
          ],
          nesneler: [["cop", 260, 3, "burger"], ["kasa", 900, 6, "sopa"], ["kutu", 1300, 3, "para"], ["cop", 1820, 4, "tavuk"], ["varil", 2100, 6]]
        },
        {
          arka: "tren", uzunluk: 1700, stil: STIL.celik, akis: 560,
          arazi: { ruzgar: { guc: 26, hiz: 0.9 } },
          dalgalar: [
            dl(120, [["ghost", 1, 30, 0], ["rat", -1, 20, 0.5, "bicak"]]),
            dl(560, [["whip", 1, 40, 0], ["slick", 1, 10, 1], ["octo", -1, 30, 1.6]]),
            dl(1316, [["razor", 1, 30, 0.4]])
          ],
          ofkeYardim: [["rat", -1, 20, 0, "bicak"]],
          nesneler: [["kutu", 400, 3, "tavuk"], ["kasa", 1000, 5, "para"], ["cop", 1250, 4, "burger"]]
        }
      ]
    },
    // ---------------- 3 ----------------
    {
      no: 3, ad: "IRON WORKS", yer: "EAST INDUSTRIAL ZONE - 3:20 AM", sure: 300,
      hikaye: ["RAZOR'S PHONE HAD ONE ADDRESS:", "THE OLD STEEL MILL ON THE EAST SIDE.", "IRON JACK RUNS THE COBRA ARMORY THERE.", "WATCH YOUR STEP. THE MACHINES NEVER STOP."],
      kisimlar: [{
        arka: "fabrika", uzunluk: 2800, stil: STIL.celik,
        arazi: {
          bloklar: [[820, 1060, 0, 14, 40], [1880, 2000, 0, 20, 24]],
          merdivenler: [[840, 0]],
          cukurlar: [[1300, 1390, 30, 58]],
          tehlikeler: [
            { tip: "bant", x0: 430, x1: 640, z0: 20, z1: 44, hiz: 45 },
            { tip: "pres", x0: 1140, x1: 1196, z0: 16, z1: 44, dongu: 2.8 },
            { tip: "disli", x0: 1480, x1: 1760, z: 50, hiz: 75 },
            { tip: "bant", x0: 2140, x1: 2330, z0: 8, z1: 30, hiz: -50 },
            { tip: "pres", x0: 2230, x1: 2286, z0: 34, z1: 58, dongu: 3.1, faz: 1.2 }
          ],
          kapilar: [300, 1220]
        },
        dalgalar: [
          dl(150, [["brick", 1, 30, 0, "boru"], ["rat", "k0", 0, 0.8], ["bottle", 1, 10, 1.6]]),
          dl(700, [["guard", 1, 40, 0], ["bottle", -1, 6, 0.4], ["flea", 1, 20, 1.5]]),
          dl(1180, [["whip", 1, 30, 0], ["rat", "k1", 0, 0.6, "sopa"], ["octo", -1, 40, 1.4], ["slick", 1, 12, 2.5]]),
          dl(1760, [["brick", 1, 24, 0], ["spike", -1, 48, 0.5, "zincir"], ["guard", 1, 10, 2], ["flea", -1, 30, 3]]),
          dl(2416, [["ironjack", 1, 30, 0.5]])
        ],
        ofkeYardim: [["brick", 1, 12, 0, "boru"]],
        nesneler: [["varil", 250, 5, "burger"], ["kasa", 700, 4, "boru"], ["kasa", 1100, 6, "tavuk"], ["varil", 1650, 3], ["kutu", 2050, 5, "para"], ["varil", 2600, 6, "tavuk"]]
      }]
    },
    // ---------------- 4 ----------------
    {
      no: 4, ad: "NEON NIGHTS", yer: "CLUB PULSE - 4:00 AM", sure: 270,
      hikaye: ["THE ARMORY RECORDS LEAD TO A NIGHT CLUB.", "VIPER, KANE'S RIGHT HAND, OWNS THE PLACE.", "THE MUSIC IS LOUD. THE LIGHTS ARE NOT.", "STAY CLOSE TO THE LIGHT."],
      kisimlar: [{
        arka: "kulup", uzunluk: 2400, stil: STIL.sahne,
        arazi: { bloklar: [[1500, 1720, 0, 20, 16]], kapilar: [260, 900, 1360] },
        karanlikBolge: [700, 1500],
        dalgalar: [
          dl(140, [["spike", 1, 30, 0], ["bottle", 1, 8, 0.6], ["rat", "k0", 0, 1.4]]),
          dl(620, [["ghost", 1, 40, 0], ["ghost", -1, 16, 1.2], ["flea", 1, 28, 2.2]]),
          dl(1100, [["guard", 1, 30, 0], ["whip", -1, 44, 0.8], ["rat", "k2", 0, 1.6, "bicak"], ["octo", 1, 12, 2.6]]),
          dl(2016, [["viper", 1, 30, 0.4]])
        ],
        ofkeYardim: [["flea", 1, 14], ["flea", -1, 46]],
        nesneler: [["kutu", 400, 4, "burger"], ["cop", 1000, 3, "para"], ["kasa", 1300, 6, "zincir"], ["kutu", 1850, 3, "tavuk"]]
      }]
    },
    // ---------------- 5 ----------------
    {
      no: 5, ad: "HARBOR", yer: "PIER 9 - 5:10 AM", sure: 300,
      hikaye: ["VIPER ESCAPED TO THE DOCKS.", "A COBRA SHIP LEAVES AT DAWN WITH THE GANG'S CASH.", "BRUTUS, BRUNO'S BIG BROTHER, IS ON BOARD.", "HE IS NOT HAPPY ABOUT BRUNO."],
      kisimlar: [
        {
          arka: "liman", uzunluk: 2300, stil: STIL.ahsap,
          arazi: {
            cukurlar: [[700, 800, 34, 58, true], [1420, 1540, 0, 26, true]],
            bloklar: [[1000, 1130, 0, 22, 30], [1820, 1900, 30, 50, 20]]
          },
          dalgalar: [
            dl(160, [["rat", 1, 30, 0, "zincir"], ["whip", 1, 12, 0.8], ["slick", -1, 50, 1.6]]),
            dl(620, [["brick", 1, 20, 0], ["bottle", -1, 6, 0.4], ["flea", 1, 46, 1.8]]),
            dl(1260, [["octo", 1, 40, 0], ["guard", -1, 16, 0.6], ["spike", 1, 28, 1.6, "bicak"]]),
            dl(1720, [["brick", 1, 30, 0, "sopa"], ["ghost", -1, 46, 0.6], ["whip", 1, 10, 2]])
          ],
          nesneler: [["kasa", 300, 6, "tavuk"], ["varil", 950, 4, "sopa"], ["kasa", 1300, 5, "para"], ["kutu", 2000, 4, "burger"]]
        },
        {
          arka: "gemi", uzunluk: 1500, stil: STIL.konteyner, sallanma: true,
          arazi: { bloklar: [[600, 760, 0, 18, 32]], ruzgar: { guc: 14, hiz: 0.5 } },
          dalgalar: [
            dl(140, [["rat", 1, 30, 0], ["bottle", 1, 8, 0.6], ["guard", -1, 44, 1.4]]),
            dl(1116, [["brutus", 1, 30, 0.4]])
          ],
          ofkeYardim: [["rat", 1, 14, 0, "sopa"], ["rat", -1, 48]],
          nesneler: [["kasa", 380, 6, "tavuk"], ["varil", 900, 5], ["kasa", 1300, 4, "burger"]]
        }
      ]
    },
    // ---------------- 6 ----------------
    {
      no: 6, ad: "KANE TOWER", yer: "DOWNTOWN - 6:00 AM", sure: 300,
      hikaye: ["THE SHIP'S CAPTAIN GAVE UP A NAME:", "VICTOR KANE. BUSINESSMAN. BOSS OF THE COBRAS.", "HIS TOWER HAS 60 FLOORS AND ONE GUARD", "WHO CANNOT BE SEEN. THEY CALL HIM SHADOW."],
      kisimlar: [
        {
          arka: "kule", uzunluk: 2200, stil: STIL.ofis,
          arazi: { bloklar: [[860, 980, 0, 16, 18], [1500, 1600, 40, 58, 18]], kapilar: [240, 640, 1200, 1700] },
          dalgalar: [
            dl(140, [["guard", 1, 30, 0], ["rat", "k0", 0, 0.6, "bicak"], ["slick", 1, 10, 1.4]]),
            dl(560, [["ghost", "k1", 0, 0], ["ghost", 1, 46, 0.8], ["whip", -1, 20, 1.6]]),
            dl(1100, [["octo", 1, 30, 0], ["guard", "k2", 0, 0.5], ["bottle", -1, 8, 1.5], ["flea", 1, 50, 2.4]]),
            dl(1600, [["brick", "k3", 0, 0, "boru"], ["slick", 1, 12, 0.8], ["ghost", -1, 40, 1.6]])
          ],
          nesneler: [["kutu", 420, 4, "para"], ["cop", 1000, 3, "burger"], ["kutu", 1400, 5, "tavuk"], ["cop", 2000, 3, "para"]]
        },
        {
          arka: "asansor", uzunluk: 384, stil: STIL.celik, dikey: 90,
          dalgalar: [
            dl(0, [["rat", "u", 20, 0.5], ["flea", "u", 40, 1.5], ["ghost", "u", 30, 3]]),
            dl(0, [["guard", "u", 30, 0.5], ["whip", "u", 15, 1.5], ["slick", "u", 45, 2.5]]),
            dl(0, [["shadow", "u", 30, 0.8]])
          ],
          ofkeYardim: [["ghost", "u", 20], ["ghost", "u", 44]],
          nesneler: [["kutu", 60, 4, "tavuk"]]
        }
      ]
    },
    // ---------------- 7 ----------------
    {
      no: 7, ad: "UNDERGROUND", yer: "COBRA BASE - LEVEL B3", sure: 330,
      hikaye: ["SHADOW WAS ONLY A DECOY.", "KANE'S SECRET BASE LIES UNDER THE TOWER.", "TWO GUARDS NEVER LEAVE THE VAULT:", "THE TWINS, DUKE AND DASH."],
      kisimlar: [{
        arka: "us", uzunluk: 2900, stil: STIL.beton,
        arazi: {
          bloklar: [[1180, 1420, 0, 14, 40], [2240, 2360, 34, 58, 22]],
          merdivenler: [[1200, 0]],
          cukurlar: [[620, 720, 0, 24], [1720, 1800, 36, 58]],
          tehlikeler: [
            { tip: "diken", x0: 420, x1: 520, z0: 30, z1: 58, dongu: 2.4, acik: 1.1 },
            { tip: "ates", x0: 880, x1: 940, z0: 0, z1: 30, dongu: 2.8, acik: 1 },
            { tip: "pres", x0: 1500, x1: 1556, z0: 10, z1: 38, dongu: 2.6 },
            { tip: "disli", x0: 1880, x1: 2160, z: 20, hiz: 90 },
            { tip: "diken", x0: 2000, x1: 2100, z0: 40, z1: 58, dongu: 2.2, acik: 1, faz: 1 },
            { tip: "ates", x0: 2420, x1: 2480, z0: 20, z1: 50, dongu: 3, acik: 1.2, faz: 0.5 }
          ],
          kapilar: [300, 1080, 1640]
        },
        karanlikBolge: [1400, 2000],
        dalgalar: [
          dl(160, [["guard", 1, 30, 0], ["rat", "k0", 0, 0.6, "boru"], ["slick", 1, 10, 1.4]]),
          dl(760, [["whip", 1, 40, 0], ["octo", -1, 20, 0.8], ["bottle", 1, 8, 1.6], ["flea", 1, 50, 2.6]]),
          dl(1340, [["ghost", 1, 30, 0], ["ghost", "k2", 0, 0.8], ["brick", -1, 40, 1.4, "sopa"], ["slick", 1, 8, 2.4]]),
          dl(1960, [["guard", 1, 30, 0], ["spike", -1, 46, 0.4, "zincir"], ["whip", 1, 16, 1.6], ["flea", -1, 26, 2.6]]),
          dl(2516, [["twinA", 1, 20, 0.4], ["twinB", 1, 44, 0.9]])
        ],
        nesneler: [["kasa", 260, 6, "tavuk"], ["varil", 800, 4, "zincir"], ["kasa", 1450, 6, "para"], ["kutu", 1860, 3, "burger"], ["varil", 2300, 5, "tavuk"], ["kasa", 2700, 6, "tavuk"]]
      }]
    },
    // ---------------- 8 ----------------
    {
      no: 8, ad: "FINAL REVENGE", yer: "KANE TOWER ROOFTOP - DAWN", sure: 330,
      hikaye: ["THE TOP OF THE TOWER. THE STORM IS HERE.", "KANE'S HELICOPTER IS WAITING.", "BEFORE HIM STANDS SOMEONE FAMILIAR...", "THIS ENDS TONIGHT."],
      kisimlar: [{
        arka: "cati", uzunluk: 2400, stil: STIL.beton,
        arazi: {
          bloklar: [[560, 680, 0, 18, 20], [1280, 1400, 40, 58, 20]],
          cukurlar: [[900, 980, 0, 28]],
          kapilar: [240, 1100],
          ruzgar: { guc: 34, hiz: 0.6 }
        },
        dalgalar: [
          dl(150, [["guard", 1, 30, 0], ["whip", "k0", 0, 0.6], ["slick", 1, 10, 1.4], ["flea", -1, 46, 2.2]]),
          dl(720, [["ghost", 1, 40, 0], ["octo", -1, 20, 0.6], ["brick", 1, 26, 1.4, "boru"], ["bottle", 1, 8, 2.4]]),
          dl(1300, [["doppel", 1, 30, 0.5]]),
          dl(2016, [["kane", 1, 30, 0.5]])
        ],
        ofkeYardim: [["guard", 1, 14], ["ghost", -1, 46]],
        nesneler: [["kasa", 420, 6, "tavuk"], ["varil", 1180, 5, "tavuk"], ["kutu", 1700, 4, "burger"], ["kasa", 1950, 6, "tavuk"]]
      }]
    }
  ];

  // ---------------- Çalışan bölüm ----------------
  function Bolum(no) {
    this.veri = LISTE[no - 1]; this.no = no; this.t = 0;
    this.kisimKur(0);
  }
  var B = Bolum.prototype;

  B.kisimKur = function (i) {
    var k = this.veri.kisimlar[i];
    this.kisimNo = i; this.k = k; this.dalga = 0; this.aktif = false; this.bekleyen = []; this.git = 0;
    this.patron = null; this.patronlar = []; this.bitti = false; this.kisimSonu = false; this.patronYazi = 0; this.ofkeYazi = 0; this.yardimGeldi = false;
    D.sifirla(k.uzunluk);
    if (window.Arazi) Arazi.kur(Object.assign({ stil: k.stil }, k.arazi || {}));
    if (window.Hava) Hava.kur(k.arka);
    if (window.Esyalar) Esyalar.kur(k);
    D.kam.kilit = k.dalgalar.length ? k.dalgalar[0].kx : k.uzunluk - W;
    this.arka = Arka.olustur(k.arka, k.uzunluk);
    this.durum = { akis: 0, dikey: 0, sallanma: 0, isik: 1, ruzgar: 0 };
  };
  B.sonKisim = function () { return this.kisimNo >= this.veri.kisimlar.length - 1; };
  B.dusmanlar = function () { return D.varliklar.filter(function (v) { return v.takim === "dusman"; }); };

  // taraf: 1 sağdan, -1 soldan, "k0".."k9" o numaralı kapıdan, "u" yukarıdan atlar
  B.dogur = function (s) {
    var tip = Dusman.TIP[s[0]] ? s[0] : "rat";
    var x = s[1] > 0 ? D.kam.x + W + 24 : D.kam.x - 24, z = s[2], ust = false, Ar = window.Arazi;
    if (typeof s[1] === "string" && s[1][0] === "k" && Ar) {
      var no = +s[1].slice(1), kp = Ar.kapilar[no];
      if (kp && kp.x > D.kam.x + 10 && kp.x < D.kam.x + W - 10) { x = Ar.kapiAc(no); z = 1; }
      else x = D.kam.x + W + 24;
    } else if (s[1] === "u") { x = D.kam.x + 50 + Math.random() * (W - 100); ust = true; }
    // Çukur ya da yükselti içinde doğmasın
    if (Ar && Ar.zemin(x, z) !== 0) { for (var dz = 6; dz < 60 && Ar.zemin(x, z) !== 0; dz += 6) z = (s[2] + dz) % 58; }
    var e = new Dusman(tip, x, z, s[4]);
    // İki oyuncu varken düşmanlar daha dayanıklı (patron %40, öteki %20)
    if (window.Oyun && Oyun.oyuncular.filter(function (o) { return !o.yok; }).length >= 2) { e.can = e.canMaks = Math.round(e.canMaks * (e.T.patron ? 1.4 : 1.2)); }
    if (ust) { e.y = 150; e.durumAyarla("zipla", "havada", 0.66); e.niyet = "cevre"; }
    D.varliklar.push(e);
    if (e.T.patron) {
      this.patronlar.push(e);
      if (!this.patron) { this.patron = e; if (window.Ses) Ses.cal("patron"); }
      this.yeniPatron = e;
      this.patronYazi = 2.6;
    }
    return e;
  };

  B.guncelle = function (dt) {
    var k = this.k, dlg = k.dalgalar[this.dalga], ben = this;
    this.t += dt;
    if (this.git > 0) this.git -= dt;
    if (this.patronYazi > 0) this.patronYazi -= dt;
    if (this.ofkeYazi > 0) this.ofkeYazi -= dt;
    // Hareketli sahne ve ışık
    var du = this.durum;
    du.akis += (k.akis || 0) * dt; du.dikey += (k.dikey || 0) * dt;
    du.sallanma = k.sallanma ? Math.sin(this.t * 0.9) : 0;
    if (window.Arazi) {
      // Karanlık bölge: kameranın ortası o aralıktayken ışıklar yanıp söner
      if (k.karanlikBolge) {
        var orta = D.kam.x + W / 2, ic = orta > k.karanlikBolge[0] && orta < k.karanlikBolge[1];
        if (ic && !Arazi.karanlik) Arazi.karanlik = { dongu: 3, acik: 0.5, taban: 0.1 };
        if (!ic) Arazi.karanlik = null;
      }
      du.isik = Arazi.isik; du.ruzgar = Arazi.ruzgar ? Arazi.itme / Arazi.ruzgar.guc : 0;
    }
    this.patronlar = this.patronlar.filter(function (p) { return !p.sil; });
    if (this.patron && this.patron.sil) this.patron = this.patronlar[0] || null;
    if (!dlg) return;
    if (!this.aktif && D.kam.x >= dlg.kx - 0.5) {
      this.aktif = true; this.dt = 0;
      this.bekleyen = dlg.d.map(function (s) { return s.slice(); });
    }
    if (this.aktif) {
      this.dt += dt;
      for (var i = this.bekleyen.length - 1; i >= 0; i--) {
        if (this.dt >= this.bekleyen[i][3]) { this.dogur(this.bekleyen[i]); this.bekleyen.splice(i, 1); }
      }
      // Patron öfkelenince yardım çağırır (bölümde bir kez)
      this.patronlar.forEach(function (p) {
        if (p.ofkeYeni) {
          p.ofkeYeni = false;
          if (!ben.yardimGeldi) { ben.yardimGeldi = true; (k.ofkeYardim || []).forEach(function (s) { ben.dogur(s); }); ben.ofkeYazi = 1.6; ben.ofkeEden = p; }
        }
      });
      if (!this.bekleyen.length && !this.dusmanlar().length) {
        this.aktif = false; this.dalga++;
        var sonraki = k.dalgalar[this.dalga];
        if (sonraki) { D.kam.kilit = sonraki.kx; if (sonraki.kx > D.kam.x + 1) { this.git = 3; if (window.Ses) Ses.cal("sec"); } }
        else if (this.sonKisim()) { D.kam.kilit = D.uzunluk - W; this.bitti = true; }
        else { D.kam.kilit = D.uzunluk - W; this.kisimSonu = true; this.git = 4; if (window.Ses) Ses.cal("sec"); }
      }
    }
  };

  window.Bolumler = { LISTE: LISTE, Bolum: Bolum, STIL: STIL };
})();
