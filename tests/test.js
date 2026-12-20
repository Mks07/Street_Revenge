// Başsız test ve ekran görüntüsü sahneleri. calistir.sh bu dosyayı oyun.js'den sonra ekler; Motor döngüsü çalışmaz, adımlar elle ilerler.
(function () {
  "use strict";
  var D = Dunya, G = Girdi, satir = [];
  function yaz(s) { satir.push(s); }
  function ok(kosul, ad, ek) { yaz((kosul ? "OK   " : "HATA ") + ad + (ek != null ? "  (" + ek + ")" : "")); }
  function ilerle(n) { Motor.ilerlet(n); }
  function bas(e, kare, o) { G.ayarla(o || 0, e, true); ilerle(kare || 1); G.ayarla(o || 0, e, false); ilerle(1); }
  function temiz() { G.temizle(); }

  // Bölüm 1, oyuncu oyunda; dalgaları kapatmak için bölüm kilidi kaldırılabilir
  function oyunaGir(dalgasiz) {
    temiz();
    Oyun.yeniOyun(); Oyun.gec("oyna");
    if (dalgasiz) { Oyun.bolum.dalga = 99; D.kam.kilit = 0; D.nesneler = []; D.esyalar = []; }
    return Oyun.oyuncular[0];
  }
  function pasifDusman(tip, x, z) {
    var e = new Dusman(tip, x, z);
    e.niyet = "cevre"; e.karar = 1e9; e.slotX = x - Oyun.oyuncular[0].x; e.slotZ = z; e.T = Object.assign({}, e.T, { saldirgan: 0, blok: 0, tutar: 0 });
    e.kontrol = function () { if (this.serbest()) { this.vx = 0; this.vz = 0; } };
    D.varliklar.push(e);
    return e;
  }

  function testler() {
    // Temiz kayıtla başla (profil klasörü çalıştırmalar arasında kalır)
    Kayit.sifirla();
    // Açılış akışı: logo, başlık, menü, karakter, zorluk, görev, konuşma, oyun
    ok(Oyun.durum === "logo", "logo ile açılır");
    ilerle(190);
    ok(Oyun.durum === "baslik", "başlığa geçer", Oyun.durum);
    bas("baslat"); ok(Oyun.durum === "menu", "START ile ana menü", Oyun.durum);
    ilerle(20); bas("a"); ok(Oyun.durum === "karakter", "1 PLAYER: karakter seçimi", Oyun.durum);
    ilerle(20); bas("sag"); bas("a"); ok(Oyun.durum === "zorluk", "DANIEL seçilir, zorluk ekranı", Oyun.durum);
    ilerle(20); bas("a"); ok(Oyun.durum === "hikaye" && Oyun.oyuncular[0].kar === "daniel" && Oyun.oyuncular.length === 1, "zorluk seçilir, görev ekranı", Oyun.durum + " " + Oyun.oyuncular[0].kar);
    ilerle(60); bas("baslat"); ok(Oyun.durum === "konusma" && Konusma.liste.length === 3, "görevden sonra portreli konuşma (tek oyuncuda 2P satırı atlanır)", Oyun.durum + " " + Konusma.liste.length);
    ilerle(20); bas("a"); ilerle(200); bas("a"); ok(Konusma.i === 1, "J satırı tamamlar / ilerler", Konusma.i);
    bas("baslat"); ilerle(2); ok(Oyun.durum === "oyna", "ENTER konuşmayı atlar, oyun başlar", Oyun.durum);

    // Hareket ve derinlik
    var p = oyunaGir(true), x0 = p.x;
    G.ayarla(0, "sag", true); ilerle(60); G.ayarla(0, "sag", false); ilerle(2);
    ok(p.x - x0 > 60 && p.x - x0 < 80, "1 sn yürüyüş ~70 px", Math.round(p.x - x0));
    G.ayarla(0, "asagi", true); ilerle(120); G.ayarla(0, "asagi", false); ilerle(2);
    ok(p.z === D.ZM, "derinlik sınırı", p.z);
    // Koşma: çift dokunuş
    bas("sag", 2); ilerle(3); G.ayarla(0, "sag", true); ilerle(5);
    ok(p.durum === "kos", "çift dokunuşla koşar", p.durum);
    G.ayarla(0, "sag", false); ilerle(10);
    // Kamera
    p = oyunaGir(false);
    G.ayarla(0, "sag", true); ilerle(400); G.ayarla(0, "sag", false); ilerle(2);
    ok(D.kam.x > 100 && D.kam.x <= Oyun.bolum.k.dalgalar[0].kx + 0.01, "kamera izler ve dalgada kilitlenir", Math.round(D.kam.x));
    ok(Oyun.bolum.aktif, "1. dalga başladı");
    // Zıplama
    p = oyunaGir(true);
    bas("zipla"); var tepe = 0;
    for (var i = 0; i < 60; i++) { ilerle(1); tepe = Math.max(tepe, p.y); }
    ok(tepe > 30 && p.y === 0 && p.serbest(), "zıplar ve iner", Math.round(tepe));

    // Yumruk isabeti
    p = oyunaGir(true);
    var e = pasifDusman("rat", p.x + 22, p.z);
    bas("a"); ilerle(12);
    ok(e.can < e.canMaks, "yumruk isabet eder", e.can);
    // Derinlik farkı: vurmaz
    p = oyunaGir(true); e = pasifDusman("rat", p.x + 22, p.z + 20);
    bas("a"); ilerle(15);
    ok(e.can === e.canMaks, "farklı derinlikte isabet yok");
    // Kombo P P P K: yere düşürür
    p = oyunaGir(true); e = pasifDusman("rat", p.x + 22, p.z);
    bas("a"); ilerle(6); bas("a"); ilerle(6); bas("a"); ilerle(7); bas("b"); ilerle(25);
    ok(e.durum === "dus" || e.durum === "yerde", "P,P,P,K bitirici düşürür", e.durum + " can " + e.can + " mesafe " + Math.round(e.x - p.x));
    ok(p.puan > 0, "puan artar", p.puan);
    // Geri saldırı
    p = oyunaGir(true); e = pasifDusman("rat", p.x - 22, p.z);
    G.ayarla(0, "sol", true); G.ayarla(0, "b", true); ilerle(1); G.ayarla(0, "b", false); ilerle(1); G.ayarla(0, "sol", false); ilerle(25);
    ok(p.yon === 1 && e.can < e.canMaks, "geri + B arkaya vurur", "yon " + p.yon + " can " + e.can);
    // Özel saldırı: iki yana vurur, can bedeli
    p = oyunaGir(true); e = pasifDusman("rat", p.x + 24, p.z); var e2 = pasifDusman("rat", p.x - 24, p.z);
    var can0 = p.can;
    G.ayarla(0, "a", true); G.ayarla(0, "b", true); ilerle(1); G.ayarla(0, "a", false); G.ayarla(0, "b", false); ilerle(40);
    ok(p.can === can0 - 6, "A+B özel saldırı can yer", can0 - p.can);
    ok(e.can < e.canMaks && e2.can < e2.canMaks, "özel saldırı iki yana vurur");
    // Yakalama, diz
    p = oyunaGir(true); e = pasifDusman("rat", p.x + 22, p.z);
    bas("a"); ilerle(4);
    G.ayarla(0, "sag", true); var tuttu = false;
    for (i = 0; i < 30 && !tuttu; i++) { ilerle(1); tuttu = p.durum === "tut"; }
    G.ayarla(0, "sag", false); ilerle(1);
    ok(tuttu && e.durum === "tutuldu", "sersem rakibe yürüyünce yakalar", p.durum + "/" + e.durum);
    var c1 = e.can; bas("a"); ilerle(22);
    ok(e.can < c1, "diz vuruşu", c1 - e.can);
    bas("a"); ilerle(22); bas("a"); ilerle(10);
    ok(e.durum === "dus" || e.durum === "yerde", "üçüncü diz düşürür", e.durum);
    // Fırlatma: fırlatılan beden ötekini devirir
    p = oyunaGir(true); e = pasifDusman("rat", p.x + 22, p.z); e2 = pasifDusman("rat", p.x + 70, p.z);
    bas("a"); ilerle(4); G.ayarla(0, "sag", true);
    for (i = 0; i < 30 && p.durum !== "tut"; i++) ilerle(1);
    G.ayarla(0, "sag", false); ilerle(1);
    bas("b"); ilerle(70);
    ok(e.durum === "yerde" || e.durum === "kalk" || e.durum === "olu", "B ile fırlatır", e.durum);
    ok(e2.can < e2.canMaks, "fırlatılan beden ötekine çarpar", e2.can);
    // Düşman yakalar, oyuncu tuşlara basıp kurtulur
    p = oyunaGir(true); e = pasifDusman("brick", p.x + 26, p.z);
    e.tut(p);
    ok(p.durum === "tutuldu", "düşman oyuncuyu yakalar");
    for (i = 0; i < 12; i++) { bas("a"); }
    ok(p.durum !== "tutuldu", "art arda basınca kurtulur", p.durum);

    // ---- 5. aşama: silahlar, kırılan nesneler, fırlatma ----
    var Es = Esyalar;
    p = oyunaGir(true); Es.birak("sopa", p.x + 8, p.z);
    bas("a"); ilerle(20);
    ok(p.silah && p.silah.tip === "sopa" && !D.esyalar.length, "A ile yerdeki sopayı alır", p.silah && p.silah.tip);
    e = pasifDusman("rat", p.x + 34, p.z); var day0 = p.silah.dayanik;
    bas("a"); ilerle(30);
    ok(e.can < e.canMaks && p.silah.dayanik === day0 - 1, "sopa uzaktan vurur, dayanıklılık azalır", "can " + e.can + " dayanik " + p.silah.dayanik);
    p.silah.dayanik = 1; e.durumAyarla("bekle", "durus"); e.dokunulmaz = 0; e.x = p.x + 34; e.can = e.canMaks;
    bas("a"); ilerle(30);
    ok(!p.silah, "dayanıklılık bitince silah kırılır");
    p = oyunaGir(true); p.silah = { tip: "bicak", dayanik: 6 }; e = pasifDusman("rat", p.x + 110, p.z);
    bas("b"); ilerle(10); var mermiVar = D.mermiler.length > 0; ilerle(40);
    ok(mermiVar && !p.silah, "B ile silahı fırlatır");
    ok(e.durum === "dus" || e.durum === "yerde", "fırlatılan bıçak düşürür", e.durum);
    ok(D.esyalar.some(function (x) { return x.tip === "bicak"; }), "bıçak yere düşer, yeniden alınabilir");
    p = oyunaGir(true); D.nesneler.push(new Es.Nesne("kutu", p.x + 20, p.z, "para"));
    bas("a"); ilerle(20);
    ok(!D.nesneler.length && D.esyalar.some(function (x) { return x.tip === "para"; }), "kutu kırılır, içinden para çıkar");
    var puan0 = p.puan; ilerle(40);
    var para = D.esyalar.filter(function (x) { return x.tip === "para"; })[0]; p.x = para.x - 6; p.z = para.z; p.yon = 1;
    bas("a"); ilerle(20);
    ok(p.puan >= puan0 + 2000, "para puan verir", p.puan - puan0);
    p = oyunaGir(true); p.can = 20; Es.birak("tavuk", p.x + 8, p.z);
    bas("a"); ilerle(20);
    ok(p.can === 60, "tavuk can verir", p.can);
    p = oyunaGir(true); D.nesneler.push(new Es.Nesne("kasa", p.x + 14, p.z, "burger"));
    bas("a"); ilerle(20);
    ok(p.tasinan && p.tasinan.tip === "kasa", "kasayı kaldırır");
    var x1 = p.x; G.ayarla(0, "sag", true); ilerle(30); G.ayarla(0, "sag", false); ilerle(1);
    ok(p.x - x1 < 30 && p.anim === "tasiDur", "taşırken yavaş yürür", Math.round(p.x - x1));
    e = pasifDusman("rat", p.x + 90, p.z);
    bas("a"); ilerle(60);
    ok(!p.tasinan && (e.durum === "dus" || e.durum === "yerde"), "fırlatılan kasa düşmanı devirir", e.durum);
    ok(D.esyalar.some(function (x) { return x.tip === "burger"; }), "kasa kırılınca içindeki düşer");
    p = oyunaGir(true); e = pasifDusman("brick", p.x + 60, p.z); e.silah = { tip: "boru", dayanik: 10 };
    e.dus(1, 1); ilerle(5);
    ok(!e.silah && D.esyalar.some(function (x) { return x.tip === "boru"; }), "düşen düşman silahını düşürür");
    p = oyunaGir(true); p.can = p.canMaks = 9999; Es.birak("zincir", p.x + 120, 50);
    e = new Dusman("rat", p.x + 160, 50); e.niyet = "cevre"; e.karar = 0; D.varliklar.push(e);
    for (i = 0; i < 900 && !e.silah; i++) ilerle(1);
    ok(e.silah && e.silah.tip === "zincir", "düşman yerdeki silahı alır", Math.round(i / 60) + " sn");

    // Yapay zekâ: aynı anda en çok 2 saldıran
    // Sonuç rastgeleliğe bağlı: sabit tohumla her çalıştırmada aynı
    var asilRastgele = Math.random, tohum = 777; Math.random = function () { tohum = (tohum * 1103515245 + 12345) % 2147483648; return tohum / 2147483648; };
    p = oyunaGir(true); p.can = p.canMaks = 9999;
    ["rat", "rat", "spike", "brick", "rat"].forEach(function (t, k) { var d = new Dusman(t, D.kam.x + (k % 2 ? 360 : 30), 10 + k * 10); D.varliklar.push(d); });
    var enCok = 0, iki = { sag: 0, sol: 0 };
    for (i = 0; i < 1200; i++) {
      ilerle(1);
      var s = D.varliklar.filter(function (v) { return v.takim === "dusman" && (v.niyet === "saldir" || (v.durum === "saldiri" && !v.hareket.al)); }).length;
      enCok = Math.max(enCok, s);
      if (i >= 600) { var sg = 0, sl = 0; D.varliklar.forEach(function (v) { if (v.takim === "dusman") { if (v.x > p.x) sg++; else sl++; } }); if (sg && sl) { iki.sag++; iki.sol++; } }
    }
    ok(enCok <= 2, "aynı anda en çok 2 düşman saldırır", enCok);
    ok(p.can < 9999, "düşmanlar saldırır", 9999 - p.can);
    ok(iki.sag > 300, "düşmanlar iki yandan çevreler", "600 karenin " + iki.sag + " karesinde iki yanda düşman");
    Math.random = asilRastgele;

    // Arazi (aşama 6)
    araziTestleri();
    // Bot denemesinde bulunan hatalar (aşama 10)
    hataTestleri();
    // İki oyuncu (aşama 7)
    ikiOyuncuTestleri();
    // Müzik, hava, cila (aşama 8)
    cilaTestleri();
    // Menüler, kayıt, alıştırma, puan tablosu (aşama 9)
    menuTestleri();

    // Bot 1. bölümü oynar
    bot();
  }

  // İstenen bölüm ve kısımda dalgasız oyun
  function bolumeGir(no, kisim, kamX) {
    temiz();
    Oyun.bolumBaslat(no, [new Oyuncu(0, "alex")]); Oyun.gec("oyna");
    if (kisim) { Oyun.bolum.kisimKur(kisim); D.varliklar.push(Oyun.oyuncular[0]); }
    Oyun.bolum.dalga = 99; D.nesneler = []; D.esyalar = [];
    D.kam.x = kamX || 0; D.kam.kilit = kamX || 0;
    var p = Oyun.oyuncular[0]; p.can = 9999; p.hak = 9;
    return p;
  }
  function koy(p, x, z, y) { p.x = x; p.z = z; p.y = y || 0; p.zemin = y || 0; p.vx = p.vy = p.vz = 0; p.durumAyarla("bekle", "durus", 1.6); }

  function hataTestleri() {
    // 1) Blok yüzeyinin 0,01 içinde aşağı hızla kalan düşen düşman iner (6. bölümde "dus" durumunda donuyordu)
    var p = oyunaGir(true); p.can = 9999;
    Oyun.yeniOyun(6, ["alex"]); Oyun.gec("oyna"); p = Oyun.oyuncular[0]; p.can = 9999; p.x = 870; p.z = 30;
    Oyun.bolum.dalga = 99; D.kam.x = 560; D.kam.kilit = 560;
    D.varliklar = D.varliklar.filter(function (v) { return v.takim !== "dusman"; });
    var e = new Dusman("ghost", 911, 0); D.varliklar.push(e); e.niyet = "cevre"; ilerle(2);
    e.durumAyarla("dus", "dus"); e.y = e.zemin + 0.005; e.vy = -3.3; ilerle(2);
    ok(e.durum !== "dus", "blok kenarında düşen düşman donmaz, iner", e.durum + " y " + e.y);
    // 2) Düşen düşman derinlikte kaymaz
    e.durumAyarla("bekle", "durus"); e.y = e.zemin; e.vy = 0; e.vz = 40; var z0 = e.z; e.dus(1, 1);
    ok(e.vz === 0, "düşerken derinlik hızı sıfırlanır", e.vz);
    // 3) Ön kenara dayanan çukur z = 0 şeridini de kapsar (5. bölüm suyu)
    Oyun.yeniOyun(5, ["alex"]); Oyun.gec("oyna");
    ok(Arazi.cukurMu(1470, 0) && !Arazi.cukurMu(1470, 30), "kenara dayanan çukur z = 0'ı da kapsar");
    // 4) Düşman çukur kıyısında takılmaz, kenar boyunca kayar
    Oyun.bolum.dalga = 99; D.kam.x = 1300; D.kam.kilit = 1300; Oyun.oyuncular[0].x = 1350; D.varliklar = D.varliklar.filter(function (v) { return v.takim !== "dusman"; });
    e = new Dusman("octo", 1425, 27); D.varliklar.push(e); e.niyet = "cevre"; ilerle(2);
    e.vx = 60; e.vz = -40; e.durumAyarla("yuru", "yuru"); var x0 = e.x;
    for (var i = 0; i < 10; i++) { e.vx = 60; e.vz = -40; e.fizik(1 / 60); }
    ok(x0 > 1420 && e.x > x0 + 2 && !Arazi.cukurMu(e.x, e.z), "düşman çukur kıyısı boyunca kayar", "x " + x0.toFixed(1) + " -> " + e.x.toFixed(1) + " z " + e.z.toFixed(1));
    // 5) Zorluk bölüm süresini değiştirir
    Kayit.ayarla("zorluk", 2); Oyun.yeniOyun(1, ["alex"]);
    var sH = Oyun.sure; Kayit.ayarla("zorluk", 1); Oyun.yeniOyun(1, ["alex"]);
    ok(sH > Oyun.sure, "HARD bölüm süresi daha uzun", sH + " > " + Oyun.sure);
    temiz();
  }

  function araziTestleri() {
    // Yüksek blok yürüyerek aşılmaz, merdivenle çıkılır (3. bölüm: 820-1060, z 0-14, h 40)
    var p = bolumeGir(3, 0, 700); koy(p, 790, 8);
    G.ayarla(0, "sag", true); ilerle(60); G.ayarla(0, "sag", false); ilerle(2);
    ok(p.x < 821 && p.y === 0, "yüksek bloğa yürüyerek çıkılmaz", Math.round(p.x));
    koy(p, 840, 18); G.ayarla(0, "yukari", true); ilerle(3);
    ok(p.durum === "tirman", "merdivene tutunur", p.durum);
    ilerle(80); G.ayarla(0, "yukari", false); ilerle(2);
    ok(p.y === 40 && p.z < 14, "merdivenle bloğun üstüne çıkar", "y " + Math.round(p.y) + ", z " + Math.round(p.z));
    G.ayarla(0, "sag", true); ilerle(30); G.ayarla(0, "sag", false); ilerle(2);
    ok(p.y === 40, "bloğun üstünde yürür", Math.round(p.y));
    G.ayarla(0, "asagi", true); ilerle(30); G.ayarla(0, "asagi", false); ilerle(40);
    ok(p.y === 0 && p.z > 14, "bloktan aşağı atlar (düşer)", "y " + Math.round(p.y) + ", z " + Math.round(p.z));
    // Alçak bloğa zıplayarak çıkılır (2. bölüm: 1020-1140, z 0-18, h 22)
    p = bolumeGir(2, 0, 900); koy(p, 1000, 9);
    G.ayarla(0, "sag", true); bas("zipla"); ilerle(40); G.ayarla(0, "sag", false); ilerle(20);
    ok(p.y === 22, "alçak bloğa zıplayarak çıkar", Math.round(p.y));
    // Bloğun üstündekine aşağıdan vurulmaz
    var e = pasifDusman("rat", p.x + 22, 9); e.x = 1060; e.z = 24; ilerle(2);
    // Çukur: hak gider, güvenli yerde doğar
    p = bolumeGir(2, 0, 560); koy(p, 690, 20); var hak = p.hak;
    G.ayarla(0, "yukari", true); ilerle(30); G.ayarla(0, "yukari", false);
    ok(p.y < -45 || p.durum === "olu", "çukura düşer", "y " + Math.round(p.y));
    ilerle(120);
    ok(p.hak === hak - 1 && !p.yok && D.varliklar.indexOf(p) >= 0 && Arazi.zemin(p.x, p.z) === 0, "çukur hak götürür, sağlam yerde doğar", "hak " + p.hak + ", x " + Math.round(p.x));
    // Düşman çukura kendi yürümez
    p = bolumeGir(2, 0, 560); koy(p, 700, 40);
    e = new Dusman("rat", 700, 22); e.niyet = "cevre"; D.varliklar.push(e); ilerle(240);
    ok(!e.sil && e.y > -1, "düşman kendiliğinden çukura girmez", "y " + Math.round(e.y));
    // Fırlatılan düşman çukura düşerse ölür
    koy(p, 700, 26); e.x = 690; e.z = 22; e.y = 0; e.can = 999; e.dus(1, 1); e.vx = 0; e.vz = -30; ilerle(60);
    ok(e.sil || e.can === 0, "çukura düşen düşman elenir", e.sil);
    // Pres ezer (3. bölüm: 1140-1196, z 16-44)
    p = bolumeGir(3, 0, 1000); koy(p, 1168, 30); var can0 = p.can; ilerle(60 * 3.2);
    ok(p.can < can0, "pres ezer", can0 - p.can);
    // Yürüyen bant iter (430-640, z 20-44, hız 45)
    p = bolumeGir(3, 0, 300); koy(p, 500, 30); var x0 = p.x; ilerle(60);
    ok(p.x - x0 > 35, "yürüyen bant taşır", Math.round(p.x - x0));
    // Sağdan giren yavaş düşman bant yüzünden ekran dışında takılmaz (eski hata: 1. dalga bitmiyordu)
    p = bolumeGir(3, 0, 150); koy(p, 300, 50); e = new Dusman("brick", 150 + 384 + 24, 30); D.varliklar.push(e); ilerle(60 * 6);
    ok(e.niyet !== "giris" && e.x < 150 + 384, "giren düşman banttan ekrana girer", Math.round(e.x) + " " + e.niyet);
    // Herhangi bir nedenle giremeyen düşman 5 sn sonra kenara alınır
    e = new Dusman("rat", 150 + 384 + 24, 30); e.T = Object.assign({}, e.T, { hiz: 0 }); D.varliklar.push(e); ilerle(60 * 5.5);
    ok(e.niyet !== "giris" && e.x < 150 + 384, "giremeyen düşman 5 sn sonra ekrana alınır", Math.round(e.x) + " " + e.niyet);
    // Dişli çarpar (1480-1760, z 50)
    p = bolumeGir(3, 0, 1400); koy(p, 1600, 50); can0 = p.can; ilerle(60 * 4);
    ok(p.can < can0, "dişli çarpar", can0 - p.can);
    // Diken ve ateş (7. bölüm)
    p = bolumeGir(7, 0, 300); koy(p, 470, 44); can0 = p.can; ilerle(60 * 2.6);
    ok(p.can < can0, "yer dikeni çıkar", can0 - p.can);
    p = bolumeGir(7, 0, 700); koy(p, 910, 14); can0 = p.can; ilerle(60 * 3);
    ok(p.can < can0, "ızgaradan ateş çıkar", can0 - p.can);
    // Kapıdan düşman çıkar (2. bölüm kapı 0: x 330)
    p = bolumeGir(2, 0, 140); e = Oyun.bolum.dogur(["rat", "k0", 30, 0]);
    ok(Math.abs(e.x - 330) < 1 && e.z <= 1 && Arazi.kapilar[0].acik > 0, "düşman kapıdan çıkar", Math.round(e.x));
    // Yukarıdan atlayan düşman (asansör)
    p = bolumeGir(6, 1, 0); e = Oyun.bolum.dogur(["rat", "u", 30, 0]);
    ok(e.y > 100, "düşman yukarıdan atlar", Math.round(e.y)); ilerle(90);
    ok(e.y === 0, "yere iner", Math.round(e.y));
    // Rüzgâr iter (8. bölüm)
    p = bolumeGir(8, 0, 0); koy(p, 200, 30); var enCok = 0;
    for (var i = 0; i < 300; i++) { ilerle(1); enCok = Math.max(enCok, Math.abs(p.x - 200)); }
    ok(enCok > 8, "çatıda rüzgâr iter", Math.round(enCok));
    // Karanlık bölge (4. bölüm 700-1500)
    p = bolumeGir(4, 0, 900); ilerle(60 * 1.5);
    ok(Arazi.karanlik && Arazi.isik < 0.5, "kulüpte ışıklar söner", Arazi.isik);
    // Kısım geçişi (2. bölüm: istasyon -> tren)
    p = bolumeGir(2, 0, 0); Oyun.bolum.kisimSonu = true; D.kam.x = D.uzunluk - 384; D.kam.kilit = D.kam.x; koy(p, D.uzunluk - 20, 30); ilerle(90);
    ok(Oyun.bolum.kisimNo === 1 && Oyun.bolum.k.arka === "tren" && D.varliklar.indexOf(p) >= 0 && p.x < 200, "kısım sonunda sonraki sahneye geçer", Oyun.bolum.kisimNo);
    ok(Oyun.bolum.durum.akis > 0, "tren sahnesi akar", Math.round(Oyun.bolum.durum.akis));
    // Bölüm sonu -> sonraki bölüm
    p = bolumeGir(1, 0, 0); Oyun.bolum.bitti = true; ilerle(60 * 3); ilerle(60 * 3); bas("baslat");
    ok(Oyun.durum === "hikaye" && Oyun.bolum.no === 2, "bölüm sonunda sonraki bölüme geçer", Oyun.durum + " " + Oyun.bolum.no);
    ok(Kayit.veri.acik >= 2 && Kayit.veri.devam && Kayit.veri.devam.no === 2, "bölüm sonu kaydedilir (2. bölüm açık, CONTINUE 2)", Kayit.veri.acik);
    p = bolumeGir(8, 0, 0); Oyun.bolum.bitti = true; ilerle(60 * 3); ilerle(60 * 3); bas("baslat");
    ok(Oyun.durum === "konusma" && Menu.konusmaSonra === "final", "son patrondan sonra final konuşması", Oyun.durum);
    ilerle(20); bas("baslat"); ilerle(2);
    ok(Oyun.durum === "final", "8. bölümden sonra final", Oyun.durum);
    // Her bölümün her kısmı kurulur ve 2 sn hatasız akar (dalgalar açık)
    Bolumler.LISTE.forEach(function (v) {
      v.kisimlar.forEach(function (k, ki) {
        temiz(); Oyun.bolumBaslat(v.no, [new Oyuncu(0, "alex")]); Oyun.gec("oyna");
        if (ki) { Oyun.bolum.kisimKur(ki); D.varliklar.push(Oyun.oyuncular[0]); }
        Oyun.oyuncular[0].can = 9999;
        var sorun = 0;
        k.dalgalar.forEach(function (d) { d.d.forEach(function (s) { if (!Dusman.TIP[s[0]]) sorun++; }); });
        ilerle(120); Motor.cizdir();
        ok(Oyun.durum === "oyna", "bölüm " + v.no + "." + (ki + 1) + " (" + k.arka + ") çalışır", sorun ? sorun + " düşman türü henüz yok" : "türler tamam");
      });
    });
  }

  // Ana menüde adı verilen satıra gidip seçer
  function menudenSec(ad) {
    temiz(); Oyun.gec("menu"); Menu.sec = 0; ilerle(20);
    for (var i = 0; i < 10; i++) {
      if (Menu.secAd() && Menu.secAd().indexOf(ad) === 0) break;
      bas("asagi");
    }
    bas("a");
  }
  function menuTestleri() {
    Kayit.sifirla();
    // Bölüm seçimi: kilitli bölüm açılmaz, açık bölüm karakter seçimine gider
    menudenSec("STAGE SELECT");
    ok(Oyun.durum === "secim", "STAGE SELECT ekranı", Oyun.durum);
    ilerle(20); bas("sag"); bas("a");
    ok(Oyun.durum === "secim", "kilitli 2. bölüm seçilmez", Oyun.durum);
    Kayit.bolumAc(4); bas("sag"); bas("sag"); bas("a");
    ok(Oyun.durum === "karakter" && Menu.secim.bolum === 4, "açılan 4. bölüm seçilir", Menu.secim.bolum);
    ilerle(20); bas("a"); ilerle(20); bas("a");
    ok(Oyun.durum === "hikaye" && Oyun.bolum.no === 4, "4. bölümden başlar", Oyun.bolum.no);
    // CONTINUE: kayıtlı bölümden sürer
    Kayit.devamYaz(3, ["daniel"]);
    menudenSec("CONTINUE");
    ok(Oyun.durum === "karakter" && Menu.secim.bolum === 3 && Menu.secim.o[0].imlec === 1, "CONTINUE: 3. bölüm, kayıtlı karakter", Menu.secim.bolum);
    // Ayarlar: zorluk değişir, uygulanır ve kalıcıdır
    menudenSec("OPTIONS");
    ok(Oyun.durum === "ayarlar", "OPTIONS ekranı", Oyun.durum);
    ilerle(20); bas("sag");
    ok(Kayit.veri.ayar.zorluk === 2 && Savas.Z.alinan > 1 && Savas.Z.saldiriMaks === 3, "HARD seçilir ve uygulanır", Savas.Z.alinan + " " + Savas.Z.saldiriMaks);
    bas("asagi"); bas("asagi"); bas("asagi"); bas("a");
    ok(Kayit.veri.ayar.kan === false && Dunya.kan === false, "kan kapatılır", Dunya.kan);
    var kopya = JSON.stringify(Kayit.veri); Kayit.veri = null; Kayit.yukle();
    ok(JSON.stringify(Kayit.veri) === kopya, "ayarlar tarayıcıda saklanır", Kayit.veri.ayar.zorluk);
    bas("asagi"); bas("a"); ok(Oyun.durum === "kontroller", "CONTROLS sayfası", Oyun.durum);
    ilerle(20); bas("a"); ilerle(20);
    bas("asagi"); bas("a"); bas("a");
    ok(Kayit.veri.ayar.zorluk === 1 && Kayit.veri.acik === 1 && Dunya.kan === true, "kayıt silme iki basışla", Kayit.veri.acik);
    // Zorluk başlangıç hakkını belirler
    Kayit.ayarla("zorluk", 0); Oyun.yeniOyun(1, ["alex"]);
    ok(Oyun.oyuncular[0].hak === 5 && Savas.Z.alinan < 1, "EASY: 5 hak, az hasar", Oyun.oyuncular[0].hak);
    Kayit.ayarla("zorluk", 1);
    // Alıştırma
    menudenSec("TRAINING"); ilerle(20); bas("a");
    ok(Oyun.durum === "oyna" && Oyun.egitim, "TRAINING açılır", Oyun.durum);
    var p = Oyun.oyuncular[0], e = D.varliklar.filter(function (v) { return v.takim === "dusman"; })[0], s0 = Oyun.sure;
    bas("baslat"); var e2 = D.varliklar.filter(function (v) { return v.takim === "dusman"; })[0];
    ok(e && e2 && e.tip !== e2.tip, "ENTER sıradaki rakibi getirir", e.tip + " -> " + e2.tip);
    p.can = 5; ilerle(60 * 20);
    ok(p.can > 5 && p.hak === 9 && Oyun.sure >= s0 - 1 && Oyun.durum === "oyna", "alıştırmada can ve süre tükenmez", "can " + p.can);
    ok(D.varliklar.some(function (v) { return v.takim === "dusman"; }), "rakip yenilince yenisi gelir");
    bas("dur"); ilerle(20); bas("asagi"); bas("a"); ilerle(2);
    ok(Oyun.durum === "menu" && !Oyun.egitim, "duraklat menüsünden alıştırmadan çıkılır", Oyun.durum);
    // Oyun sonu: puan tabloya girerse isim girilir
    p = oyunaGir(true); p.puan = 999999; p.hak = 1; p.can = 0; p.dus(1, 1); ilerle(60 * 3);
    ok(Oyun.durum === "devam", "son hak gidince CONTINUE", Oyun.durum);
    ilerle(60 * 11);
    ok(Oyun.durum === "bitti" && Kayit.veri.devam && Kayit.veri.devam.no === 1, "GAME OVER, CONTINUE kaydı", Oyun.durum);
    ilerle(60 * 5);
    ok(Oyun.durum === "isim", "yüksek puan: isim girişi", Oyun.durum);
    ilerle(30); bas("yukari"); bas("a"); bas("a"); bas("yukari"); bas("yukari"); bas("a");
    ok(Oyun.durum === "skorlar" && Kayit.veri.skorlar[0].ad === "BAC" && Kayit.veri.skorlar[0].puan === 999999 && Menu.vurgu === 0, "isim tabloya 1. sıradan yazılır", Kayit.veri.skorlar[0].ad);
    ilerle(30); bas("a");
    ok(Oyun.durum === "baslik", "puan tablosundan başlığa", Oyun.durum);
    // Düşük puan: isim girişi yok
    p = oyunaGir(true); p.puan = 10; Menu.oyunSonu(1);
    ok(Oyun.durum === "skorlar", "düşük puanda doğrudan tablo", Oyun.durum);
    // Final -> jenerik -> tablo
    p = bolumeGir(8, 0, 0); p.puan = 5; Oyun.gec("final"); ilerle(60 * 5); bas("a");
    ok(Oyun.durum === "jenerik", "finalden sonra jenerik", Oyun.durum);
    G.ayarla(0, "a", true); ilerle(60 * 20); G.ayarla(0, "a", false); ilerle(60);
    ok(Oyun.durum === "skorlar", "jenerik biter, puan tablosu", Oyun.durum);
    // Menüden jenerik ve puan tablosu, geri dönüş
    menudenSec("CREDITS"); ilerle(30); bas("baslat");
    ok(Oyun.durum === "menu", "menüden açılan jenerik menüye döner", Oyun.durum);
    menudenSec("RANKING"); ilerle(30); bas("b");
    ok(Oyun.durum === "menu", "RANKING menüye döner", Oyun.durum);
    // Her menü ekranı hatasız çizilir
    ["menu", "karakter", "zorluk", "secim", "ayarlar", "kontroller", "skorlar", "jenerik"].forEach(function (d) {
      if (d === "karakter" || d === "zorluk") Menu.karakterAc({ iki: true, bolum: 1 });
      Oyun.gec(d); ilerle(2); Motor.cizdir();
    });
    ok(true, "bütün menü ekranları çizilir");
    Kayit.sifirla(); temiz();
  }

  function cilaTestleri() {
    // Parçalar geçerli: melodi yalnız derece, - ve . içerir; ölçüler tam
    var bozuk = [];
    Object.keys(Muzik.PARCALAR).forEach(function (ad) {
      var p = Muzik.PARCALAR[ad], tk = p.melodi.trim().split(/\s+/);
      if (tk.some(function (t) { return !/^(\d+|-|\.)$/.test(t); }) || tk.length % 8 || p.bas.length !== 16 || !(Muzik.bilgi(ad).sure > 0)) bozuk.push(ad);
    });
    ok(!bozuk.length, "müzik parçaları geçerli", Object.keys(Muzik.PARCALAR).length + " parça" + (bozuk.length ? ", bozuk: " + bozuk.join(",") : ""));
    // Duruma göre parça
    temiz(); Oyun.gec("baslik"); ilerle(2);
    ok(Muzik.simdiki() === "baslik", "başlıkta başlık müziği", Muzik.simdiki());
    var p = oyunaGir(true); ilerle(2);
    ok(Muzik.simdiki() === "b1", "1. bölüm müziği", Muzik.simdiki());
    var b = Oyun.bolum.dogur(["bruno", 1, 30, 0]); ilerle(2);
    ok(Muzik.simdiki() === "patron", "patron gelince patron müziği", Muzik.simdiki());
    bas("dur"); ilerle(2);
    ok(Oyun.durum === "duraklat" && Muzik.simdiki() === "patron", "duraklatınca müzik sürer (kısık)", Muzik.simdiki());
    ilerle(20); bas("dur"); ilerle(2);
    // Patron K.O.: ağır çekim ve yazı
    b.x = p.x + 20; b.z = p.z; b.can = 1; b.dokunulmaz = 0; b.durumAyarla("bekle", "durus"); p.yon = 1;
    b.hasarAl(p, { hasar: 5 }, 1);
    ok(D.yavas > 0 && Oyun.koYazi > 0, "patron yenilince ağır çekim ve K.O.", "yavas " + D.yavas + ", yazı " + Oyun.koYazi);
    var t0 = Oyun.bolumSaat; ilerle(60);
    ok(Oyun.bolumSaat - t0 < 0.6, "ağır çekimde oyun yavaşlar", (Oyun.bolumSaat - t0).toFixed(2) + " sn / 1 sn");
    ilerle(120);
    ok(Muzik.simdiki() === "b1" && D.yavas <= 0, "patron bitince bölüm müziği döner", Muzik.simdiki());
    // Vuruş sayacı
    p = oyunaGir(true); var e = pasifDusman("brick", p.x + 22, p.z); e.can = 999; p.yon = 1;
    for (var i = 0; i < 4; i++) { bas("a"); ilerle(16); }
    ok(p.seri >= 3 && p.seriT > 0, "vuruş sayacı (HITS)", p.seri);
    ilerle(100);
    ok(!(p.seriT > 0), "sayaç 1,4 sn sonra söner", p.seriT.toFixed(2));
    // 8. bölümde son patron müziği
    p = bolumeGir(8, 0, 0); Oyun.bolum.dogur(["kane", 1, 30, 0]); ilerle(2);
    ok(Muzik.simdiki() === "kane", "8. bölümde son patron müziği", Muzik.simdiki());
    // Bölüm sonu, final
    Oyun.gec("temiz"); Oyun.sonuc = { sure: 0, can: 0, not: "A", sayac: 0 }; ilerle(2);
    ok(Muzik.simdiki() === "temiz", "bölüm sonu ezgisi", Muzik.simdiki());
    Oyun.gec("final"); ilerle(2);
    ok(Muzik.simdiki() === "son", "final müziği", Muzik.simdiki());
    // M tuşu müziği kapatıp açar
    var a0 = Muzik.acik();
    window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyM" }));
    var a1 = Muzik.acik();
    window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyM" }));
    ok(a1 === !a0 && Muzik.acik() === a0, "M tuşu müziği açar/kapatır", a0 + " -> " + a1);
    // Her sahnenin hava efekti kurulur ve çizilir
    var tur = [];
    Bolumler.LISTE.forEach(function (v) {
      v.kisimlar.forEach(function (k, ki) {
        bolumeGir(v.no, ki, 0); ilerle(120); Motor.cizdir();
        tur.push(k.arka + ":" + Hava.tur + (Hava.p.length ? "(" + Hava.p.length + ")" : ""));
      });
    });
    ok(tur.every(function (s) { return !/:null/.test(s); }) && tur.filter(function (s) { return /\(\d+\)/.test(s); }).length >= 9, "her sahnede hava efekti", tur.join(" "));
    temiz();
  }

  function ikiOyuncuTestleri() {
    // Başlıkta 2P START iki kişilik oyun başlatır
    temiz(); Oyun.gec("baslik"); ilerle(30); bas("baslat", 1, 1);
    ok(Oyun.durum === "menu" && Menu.sec === 1, "başlıkta 2P START: menüde 2 PLAYERS seçili", Menu.sec);
    ilerle(20); bas("a"); ilerle(20);
    // 1P DANIEL'i seçer; 2P de DANIEL'i seçmeye çalışır: olmaz, ALEX'i seçer
    bas("sag"); bas("a"); bas("a", 1, 1);
    ok(Oyun.durum === "karakter" && !Menu.secim.o[1].tamam, "iki oyuncu aynı kardeşi seçemez", Menu.secim.o[1].imlec);
    bas("sag", 1, 1); bas("a", 1, 1); ilerle(20); bas("a");
    ok(Oyun.oyuncular.length === 2 && Oyun.oyuncular[0].kar === "daniel" && Oyun.oyuncular[1].kar === "alex", "iki oyunculu oyun seçilen kardeşlerle başlar", Oyun.oyuncular.map(function (o) { return o.kar; }).join(","));
    temiz(); Oyun.gec("baslik"); ilerle(30); bas("baslat"); ilerle(20); bas("a"); ilerle(20);
    ok(Oyun.durum === "karakter" && !Menu.secim.o[1].var, "1 PLAYER: tek oyuncu seçimi", Oyun.durum);
    bas("baslat", 1, 1);
    ok(Menu.secim.o[1].var, "2P karakter ekranında da katılır", Menu.secim.o[1].var);
    // Oyun sırasında katılma
    var p = oyunaGir(true); ilerle(5); bas("baslat", 1, 1);
    var q = Oyun.oyuncular[1];
    ok(Oyun.oyuncular.length === 2 && q && D.varliklar.indexOf(q) >= 0 && q.hak === 3, "2P oyun sırasında katılır", Oyun.oyuncular.length);
    // Ayrı tuşlar
    ilerle(100); var x1 = p.x, x2 = q.x;
    G.ayarla(1, "sag", true); ilerle(30); G.ayarla(1, "sag", false); ilerle(2);
    ok(q.x - x2 > 25 && Math.abs(p.x - x1) < 1, "2P kendi tuşlarıyla yürür", Math.round(q.x - x2) + " / " + Math.round(p.x - x1));
    // Dost ateşi yok
    p.x = 300; p.z = 30; p.yon = 1; q.x = 320; q.z = 30; q.dokunulmaz = 0; var c2 = q.can;
    bas("a"); ilerle(12); bas("b"); ilerle(30);
    ok(q.can === c2 && q.durum !== "dus", "oyuncular birbirine vuramaz", c2 - q.can);
    // Ortak kamera: geride kalan ekrandan atılmaz
    p.x = D.kam.x + 30; q.x = D.kam.x + 200; D.kam.kilit = 5000;
    G.ayarla(1, "sag", true); ilerle(60 * 5); G.ayarla(1, "sag", false); ilerle(2);
    ok(p.x >= D.kam.x + 10 && q.x <= D.kam.x + 384 - 10, "kamera iki oyuncuyu ekranda tutar", "kam " + Math.round(D.kam.x) + ", 1P " + Math.round(p.x) + ", 2P " + Math.round(q.x));
    var k0 = D.kam.x;
    G.ayarla(0, "sag", true); ilerle(60 * 2); G.ayarla(0, "sag", false); ilerle(2);
    ok(D.kam.x > k0 + 40, "ikisi ilerleyince kamera ilerler", Math.round(k0) + " -> " + Math.round(D.kam.x));
    // İki oyuncuda zorluk
    ok(Dusman.jetonMaks(false) === 3, "iki oyuncuda 3 düşman aynı anda saldırır", Dusman.jetonMaks(false));
    var b = Oyun.bolum.dogur(["bruno", 1, 30, 0]);
    ok(b.canMaks === Math.round(Dusman.TIP.bruno.can * 1.4), "iki oyuncuda patron canı %40 fazla", b.canMaks);
    b.sil = true; ilerle(1);
    // Hakkı biten 2P START ile döner, oyun 1P ile sürer
    q.hak = 1; q.can = 0; q.dus(1, 1); ilerle(60 * 3);
    ok(q.yok && Oyun.durum === "oyna", "2P hakkı biter, oyun sürer", Oyun.durum);
    ok(Dusman.jetonMaks(false) === 2, "tek oyuncu kalınca jeton 2", Dusman.jetonMaks(false));
    bas("baslat", 1, 1);
    ok(!q.yok && q.hak === 3 && D.varliklar.indexOf(q) >= 0, "2P START ile yeniden katılır", q.hak);
    // İkisi de ölünce devam ekranı
    p.hak = 1; q.hak = 1; p.can = 0; q.can = 0; p.dus(1, 1); q.dus(1, 1); ilerle(60 * 3);
    ok(Oyun.durum === "devam", "ikisinin de hakkı bitince CONTINUE", Oyun.durum);
    ilerle(40); bas("baslat"); ilerle(2);
    ok(Oyun.durum === "oyna" && !p.yok && !q.yok, "devam ikisini de geri getirir", Oyun.durum);
    // Bölüm sonu iki puan
    Oyun.bolum.bitti = true; D.varliklar = D.varliklar.filter(function (v) { return v.takim !== "dusman"; }); ilerle(60 * 3.2);
    ok(Oyun.durum === "temiz", "iki oyuncuyla bölüm sonu", Oyun.durum);
    temiz();
  }

  // Basit bot: en yakın düşmanla derinliği eşitle, yaklaş, P P P K; düşman yoksa sağa yürü
  function bot() {
    var p = oyunaGir(false); p.hak = 99;
    var kare = 0, sira = 0, bekle = 0, enUzun = 60 * 60 * 8, olum = 0, sonHak = p.hak;
    while (kare < enUzun && Oyun.durum === "oyna") {
      temiz();
      if (p.hak < sonHak) { olum += sonHak - p.hak; sonHak = p.hak; }
      var es = D.varliklar.filter(function (v) { return v.takim === "dusman" && !v.yerde() && v.durum !== "dus" && v.niyet !== "giris"; });
      if (p.durum === "tutuldu") { if (kare % 3 === 0) G.ayarla(0, "a", true); }
      else if (es.length) {
        es.sort(function (a, b) { return Math.abs(a.x - p.x) + Math.abs(a.z - p.z) * 2 - Math.abs(b.x - p.x) - Math.abs(b.z - p.z) * 2; });
        var e = es[0], dx = e.x - p.x, dz = e.z - p.z;
        if (Math.abs(dz) > 3) G.ayarla(0, dz > 0 ? "asagi" : "yukari", true);
        var men = 20 + e.gen * 0.3;
        if (Math.abs(dx) > men) G.ayarla(0, dx > 0 ? "sag" : "sol", true);
        else if (Math.abs(dx) < 10) G.ayarla(0, dx > 0 ? "sol" : "sag", true);
        else if (Math.abs(dz) <= 5 && bekle <= 0) {
          if ((dx > 0) !== (p.yon > 0)) G.ayarla(0, dx > 0 ? "sag" : "sol", true);
          else { G.ayarla(0, sira === 3 ? "b" : "a", true); sira = (sira + 1) % 4; bekle = 7; }
        }
      } else G.ayarla(0, "sag", true);
      if (bekle > 0) bekle--;
      ilerle(1); kare++;
    }
    temiz();
    for (var i = 0; i < 300 && Oyun.durum === "oyna"; i++) ilerle(1);
    ok(Oyun.durum === "temiz", "bot 1. bölümü bitirir", Oyun.durum + ", " + Math.round(kare / 60) + " sn, ölüm " + olum + ", puan " + p.puan);
    ok(olum <= 6, "1. bölüm zorluğu makul (bot ölümü)", olum);
  }

  // ---- Ekran görüntüsü sahneleri ----
  // Yüzler yakından: 8 karakter, satırlarda normal, kızgın, acı, mutlu (baş 3 kat)
  function yuzSahne(bas) {
    Oyun.gec("yuzlerTest");
    var l = [KARAKTERLER.alex.gor, KARAKTERLER.daniel.gor].concat(Object.keys(Dusman.TIP).map(function (k) { return Dusman.TIP[k].gor; }).filter(Boolean)).slice(bas, bas + 8);
    Motor.kur(function () {}, function (c) {
      c.fillStyle = "#2a2438"; c.fillRect(0, 0, 384, 216);
      ["durus", "yumruk1", "sersem", "alay"].forEach(function (a, j) {
        l.forEach(function (g, i) {
          var x = i * 48, y = j * 54, ol = g.olcek || 1;
          c.save(); c.beginPath(); c.rect(x + 1, y + 1, 46, 52); c.clip();
          c.fillStyle = "#3a3450"; c.fillRect(x + 1, y + 1, 46, 52);
          var s = 3 / ol; c.translate(x + 24, y + 24 + 47 * ol * s); c.scale(s, s);
          Iskelet.ciz(c, 0, 0, 1, Iskelet.poz(a, a === "yumruk1" ? 0.05 : 0.3, 0.3), g); c.restore();
        });
      });
    });
    Motor.cizdir();
  }
  function gorler() { return [KARAKTERLER.alex.gor, KARAKTERLER.daniel.gor].concat(Object.keys(Dusman.TIP).map(function (k) { return Dusman.TIP[k].gor; }).filter(Boolean)); }
  // Portreler: bütün karakterler (portreler), iki karakterin bütün ifadeleri (portreler2)
  function portreSahne(ifadeler) {
    Oyun.gec("yuzlerTest");
    Motor.kur(function () {}, function (c) {
      c.fillStyle = "#2a2438"; c.fillRect(0, 0, 384, 216);
      var l = gorler();
      if (!ifadeler) l.forEach(function (g, i) { var x = 2 + (i % 8) * 48, y = 2 + Math.floor(i / 8) * 71; c.fillStyle = "#1a1426"; c.fillRect(x, y, 44, 44); Iskelet.portre(c, x, y, 44, g, i % 2 ? -1 : 1, {}); });
      else ["normal", "kirp", "kizgin", "aci", "mutlu", "konus"].forEach(function (yz, i) {
        [l[0], l[l.length > 14 ? 14 : 3]].forEach(function (g, j) {
          var x = 4 + i * 63, y = 8 + j * 100; c.fillStyle = "#1a1426"; c.fillRect(x, y, 56, 56);
          Iskelet.portre(c, x, y, 56, g, 1, yz === "konus" ? { konus: true, t: 0 } : { yz: yz });
        });
      });
    });
    Motor.cizdir();
  }
  var SAHNELER = {
    baslik: function () { ilerle(160); ilerle(40); },
    hikaye: function () { ilerle(160); bas("baslat"); ilerle(200); },
    oyna: function () {
      var p = oyunaGir(false);
      G.ayarla(0, "sag", true); ilerle(150); G.ayarla(0, "sag", false); ilerle(160);
      bas("a"); ilerle(4);
    },
    kalabalik: function () {
      var p = oyunaGir(true); p.can = 9999;
      D.kam.x = 600; D.kam.kilit = 600; p.x = 790;
      ["rat", "spike", "brick", "rat"].forEach(function (t, k) { var d = new Dusman(t, 640 + k * 90, 10 + k * 12); d.niyet = "cevre"; D.varliklar.push(d); });
      ilerle(240);
    },
    tut: function () {
      var p = oyunaGir(true), e = pasifDusman("brick", p.x + 22, p.z);
      bas("a"); ilerle(4); G.ayarla(0, "sag", true);
      for (var i = 0; i < 30 && p.durum !== "tut"; i++) ilerle(1);
      G.ayarla(0, "sag", false); ilerle(1); bas("a"); ilerle(7);
    },
    ozel: function () {
      var p = oyunaGir(true); pasifDusman("rat", p.x + 26, p.z); pasifDusman("spike", p.x - 26, p.z + 4);
      G.ayarla(0, "a", true); G.ayarla(0, "b", true); ilerle(1); G.ayarla(0, "a", false); G.ayarla(0, "b", false); ilerle(14);
    },
    patron: function () {
      var p = oyunaGir(false); p.can = 9999;
      Oyun.bolum.dalga = 4; D.kam.x = 2176; D.kam.kilit = 2176; p.x = 2300;
      ilerle(200);
    },
    temiz: function () {
      oyunaGir(true); Oyun.bolum.bitti = true; ilerle(200); ilerle(120);
    },
    silah: function () {
      var p = oyunaGir(false); p.can = 9999; D.kam.kilit = 330; D.kam.x = 330; p.x = 470; p.z = 30;
      p.silah = { tip: "sopa", dayanik: 5 };
      var a = new Dusman("rat", 520, 30, "bicak"); a.niyet = "cevre"; D.varliklar.push(a);
      var b = new Dusman("brick", 400, 44, "boru"); b.niyet = "cevre"; D.varliklar.push(b);
      var z = new Dusman("spike", 620, 14, "zincir"); z.niyet = "cevre"; D.varliklar.push(z);
      Esyalar.birak("tavuk", 560, 52); Esyalar.birak("bicak", 380, 20);
      ilerle(30); bas("a"); ilerle(9);
    },
    tasi: function () {
      var p = oyunaGir(false); D.kam.kilit = 330; D.kam.x = 330; p.x = 400; p.z = 8; p.yon = 1;
      ilerle(5); bas("a"); ilerle(25);
      G.ayarla(0, "sag", true); ilerle(14); G.ayarla(0, "sag", false);
      var m = new Esyalar.Mermi({ tip: "varil", x: 560, z: 40, y: 30, vx: 200, vy: 40, agir: true, takim: "oyuncu", hasar: 0 }); m.donus = 1;
      D.mermiler.push(m); D.nesneler.push(new Esyalar.Nesne("cop", 640, 30)); D.nesneler[D.nesneler.length - 1].can = 1;
      ilerle(1);
    },
    b2: function () { var p = bolumeGir(2, 0, 560); koy(p, 600, 30); ilerle(30); },
    b2t: function () { var p = bolumeGir(2, 1, 400); koy(p, 500, 30); Oyun.bolum.dogur(["ghost", 1, 30, 0]); ilerle(90); },
    b3: function () { var p = bolumeGir(3, 0, 780); koy(p, 900, 10, 40); D.varliklar.push(new Dusman("guard", 1000, 40)); ilerle(150); },
    b4: function () { var p = bolumeGir(4, 0, 900); koy(p, 1000, 30); D.varliklar.push(new Dusman("ghost", 1080, 26)); ilerle(130); },
    b5: function () { var p = bolumeGir(5, 0, 600); koy(p, 660, 20); ilerle(30); },
    b5g: function () { var p = bolumeGir(5, 1, 500); koy(p, 600, 30); ilerle(60); },
    b6: function () { var p = bolumeGir(6, 0, 1100); koy(p, 1200, 30); Oyun.bolum.dogur(["guard", "k2", 30, 0]); ilerle(20); },
    b6a: function () { var p = bolumeGir(6, 1, 0); koy(p, 190, 30); Oyun.bolum.dogur(["rat", "u", 30, 0]); ilerle(25); },
    b7: function () { var p = bolumeGir(7, 0, 1100); koy(p, 1300, 8, 40); ilerle(60 * 2.4); },
    b8: function () { var p = bolumeGir(8, 0, 700); koy(p, 800, 30); ilerle(60); },
    final: function () { var p = bolumeGir(8, 0, 0); p.puan = 123450; Oyun.bolum.bitti = true; ilerle(360); bas("baslat"); ilerle(400); },
    // Aşama 9: menüler
    menu: function () { Kayit.sifirla(); Kayit.devamYaz(3, ["alex"]); ilerle(190); bas("baslat"); ilerle(40); },
    karakter: function () { ilerle(190); bas("baslat", 1, 1); ilerle(20); bas("a"); ilerle(20); bas("a"); ilerle(30); },
    zorluk: function () { Kayit.sifirla(); ilerle(190); bas("baslat"); ilerle(20); bas("a"); ilerle(20); bas("a"); ilerle(20); },
    secim: function () { Kayit.sifirla(); Kayit.bolumAc(5); Menu.bolumSec = 4; Oyun.gec("secim"); ilerle(20); },
    ayarlar: function () { Kayit.sifirla(); Oyun.gec("ayarlar"); Menu.ayarSec = 1; ilerle(20); },
    kontroller: function () { Oyun.gec("kontroller"); ilerle(20); },
    gorev: function () { Kayit.sifirla(); Oyun.yeniOyun(2, ["alex", "daniel"]); Oyun.gec("hikaye"); ilerle(60 * 5); },
    konusma: function () { Kayit.sifirla(); Oyun.yeniOyun(1, ["alex", "daniel"]); Oyun.gec("hikaye"); ilerle(30); bas("baslat"); ilerle(20); bas("a"); ilerle(30); bas("a"); bas("a"); ilerle(30); bas("a"); ilerle(70); },
    konusma2: function () { Kayit.sifirla(); Oyun.yeniOyun(5, ["daniel"]); Oyun.gec("hikaye"); ilerle(30); bas("baslat"); ilerle(80); },
    egitim: function () { Kayit.sifirla(); Oyun.egitimBaslat("daniel"); ilerle(120); },
    duraklat: function () { var p = oyunaGir(true); ilerle(5); bas("dur"); ilerle(20); bas("asagi"); },
    skorlar: function () { Kayit.sifirla(); Kayit.skorEkle("YOU", 80000, 5); Menu.vurgu = 2; Menu.skorDonus = "menu"; Oyun.gec("skorlar"); ilerle(20); },
    isim: function () { Kayit.sifirla(); var p = oyunaGir(true); p.puan = 54321; Menu.oyunSonu(3); ilerle(30); bas("yukari"); bas("a"); ilerle(10); },
    jenerik: function () { Menu.jenerikDonus = "menu"; Menu.jenerikAc(false); ilerle(60 * 9); },
    jenerik2: function () { Menu.jenerikDonus = "menu"; Menu.jenerikAc(false); ilerle(60 * 50); },
    // Bütün karakterlerin yüzleri yakından: üst sıra normal, alt sıra ifadeler (kızgın, acı, baygın, mutlu, kırpma)
    portreler: function () { portreSahne(false); }, portreler2: function () { portreSahne(true); },
    yuzler: function () { yuzSahne(0); }, yuzler2: function () { yuzSahne(8); }, yuzler3: function () { yuzSahne(16); },
    // Çevrim içi ekranlar (file:// açılışta ağ kapalı: bağlantı durumu elle verilir)
    online: function () { Cevrimici.kullanilabilir = function () { return true; }; Oyun.gec("online"); ilerle(20); },
    oda: function () { Cevrimici.b = { rol: "ev", durum: "bekliyor", kod: "KMRT", ping: 0 }; Oyun.gec("oda"); ilerle(20); },
    katil: function () { Menu.online.kod = [9, 4, 18, 2]; Menu.online.i = 2; Oyun.gec("katil"); ilerle(20); },
    baglan: function () { Cevrimici.b = { rol: "misafir", durum: "hata", hata: "oda-yok", kod: "KMRT" }; Oyun.gec("baglan"); ilerle(20); },
    onlinemenu: function () { Cevrimici.b = { rol: "ev", durum: "bagli", kod: "KMRT", ping: 42 }; Menu.ac(); ilerle(20); },
    misafir: function () { Cevrimici.b = { rol: "misafir", durum: "koptu", hata: "ayrildi", kod: "KMRT" }; Oyun.gec("misafir"); ilerle(20); },
    // Aşama 8: hava ve vuruş efektleri
    yagmur: function () { var p = oyunaGir(true); ilerle(150); },
    ko: function () {
      var p = oyunaGir(true), b = Oyun.bolum.dogur(["bruno", 1, 30, 0]); ilerle(5);
      b.x = p.x + 24; b.z = p.z; b.y = 0; b.niyet = "cevre"; b.can = 1; b.durumAyarla("bekle", "durus"); p.yon = 1;
      b.hasarAl(p, { hasar: 5, dusur: 1.2, agir: true }, 1); ilerle(25);
    },
    hits: function () {
      var p = oyunaGir(true), e = pasifDusman("brick", p.x + 22, p.z); e.can = 999; p.yon = 1;
      for (var i = 0; i < 5; i++) { bas("a"); ilerle(16); }
    },
    iki: function () {
      ilerle(190); bas("baslat", 1, 1); ilerle(60); bas("baslat"); ilerle(60 * 6);
      G.ayarla(0, "sag", true); G.ayarla(1, "sag", true); ilerle(60 * 2); G.ayarla(0, "sag", false); G.ayarla(1, "sag", false);
      ilerle(60 * 2); bas("a"); bas("a", 1, 1); ilerle(4);
    },
    iki2: function () {
      var p = oyunaGir(false); ilerle(5); bas("baslat", 1, 1); var q = Oyun.oyuncular[1]; q.hak = 1; q.can = 0; q.dus(1, 1); ilerle(60 * 3);
    },
    temiz2: function () {
      var p = oyunaGir(true); bas("baslat", 1, 1); ilerle(10); p.puan = 23450; Oyun.oyuncular[1].puan = 19870;
      Oyun.bolum.bitti = true; ilerle(60 * 3.2); ilerle(60 * 3);
    },
    dokunma: function () { if (window.Dokunma) Dokunma.zorla(); var p = oyunaGir(false); ilerle(30); }
  };

  function sonucYaz() {
    var pre = document.getElementById("SONUC");
    yaz("konsol hatalari " + __errs.length);
    __errs.forEach(function (h) { yaz("HATA konsol: " + h); });
    yaz("BITTI");
    pre.textContent = satir.join("\n"); pre.hidden = false;
  }

  var h = location.hash.slice(1);
  try {
    if (h === "test") { testler(); sonucYaz(); }
    else if (h.indexOf("shot-") === 0 && SAHNELER[h.slice(5)]) { SAHNELER[h.slice(5)](); Motor.cizdir(); }
  } catch (err) {
    __errs.push("istisna: " + err.message + " " + (err.stack || "").split("\n")[1]);
    if (h === "test") sonucYaz();
  }
})();
