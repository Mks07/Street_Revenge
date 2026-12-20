// Hava: sahneye göre ön plan efektleri (çisenti, sağanak ve şimşek, kıvılcım, kulüp sisi ve ışık huzmesi, deniz serpintisi, toz,
// tünel ışığı, alarm) ve ekran parlaması. Yalnız görseldir: oyun mantığını ve testlerin sonucunu değiştirmez. Global: window.Hava
// Hava.kur(arka) kısım kurulurken, Hava.guncelle(dt) her adımda, Hava.ciz(c) dövüşçülerden sonra, Hava.flasCiz(c) en son çağrılır.
(function () {
  "use strict";
  var P = window.Piksel, D = window.Dunya, W = 384, H = 216;

  // Sahne (Arka adı) -> efekt türü
  var TUR = { 1: "cisenti", metro: "toz", tren: "tunel", fabrika: "kivilcim", kulup: "kulup", liman: "serpinti", gemi: "serpinti", kule: "cam", asansor: "dokuntu", us: "alarm", cati: "saganak" };

  var Hv = { tur: null, p: [], t: 0, simsek: 0, simsekBekle: 4, flas: 0, flasSure: 0, flasRenk: "#fff", flasGuc: 0, sonKam: 0, isik: 0 };

  function r(a, b) { return a + Math.random() * (b - a); }
  function zemin() { return D.ZU + r(0, D.ZM); } // ekranda yürünen yerin bir y değeri

  Hv.kur = function (arka) {
    Hv.tur = TUR[arka] || null; Hv.p = []; Hv.t = 0; Hv.simsek = 0; Hv.simsekBekle = r(3, 6); Hv.isik = 0;
    Hv.sonKam = D.kam.x;
  };

  // Ekran parlaması: guc 0..1, sure sn
  Hv.parla = function (guc, sure, renk) { Hv.flasGuc = guc; Hv.flas = Hv.flasSure = sure; Hv.flasRenk = renk || "#ffffff"; };

  function ekle(o) { if (Hv.p.length < 260) Hv.p.push(o); }

  Hv.guncelle = function (dt) {
    Hv.t += dt;
    if (Hv.flas > 0) Hv.flas -= dt;
    // Kamera kayınca dünyaya bağlı parçacıklar da kayar
    var dk = D.kam.x - Hv.sonKam; Hv.sonKam = D.kam.x;
    var tur = Hv.tur, du = window.Oyun && Oyun.bolum ? Oyun.bolum.durum : {};
    var ruz = du.ruzgar || 0;
    if (tur === "cisenti" || tur === "saganak") {
      var sag = tur === "saganak", n = sag ? 9 : 2;
      for (var i = 0; i < n; i++) ekle({ k: "damla", x: r(-40, W + 80), y: r(-30, 0), vx: sag ? -70 + ruz * 90 : -35, vy: sag ? r(380, 460) : r(230, 270), yer: zemin(), boy: sag ? 9 : 5 });
      if (sag) {
        Hv.simsekBekle -= dt;
        if (Hv.simsekBekle <= 0) { Hv.simsek = 0.5; Hv.simsekBekle = r(5, 11); if (window.Ses) Ses.cal("agir", { perde: 0.35, ses: 0.7 }); }
      }
    } else if (tur === "kivilcim") {
      if (Math.random() < dt * 14) ekle({ k: "kor", x: r(0, W), y: r(130, H), vx: r(-8, 8), vy: r(-38, -18), t: 0, sure: r(1.5, 3), dunya: true });
      if (Math.random() < dt * 0.7) { var kx = r(40, W - 40); for (var j = 0; j < 10; j++) ekle({ k: "kivilcim", x: kx, y: 26, vx: r(-60, 60), vy: r(-20, 60), t: 0, sure: r(0.5, 1.1), dunya: true }); }
    } else if (tur === "kulup") {
      if (Hv.p.length < 7) ekle({ k: "sis", x: r(-60, W), y: r(110, 200), vx: r(4, 10), rx: r(50, 90), ry: r(8, 14), t: 0, sure: r(8, 14) });
    } else if (tur === "serpinti") {
      if (Hv.p.filter(function (q) { return q.k === "sis"; }).length < 6) ekle({ k: "sis", x: r(-80, W), y: r(130, 205), vx: r(-12, -4), rx: r(70, 110), ry: r(5, 9), t: 0, sure: r(9, 15), beyaz: true });
      if (Math.random() < dt * 2.5) for (var s = 0; s < 6; s++) ekle({ k: "serpinti", x: W + 4, y: r(110, 170), vx: r(-160, -90), vy: r(-60, 0), t: 0, sure: r(0.5, 0.9) });
    } else if (tur === "toz" || tur === "dokuntu" || tur === "alarm" || tur === "cam") {
      var hedef = tur === "dokuntu" ? 40 : 26;
      if (Hv.p.length < hedef) ekle({ k: "toz", x: r(0, W), y: tur === "dokuntu" ? -4 : r(30, H), vx: r(-6, 6), vy: tur === "dokuntu" ? r(30, 70) : r(-4, 4), t: 0, sure: r(3, 7), dunya: true });
    } else if (tur === "tunel") {
      Hv.isik = (Hv.isik + dt * 1.6) % 1.4;
    }

    Hv.p = Hv.p.filter(function (q) {
      if (q.dunya) q.x -= dk;
      q.x += (q.vx || 0) * dt; q.y += (q.vy || 0) * dt;
      if (q.t != null) { q.t += dt; if (q.t > q.sure) return false; }
      if (q.k === "damla" && q.y >= q.yer) { if (Math.random() < 0.5) ekle({ k: "sicra", x: q.x, y: q.yer, t: 0, sure: 0.16 }); return false; }
      if (q.k === "kivilcim") q.vy += 160 * dt;
      if (q.k === "sis" && (q.x - q.rx > W + 10 || q.x + q.rx < -120)) return false;
      if (q.k === "toz" && (q.y > H + 4 || q.x < -10 || q.x > W + 10)) return false;
      return q.x > -140 && q.x < W + 140 && q.y < H + 20;
    });
    if (Hv.simsek > 0) Hv.simsek -= dt;
  };

  Hv.ciz = function (c) {
    var tur = Hv.tur;
    if (!tur) return;
    // Kulüp: tavandan süpüren renkli huzmeler
    if (tur === "kulup") {
      var renk = ["255,63,180", "63,232,255", "120,255,120"];
      for (var b = 0; b < 3; b++) {
        var a = Math.sin(Hv.t * (0.5 + b * 0.17) + b * 2.1), ux = 70 + b * 120, alt = 200;
        c.fillStyle = "rgba(" + renk[b] + ",0.07)";
        for (var y = 26; y < alt; y += 2) {
          var k = (y - 26) / (alt - 26), cx = ux + a * 110 * k, w = 4 + k * 46;
          c.fillRect(Math.round(cx - w / 2), y, Math.round(w), 2);
        }
      }
    }
    // Tünel: pencerelerden geçen ışık bandı (tren)
    if (tur === "tunel" && Hv.isik < 0.5) {
      var bx = Math.round(W + 40 - Hv.isik / 0.5 * (W + 120));
      c.fillStyle = "rgba(255,240,200,0.06)"; c.fillRect(bx, 26, 46, H - 26);
      c.fillStyle = "rgba(255,240,200,0.05)"; c.fillRect(bx + 10, 26, 22, H - 26);
    }
    Hv.p.forEach(function (q) {
      var x = Math.round(q.x), y = Math.round(q.y);
      if (q.k === "damla") {
        var sl = q.vx / q.vy;
        c.fillStyle = Hv.tur === "saganak" ? "rgba(190,205,240,0.45)" : "rgba(170,190,230,0.32)";
        for (var i = 0; i < q.boy; i++) c.fillRect(Math.round(x - sl * i), y - i, 1, 1);
      } else if (q.k === "sicra") {
        var e = Math.round(1 + q.t / q.sure * 3);
        c.fillStyle = "rgba(200,215,245,0.5)"; c.fillRect(x - e, y, 1, 1); c.fillRect(x + e, y, 1, 1); c.fillRect(x, y - e, 1, 1);
      } else if (q.k === "kor") {
        var g = 1 - q.t / q.sure;
        c.fillStyle = "rgba(255," + (120 + Math.round(80 * g)) + ",40," + (0.8 * g).toFixed(2) + ")"; c.fillRect(x, y, 1, 1);
        if (Math.floor(Hv.t * 10 + q.x) % 3 === 0) c.fillRect(x, y - 1, 1, 1);
      } else if (q.k === "kivilcim") {
        c.fillStyle = q.t < q.sure * 0.5 ? "#fff3a0" : "#ff9a30"; c.fillRect(x, y, 1, 1); c.fillRect(x - Math.sign(q.vx), y - 1, 1, 1);
      } else if (q.k === "sis") {
        var al = Math.min(1, q.t / 2, (q.sure - q.t) / 2) * (q.beyaz ? 0.07 : 0.06);
        if (al > 0) P.elips(c, x, y, Math.round(q.rx), Math.round(q.ry), q.beyaz ? "rgba(220,235,255," + al.toFixed(3) + ")" : "rgba(200,140,255," + al.toFixed(3) + ")");
      } else if (q.k === "serpinti") {
        c.fillStyle = "rgba(230,245,255," + (0.7 * (1 - q.t / q.sure)).toFixed(2) + ")"; c.fillRect(x, y, 1, 1);
      } else if (q.k === "toz") {
        var at = Math.min(1, q.t, q.sure - q.t);
        c.fillStyle = tur === "dokuntu" ? "rgba(150,140,130," + (0.6 * at).toFixed(2) + ")" : "rgba(230,230,210," + (0.28 * at).toFixed(2) + ")";
        c.fillRect(x, y, 1, 1);
      }
    });
    // Üs: alarm ışığının kırmızı nabzı
    if (tur === "alarm") { var nb = Math.max(0, Math.sin(Hv.t * 3.2)); c.fillStyle = "rgba(255,30,30," + (0.06 * nb).toFixed(3) + ")"; c.fillRect(0, 25, W, H - 25); }
    // Şimşek: iki kez çakan beyaz ışık
    if (Hv.simsek > 0) {
      var s = Hv.simsek, gs = s > 0.38 ? 0.45 : s > 0.3 ? 0 : s > 0.16 ? 0.3 : 0;
      if (gs) { c.fillStyle = "rgba(230,235,255," + gs + ")"; c.fillRect(0, 0, W, H); }
    }
  };

  Hv.flasCiz = function (c) {
    if (Hv.flas <= 0) return;
    var a = Hv.flasGuc * Math.max(0, Hv.flas / Hv.flasSure);
    c.globalAlpha = Math.min(1, a); c.fillStyle = Hv.flasRenk; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
  };

  window.Hava = Hv;
})();
