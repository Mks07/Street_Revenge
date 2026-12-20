// Düşman ve patron denge testi: basit bot her türe karşı tek başına dövüşür (1. bölüm, dalgasız).
// Bot zayıftır (yalnız P P P K): süre ve hasar insan oyuncu için üst sınırdır. Rastgelelik tohumludur.
// Çalıştırma: TEST_JS=tests/dusman-test.js bash tests/calistir.sh test
(function () {
  "use strict";
  var D = Dunya, G = Girdi, satir = [];
  function yaz(s) { satir.push(s); }
  function ok(kosul, ad, ek) { yaz((kosul ? "OK   " : "HATA ") + ad + (ek != null ? "  (" + ek + ")" : "")); }
  function ilerle(n) { Motor.ilerlet(n); }

  function oyunaGir() {
    G.temizle();
    Oyun.yeniOyun(); Oyun.gec("oyna");
    Oyun.bolum.dalga = 99; D.kam.kilit = 0; D.nesneler = []; D.esyalar = [];
    D.varliklar = D.varliklar.filter(function (v) { return v.takim !== "dusman"; });
    var p = Oyun.oyuncular[0]; p.can = 99999; p.hak = 99; p.x = 200; p.z = 30;
    return p;
  }

  // Bot: en yakın düşmanla derinliği eşitle, yaklaş, P P P K; yakalanınca bas
  function dovus(tipler, sn) {
    var p = oyunaGir(), es0 = tipler.map(function (t, i) { var e = new Dusman(t, 330 + i * 30, 20 + i * 20); D.varliklar.push(e); return e; });
    var kare = 0, sira = 0, bekle = 0;
    function canli() { return es0.filter(function (e) { return !e.sil && e.can > 0 && D.varliklar.indexOf(e) >= 0; }); }
    while (kare < sn * 60 && canli().length) {
      G.temizle();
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
      }
      if (bekle > 0) bekle--;
      p.can = Math.max(p.can, 1000); // bot ölmesin; hasar ayrıca sayılır
      Oyun.sure = 999; // bölüm süresi dövüşü kesmesin
      Motor.ilerlet(1); kare++;
    }
    G.temizle();
    var kalan = es0.map(function (e) { return e.tip + " " + Math.max(0, Math.round(e.can)) + "/" + e.canMaks; }).join(", ");
    return { yendi: !canli().length, sn: Math.round(kare / 60), hasar: 0, kalan: kalan };
  }

  // Hasarı saymak için oyuncunun canını sarmala
  function olc(tipler, sn) {
    var top = 0, r;
    // can düşüşünü kare kare topla
    var ilk = Motor.ilerlet;
    Motor.ilerlet = function (n) { for (var i = 0; i < n; i++) { var p = Oyun.oyuncular[0], c = p.can; ilk.call(Motor, 1); if (p.can < c) top += c - p.can; } };
    try { r = dovus(tipler, sn); } finally { Motor.ilerlet = ilk; }
    r.hasar = top;
    return r;
  }

  function tohumla(t) { var tohum = t; Math.random = function () { tohum = (tohum * 1103515245 + 12345) % 2147483648; return tohum / 2147483648; }; }
  // Her dövüş kendi tohumlarıyla (biri değişince ötekiler kaymasın), birkaç kez: ortalama ve en kötü
  var TOHUMLAR = [12345, 777, 4242];
  function coklu(tipler, sn) {
    var l = TOHUMLAR.map(function (t, i) { tohumla(t + tipler.join("").length * 31 + i); return olc(tipler, sn); });
    var ort = function (f) { return Math.round(l.reduce(function (s, r) { return s + f(r); }, 0) / l.length); };
    return { yendi: l.every(function (r) { return r.yendi; }), sn: ort(function (r) { return r.sn; }), snMaks: Math.max.apply(null, l.map(function (r) { return r.sn; })),
      hasar: ort(function (r) { return r.hasar; }), hasarMaks: Math.max.apply(null, l.map(function (r) { return r.hasar; })), kalan: l.map(function (r) { return r.kalan; }).join(" | ") };
  }

  // Hasar kaynağı izi: #test-iz=kane ya da #test-iz=twinA,twinB
  function hasarIz(tipler) {
    for (var i = 0; i < 3; i++) {
      tohumla(TOHUMLAR[i] + tipler.join("").length * 31 + i);
      var say = {}, p0 = Oyuncu.prototype.hasarAl, dSay = {};
      Oyuncu.prototype.hasarAl = function (s, h, y) { var r = p0.call(this, s, h, y); var k = (s && s.tip) + ":" + (s && s.hareketAd) + ":" + r; say[k] = (say[k] || 0) + 1; return r; };
      var d0 = Dusman.prototype.hasarAl, dSay = {};
      Dusman.prototype.hasarAl = function (s, h, y) { var r = d0.call(this, s, h, y); var k = this.tip + ":" + this.durum + ":" + r; dSay[k] = (dSay[k] || 0) + 1; return r; };
      var r = olc(tipler, 300);
      Dusman.prototype.hasarAl = d0;
      Oyuncu.prototype.hasarAl = p0;
      yaz("  düşmana: " + JSON.stringify(dSay));
      yaz(tipler.join("+") + " " + i + ": " + r.sn + " sn hasar " + r.hasar + " " + JSON.stringify(say).slice(0, 600));
    }
  }
  function testler() {
    var sir = DusmanTipleri.SIRADAN, pat = DusmanTipleri.PATRON;
    sir.forEach(function (t) {
      var r = coklu([t], 60);
      ok(r.yendi, "bot " + t + " yener", "ort " + r.sn + " sn, aldığı hasar ort " + r.hasar + " en çok " + r.hasarMaks);
    });
    var gruplar = pat.filter(function (t) { return t !== "twinA" && t !== "twinB"; }).map(function (t) { return [t]; });
    gruplar.push(["twinA", "twinB"]);
    gruplar.forEach(function (g) {
      var r = coklu(g, 300);
      ok(r.yendi && r.snMaks <= 240, "bot " + g.join("+") + " patronunu 240 sn içinde yener", "ort " + r.sn + " sn (en uzun " + r.snMaks + "), aldığı hasar ort " + r.hasar + " en çok " + r.hasarMaks + " (oyuncu canı 80)" + (r.yendi ? "" : ", kalan " + r.kalan));
      ok(r.hasar > 0, g.join("+") + " hasar verir", r.hasar);
    });
  }

  function sonucYaz() {
    var pre = document.getElementById("SONUC");
    yaz("konsol hatalari " + __errs.length);
    __errs.forEach(function (h) { yaz("HATA konsol: " + h); });
    yaz("BITTI");
    pre.textContent = satir.join("\n"); pre.hidden = false;
  }

  try { var izm = location.hash.match(/^#test-iz=(.+)/); if (izm) { hasarIz(izm[1].split(",")); sonucYaz(); } } catch (err) { __errs.push("istisna " + err.message); sonucYaz(); }
  // #test: denge testi
  try { if (location.hash === "#test") { testler(); sonucYaz(); } }
  catch (err) { __errs.push("istisna: " + err.message + " " + (err.stack || "").split("\n")[1]); sonucYaz(); }
})();
