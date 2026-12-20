// Oyun: durum makinesi (logo, başlık, bölüm girişi, oyun, duraklat, devam, oyun sonu, bölüm sonu, demo sonu) ve çizim sırası. Global: window.Oyun
(function () {
  "use strict";
  var P = window.Piksel, D = window.Dunya, Gi = window.Girdi, W = 384, H = 216;
  function ses(ad) { if (window.Ses) window.Ses.cal(ad); }

  var O = {
    durum: "logo", t: 0, oyuncular: [], bolum: null, arka: null, sure: 0, sonuc: null, devamSay: 9, kayip: 0,
    baslikArka: null
  };

  function bas(e) { var a = Gi.oyuncu(0), b = Gi.oyuncu(1); return a[e + "Bas"] || b[e + "Bas"]; }
  function onay() { return bas("baslat") || bas("a"); }

  // Telefonda dokunmatik düğmeler: oyunda ve menülerde görünür
  var DOKUNMA_DURUM = { oyna: 1, duraklat: 1, menu: 1, karakter: 1, zorluk: 1, secim: 1, ayarlar: 1, kontroller: 1, skorlar: 1, isim: 1, konusma: 1, online: 1, oda: 1, katil: 1, baglan: 1, misafir: 1 };
  function gec(d) {
    O.durum = d; O.t = 0; O.durakSec = 0;
    if (window.Dokunma) Dokunma.goster(!!DOKUNMA_DURUM[d]);
  }

  // ---------- Bölüm kurulumu ----------
  O.bolumBaslat = function (no, oyuncular) {
    var v = Bolumler.LISTE[no - 1];
    O.bolum = new Bolumler.Bolum(no);
    // Süre zorluğa göre (HARD: düşman canı fazla, süre biraz uzun)
    O.sure = Math.round(v.sure * (window.Kayit && !O.egitim ? Kayit.zorluk().sure || 1 : 1)); O.kayip = 0; O.koYazi = 0; O.bolumSaat = 0; O.zafer = false; O.bitisT = 0; O.perde = 0;
    O.oyuncular = oyuncular;
    oyunculariYerlestir();
  };
  // Kısım başında oyuncular solda, güvenli zeminde
  function oyunculariYerlestir() {
    O.oyuncular.forEach(function (o, i) {
      if (o.hak <= 0) return;
      o.x = 70 + i * 30; o.z = 24 + i * 18; o.y = 0; o.vx = o.vy = o.vz = 0; o.yon = 1; o.yok = false; o.gizli = false; o.dustu = false;
      o.zemin = 0; o.silah = null; o.tasinan = null; o.tutan = null; o.tutulan = null;
      if (window.Arazi) for (var dz = 0; dz < 58 && Arazi.zemin(o.x, o.z) !== 0; dz += 6) o.z = (24 + dz) % 58;
      o.durumAyarla("bekle", "durus", 1.6);
      D.varliklar.push(o);
    });
  }
  // Yeniden doğma yeri: kameranın solunda düz ve güvenli zemin
  function guvenliYer(o) {
    o.x = D.kam.x + 80; o.z = 30;
    if (!window.Arazi) return;
    for (var dx = 0; dx < 260; dx += 10) for (var z = 10; z < 58; z += 8) if (Arazi.zemin(D.kam.x + 60 + dx, z) === 0) { o.x = D.kam.x + 60 + dx; o.z = z; return; }
  }
  // iki: true (2. oyuncu DANIEL olarak da oyunda) ya da karakter dizisi (["daniel"], ["alex", "daniel"] ...)
  // Başlangıç hakkı zorluktan (Kayit) gelir
  O.yeniOyun = function (no, iki) {
    var karlar = Array.isArray(iki) ? iki : iki ? ["alex", "daniel"] : ["alex"];
    var hak = window.Kayit ? Kayit.zorluk().hak : 3;
    if (window.Kayit) Kayit.uygula();
    O.egitim = false;
    O.bolumBaslat(no || 1, karlar.map(function (k, i) { var o = new Oyuncu(i, k); o.hak = hak; return o; }));
  };
  // Alıştırma odası: 1. bölüm sokağı, süre ve dalga yok, can tükenmez; ENTER sıradaki rakibi getirir
  var EGITIM = ["rat", "spike", "brick", "guard", "flea", "slick", "whip", "bottle", "octo", "ghost"];
  O.egitimBaslat = function (kar) {
    if (window.Kayit) Kayit.uygula();
    O.bolumBaslat(1, [new Oyuncu(0, kar || "alex")]);
    O.egitim = true; O.egitimNo = 0;
    var b = O.bolum; b.dalga = 99; b.k = Object.assign({}, b.k, { dalgalar: [] });
    D.kam.kilit = 0; D.nesneler = []; D.esyalar = [];
    if (window.Esyalar) { Esyalar.birak("sopa", 150, 10); Esyalar.birak("boru", 210, 50); Esyalar.birak("bicak", 300, 14); }
    egitimRakip();
    gec("oyna");
  };
  function egitimRakip() {
    D.varliklar.filter(function (v) { return v.takim === "dusman"; }).forEach(function (v) { v.sil = true; });
    D.varliklar = D.varliklar.filter(function (v) { return !v.sil; });
    var e = new Dusman(EGITIM[O.egitimNo % EGITIM.length], D.kam.x + W - 60, 30); e.niyet = "cevre";
    D.varliklar.push(e);
  }
  // Oyun sırasında katılma: 2. oyuncu START (ya da saldırı) tuşuna basınca girer;
  // hakkı biten oyuncu da öteki oyundayken START ile 3 hakla yeniden girer (puanı sıfırlanır)
  function katil() {
    for (var no = 0; no < 2; no++) {
      var g = Gi.oyuncu(no), o = O.oyuncular.filter(function (p) { return p.no === no; })[0];
      if (o && !o.yok) continue;
      if (!(g.baslatBas || (no === 1 && !o && g.aBas))) continue;
      if (!O.oyuncular.some(function (p) { return !p.yok; }) || O.egitim) continue;
      // Yeni katılan, oyundaki kardeşin öteki olur
      if (!o) { var ob = O.oyuncular[0], kar = ob && ob.kar === "daniel" ? "alex" : "daniel"; o = new Oyuncu(no, kar); O.oyuncular.push(o); O.oyuncular.sort(function (a, b) { return a.no - b.no; }); }
      o.yok = false; o.hak = window.Kayit ? Kayit.zorluk().hak : 3; o.puan = 0; guvenliYer(o); o.canlan(); o.dokunulmaz = 1.5;
      if (D.varliklar.indexOf(o) < 0) D.varliklar.push(o);
      D.puanYazi(o.x, o.z, 64, (no + 1) + "P JOIN!", no === 0 ? "#4fc3ff" : "#ff7a59");
      ses("baslat");
    }
  }
  O.katil = katil;
  function oyuncuKarlari() { return O.oyuncular.map(function (p) { return p.kar; }); }

  // ---------- Güncelleme ----------
  function oynaGuncelle(dt) {
    if (bas("dur")) { gec("duraklat"); ses("sec"); return; }
    // Alıştırma: ENTER sıradaki rakip, can tükenmez, süre işlemez
    if (O.egitim) {
      if (Gi.oyuncu(0).baslatBas) { O.egitimNo++; egitimRakip(); ses("sec"); }
      else if (!D.varliklar.some(function (v) { return v.takim === "dusman"; })) egitimRakip();
      O.oyuncular.forEach(function (o) { if (o.can < o.canMaks * 0.35 && !o.oldu()) o.can = o.canMaks; o.hak = 9; });
      O.sure = 99;
    }
    // Kısım geçişi: perde kararır, sonraki kısım kurulur, perde açılır
    if (O.gecis) {
      O.gecis += dt;
      if (O.gecis > 0.6 && !O.gecisKuruldu) { O.gecisKuruldu = true; O.bolum.kisimKur(O.bolum.kisimNo + 1); oyunculariYerlestir(); }
      O.perde = O.gecis < 0.6 ? O.gecis / 0.6 : Math.max(0, 1 - (O.gecis - 0.6) / 0.5);
      if (O.gecis > 1.1) { O.gecis = 0; O.perde = 0; }
      return;
    }
    // Patron yenilince kısa ağır çekim (yalnız oyun adımı yavaşlar)
    if (D.yavas > 0) { D.yavas -= dt; dt *= 0.3; }
    if (O.koYazi > 0) O.koYazi -= dt / (D.yavas > 0 ? 0.3 : 1);
    if (window.Hava) Hava.guncelle(dt);
    if (D.durak > 0) { D.durak--; O.oyuncular.forEach(function (o) { o.tamponla(); }); D.parcaGuncelle(dt * 0.25); D.kamera(0, O.oyuncular); return; }
    katil();
    O.bolumSaat += dt;
    O.oyuncular.forEach(function (o) { o.kontrol(dt); });
    D.varliklar.forEach(function (v) { if (v.takim === "dusman") v.kontrol(dt, O.oyuncular); });
    D.varliklar.forEach(function (v) { if (!v.yok) v.guncelle(dt); });
    D.varliklar = D.varliklar.filter(function (v) { return !v.sil; });
    var k = D.kam.x;
    D.varliklar.forEach(function (v) {
      if (v.takim === "oyuncu") v.x = Math.max(k + 10, Math.min(k + W - 10, v.x));
      else if (v.niyet !== "giris") v.x = Math.max(k + 6, Math.min(k + W - 6, v.x));
    });
    O.bolum.guncelle(dt);
    if (window.Esyalar) Esyalar.guncelle(dt);
    if (window.Arazi) Arazi.guncelle(dt);
    D.kamera(dt, O.oyuncular);
    D.parcaGuncelle(dt);

    // Süre
    O.sure -= dt;
    if (O.sure <= 0) {
      O.sure = 99;
      O.oyuncular.forEach(function (o) { if (!o.yok && !o.oldu()) { o.can = 0; o.dus(-o.yon, 1); } });
    }
    // Ölüm, hak, devam
    O.oyuncular.forEach(function (o) {
      if (!o.yok && o.durum === "olu" && o.t > 1.4) {
        o.hak--; O.kayip++;
        if (o.hak > 0) { guvenliYer(o); o.canlan(); }
        else { o.yok = true; D.varliklar = D.varliklar.filter(function (v) { return v !== o; }); }
      }
    });
    if (O.oyuncular.every(function (o) { return o.yok; })) { gec("devam"); O.devamSay = 9.99; ses("bitti"); return; }
    // Kısım sonu: oyuncu sağ kenara varınca sonraki kısım
    if (O.bolum.kisimSonu && O.oyuncular.some(function (o) { return !o.yok && o.x > D.uzunluk - 28; })) { O.bolum.kisimSonu = false; O.gecis = 0.0001; O.gecisKuruldu = false; ses("onay"); return; }
    // Bölüm sonu
    if (O.bolum.bitti && !D.varliklar.some(function (v) { return v.takim === "dusman"; })) {
      O.bitisT = (O.bitisT || 0) + dt;
      if (O.bitisT > 0.6 && !O.zafer) {
        O.zafer = true; ses("kazan");
        O.oyuncular.forEach(function (o) { if (!o.yok) { o.vx = o.vz = 0; o.durumAyarla("zafer", "zafer"); } });
      }
      if (O.bitisT > 2.6) sonucHazirla();
    }
  }

  function sonucHazirla() {
    var o = O.oyuncular[0], sureBonus = Math.floor(O.sure) * 50, canBonus = O.oyuncular.reduce(function (s, p) { return s + (p.yok ? 0 : p.can * 20); }, 0);
    var not = O.kayip === 0 && O.bolumSaat < 150 ? "S" : O.kayip === 0 ? "A" : O.kayip === 1 ? "B" : "C";
    O.sonuc = { sure: sureBonus, can: canBonus, not: not, sayac: 0 };
    O.oyuncular.forEach(function (p) { p.puan += sureBonus + (p.yok ? 0 : p.can * 20); });
    O.zafer = false; O.bitisT = 0;
    gec("temiz");
  }

  // Duruma göre müzik: başlık, bölüm parçası, patron (8. bölümde son patron parçası), bölüm sonu, oyun sonu, final
  function muzikSec() {
    if (!window.Muzik) return;
    var d = O.durum, b = O.bolum, ad = null;
    var MENU = { baslik: 1, menu: 1, karakter: 1, zorluk: 1, secim: 1, ayarlar: 1, kontroller: 1, skorlar: 1, isim: 1, online: 1, oda: 1, katil: 1, baglan: 1 };
    if (MENU[d]) ad = "baslik";
    else if (d === "jenerik" || (d === "konusma" && window.Menu && Menu.konusmaSonra === "final")) ad = "son";
    else if (O.egitim && (d === "oyna" || d === "duraklat")) ad = "b2";
    else if ((d === "hikaye" || d === "konusma" || d === "oyna" || d === "duraklat") && b) {
      var pt = b.patronlar && b.patronlar.some(function (p) { return !p.sil && p.can > 0 && !p.klon; });
      ad = pt && d !== "hikaye" ? (b.no === 8 ? "kane" : "patron") : "b" + b.no;
    }
    else if (d === "temiz") ad = "temiz";
    else if (d === "bitti") ad = "bitti";
    else if (d === "final") ad = "son";
    Muzik.cal(ad);
    Muzik.kis(d === "duraklat");
  }
  O.muzikSec = muzikSec;

  function guncelle(dt) {
    O.t += dt;
    switch (O.durum) {
      case "logo": if (O.t > 2.4 || (O.t > 0.3 && onay())) { gec("baslik"); } break;
      case "baslik":
        if (!O.baslikArka) O.baslikArka = Arka.olustur(1, 2560);
        D.zaman += dt;
        if (O.t > 0.4 && onay()) { var g2 = Gi.oyuncu(1); ses("baslat"); if (window.Menu) Menu.ac(!!(g2.baslatBas || g2.aBas)); else { O.yeniOyun(1); gec("hikaye"); } }
        break;
      case "hikaye":
        D.zaman += dt;
        if (O.t > 9 || (O.t > 0.8 && onay())) {
          ses("onay");
          // Bölüm başı konuşması varsa önce o
          if (window.Konusma && window.Menu && Konusma.bolum(O.bolum.no)) { Menu.konusmaSonra = "oyna"; gec("konusma"); }
          else gec("oyna");
        }
        break;
      case "oyna": oynaGuncelle(dt); break;
      case "duraklat":
        // Duraklat menüsü: RESUME / QUIT (alıştırmada EXIT TRAINING)
        if (bas("yukari") || bas("asagi")) { O.durakSec = 1 - (O.durakSec || 0); ses("sec"); }
        if (O.t > 0.2 && (bas("dur") || ((bas("baslat") || bas("a")) && !O.durakSec))) { gec("oyna"); ses("onay"); }
        else if (O.t > 0.2 && (bas("baslat") || bas("a")) && O.durakSec) {
          ses("onay");
          if (!O.egitim && window.Kayit) Kayit.devamYaz(O.bolum.no, oyuncuKarlari());
          O.egitim = false; D.varliklar = []; gec(window.Menu ? "menu" : "baslik");
        }
        break;
      case "devam":
        O.devamSay -= dt;
        if (onay() && O.t > 0.5) {
          ses("baslat");
          O.oyuncular.forEach(function (o) { o.hak = window.Kayit ? Kayit.zorluk().hak : 3; o.puan = 0; guvenliYer(o); o.canlan(); D.varliklar.push(o); });
          gec("oyna");
        } else if (bas("zipla")) O.devamSay = Math.floor(O.devamSay) - 0.01;
        if (O.devamSay <= 0) {
          // Oyun bitti: "CONTINUE" bu bölümden sürer
          if (window.Kayit) Kayit.devamYaz(O.bolum.no, oyuncuKarlari());
          gec("bitti");
        }
        break;
      case "bitti": if (O.t > 4 || (O.t > 1 && onay())) { if (window.Menu) Menu.oyunSonu(O.bolum.no); else gec("baslik"); } break;
      case "temiz":
        if (O.t > 1 && O.t % 0.06 < 1 / 60 && O.sonuc.sayac < 3) ses("para");
        if (O.t > 1.2) O.sonuc.sayac = Math.min(3, O.sonuc.sayac + dt * 1.5);
        if (O.t > 2.5 && onay()) {
          var no = O.bolum.no;
          if (no < Bolumler.LISTE.length) {
            if (window.Kayit) { Kayit.bolumAc(no + 1); Kayit.devamYaz(no + 1, oyuncuKarlari()); }
            O.oyuncular.forEach(function (o) { if (o.hak > 0) o.yok = false; }); O.bolumBaslat(no + 1, O.oyuncular); gec("hikaye");
          } else {
            if (window.Kayit) Kayit.devamYaz(null);
            // Son patrondan sonra kısa konuşma, sonra final
            if (window.Konusma && window.Menu && Konusma.baslat(Konusma.SON)) { Menu.konusmaSonra = "final"; gec("konusma"); }
            else gec("final");
          }
        }
        break;
      case "final": D.zaman += dt; if (O.t > 4 && onay()) { if (window.Menu) Menu.jenerikAc(true); else gec("baslik"); } break;
      default: if (window.Menu && Menu.EKRAN[O.durum]) Menu.EKRAN[O.durum].guncelle(dt);
    }
    muzikSec();
  }

  // ---------- Çizim ----------
  // hudYok: konuşma ekranı arkası (HUD ve K.O. çizilmez)
  function sahneCiz(c, hudYok) {
    O.bolum.arka.ciz(c, D.kam.x, D.zaman, D.kam.sx, D.kam.sy, O.bolum.durum);
    if (window.Arazi) Arazi.zeminCiz(c);
    D.lekeCiz(c);
    Savas.ciz(c);
    D.parcaCiz(c);
    if (window.Hava) Hava.ciz(c);
    if (window.Arazi) Arazi.karanlikCiz(c);
    if (window.Hava) Hava.flasCiz(c);
    if (hudYok) return;
    Hud.ciz(c, O);
    // Çevrim içi ev sahibi: bağlantı göstergesi (görüntüyle katılana da gider)
    var cv = window.Cevrimici, cr = cv && cv.rol();
    if (cr === "ev" && cv.durum() === "bagli") P.yazi(c, "PING " + cv.ping() + (cv.gecikme() ? "  DELAY " + cv.gecikme() : "") + "MS", W - 3, 208, cv.gecikme() > 180 || cv.ping() > 150 ? "#ff9a80" : "#5d8a5a", { hiza: "sag", golge: "#000" });
    else if (cr === "ev" && cv.durum() === "koptu" && yanip(2)) P.yazi(c, "2P CONNECTION LOST", W / 2, 196, "#ff6a6a", { hiza: "orta", golge: "#000" });
    if (O.egitim) { P.kutu(c, 0, 25, W, 11, "rgba(8,6,16,0.6)"); P.yazi(c, "TRAINING   ENTER: NEXT ENEMY   P: MENU", W / 2, 27, "#9ef01a", { hiza: "orta", golge: "#000" }); }
    if (O.koYazi > 0) { c.globalAlpha = Math.min(1, O.koYazi * 2); P.yazi(c, "K.O.!", W / 2, 78, "#ffe14d", { olcek: 5, hiza: "orta", kenar: "#3a1a00" }); c.globalAlpha = 1; }
    if (O.perde > 0) karart(c, Math.min(1, O.perde));
  }

  function karart(c, a) { P.kutu(c, 0, 0, W, H, "rgba(0,0,0," + a + ")"); }
  function yanip(h) { return Math.floor(O.t * (h || 2.5)) % 2 === 0; }
  function logoYazi(c, y) {
    var deg = function (r) { return ["#fff6a8", "#ffe14d", "#ffc22e", "#ff9a1f", "#ff6a1a", "#e8401c", "#b82618"][r]; };
    P.yazi(c, "STREET", W / 2, y, deg, { olcek: 4, hiza: "orta", kenar: "#1a0606" });
    P.yazi(c, "REVENGE", W / 2, y + 32, deg, { olcek: 4, hiza: "orta", kenar: "#1a0606" });
    var y2 = y + 66;
    P.kutu(c, W / 2 - 92, y2 + 3, 184, 1, "#b82618");
    P.kutu(c, W / 2 - 74, y2 - 2, 148, 11, "#0b0712");
    P.yazi(c, "RISE OF THE DRAGONS", W / 2, y2, "#7fe3ff", { hiza: "orta" });
  }
  function figur(c, x, y, kar, yon, anim, t, olcek) {
    c.save(); c.translate(x, y); c.scale(olcek, olcek);
    Iskelet.ciz(c, 0, 0, yon, Iskelet.poz(anim, t, 1.6), KARAKTERLER[kar].gor);
    c.restore();
  }

  function ciz(c) {
    c.fillStyle = "#000"; c.fillRect(0, 0, W, H);
    var d = O.durum;
    if (d === "logo") {
      var a = Math.min(1, O.t * 2, (2.4 - O.t) * 2);
      c.globalAlpha = Math.max(0, a);
      P.yazi(c, "NEON FIST", W / 2, 88, "#ff3fb4", { olcek: 2, hiza: "orta" });
      P.yazi(c, "G A M E S", W / 2, 110, "#3fe8ff", { hiza: "orta" });
      P.yazi(c, "PRESENTS", W / 2, 140, "#8a84a8", { hiza: "orta" });
      c.globalAlpha = 1;
      return;
    }
    if (d === "baslik") {
      if (O.baslikArka) O.baslikArka.ciz(c, (O.t * 12) % 2000, D.zaman, 0, 0);
      karart(c, 0.55);
      figur(c, 54, 206, "alex", 1, "durus", O.t, 2);
      figur(c, W - 54, 206, "daniel", -1, "durus", O.t + 0.4, 2);
      logoYazi(c, 22);
      if (window.Muzik) P.yazi(c, "M: MUSIC " + (Muzik.acik() ? "ON" : "OFF"), W - 4, 4, "#8a84a8", { hiza: "sag", golge: "#000" });
      if (yanip()) P.yazi(c, "PRESS START", W / 2, 132, "#ffffff", { olcek: 2, hiza: "orta", kenar: "#000" });
      var dok = window.Dokunma && Dokunma.acik();
      P.yazi(c, dok ? "TAP TO START" : "1P: WASD MOVE  J PUNCH  K KICK  L JUMP", W / 2, 168, "#c9c3e6", { hiza: "orta", golge: "#000" });
      P.yazi(c, dok ? "A+B: SPECIAL" : "2P: ARROWS  NUM1 PUNCH  NUM2 KICK  NUM3 JUMP", W / 2, 180, "#9a94b8", { hiza: "orta", golge: "#000" });
      if (!dok) P.yazi(c, "2P PRESS NUM ENTER TO PLAY TOGETHER", W / 2, 192, "#ff9a80", { hiza: "orta", golge: "#000" });
      P.yazi(c, "(C) 2026 NEON FIST GAMES", W / 2, 205, "#5d5878", { hiza: "orta" });
      return;
    }
    // Menü ekranları (menu.js)
    if (window.Menu && Menu.EKRAN[d]) { Menu.EKRAN[d].ciz(c); return; }
    if (d === "hikaye") {
      var v = O.bolum.veri;
      P.yazi(c, "MISSION " + v.no, W / 2, 22, "#ffe14d", { olcek: 2, hiza: "orta", kenar: "#3a1a00" });
      P.yazi(c, v.ad, W / 2, 44, "#ff5a3f", { olcek: 3, hiza: "orta", kenar: "#1a0606" });
      P.yazi(c, v.yer, W / 2, 74, "#7fe3ff", { hiza: "orta" });
      if (window.Konusma && Konusma.GOREV[v.no]) { P.kutu(c, W / 2 - 100, 87, 200, 13, "rgba(255,90,63,0.15)"); P.yazi(c, "OBJECTIVE: " + Konusma.GOREV[v.no], W / 2, 90, "#ffb4a0", { hiza: "orta" }); }
      var harf = Math.floor((O.t - 0.8) * 32);
      v.hikaye.forEach(function (s, i) {
        var n = Math.max(0, Math.min(s.length, harf));
        harf -= s.length + 6;
        P.yazi(c, s.slice(0, n), W / 2, 118 + i * 14, "#e8e4f4", { hiza: "orta" });
      });
      if (O.t > 1.5 && yanip()) P.yazi(c, "PRESS START", W / 2, 196, "#8a84a8", { hiza: "orta" });
      return;
    }
    sahneCiz(c);
    if (d === "duraklat") {
      karart(c, 0.55);
      P.yazi(c, "PAUSED", W / 2, 44, "#ffffff", { olcek: 3, hiza: "orta", kenar: "#000" });
      ["RESUME", O.egitim ? "EXIT TRAINING" : "QUIT TO MENU"].forEach(function (s, i) {
        var sec = (O.durakSec || 0) === i;
        if (sec) P.kutu(c, W / 2 - 70, 78 + i * 16, 140, 12, "rgba(255,225,77,0.15)");
        P.yazi(c, (sec ? "> " : "") + s, W / 2, 80 + i * 16, sec ? "#ffe14d" : "#9a94b8", { hiza: "orta", golge: "#000" });
      });
      P.yazi(c, "J: PUNCH  K: KICK  L: JUMP  J+K: SPECIAL", W / 2, 120, "#c9c3e6", { hiza: "orta" });
      P.yazi(c, "PUNCH x2 + KICK, PUNCH x3 + KICK: COMBOS", W / 2, 134, "#c9c3e6", { hiza: "orta" });
      P.yazi(c, "WALK INTO A DAZED ENEMY: GRAB", W / 2, 148, "#c9c3e6", { hiza: "orta" });
      P.yazi(c, "DOUBLE TAP: RUN   BACK + ATTACK: HIT BEHIND", W / 2, 162, "#c9c3e6", { hiza: "orta" });
      if (window.Muzik) P.yazi(c, "M: MUSIC " + (Muzik.acik() ? "ON" : "OFF"), W / 2, 180, "#8a84a8", { hiza: "orta" });
    } else if (d === "devam" || d === "bitti") {
      karart(c, 0.6);
      if (d === "devam") {
        P.yazi(c, "CONTINUE?", W / 2, 64, "#ffffff", { olcek: 3, hiza: "orta", kenar: "#000" });
        P.yazi(c, Math.max(0, Math.floor(O.devamSay)), W / 2, 100, "#ffe14d", { olcek: 5, hiza: "orta", kenar: "#3a1a00" });
        if (yanip()) P.yazi(c, "PRESS START", W / 2, 154, "#c9c3e6", { hiza: "orta" });
      } else P.yazi(c, "GAME OVER", W / 2, 90, "#ff3b3b", { olcek: 4, hiza: "orta", kenar: "#000" });
    } else if (d === "temiz" || d === "final") {
      karart(c, 0.65);
      if (d === "temiz") {
        var s = O.sonuc, k = s.sayac;
        P.yazi(c, "STAGE CLEAR!", W / 2, 30, "#ffe14d", { olcek: 3, hiza: "orta", kenar: "#3a1a00" });
        P.yazi(c, "TIME BONUS", 90, 80, "#c9c3e6"); P.yazi(c, Math.floor(s.sure * Math.min(1, k)), 300, 80, "#fff", { hiza: "sag" });
        P.yazi(c, "HEALTH BONUS", 90, 96, "#c9c3e6"); P.yazi(c, Math.floor(s.can * Math.max(0, Math.min(1, k - 1))), 300, 96, "#fff", { hiza: "sag" });
        if (O.oyuncular.length > 1) O.oyuncular.forEach(function (p, i) { P.yazi(c, (p.no + 1) + "P SCORE", 90, 112 + i * 11, p.no ? "#ff9a80" : "#8fd8ff"); P.yazi(c, p.puan, 300, 112 + i * 11, "#ffe14d", { hiza: "sag" }); });
        else { P.yazi(c, "SCORE", 90, 116, "#c9c3e6"); P.yazi(c, O.oyuncular[0].puan, 300, 116, "#ffe14d", { hiza: "sag" }); }
        if (k >= 2.5) {
          P.yazi(c, "RANK", W / 2 - 40, 146, "#c9c3e6", { olcek: 2 });
          P.yazi(c, s.not, W / 2 + 30, 140, s.not === "S" ? "#ffe14d" : "#7fe3ff", { olcek: 4, kenar: "#000" });
        }
        if (O.t > 2.5 && yanip()) P.yazi(c, "PRESS START", W / 2, 196, "#8a84a8", { hiza: "orta" });
      } else {
        var son = ["VICTOR KANE IS FINISHED.", "THE BLACK COBRA GANG IS NO MORE.", "AT DAWN THE BROTHERS WALK HOME", "THROUGH STREETS THAT ARE THEIRS AGAIN."];
        P.yazi(c, "THE END", W / 2, 28, "#ffe14d", { olcek: 4, hiza: "orta", kenar: "#3a1a00" });
        var hf = Math.floor((O.t - 0.6) * 30);
        son.forEach(function (s, i) { var n = Math.max(0, Math.min(s.length, hf)); hf -= s.length + 5; P.yazi(c, s.slice(0, n), W / 2, 78 + i * 14, "#e8e4f4", { hiza: "orta" }); });
        if (O.oyuncular.length > 1) O.oyuncular.forEach(function (p, i) { P.yazi(c, (p.no + 1) + "P " + p.isim + "  " + p.puan, W / 2, 140 + i * 20, p.no ? "#ff9a80" : "#7fe3ff", { olcek: 2, hiza: "orta", kenar: "#000" }); });
        else P.yazi(c, "FINAL SCORE  " + O.oyuncular[0].puan, W / 2, 148, "#7fe3ff", { olcek: 2, hiza: "orta", kenar: "#000" });
        if (O.t > 4 && yanip()) P.yazi(c, "PRESS START", W / 2, 196, "#8a84a8", { hiza: "orta" });
      }
    }
  }

  if (window.Kayit) Kayit.yukle();
  O.sahneCiz = sahneCiz;
  O.guncelle = guncelle; O.ciz = ciz; O.gec = gec;
  window.Oyun = O;
  Motor.baslat(guncelle, ciz);
})();
