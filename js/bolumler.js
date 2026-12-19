// Bolumler: bölüm verisi ve dalga yönetimi (kamera kilidi, kenardan giren düşmanlar, patron). Global: window.Bolumler
// Dalga: kamera kx'e varınca kilitlenir; d = [tür, taraf (1 sağdan, -1 soldan), z, gecikme sn]. Hepsi yenilince kilit açılır.
(function () {
  "use strict";
  var D = window.Dunya, W = 384;

  var LISTE = [
    {
      no: 1, ad: "DARK STREETS", yer: "NEW HAVEN CITY - 2:00 AM", uzunluk: 2560, sure: 240,
      hikaye: [
        "NEW HAVEN CITY. 2:00 AM.",
        "THE BLACK COBRA GANG RULES THESE STREETS.",
        "TONIGHT THEY BURNED DOWN THE CARTER GYM.",
        "THE BROTHERS WANT THEIR STREETS BACK."
      ],
      dalgalar: [
        { kx: 170, d: [["rat", 1, 18, 0], ["rat", -1, 42, 0.8]] },
        { kx: 560, d: [["rat", 1, 12, 0, "bicak"], ["spike", 1, 46, 0.9], ["rat", -1, 30, 2.4]] },
        { kx: 980, d: [["brick", 1, 30, 0, "boru"], ["rat", -1, 14, 0.6], ["rat", 1, 50, 3]] },
        { kx: 1420, d: [["spike", 1, 18, 0], ["spike", -1, 46, 0.5, "zincir"], ["rat", 1, 34, 2.2], ["brick", -1, 26, 4]] },
        { kx: 2176, patron: "bruno", d: [["bruno", 1, 30, 0.4], ["rat", -1, 16, 1.2]] }
      ],
      // Kırılabilir nesneler [tür, x, z, içerik] ve yerdeki eşyalar [tür, x, z]
      nesneler: [
        ["cop", 150, 4, "burger"], ["kasa", 420, 6, "sopa"], ["kutu", 520, 3, "para"], ["varil", 760, 5], ["cop", 905, 3, "tavuk"],
        ["kasa", 1250, 8, "bicak"], ["kutu", 1335, 4, "para"], ["telefon", 1560, 1], ["cop", 1700, 3, "burger"], ["kasa", 2050, 6, "tavuk"],
        ["varil", 2290, 4], ["varil", 2500, 7, "tavuk"]
      ],
      esyalar: [["sopa", 1120, 40]],
      ofkeYardim: [["rat", 1, 12], ["rat", -1, 48]]
    }
  ];

  // Bir bölümün çalışan durumu
  function Bolum(no) {
    var b = LISTE[no - 1];
    this.veri = b; this.no = no; this.dalga = 0; this.aktif = false; this.bekleyen = []; this.t = 0;
    this.git = 0; this.patron = null; this.bitti = false;
    D.kam.kilit = b.dalgalar[0].kx;
  }
  Bolum.prototype.dusmanlar = function () { return D.varliklar.filter(function (v) { return v.takim === "dusman"; }); };

  Bolum.prototype.dogur = function (s) {
    var x = s[1] > 0 ? D.kam.x + W + 24 : D.kam.x - 24;
    var e = new Dusman(s[0], x, s[2], s[4]);
    D.varliklar.push(e);
    if (e.T.patron) { this.patron = e; if (window.Ses) Ses.cal("patron"); this.patronYazi = 2.4; }
    return e;
  };

  Bolum.prototype.guncelle = function (dt) {
    var b = this.veri, dl = b.dalgalar[this.dalga];
    this.t += dt;
    if (this.git > 0) this.git -= dt;
    if (this.patronYazi > 0) this.patronYazi -= dt;
    if (!dl) return;
    if (!this.aktif && D.kam.x >= dl.kx - 0.5) {
      this.aktif = true; this.dt = 0;
      this.bekleyen = dl.d.map(function (s) { return s.slice(); });
    }
    if (this.aktif) {
      this.dt += dt;
      for (var i = this.bekleyen.length - 1; i >= 0; i--) {
        if (this.dt >= this.bekleyen[i][3]) { this.dogur(this.bekleyen[i]); this.bekleyen.splice(i, 1); }
      }
      // Patron öfkelenince yardım çağırır
      if (this.patron && this.patron.ofkeYeni) {
        this.patron.ofkeYeni = false; var ben = this;
        (b.ofkeYardim || []).forEach(function (s) { ben.dogur(s); });
        this.patronYazi = 0; this.ofkeYazi = 1.6;
      }
      if (this.ofkeYazi > 0) this.ofkeYazi -= dt;
      if (!this.bekleyen.length && !this.dusmanlar().length) {
        this.aktif = false; this.dalga++;
        var sonraki = b.dalgalar[this.dalga];
        if (sonraki) { D.kam.kilit = sonraki.kx; this.git = 3; if (window.Ses) Ses.cal("sec"); }
        else { D.kam.kilit = D.uzunluk - W; this.bitti = true; }
      }
    }
  };

  window.Bolumler = { LISTE: LISTE, Bolum: Bolum };
})();
