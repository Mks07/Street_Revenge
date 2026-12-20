// Bölüm botu: 8 bölümü her zorlukta baştan sona oynar (araziyi dolaşır, tehlikeden kaçar, canı azalınca yiyecek alır).
// Bot basittir (yalnız P P P K): ölüm sayısı ve süre insan oyuncu için üst sınırdır. Rastgelelik tohumludur.
// Çalıştırma: TEST_JS=tests/bolum-bot.js bash tests/calistir.sh test
//   seçerek: TEST_ARG="b=1,2,3&z=0,1" ... (b: bölümler, z: 0 EASY, 1 NORMAL, 2 HARD), s: tohum kaydırma (başka rastgele oyun). Varsayılan: bütün bölümler, NORMAL.
// Süre sınırı (240 sn) yüzünden bütün bölümler x 3 zorluk tek çalıştırmaya sığmaz: zorlukları ayrı çalıştırın.
(function () {
  "use strict";
  var D = Dunya, G = Girdi, satir = [];
  function yaz(s) { satir.push(s); }
  function ok(kosul, ad, ek) { yaz((kosul ? "OK   " : "HATA ") + ad + (ek != null ? "  (" + ek + ")" : "")); }

  // Ölüm sınırı (bot ölümü; 99 hakla oynar): bot zayıf olduğu için geniş
  var IZ = location.hash.indexOf("iz=1") >= 0;
  var OLUM_SINIR = [6, 10, 14];

  var refH = 0; // botun durduğu zemin: daha yüksek basamak ve çukur engel, aşağı inmek serbest
  function engelMi(x, z) {
    var f = Arazi.zemin(x, z);
    if (f === Arazi.CUKUR || f > refH + 6) return true;
    for (var i = 0; i < Arazi.tehlikeler.length; i++) {
      var t = Arazi.tehlikeler[i];
      if (t.tip === "bant") continue;
      var z0 = t.z0 != null ? t.z0 - 3 : t.z - 10, z1 = t.z1 != null ? t.z1 + 3 : t.z + 10, pay = t.tip === "disli" ? 14 : 6;
      if (x > t.x0 - pay && x < t.x1 + pay && z > z0 && z < z1) return true;
    }
    return false;
  }
  function yolAcik(x0, x1, z) {
    var y = x1 > x0 ? 1 : -1;
    for (var x = x0; (x1 - x) * y > 0; x += 4 * y) if (engelMi(x, z)) return false;
    return !engelMi(x1, z);
  }
  // Hedefe yürü: önü kapalıysa açık bir derinlik şeridi ara
  function yuru(p, tx, tz, durX) {
    var dx = tx - p.x, yon = dx > 0 ? 1 : -1, ileri = p.x + yon * Math.min(40, Math.abs(dx) + 6);
    var serit = null;
    if (Math.abs(dx) > durX && !yolAcik(p.x, ileri, p.z)) {
      var en = 1e9;
      for (var z = 4; z <= 56; z += 2) {
        if (!yolAcik(p.x, ileri, z) || !yolAcik(p.x, ileri, Math.max(0, z - 2)) || !yolAcik(p.x, ileri, Math.min(58, z + 2))) continue;
        // şeride giderken bulunduğu yerde engel olmasın
        var aci = true, a = Math.min(z, p.z), b = Math.max(z, p.z);
        for (var zz = a; zz <= b; zz += 2) if (engelMi(p.x, zz)) { aci = false; break; }
        if (!aci) continue;
        var m = Math.abs(z - p.z) + Math.abs(z - tz) * 0.5;
        if (m < en) { en = m; serit = z; }
      }
    }
    var hz = serit != null ? serit : tz;
    if (Math.abs(hz - p.z) > (serit != null ? 0.6 : 2)) {
      var sz = p.z + (hz > p.z ? 1 : -1) * Math.min(4, Math.abs(hz - p.z));
      // açık şeritten hedef derinliğe kayarken önü kapanacaksa kayma
      var kay = serit != null || Math.abs(dx) <= durX || yolAcik(p.x, ileri, sz);
      if (kay && !engelMi(p.x, sz)) G.ayarla(0, hz > p.z ? "asagi" : "yukari", true);
    }
    if (Math.abs(dx) > durX && (serit == null || Math.abs(serit - p.z) <= 1)) {
      if (!engelMi(p.x + yon * 6, p.z)) G.ayarla(0, yon > 0 ? "sag" : "sol", true);
    }
  }

  function oyna(no, zor, tohum) {
    Math.random = function () { tohum = (tohum * 1103515245 + 12345) % 2147483648; return tohum / 2147483648; };
    G.temizle();
    Kayit.ayarla("zorluk", zor);
    Oyun.yeniOyun(no, ["alex"]); Oyun.gec("oyna");
    var p = Oyun.oyuncular[0]; p.hak = 99;
    var sinir = (Oyun.bolum.veri.sure + 90) * 60, kare = 0, sira = 0, bekle = 0, olum = 0, sonHak = p.hak, sureBitti = 0;
    var olumler = [], olduYaz = false, olumX = p.x; var kasa;
    var sonX = p.x, sonZ = p.z, takili = 0, enAzSure = 999, yiyecek = 0, sonSure = Oyun.sure;
    while (kare < sinir && Oyun.durum === "oyna") {
      G.temizle(); refH = p.zemin || 0;
      if (p.hak < sonHak) { olum += sonHak - p.hak; sonHak = p.hak; if (sonSure < 1) sureBitti++; }
      if (p.oldu() && !olduYaz) { olduYaz = true; olumler.push(Math.round(olumX) + (p.dustu || p.gizli ? "çukur" : "")); } else if (!p.oldu()) { olduYaz = false; olumX = p.x; }
      sonSure = Oyun.sure; enAzSure = Math.min(enAzSure, Oyun.sure);
      if (p.yok || p.oldu && p.oldu()) { Motor.ilerlet(1); kare++; continue; }
      var es = D.varliklar.filter(function (v) { return v.takim === "dusman" && !v.yerde() && v.durum !== "dus" && v.niyet !== "giris" && v.x > D.kam.x - 10 && v.x < D.kam.x + 394; });
      var yemek = D.esyalar.filter(function (e) { return Esyalar.YIYECEK[e.tip] && Esyalar.YIYECEK[e.tip].can && e.y < 2 && !engelMi(e.x, e.z); })[0];
      if (p.tasinan) { if (bekle <= 0) { G.ayarla(0, "b", true); bekle = 12; } }
      else       if (p.durum === "tutuldu") { if (kare % 3 === 0) G.ayarla(0, "a", true); }
      else if (p.durum === "tut") { if (bekle <= 0) { G.ayarla(0, "a", true); bekle = 8; } }
      else if (yemek && p.can < p.canMaks * 0.5 && !p.silah) {
        if (Math.abs(yemek.x - p.x) < 8 && Math.abs(yemek.z - p.z) < 4) { if (bekle <= 0) { G.ayarla(0, "a", true); bekle = 10; yiyecek++; } }
        else yuru(p, yemek.x, yemek.z, 4);
      } else if (es.length) {
        es.sort(function (a, b) { return Math.abs(a.x - p.x) + Math.abs(a.z - p.z) * 2 - Math.abs(b.x - p.x) - Math.abs(b.z - p.z) * 2; });
        var e = es[0], dx = e.x - p.x, dz = e.z - p.z, men = 20 + e.gen * 0.3;
        var yan = dx > 0 ? -1 : 1;
        if (engelMi(e.x + yan * (men - 4), e.z) && !engelMi(e.x - yan * (men - 4), e.z)) yan = -yan;
        // Düşman blok üstünde: yanına gidip üstüne zıpla
        if (e.zemin - p.zemin > 6 && Math.abs(dx) < 60) {
          var zy = dz > 0 ? 1 : -1, bitisik = Arazi.zemin(p.x, p.z + zy * 4) > p.zemin + 6 || Arazi.zemin(p.x + (dx > 0 ? 6 : -6), p.z) > p.zemin + 6;
          if (Math.abs(dz) > 2) G.ayarla(0, zy > 0 ? "asagi" : "yukari", true);
          if (Math.abs(dx) > 12) G.ayarla(0, dx > 0 ? "sag" : "sol", true);
          if (p.yerdeMi() && (bitisik || (Math.abs(dz) < 6 && Math.abs(dx) < 30)) && bekle <= 0) { G.ayarla(0, "zipla", true); bekle = 20; }
        }
        else         if (Math.abs(dx) > men || Math.abs(dz) > 3) yuru(p, e.x + yan * (men - 4), e.z, 3);
        else if (Math.abs(dx) < 10) G.ayarla(0, dx > 0 ? "sol" : "sag", true);
        if (Math.abs(dx) <= men + 2 && Math.abs(dx) >= 10 && Math.abs(dz) <= 5 && bekle <= 0) {
          if ((dx > 0) !== (p.yon > 0)) G.ayarla(0, dx > 0 ? "sag" : "sol", true);
          else { G.ayarla(0, sira === 3 ? "b" : "a", true); sira = (sira + 1) % 4; bekle = 7; }
        }
      } else if ((kasa = D.nesneler.filter(function (n) { return !n.sil && n.can > 0 && !(n.botT > 360) && n.x > D.kam.x + 10 && n.x < D.kam.x + 374 && !engelMi(n.x - 22, n.z); })[0])) {
        // Düşman yok: kasayı kır (içinden yiyecek, silah çıkar)
        var kdx = kasa.x - p.x; kasa.botT = (kasa.botT || 0) + 1;
        if (kdx > 26 || kdx < 4 || Math.abs(kasa.z - p.z) > 3) yuru(p, kasa.x - 18, kasa.z, 3);
        else if (bekle <= 0) { if (p.yon < 0) G.ayarla(0, "sag", true); else { G.ayarla(0, "b", true); bekle = 12; } }
      } else {
        // Düşman yok: ileri (kısım sonunda sağ kenara kadar)
        yuru(p, Math.min(D.uzunluk - 8, D.kam.x + 380), 30, 2);
      }
      // Takılma: 1,5 sn yerinden oynamadıysa zıpla
      if (Math.abs(p.x - sonX) < 1 && Math.abs(p.z - sonZ) < 1 && !es.length) takili++; else takili = 0;
      if (takili > 90) { G.ayarla(0, "zipla", true); G.ayarla(0, "sag", true); takili = 0; }
      sonX = p.x; sonZ = p.z;
      if (IZ && kare % 60 === 0 && kare > 60 * 60) yaz("iz " + Math.round(kare / 60) + " x " + p.x.toFixed(1) + " z " + p.z.toFixed(1) + " durum " + p.durum + " can " + Math.round(p.can) + " tuslar " + JSON.stringify(G.oyuncu(0)) + " es " + es.length + " yemek " + !!yemek + " || " + D.varliklar.filter(function (v) { return v.takim === "dusman"; }).map(function (v) { return v.tip + " x" + v.x.toFixed(1) + " z" + v.z.toFixed(1) + " y" + v.y.toFixed(2) + " vy" + v.vy.toFixed(1) + " zem" + v.zemin + " can" + v.can.toFixed(2) + "/" + v.canMaks + " dok" + v.dokunulmaz.toFixed(2) + " " + v.durum + " t" + v.t.toFixed(1) + " mermi " + v.mermi + " tutan " + !!v.tutan; }).join("; "));
      if (bekle > 0) bekle--;
      Motor.ilerlet(1); kare++;
    }
    G.temizle();
    var b = Oyun.bolum;
    return {
      bitti: Oyun.durum === "temiz", sn: Math.round(kare / 60), olum: olum, sureBitti: sureBitti, kalanSure: Math.max(0, Math.round(enAzSure)),
      yiyecek: yiyecek, puan: p.puan, olumler: olumler.join(" "), nerede: "kısım " + (b.kisimNo + 1) + " dalga " + b.dalga + " x " + Math.round(p.x) + " z " + Math.round(p.z) + " | " + D.varliklar.filter(function (v) { return v.takim === "dusman"; }).map(function (v) { return v.tip + "@" + Math.round(v.x) + "," + Math.round(v.z) + "," + Math.round(v.y) + " " + v.niyet + "/" + v.durum + " can " + Math.round(v.can); }).join("; ") + " | kam " + Math.round(D.kam.x) + " kilit " + Math.round(D.kam.kilit)
    };
  }

  function testler() {
    var arg = {};
    location.hash.replace(/^#test-?/, "").split("&").forEach(function (s) { var a = s.split("="); if (a[0]) arg[a[0]] = a[1]; });
    var bolumler = arg.b ? arg.b.split(",").map(Number) : [1, 2, 3, 4, 5, 6, 7, 8];
    var zorluklar = arg.z ? arg.z.split(",").map(Number) : [1];
    var ad = ["EASY", "NORMAL", "HARD"];
    zorluklar.forEach(function (z) {
      bolumler.forEach(function (no) {
        var r = oyna(no, z, 1000 + no * 7 + z + (Number(arg.s) || 0) * 9973);
        var ek = r.sn + " sn, ölüm " + r.olum + (r.sureBitti ? " (süre " + r.sureBitti + ")" : "") + ", en az kalan süre " + r.kalanSure + ", yiyecek " + r.yiyecek + ", puan " + r.puan + (r.olum ? ", ölüm yerleri " + r.olumler : "") + (r.bitti ? "" : ", kaldığı yer " + r.nerede);
        ok(r.bitti, ad[z] + " bot " + no + ". bölümü bitirir", ek);
        if (r.bitti) ok(r.olum <= OLUM_SINIR[z], ad[z] + " " + no + ". bölüm ölüm sınırı " + OLUM_SINIR[z], r.olum);
      });
    });
    Kayit.sifirla();
  }

  function sonucYaz() {
    var pre = document.getElementById("SONUC");
    yaz("konsol hatalari " + __errs.length);
    __errs.forEach(function (h) { yaz("HATA konsol: " + h); });
    yaz("BITTI");
    pre.textContent = satir.join("\n"); pre.hidden = false;
  }

  try { if (location.hash.indexOf("#test") === 0) { testler(); sonucYaz(); } }
  catch (err) { __errs.push("istisna: " + err.message + " " + (err.stack || "").split("\n")[1]); sonucYaz(); }
})();
