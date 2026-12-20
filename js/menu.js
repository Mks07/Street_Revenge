// Menu: ana menü, karakter seçimi, zorluk, bölüm seçimi, ayarlar, kontroller, puan tablosu, isim girişi, konuşma ve jenerik ekranları.
// Oyun durumu bu ekranlardan birindeyse Oyun, Menu.EKRAN[durum].guncelle / ciz çağırır. Global: window.Menu
// oyun.js'den ÖNCE yüklenir; Oyun'a yalnız çalışırken (window.Oyun) erişir.
(function () {
  "use strict";
  var P = window.Piksel, Gi = window.Girdi, W = 384, H = 216;
  function ses(ad) { if (window.Ses) Ses.cal(ad); }
  function O() { return window.Oyun; }
  // Girdi: iki oyuncudan biri ya da belli oyuncu
  function bas(e, no) {
    if (no != null) return !!Gi.oyuncu(no)[e + "Bas"];
    return !!(Gi.oyuncu(0)[e + "Bas"] || Gi.oyuncu(1)[e + "Bas"]);
  }
  function onay(no) { return bas("a", no) || bas("baslat", no); }
  function geri(no) { return bas("b", no) || bas("dur", no); }
  function yanip(h) { return Math.floor(O().t * (h || 2.5)) % 2 === 0; }
  function karart(c, a) { P.kutu(c, 0, 0, W, H, "rgba(0,0,0," + a + ")"); }
  function baslik(c, m, y, renk) { P.yazi(c, m, W / 2, y || 14, renk || "#ffe14d", { olcek: 2, hiza: "orta", kenar: "#3a1a00" }); }
  function figur(c, x, y, gor, yon, anim, t, olcek, beyaz) {
    c.save(); c.translate(x, y); c.scale(olcek, olcek);
    Iskelet.ciz(c, 0, 0, yon, Iskelet.poz(anim, t, 1.6), gor, beyaz ? { beyaz: true } : null);
    c.restore();
  }
  // Başlık ekranının kayan sokağı (menülerin arkası)
  function arka(c, a) {
    var Oy = O();
    if (!Oy.baslikArka) Oy.baslikArka = Arka.olustur(1, 2560);
    Oy.baslikArka.ciz(c, (Oy.t * 12 + (Oy.menuT || 0) * 12) % 2000, Dunya.zaman, 0, 0);
    karart(c, a == null ? 0.7 : a);
  }
  // Dikey liste: seçili satır yanıp söner, ok işaretli
  function liste(c, satirlar, sec, y0, ara) {
    satirlar.forEach(function (s, i) {
      var y = y0 + i * (ara || 14), secili = i === sec, renk = s.kapali ? "#5d5878" : secili ? "#ffe14d" : "#c9c3e6";
      if (secili) { P.kutu(c, W / 2 - 92, y - 2, 184, 11, "rgba(255,225,77,0.12)"); if (yanip(4)) P.yazi(c, ">", W / 2 - 86, y, "#ffe14d"); }
      P.yazi(c, s.ad, W / 2, y, renk, { hiza: "orta", golge: "#000" });
      if (s.deger != null) P.yazi(c, s.deger, W / 2 + 84, y, secili ? "#ffffff" : "#9a94b8", { hiza: "sag", golge: "#000" });
    });
  }
  function yukariAsagi(sec, n) {
    if (bas("yukari")) { sec = (sec + n - 1) % n; ses("sec"); }
    if (bas("asagi")) { sec = (sec + 1) % n; ses("sec"); }
    return sec;
  }

  var M = { sec: 0, secim: null, EKRAN: {} };

  // ---------- Ana menü ----------
  function menuSatirlari() {
    var K = window.Kayit.veri, cv = window.Cevrimici, l;
    // Çevrim içi ev sahibi bağlıyken 2P uzaktadır: tek "başla" satırı ve ayrılma
    if (cv && cv.evBagli()) l = [{ ad: "START ONLINE GAME", f: function () { karakterAc({ iki: true, bolum: 1 }); } }];
    else l = [
      { ad: "1 PLAYER", f: function () { karakterAc({ iki: false, bolum: 1 }); } },
      { ad: "2 PLAYERS", f: function () { karakterAc({ iki: true, bolum: 1 }); } },
      { ad: "ONLINE", f: function () { M.online.sec = 0; gec("online"); } }
    ];
    if (K.devam) l.push({ ad: "CONTINUE  STAGE " + K.devam.no, f: function () { karakterAc({ iki: (K.devam.kar || []).length > 1, bolum: K.devam.no, karlar: K.devam.kar }); } });
    l.push({ ad: "STAGE SELECT", f: function () { M.bolumSec = Math.max(1, K.acik) - 1; gec("secim"); } });
    l.push({ ad: "TRAINING", f: function () { karakterAc({ iki: false, bolum: 1, egitim: true }); } });
    l.push({ ad: "RANKING", f: function () { M.skorDonus = "menu"; M.vurgu = -1; gec("skorlar"); } });
    l.push({ ad: "OPTIONS", f: function () { M.ayarSec = 0; M.sifirOnay = false; gec("ayarlar"); } });
    l.push({ ad: "CREDITS", f: function () { M.jenerikDonus = "menu"; jenerikAc(false); } });
    if (cv && cv.evBagli()) l.push({ ad: "LEAVE ONLINE", f: function () { cv.kapat(); M.sec = 0; } });
    return l;
  }
  function gec(d) { O().gec(d); }

  // Başlıktan menüye. iki: 2. oyuncu basmışsa imleç "2 PLAYERS" üstünde başlar
  M.ac = function (iki) { M.sec = iki ? 1 : 0; gec("menu"); };
  // Seçili ana menü satırının adı (test)
  M.secAd = function () { var l = menuSatirlari(); return l[M.sec] && l[M.sec].ad; };

  M.EKRAN.menu = {
    guncelle: function () {
      var l = menuSatirlari();
      M.sec = Math.min(M.sec, l.length - 1);
      M.sec = yukariAsagi(M.sec, l.length);
      if (O().t > 0.15 && onay()) { ses("onay"); l[M.sec].f(); }
      else if (O().t > 0.15 && geri()) { ses("sec"); gec("baslik"); }
    },
    ciz: function (c) {
      arka(c, 0.62);
      var deg = function (r) { return ["#fff6a8", "#ffe14d", "#ffc22e", "#ff9a1f", "#ff6a1a", "#e8401c", "#b82618"][r]; };
      P.yazi(c, "STREET REVENGE", W / 2, 14, deg, { olcek: 3, hiza: "orta", kenar: "#1a0606" });
      P.yazi(c, "RISE OF THE DRAGONS", W / 2, 40, "#7fe3ff", { hiza: "orta", golge: "#000" });
      var cv = window.Cevrimici;
      if (cv && cv.evBagli()) P.yazi(c, "ONLINE: 2P CONNECTED  PING " + cv.ping() + (cv.gecikme() ? "  DELAY " + cv.gecikme() : "") + " MS", W / 2, 52, "#9ef01a", { hiza: "orta", golge: "#000" });
      else if (cv && cv.rol() === "ev" && cv.durum() === "koptu") P.yazi(c, "ONLINE: 2P LEFT", W / 2, 52, "#ff6a6a", { hiza: "orta", golge: "#000" });
      liste(c, menuSatirlari(), M.sec, cv && cv.evBagli() ? 70 : 62, 14);
      var z = window.Kayit.zorluk().ad;
      P.yazi(c, "J / ENTER: SELECT   K / ESC: BACK   " + z, W / 2, 204, "#6d6880", { hiza: "orta", golge: "#000" });
    }
  };

  // ---------- Çevrim içi (js/cevrimici.js) ----------
  // Ev sahibi oyunu çalıştırır, katılan (misafir) onun ekranını görür ve 2P'yi oynar. Ayrıntı: docs/CEVRIMICI.md
  function Cv() { return window.Cevrimici; }
  var KOD_HARF = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  var HATA_YAZI = {
    "oda-yok": "ROOM NOT FOUND. CHECK THE CODE.", dolu: "THIS ROOM IS ALREADY FULL.", sure: "THE ROOM CLOSED (10 MINUTES).",
    baglanamadi: "COULD NOT CONNECT. THE NETWORK MAY BLOCK IT.", "cok-istek": "TOO MANY TRIES. WAIT A MINUTE.",
    "veritabani-yok": "ONLINE SERVER IS NOT READY.", baglanti: "CONNECTION LOST.", sessiz: "CONNECTION LOST.", kapandi: "THE OTHER PLAYER LEFT.",
    ayrildi: "THE OTHER PLAYER LEFT."
  };
  function hataYazi(h) { return HATA_YAZI[h] || "NETWORK ERROR. TRY AGAIN."; }
  M.online = { sec: 0, kod: [0, 0, 0, 0], i: 0, yazilan: [] };
  // Bilgisayarda kod harfleri klavyeden de yazılır (telefonda yukarı / aşağı)
  window.addEventListener("keydown", function (e) {
    var Oy = O();
    if (!Oy || Oy.durum !== "katil") return;
    if (/^Key[A-Z]$/.test(e.code) && KOD_HARF.indexOf(e.code.slice(3)) >= 0) M.online.yazilan.push(e.code.slice(3));
    else if (e.code === "Backspace") M.online.yazilan.push("<");
  });

  M.EKRAN.online = {
    guncelle: function () {
      var cv = Cv(), acik = cv && cv.kullanilabilir(), n = acik ? 3 : 1;
      M.online.sec = acik ? yukariAsagi(M.online.sec, n) : 0;
      if (O().t < 0.15) return;
      if (onay()) {
        ses("onay");
        var s = acik ? M.online.sec : 2;
        if (s === 0) { cv.evAc(); gec("oda"); }
        else if (s === 1) { M.online.kod = [0, 0, 0, 0]; M.online.i = 0; M.online.yazilan = []; gec("katil"); }
        else gec("menu");
      } else if (geri()) { ses("sec"); gec("menu"); }
    },
    ciz: function (c) {
      var cv = Cv(), acik = cv && cv.kullanilabilir();
      arka(c, 0.75);
      baslik(c, "ONLINE", 20);
      P.yazi(c, "PLAY WITH A FRIEND ON ANOTHER DEVICE", W / 2, 46, "#7fe3ff", { hiza: "orta", golge: "#000" });
      if (!acik) {
        P.yazi(c, "ONLINE WORKS ONLY FROM THE WEB LINK", W / 2, 84, "#ff9a80", { hiza: "orta", golge: "#000" });
        P.yazi(c, "(NOT WHEN THE FILE IS OPENED DIRECTLY)", W / 2, 98, "#9a94b8", { hiza: "orta", golge: "#000" });
        liste(c, [{ ad: "BACK" }], 0, 130, 15);
      } else {
        liste(c, [{ ad: "HOST GAME" }, { ad: "JOIN GAME" }, { ad: "BACK" }], M.online.sec, 80, 18);
        P.yazi(c, "HOST: YOU PLAY 1P AND GET A ROOM CODE.", W / 2, 150, "#9a94b8", { hiza: "orta", golge: "#000" });
        P.yazi(c, "JOIN: ENTER THE CODE AND PLAY 2P.", W / 2, 162, "#9a94b8", { hiza: "orta", golge: "#000" });
      }
      P.yazi(c, "J: SELECT   K: BACK", W / 2, 204, "#6d6880", { hiza: "orta", golge: "#000" });
    }
  };

  // Ev sahibi: oda kodu ve bekleme; 2P bağlanınca ana menü (2P her oyuna kendiliğinden katılır)
  M.EKRAN.oda = {
    guncelle: function () {
      var cv = Cv(), d = cv.durum();
      if (d === "bagli") { ses("baslat"); M.sec = 0; gec("menu"); return; }
      if (O().t > 0.3 && (geri(0) || ((d === "hata" || d === "koptu") && onay(0)))) { ses("sec"); cv.kapat(); gec("online"); }
    },
    ciz: function (c) {
      var cv = Cv(), b = cv.b, d = cv.durum();
      arka(c, 0.8);
      baslik(c, "HOST GAME", 20);
      if (d === "hazirlaniyor") P.yazi(c, "CREATING ROOM" + ".".repeat(1 + Math.floor(O().t * 3) % 3), W / 2, 96, "#c9c3e6", { hiza: "orta" });
      else if (d === "bekliyor" || d === "baglaniyor") {
        P.yazi(c, "ROOM CODE", W / 2, 50, "#c9c3e6", { hiza: "orta" });
        P.kutu(c, W / 2 - 70, 62, 140, 40, "rgba(0,0,0,0.5)");
        P.yazi(c, b.kod.split("").join(" "), W / 2, 70, "#ffe14d", { olcek: 4, hiza: "orta", kenar: "#3a1a00" });
        P.yazi(c, "TELL PLAYER 2 THIS CODE.", W / 2, 116, "#7fe3ff", { hiza: "orta", golge: "#000" });
        P.yazi(c, "THEY OPEN THE SAME LINK: ONLINE > JOIN GAME", W / 2, 128, "#9a94b8", { hiza: "orta", golge: "#000" });
        if (yanip()) P.yazi(c, d === "baglaniyor" ? "CONNECTING..." : "WAITING FOR PLAYER 2...", W / 2, 150, "#ffffff", { hiza: "orta", golge: "#000" });
        P.yazi(c, "KEEP THIS PAGE OPEN AND ON SCREEN WHILE YOU PLAY", W / 2, 176, "#ff9a80", { hiza: "orta", golge: "#000" });
      } else P.yazi(c, hataYazi(b && b.hata), W / 2, 96, "#ff6a6a", { hiza: "orta", golge: "#000" });
      P.yazi(c, d === "hata" || d === "koptu" ? "J: OK" : "K: CANCEL", W / 2, 204, "#6d6880", { hiza: "orta", golge: "#000" });
    }
  };

  // Katılan: 4 harfli kod
  M.EKRAN.katil = {
    guncelle: function () {
      var q = M.online, h = q.kod;
      if (O().t < 0.2) { q.yazilan = []; return; }
      if (q.yazilan.length) {
        // Klavyeden yazılan harf: aynı adımdaki oyun tuşu (J, K, A, D ...) sayılmaz
        q.yazilan.splice(0).forEach(function (x) {
          if (x === "<") { if (q.i > 0) q.i--; }
          else if (q.i < 4) { h[q.i] = KOD_HARF.indexOf(x); q.i++; }
        });
        ses("sec");
      } else {
        if (bas("yukari")) { h[q.i] = (h[q.i] + 1) % KOD_HARF.length; ses("sec"); }
        if (bas("asagi")) { h[q.i] = (h[q.i] + KOD_HARF.length - 1) % KOD_HARF.length; ses("sec"); }
        if (onay() || bas("sag")) { ses("onay"); q.i++; }
        else if (bas("sol") && q.i > 0) { q.i--; ses("sec"); }
        else if (geri()) { ses("sec"); if (q.i > 0) q.i--; else { gec("online"); return; } }
      }
      if (q.i >= 4) { q.i = 3; Cv().katilAc(h.map(function (k) { return KOD_HARF[k]; }).join("")); gec("baglan"); }
    },
    ciz: function (c) {
      var q = M.online;
      arka(c, 0.85);
      baslik(c, "JOIN GAME", 20);
      P.yazi(c, "ENTER THE ROOM CODE", W / 2, 52, "#c9c3e6", { hiza: "orta" });
      for (var i = 0; i < 4; i++) {
        var x = W / 2 - 45 + i * 30, aktif = i === q.i;
        P.kutu(c, x - 10, 72, 24, 30, aktif ? "rgba(255,225,77,0.2)" : "rgba(0,0,0,0.4)");
        if (i <= q.i) P.yazi(c, KOD_HARF[q.kod[i]], x + 2, 77, aktif ? "#ffe14d" : "#ffffff", { olcek: 3, hiza: "orta" });
        else P.kutu(c, x - 4, 96, 12, 2, "#c9c3e6");  // henüz yazılmamış harf
        if (aktif && yanip(4)) for (var u = 0; u < 3; u++) { P.kutu(c, x + 1 - u, 64 + u, 1 + u * 2, 1, "#ffe14d"); P.kutu(c, x + 1 - u, 110 - u, 1 + u * 2, 1, "#ffe14d"); }
      }
      P.yazi(c, "TYPE THE LETTERS, OR UP / DOWN AND J", W / 2, 128, "#9a94b8", { hiza: "orta", golge: "#000" });
      P.yazi(c, "YOU PLAY 2P. THE HOST'S SCREEN COMES TO YOU.", W / 2, 150, "#7fe3ff", { hiza: "orta", golge: "#000" });
      P.yazi(c, "J: NEXT   K: BACK", W / 2, 204, "#6d6880", { hiza: "orta", golge: "#000" });
    }
  };

  // Katılan: bağlanıyor; bağlanınca oyunu izle ve oyna
  M.EKRAN.baglan = {
    guncelle: function () {
      var cv = Cv(), d = cv.durum();
      if (d === "bagli") { ses("baslat"); gec("misafir"); return; }
      if (O().t > 0.3 && (geri() || ((d === "hata" || d === "koptu") && onay()))) { ses("sec"); cv.kapat(); M.online.i = 0; gec("katil"); }
    },
    ciz: function (c) {
      var cv = Cv(), d = cv.durum(), b = cv.b;
      arka(c, 0.85);
      baslik(c, "JOIN GAME", 20);
      P.yazi(c, "ROOM " + (b && b.kod || ""), W / 2, 56, "#ffe14d", { olcek: 2, hiza: "orta", kenar: "#000" });
      if (d === "hata" || d === "koptu") P.yazi(c, hataYazi(b && b.hata), W / 2, 100, "#ff6a6a", { hiza: "orta", golge: "#000" });
      else P.yazi(c, "CONNECTING" + ".".repeat(1 + Math.floor(O().t * 3) % 3), W / 2, 100, "#c9c3e6", { hiza: "orta" });
      P.yazi(c, d === "hata" || d === "koptu" ? "J: TRY AGAIN" : "K: CANCEL", W / 2, 204, "#6d6880", { hiza: "orta", golge: "#000" });
    }
  };

  // Katılan oyun sırasında: tuşlar gider, görüntü gelir. P'yi basılı tutmak (1,5 sn) çıkar.
  M.EKRAN.misafir = {
    guncelle: function (dt) {
      var cv = Cv(), d = cv.durum();
      cv.misafirAdim();
      var p = Gi.oyuncu(0).dur || Gi.oyuncu(1).dur;
      M.online.cikT = p ? (M.online.cikT || 0) + dt : 0;
      if (M.online.cikT > 1.5 || (d !== "bagli" && O().t > 0.3 && onay())) { M.online.cikT = 0; cv.kapat(); M.sec = 0; gec("menu"); }
    },
    ciz: function (c) {
      var cv = Cv(), d = cv.durum();
      if (!cv.misafirCiz(c)) { c.fillStyle = "#000"; c.fillRect(0, 0, W, H); if (d === "bagli") P.yazi(c, "WAITING FOR THE HOST'S SCREEN...", W / 2, 100, "#c9c3e6", { hiza: "orta" }); }
      if (d !== "bagli") {
        karart(c, 0.7);
        P.yazi(c, "CONNECTION LOST", W / 2, 80, "#ff6a6a", { olcek: 2, hiza: "orta", kenar: "#000" });
        P.yazi(c, hataYazi(cv.b && cv.b.hata), W / 2, 104, "#c9c3e6", { hiza: "orta", golge: "#000" });
        if (yanip()) P.yazi(c, "PRESS START", W / 2, 140, "#ffffff", { hiza: "orta", golge: "#000" });
      } else if (M.online.cikT > 0.15) {
        P.kutu(c, W / 2 - 60, 196, 120, 12, "rgba(0,0,0,0.7)");
        P.kutu(c, W / 2 - 58, 198, Math.round(116 * Math.min(1, M.online.cikT / 1.5)), 8, "#ff6a6a");
        P.yazi(c, "LEAVING...", W / 2, 186, "#ffffff", { hiza: "orta", golge: "#000" });
      }
    }
  };

  // ---------- Karakter seçimi ----------
  var KAR = ["alex", "daniel"];
  var BIO = {
    alex: ["THE OLDER BROTHER.", "A BOXER WITH FAST HANDS", "AND A COOL HEAD."],
    daniel: ["THE YOUNGER BROTHER.", "A KICKBOXER WHO", "NEVER STAYS DOWN."]
  };
  function karakterAc(o) {
    var karlar = o.karlar || [];
    // Çevrim içi ev sahibi bağlıyken 2P (uzaktaki oyuncu) her oyuna katılır
    if (window.Cevrimici && Cevrimici.evBagli() && !o.egitim) o.iki = true;
    M.secim = {
      iki: o.iki, bolum: o.bolum || 1, egitim: !!o.egitim,
      o: [{ var: true, imlec: KAR.indexOf(karlar[0] || "alex"), tamam: false },
          { var: !!o.iki, imlec: KAR.indexOf(karlar[1] || "daniel"), tamam: false }]
    };
    M.secim.o.forEach(function (s) { if (s.imlec < 0) s.imlec = 0; });
    gec("karakter");
  }
  M.karakterAc = karakterAc;
  M.EKRAN.karakter = {
    guncelle: function () {
      var s = M.secim, Oy = O();
      if (Oy.t < 0.15) return;
      for (var no = 0; no < 2; no++) {
        var q = s.o[no], obur = s.o[1 - no];
        if (!q.var) {
          // 2. oyuncu bu ekranda da katılabilir (alıştırmada tek kişi)
          if (no === 1 && !s.egitim && (bas("baslat", 1) || bas("a", 1))) { q.var = true; q.imlec = 1 - s.o[0].imlec; ses("baslat"); }
          continue;
        }
        if (!q.tamam) {
          if (bas("sol", no) || bas("sag", no)) { q.imlec = 1 - q.imlec; ses("sec"); }
          if (onay(no)) {
            if (obur.var && obur.tamam && obur.imlec === q.imlec) ses("blok"); // iki oyuncu aynı kardeşi seçemez
            else { q.tamam = true; ses("onay"); }
          } else if (geri(no)) {
            if (no === 1) { q.var = false; ses("sec"); }
            else { ses("sec"); gec("menu"); return; }
          }
        } else if (geri(no)) { q.tamam = false; ses("sec"); }
      }
      var hazir = s.o.every(function (q) { return !q.var || q.tamam; });
      if (hazir) {
        if (s.egitim) M.baslat();
        else { M.zorSec = window.Kayit.veri.ayar.zorluk; gec("zorluk"); }
      }
    },
    ciz: function (c) {
      var s = M.secim, Oy = O();
      arka(c, 0.75);
      baslik(c, s.egitim ? "TRAINING" : "SELECT YOUR FIGHTER");
      KAR.forEach(function (k, i) {
        var x = i === 0 ? 100 : W - 100, kr = KARAKTERLER[k];
        var secen = s.o.filter(function (q) { return q.var && q.imlec === i; });
        P.kutu(c, x - 62, 40, 124, 138, secen.length ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.3)");
        var tamam = s.o.some(function (q) { return q.var && q.tamam && q.imlec === i; });
        figur(c, x, 150, kr.gor, i === 0 ? 1 : -1, tamam ? "zafer" : "durus", Oy.t + i * 0.4, 1.8);
        P.yazi(c, kr.isim, x, 154, "#ffffff", { olcek: 2, hiza: "orta", kenar: "#000" });
        BIO[k].forEach(function (b, j) { P.yazi(c, b, x, 172 + j * 9, "#9a94b8", { hiza: "orta", golge: "#000" }); });
        s.o.forEach(function (q, no) {
          if (!q.var || q.imlec !== i) return;
          var rk = no ? "#ff9a80" : "#7fd8ff", ox = x + (no ? 30 : -30) - (secen.length > 1 ? 0 : (no ? 30 : -30));
          if (secen.length === 1) ox = x;
          P.yazi(c, (no + 1) + "P" + (q.tamam ? " OK" : ""), ox, 44, rk, { hiza: "orta", kenar: "#000", olcek: q.tamam ? 1 : 1 });
          if (!q.tamam && yanip(4)) { P.yazi(c, "<", x - 58, 100, rk); P.yazi(c, ">", x + 52, 100, rk); }
        });
      });
      if (!s.o[1].var && !s.egitim && yanip()) P.yazi(c, "2P: PRESS NUM ENTER TO JOIN", W / 2, 34, "#ff9a80", { hiza: "orta", golge: "#000" });
      P.yazi(c, "LEFT / RIGHT: CHOOSE   J: OK   K: BACK", W / 2, 204, "#6d6880", { hiza: "orta", golge: "#000" });
    }
  };

  // ---------- Zorluk ----------
  var ZOR_ACIK = ["5 LIVES. ENEMIES HIT SOFTER.", "THE FIGHT AS IT WAS MEANT TO BE.", "ENEMIES HIT HARDER AND GANG UP."];
  M.EKRAN.zorluk = {
    guncelle: function () {
      if (O().t < 0.15) return;
      M.zorSec = yukariAsagi(M.zorSec, 3);
      if (onay()) { ses("onay"); window.Kayit.ayarla("zorluk", M.zorSec); M.baslat(); }
      else if (geri()) { ses("sec"); M.secim.o.forEach(function (q) { q.tamam = false; }); gec("karakter"); }
    },
    ciz: function (c) {
      arka(c, 0.75);
      baslik(c, "DIFFICULTY", 30);
      window.Kayit.ZORLUK.forEach(function (z, i) {
        var y = 66 + i * 38, sec = i === M.zorSec, rk = ["#9ef01a", "#ffe14d", "#ff5252"][i];
        P.kutu(c, W / 2 - 110, y - 5, 220, 32, sec ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.3)");
        if (sec) P.kutu(c, W / 2 - 110, y - 5, 2, 32, rk);
        P.yazi(c, z.ad, W / 2 - 98, y, sec ? rk : "#8a84a8", { olcek: 2, golge: "#000" });
        P.yazi(c, ZOR_ACIK[i], W / 2 - 98, y + 18, sec ? "#e8e4f4" : "#6d6880", { golge: "#000" });
      });
      P.yazi(c, "UP / DOWN: CHOOSE   J: START   K: BACK", W / 2, 204, "#6d6880", { hiza: "orta", golge: "#000" });
    }
  };

  // Seçimlerle oyunu başlat
  M.baslat = function () {
    var s = M.secim, karlar = s.o.filter(function (q) { return q.var; }).map(function (q) { return KAR[q.imlec]; });
    var Oy = O();
    if (s.egitim) { Oy.egitimBaslat(karlar[0]); return; }
    Oy.yeniOyun(s.bolum, karlar);
    gec("hikaye");
  };

  // ---------- Bölüm seçimi ----------
  M.EKRAN.secim = {
    guncelle: function () {
      if (O().t < 0.15) return;
      var s = M.bolumSec || 0, acik = window.Kayit.veri.acik;
      if (bas("sag")) { s = (s + 1) % 8; ses("sec"); }
      if (bas("sol")) { s = (s + 7) % 8; ses("sec"); }
      if (bas("asagi") || bas("yukari")) { s = (s + 4) % 8; ses("sec"); }
      M.bolumSec = s;
      if (onay()) { if (s + 1 <= acik) { ses("onay"); karakterAc({ iki: false, bolum: s + 1 }); } else ses("blok"); }
      else if (geri()) { ses("sec"); gec("menu"); }
    },
    ciz: function (c) {
      arka(c, 0.75);
      baslik(c, "STAGE SELECT");
      var acik = window.Kayit.veri.acik;
      Bolumler.LISTE.forEach(function (v, i) {
        var x = 14 + (i % 4) * 90, y = 40 + Math.floor(i / 4) * 78, kilit = v.no > acik, sec = i === M.bolumSec;
        P.kutu(c, x - 1, y - 1, 86, 72, sec ? "#ffe14d" : "#2a2440");
        P.kutu(c, x, y, 84, 70, kilit ? "#120e1c" : "#1e1830");
        if (!kilit && window.Arka) {
          // Küçük önizleme: bölümün ilk sahnesi, şerit halinde
          if (!M.onizle) M.onizle = {};
          var on = M.onizle[v.no];
          if (!on) {
            var t = P.tuval(W, H), ar = Arka.olustur(v.kisimlar[0].arka, v.kisimlar[0].uzunluk);
            ar.ciz(t.ctx, 300, 0, 0, 0, { akis: 0, dikey: 0, sallanma: 0, isik: 1, ruzgar: 0 });
            on = M.onizle[v.no] = t.tuval;
          }
          c.drawImage(on, 0, 30, W, 150, x + 2, y + 2, 80, 32);
        }
        P.yazi(c, "STAGE " + v.no, x + 42, y + 38, kilit ? "#5d5878" : "#ffe14d", { hiza: "orta" });
        P.yazi(c, kilit ? "LOCKED" : v.ad, x + 42, y + 50, kilit ? "#5d5878" : "#e8e4f4", { hiza: "orta" });
        if (kilit) { P.kutu(c, x + 38, y + 9, 2, 7, "#5d5878"); P.kutu(c, x + 44, y + 9, 2, 7, "#5d5878"); P.kutu(c, x + 38, y + 8, 8, 2, "#5d5878"); P.kutu(c, x + 35, y + 15, 14, 11, "#5d5878"); P.kutu(c, x + 41, y + 19, 2, 3, "#120e1c"); }
      });
      P.yazi(c, "CLEAR A STAGE TO UNLOCK THE NEXT ONE", W / 2, 196, "#9a94b8", { hiza: "orta", golge: "#000" });
      P.yazi(c, "ARROWS: CHOOSE   J: OK   K: BACK", W / 2, 206, "#6d6880", { hiza: "orta", golge: "#000" });
    }
  };

  // ---------- Ayarlar ----------
  function ayarSatirlari() {
    var a = window.Kayit.veri.ayar, Mz = window.Muzik;
    return [
      { ad: "DIFFICULTY", deger: window.Kayit.ZORLUK[a.zorluk].ad, d: function (y) { window.Kayit.ayarla("zorluk", (a.zorluk + y + 3) % 3); } },
      { ad: "MUSIC VOLUME", deger: Mz && !Mz.acik() ? "OFF (M)" : a.muzik, d: function (y) { window.Kayit.ayarla("muzik", Math.max(0, Math.min(10, a.muzik + y))); } },
      { ad: "SOUND VOLUME", deger: a.efekt, d: function (y) { window.Kayit.ayarla("efekt", Math.max(0, Math.min(10, a.efekt + y))); ses("vur"); } },
      { ad: "BLOOD", deger: a.kan ? "ON" : "OFF", d: function () { window.Kayit.ayarla("kan", !a.kan); } },
      { ad: "CONTROLS", f: function () { gec("kontroller"); } },
      { ad: M.sifirOnay ? "PRESS AGAIN TO ERASE!" : "ERASE SAVE DATA", f: function () {
        if (!M.sifirOnay) { M.sifirOnay = true; ses("blok"); return; }
        window.Kayit.sifirla(); M.sifirOnay = false; ses("ko");
      } },
      { ad: "BACK", f: function () { gec("menu"); } }
    ];
  }
  M.EKRAN.ayarlar = {
    guncelle: function () {
      if (O().t < 0.15) return;
      var l = ayarSatirlari(), onceki = M.ayarSec;
      M.ayarSec = yukariAsagi(M.ayarSec || 0, l.length);
      if (M.ayarSec !== onceki) M.sifirOnay = false;
      var s = l[M.ayarSec];
      if (s.d && (bas("sol") || bas("sag"))) { s.d(bas("sag") ? 1 : -1); ses("sec"); }
      else if (onay()) { if (s.f) { ses("onay"); s.f(); } else if (s.d) { s.d(1); ses("sec"); } }
      else if (geri()) { ses("sec"); gec("menu"); }
    },
    ciz: function (c) {
      arka(c, 0.78);
      baslik(c, "OPTIONS", 22);
      liste(c, ayarSatirlari(), M.ayarSec || 0, 60, 18);
      P.yazi(c, "LEFT / RIGHT: CHANGE   J: OK   K: BACK", W / 2, 204, "#6d6880", { hiza: "orta", golge: "#000" });
    }
  };

  // ---------- Kontroller ----------
  var KONTROL = [
    ["", "1P", "2P"], ["MOVE", "W A S D", "ARROWS"], ["PUNCH", "J", "NUM 1"], ["KICK", "K", "NUM 2"], ["JUMP", "L", "NUM 3"],
    ["SPECIAL", "J + K", "NUM 1 + 2"], ["START / JOIN", "ENTER", "NUM ENTER"], ["PAUSE", "P / ESC", ""], ["MUSIC ON/OFF", "M", ""]
  ];
  var IPUCU = ["DOUBLE TAP A DIRECTION TO RUN.", "PUNCH, PUNCH, KICK  /  PUNCH x3, KICK: COMBOS.", "BACK + ATTACK HITS THE ENEMY BEHIND YOU.",
    "WALK INTO A DAZED ENEMY TO GRAB: J KNEE, K THROW.", "PICK UP WEAPONS AND FOOD WITH J. K THROWS THE WEAPON.", "GAMEPADS WORK TOO: PAD 1 FOR 1P, PAD 2 FOR 2P."];
  M.EKRAN.kontroller = {
    guncelle: function () { if (O().t > 0.15 && (onay() || geri())) { ses("sec"); gec("ayarlar"); } },
    ciz: function (c) {
      arka(c, 0.85);
      baslik(c, "CONTROLS", 10);
      KONTROL.forEach(function (r, i) {
        var y = 34 + i * 11, rk = i === 0 ? "#ffe14d" : "#e8e4f4";
        P.yazi(c, r[0], 40, y, i === 0 ? rk : "#9a94b8", { golge: "#000" });
        P.yazi(c, r[1], 210, y, i === 0 ? "#7fd8ff" : rk, { hiza: "orta", golge: "#000" });
        P.yazi(c, r[2], 310, y, i === 0 ? "#ff9a80" : rk, { hiza: "orta", golge: "#000" });
      });
      IPUCU.forEach(function (s, i) { P.yazi(c, s, W / 2, 140 + i * 10, "#c9c3e6", { hiza: "orta", golge: "#000" }); });
      P.yazi(c, "J / K: BACK", W / 2, 206, "#6d6880", { hiza: "orta", golge: "#000" });
    }
  };

  // ---------- Puan tablosu ----------
  M.EKRAN.skorlar = {
    guncelle: function () {
      var Oy = O();
      if (Oy.t > 0.3 && (onay() || geri())) { ses("sec"); gec(M.skorDonus || "baslik"); }
      else if (Oy.t > 12 && M.skorDonus === "baslik") gec("baslik");
    },
    ciz: function (c) {
      arka(c, 0.8);
      baslik(c, "RANKING", 14);
      P.yazi(c, "RANK  NAME     SCORE   STAGE", W / 2, 40, "#7fe3ff", { hiza: "orta" });
      window.Kayit.veri.skorlar.forEach(function (s, i) {
        var y = 56 + i * 16, vur = i === M.vurgu, rk = vur ? (yanip(5) ? "#ffffff" : "#ffe14d") : i === 0 ? "#ffe14d" : "#e8e4f4";
        if (vur) P.kutu(c, 70, y - 3, 244, 13, "rgba(255,225,77,0.15)");
        var sira = ["1ST", "2ND", "3RD", "4TH", "5TH", "6TH", "7TH", "8TH"][i];
        P.yazi(c, sira, 84, y, rk, { golge: "#000" });
        P.yazi(c, s.ad, 136, y, rk, { golge: "#000" });
        P.yazi(c, String(s.puan), 250, y, rk, { hiza: "sag", golge: "#000" });
        P.yazi(c, s.bolum >= 9 ? "ALL" : String(s.bolum), 296, y, rk, { hiza: "orta", golge: "#000" });
      });
      P.yazi(c, "J / K: BACK", W / 2, 204, "#6d6880", { hiza: "orta", golge: "#000" });
    }
  };

  // ---------- İsim girişi (puan tablosuna giren oyuncular sırayla) ----------
  var HARF = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.!- ";
  // Oyun sonunda çağrılır: tabloya giren oyuncu varsa isim girişi, yoksa puan tablosu; ardından başlık
  M.oyunSonu = function (bolum) {
    var Oy = O();
    M.isimSira = Oy.oyuncular.slice().sort(function (a, b) { return b.puan - a.puan; })
      .filter(function (p) { return window.Kayit.sira(p.puan) >= 0; })
      .map(function (p) { return { no: p.no, puan: p.puan, bolum: bolum, ad: [0, 0, 0], i: 0 }; });
    M.skorDonus = "baslik"; M.vurgu = -1;
    gec(M.isimSira.length ? "isim" : "skorlar");
  };
  M.EKRAN.isim = {
    guncelle: function () {
      var q = M.isimSira[0], Oy = O();
      if (!q || Oy.t < 0.3) return;
      var no = q.no, h = q.ad;
      if (bas("yukari", no)) { h[q.i] = (h[q.i] + 1) % HARF.length; ses("sec"); }
      if (bas("asagi", no)) { h[q.i] = (h[q.i] + HARF.length - 1) % HARF.length; ses("sec"); }
      if (onay(no) || bas("sag", no)) {
        ses("onay"); q.i++;
        if (q.i >= 3) {
          var ad = h.map(function (k) { return HARF[k]; }).join("").replace(/ +$/, "") || "???";
          M.vurgu = window.Kayit.skorEkle(ad, q.puan, q.bolum);
          M.isimSira.shift();
          if (!M.isimSira.length) gec("skorlar"); else Oy.t = 0;
        }
      } else if ((geri(no) || bas("sol", no)) && q.i > 0) { q.i--; ses("sec"); }
    },
    ciz: function (c) {
      var q = M.isimSira[0];
      arka(c, 0.85);
      baslik(c, "NEW HIGH SCORE!", 26);
      if (!q) return;
      var rk = q.no ? "#ff9a80" : "#7fd8ff";
      P.yazi(c, (q.no + 1) + "P  " + q.puan, W / 2, 58, rk, { olcek: 2, hiza: "orta", kenar: "#000" });
      P.yazi(c, "ENTER YOUR NAME", W / 2, 86, "#c9c3e6", { hiza: "orta" });
      for (var i = 0; i < 3; i++) {
        var x = W / 2 - 36 + i * 28, aktif = i === q.i;
        P.kutu(c, x - 9, 102, 22, 28, aktif ? "rgba(255,225,77,0.2)" : "rgba(0,0,0,0.4)");
        P.yazi(c, HARF[q.ad[i]] === " " ? "_" : HARF[q.ad[i]], x + 2, 106, aktif ? "#ffe14d" : "#ffffff", { olcek: 3, hiza: "orta" });
        if (aktif && yanip(4)) for (var u = 0; u < 3; u++) { P.kutu(c, x + 1 - u, 94 + u, 1 + u * 2, 1, "#ffe14d"); P.kutu(c, x + 1 - u, 138 - u, 1 + u * 2, 1, "#ffe14d"); }
      }
      P.yazi(c, "UP / DOWN: LETTER   J: NEXT   K: BACK", W / 2, 204, "#6d6880", { hiza: "orta", golge: "#000" });
    }
  };

  // ---------- Konuşma (bölüm başı ve final) ----------
  M.EKRAN.konusma = {
    guncelle: function (dt) {
      var Oy = O();
      Dunya.zaman += dt;
      var r = window.Konusma.guncelle(dt, Oy.t > 0.25 && (bas("a") || bas("zipla")), Oy.t > 0.25 && bas("baslat"));
      if (r === "bitti") gec(M.konusmaSonra || "oyna");
    },
    ciz: function (c) {
      var Oy = O();
      if (Oy.bolum) Oy.sahneCiz(c, true);
      karart(c, 0.35);
      window.Konusma.ciz(c);
    }
  };

  // ---------- Jenerik: oyuncular geçidi ve emeği geçenler ----------
  var KADRO = ["alex", "daniel", "rat", "spike", "brick", "slick", "flea", "guard", "octo", "ghost", "bottle", "whip",
    "bruno", "razor", "ironjack", "viper", "brutus", "shadow", "twinA", "twinB", "kane"];
  var EMEK = [
    ["STREET REVENGE", "RISE OF THE DRAGONS"], ["", ""],
    ["GAME DESIGN", "NEON FIST GAMES"], ["PROGRAMMING", "NEON FIST GAMES"], ["PIXEL ART", "DRAWN IN CODE, PIXEL BY PIXEL"],
    ["MUSIC AND SOUND", "SYNTHESIZED LIVE IN YOUR BROWSER"], ["STAGES", "NEW HAVEN CITY"], ["", ""],
    ["SPECIAL THANKS", "EVERYONE WHO PLAYED"], ["", "THE ARCADES OF THE 80S AND 90S"], ["", ""],
    ["", "THANK YOU FOR PLAYING!"]
  ];
  function jenerikAc(sonSonu) { M.jenerikSon = sonSonu; M.jY = 0; gec("jenerik"); }
  M.jenerikAc = jenerikAc;
  function jenerikUzun() { return KADRO.length * 44 + EMEK.length * 24 + 260; }
  M.EKRAN.jenerik = {
    guncelle: function (dt) {
      var Oy = O();
      Dunya.zaman += dt;
      M.jY += dt * (Gi.oyuncu(0).a || Gi.oyuncu(1).a ? 90 : 26);
      if ((Oy.t > 0.5 && bas("baslat")) || M.jY > jenerikUzun()) {
        if (M.jenerikSon) M.oyunSonu(9);
        else gec(M.jenerikDonus || "menu");
      }
    },
    ciz: function (c) {
      var Oy = O(), y0 = H + 10 - M.jY;
      if (!Oy.baslikArka) Oy.baslikArka = Arka.olustur(1, 2560);
      Oy.baslikArka.ciz(c, (Oy.t * 6) % 2000, Dunya.zaman, 0, 0);
      karart(c, 0.82);
      P.yazi(c, "THE CAST", W / 2, y0, "#ffe14d", { olcek: 2, hiza: "orta", kenar: "#3a1a00" });
      KADRO.forEach(function (k, i) {
        var y = y0 + 60 + i * 44, t = Dusman.TIP[k], kr = KARAKTERLER[k], gor = kr ? kr.gor : t.gor, ad = kr ? kr.isim + " CARTER" : t.isim;
        if (y < -10 || y > H + 50) return;
        var sol = i % 2 === 0, fx = sol ? 110 : W - 110, ol = t && t.olcek ? t.olcek : 1;
        figur(c, fx, y + 4, gor, sol ? 1 : -1, "yuru", Oy.t + i * 0.3, 0.8 / Math.max(1, ol * 0.75));
        P.yazi(c, ad, sol ? 150 : W - 150, y - 22, kr ? "#7fd8ff" : t.patron ? "#ff6a6a" : "#e8e4f4", { hiza: sol ? null : "sag", golge: "#000" });
        if (t && t.unvan) P.yazi(c, t.unvan, sol ? 150 : W - 150, y - 12, "#9a94b8", { hiza: sol ? null : "sag", golge: "#000" });
      });
      var y1 = y0 + 60 + KADRO.length * 44 + 20;
      EMEK.forEach(function (e, i) {
        var y = y1 + i * 24;
        if (y < -10 || y > H + 10) return;
        if (i === 0) { P.yazi(c, e[0], W / 2, y, "#ff6a1a", { olcek: 2, hiza: "orta", kenar: "#1a0606" }); P.yazi(c, e[1], W / 2, y + 16, "#7fe3ff", { hiza: "orta" }); return; }
        if (e[0]) P.yazi(c, e[0], W / 2, y, "#9a94b8", { hiza: "orta" });
        if (e[1]) P.yazi(c, e[1], W / 2, y + 10, "#ffffff", { hiza: "orta" });
      });
      P.kutu(c, 0, H - 13, W, 13, "rgba(0,0,0,0.85)");
      P.yazi(c, "HOLD J: FASTER   ENTER: SKIP", W - 4, 206, "#5d5878", { hiza: "sag" });
    }
  };

  window.Menu = M;
})();
