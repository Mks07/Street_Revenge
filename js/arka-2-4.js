// Arka 2-4: 2. bölüm metro (peron "metro", vagon içi "tren"), 3. bölüm fabrika ("fabrika"), 4. bölüm gece kulübü ("kulup").
// Arka.SAHNE'ye kaydolur. Durağan katmanlar fabrika işlevinde ekran dışı tuvallere bir kez çizilir;
// ciz yalnız birkaç drawImage ve küçük canlandırma yapar. Bütün çizim tam sayılı fillRect'tir.
(function () {
  "use strict";
  if (!window.Arka || !window.Arka.SAHNE || !window.Piksel) return;
  var P = window.Piksel, K = P.kutu, SAHNE = window.Arka.SAHNE;
  var W = 384, H = 216;

  // ---------------- Ortak yardımcılar ----------------
  function rgba(rgb, a) { return "rgba(" + rgb + "," + a + ")"; }
  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255); }
  function karma(n) { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; }

  // Satır başına dama düzeninde geçiş (yoğunluk 1..3 / 4)
  function dama(c, x, y, w, yogun, renk) {
    c.fillStyle = renk;
    for (var i = 0; i < w; i++) {
      var m = (i + y) % 4;
      if ((yogun === 1 && m === 0) || (yogun === 2 && (i + y) % 2 === 0) || (yogun === 3 && m !== 0)) c.fillRect(x + i, y, 1, 1);
    }
  }
  // Dikey renk bantları, aralarında dama geçişi
  function bantlar(c, x, y0, w, y1, renk) {
    var n = renk.length, bh = (y1 - y0) / n, i;
    for (i = 0; i < n; i++) { var a = y0 + Math.round(i * bh), b = y0 + Math.round((i + 1) * bh); K(c, x, a, w, b - a, renk[i]); }
    for (i = 0; i < n - 1; i++) {
      var y = y0 + Math.round((i + 1) * bh);
      if (bh >= 4) { dama(c, x, y - 2, w, 1, renk[i + 1]); dama(c, x, y - 1, w, 2, renk[i + 1]); }
    }
  }
  function kamSinir(kamX, son) { return Math.max(0, Math.min(son, Math.round(kamX || 0))); }
  // Yatay döşenen şerit (tünel gibi)
  function doseYatay(ctx, tuval, kay, y, gen) {
    var x = -(Math.round(kay) % gen + gen) % gen;
    for (; x < W; x += gen) ctx.drawImage(tuval, x, y);
  }
  // Sarsıntıda yakın katmanın dışında kalan kenar
  function kenarDoldur(ctx, nx, en, renk) {
    ctx.fillStyle = renk;
    if (nx > 0) ctx.fillRect(0, 0, nx, H);
    if (nx + en < W) ctx.fillRect(nx + en, 0, W - nx - en, H);
  }
  // durum.isik: karanlık bölüm (1 = normal)
  function karart(ctx, durum, renk) {
    var isik = durum && typeof durum.isik === "number" ? Math.max(0, Math.min(1, durum.isik)) : 1;
    var a = (1 - isik) * 0.88;
    if (a > 0.01) { ctx.globalAlpha = a; ctx.fillStyle = renk; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    return a;
  }
  // Neon tüp (yatay ya da dikey), parıltılı
  function neonTup(c, x, y, uz, renk, dikey) {
    var rgb = hexRgb(renk), cek = P.ton(renk, 1.6);
    function r(dx, dy, w, h, col) { if (dikey) K(c, x + dy, y + dx, h, w, col); else K(c, x + dx, y + dy, w, h, col); }
    r(-3, -6, uz + 6, 15, rgba(rgb, 0.05));
    r(-1, -3, uz + 2, 9, rgba(rgb, 0.1));
    r(0, -1, uz, 5, rgba(rgb, 0.16));
    r(0, 0, uz, 3, renk);
    r(0, 1, uz, 1, cek);
  }
  function seritTehlike(c, x, y, w, h) { // sarı-siyah çapraz şerit
    K(c, x, y, w, h, "#16140e");
    c.fillStyle = "#d0a020";
    for (var j = 0; j < h; j++) for (var i = -h; i < w; i += 12) {
      var a = Math.max(0, i + j), b = Math.min(w, i + j + 6);
      if (b > a) c.fillRect(x + a, y + j, b - a, 1);
    }
    K(c, x, y, w, 1, "rgba(255,255,255,0.15)"); K(c, x, y + h - 1, w, 1, "rgba(0,0,0,0.3)");
  }

  // =====================================================================
  // 1) METRO: gece istasyon peronu (soğuk yeşilimsi floresan)
  // =====================================================================
  function karoDuvar(c, rng, x0, y0, w, y1, renk, harc, serit) {
    K(c, x0, y0, w, y1 - y0, harc);
    var tonlar = [renk, P.ton(renk, 0.94), P.ton(renk, 1.05), P.ton(renk, 0.86)], parl = {}, i;
    for (i = 0; i < 4; i++) parl[tonlar[i]] = P.ton(tonlar[i], 1.18);
    var bantTon = {};
    for (var y = y0; y < y1; y += 5) {
      var bant = serit ? serit(y) : null;
      if (bant && !bantTon[bant]) { bantTon[bant] = [bant, P.ton(bant, 0.9), P.ton(bant, 1.25)]; }
      for (var x = x0; x < x0 + w; x += 8) {
        var v = rng(), col;
        if (bant) col = v < 0.7 ? bantTon[bant][0] : bantTon[bant][1];
        else col = v < 0.6 ? tonlar[0] : v < 0.8 ? tonlar[1] : v < 0.95 ? tonlar[2] : tonlar[3];
        var tw = Math.min(7, x0 + w - x), th = Math.min(4, y1 - y);
        K(c, x, y, tw, th, col);
        K(c, x, y, 1, 1, bant ? bantTon[bant][2] : parl[col]);
        if (v > 0.986) { K(c, x + 2, y + 1, 3, 2, harc); K(c, x + 3, y + 2, 1, 1, "#3a3a30"); }
      }
    }
    // kir: akıntılar, alt kısımda kararma, soğuk yeşil yıkama
    for (i = 0; i < w / 7; i++) K(c, x0 + Math.floor(rng() * w), y0 + Math.floor(rng() * (y1 - y0 - 12)), 1, 4 + Math.floor(rng() * 20), "rgba(40,44,28,0.16)");
    for (i = 0; i < 10; i++) dama(c, x0, y1 - 10 + i, w, Math.min(3, 1 + (i >> 2)), "rgba(26,30,20,0.35)");
    K(c, x0, y0, w, y1 - y0, "rgba(20,70,60,0.16)");
    K(c, x0, y0, w, 3, "rgba(0,0,0,0.4)"); dama(c, x0, y0 + 3, w, 2, "rgba(0,0,0,0.3)"); dama(c, x0, y0 + 4, w, 1, "rgba(0,0,0,0.3)");
  }

  function metroAfis(c, rng, x, y, tur) {
    var w = 46, h = 32, i;
    K(c, x - 3, y - 3, w + 6, h + 6, "#1c2120"); K(c, x - 3, y - 3, w + 6, 1, "#5a6462"); K(c, x - 3, y + h + 2, w + 6, 1, "#0c0f0e");
    if (tur === 0) { // gazoz
      K(c, x, y, w, h, "#c8402c"); K(c, x, y + h - 8, w, 8, "#a02c1c");
      K(c, x + 6, y + 11, 9, 18, "#2a9a5a"); K(c, x + 8, y + 5, 5, 6, "#2a9a5a"); K(c, x + 8, y + 3, 5, 2, "#e0e0e0");
      K(c, x + 7, y + 15, 7, 7, "#f0e8d0"); K(c, x + 7, y + 11, 1, 17, "#7ae0a8"); K(c, x + 14, y + 11, 1, 18, "#1a6a3a");
      P.yazi(c, "FIZZ", x + 19, y + 6, "#ffe040", { golge: "#5a1008" });
      for (i = 0; i < 7; i++) K(c, x + 20 + Math.floor(rng() * 22), y + 16 + Math.floor(rng() * 8), 1, 1, "#ffd0c0");
      K(c, x + 19, y + 26, 22, 1, "#f0e8d0"); K(c, x + 19, y + 28, 15, 1, "#f0e8d0");
    } else if (tur === 1) { // film: koşan siluet
      bantlar(c, x, y, w, y + h, ["#0e1236", "#161a46", "#222454", "#3a2a5a"]);
      P.elips(c, x + 35, y + 11, 6, 6, "#e8e0c0"); P.elips(c, x + 37, y + 10, 4, 5, "#c8c0a0");
      for (i = 0; i < w; i += 5) K(c, x + i, y + 20 + Math.floor(rng() * 6), 5, 12, "#0a0a1a");
      K(c, x + 18, y + 13, 3, 3, "#d83a2a"); K(c, x + 18, y + 16, 3, 6, "#d83a2a");
      P.cizgi(c, x + 18, y + 22, x + 14, y + 27, 1, "#d83a2a"); P.cizgi(c, x + 20, y + 22, x + 24, y + 26, 1, "#d83a2a");
      P.cizgi(c, x + 19, y + 17, x + 23, y + 15, 1, "#d83a2a"); P.cizgi(c, x + 18, y + 17, x + 14, y + 19, 1, "#d83a2a");
      P.yazi(c, "RUN!", x + 3, y + 3, "#ff5a3a", { golge: "#200810" });
    } else if (tur === 2) { // spor salonu
      K(c, x, y, w, h, "#e0b030"); K(c, x, y, w, 3, "#f0d060");
      K(c, x + 8, y + 12, 30, 3, "#1a1a1a"); K(c, x + 6, y + 7, 4, 13, "#1a1a1a"); K(c, x + 36, y + 7, 4, 13, "#1a1a1a");
      K(c, x + 3, y + 9, 3, 9, "#1a1a1a"); K(c, x + 40, y + 9, 3, 9, "#1a1a1a");
      P.yazi(c, "PUMP", x + 11, y + 22, "#1a1a1a");
    } else if (tur === 3) { // gezi
      bantlar(c, x, y, w, y + 20, ["#58a8d8", "#78c0e0", "#a8d8e8"]);
      P.elips(c, x + 33, y + 15, 6, 5, "#ffd050"); K(c, x, y + 18, w, 1, "#ffe8a0");
      for (i = 0; i < 4; i++) { K(c, x, y + 20 + i * 3, w, 3, i % 2 ? "#2a70b0" : "#3a84c4"); K(c, x + 4 + i * 9, y + 21 + i * 3, 6, 1, "#c8e8f8"); }
      P.yazi(c, "VISIT", x + 5, y + 3, "#ffffff", { golge: "#1a4a7a" });
    } else { // telefon
      K(c, x, y, w, h, "#6a34a8"); K(c, x, y + h - 6, w, 6, "#4a2080");
      K(c, x + 6, y + 6, 12, 22, "#1a1a22"); K(c, x + 7, y + 8, 10, 15, "#58d8e8"); K(c, x + 7, y + 8, 10, 2, "#a8f0f8"); K(c, x + 11, y + 25, 2, 1, "#5a5a66");
      P.yazi(c, "CALL", x + 22, y + 6, "#ffffff", { golge: "#2a0a4a" });
      K(c, x + 22, y + 16, 20, 1, "#d8c8f0"); K(c, x + 22, y + 19, 14, 1, "#d8c8f0");
    }
    // eskime, yırtık köşe, karalama
    K(c, x, y, w, h, "rgba(20,32,26,0.22)");
    if (rng() < 0.5) { for (i = 0; i < 6; i++) K(c, x + w - 6 + i, y + h - 1 - i, 6 - i, 1, "#b8b294"); }
    if (rng() < 0.45) {
      var px = x + 4 + Math.floor(rng() * 10), py = y + h - 4, rk = rng() < 0.5 ? "#e8409c" : "#20202a";
      for (i = 0; i < 6; i++) { var qx = px + 2 + Math.floor(rng() * 5), qy = y + 8 + Math.floor(rng() * (h - 12)); P.cizgi(c, px, py, qx, qy, 1, rk); px = qx; py = qy; }
    }
  }

  function istasyonTabela(c, x, y, metin, hat) {
    var tw = P.genislik(metin, 1), w = tw + 26;
    K(c, x - 2, y - 2, w + 4, 19, "#7a8482"); K(c, x - 2, y + 16, w + 4, 1, "#2a3230");
    K(c, x, y, w, 15, "#0e1212"); K(c, x + 1, y + 1, w - 2, 1, "#262c2c");
    P.elips(c, x + 9, y + 7, 5, 5, hat === "K" ? "#e0a020" : "#2a9a5a");
    P.yazi(c, hat, x + 7, y + 4, "#0e1212");
    P.yazi(c, metin, x + 18, y + 4, "#f2f2ea");
    return w;
  }

  function metroTreni() {
    var adet = 3, vw = 156, t = P.tuval(adet * vw, 78), c = t.ctx, i, j;
    for (i = 0; i < adet; i++) {
      var x = i * vw;
      K(c, x + 2, 2, vw - 4, 70, "#98a0a4"); K(c, x + 2, 2, vw - 4, 2, "#d0d8dc"); K(c, x + 2, 4, vw - 4, 1, "#6a7276");
      K(c, x + 2, 44, vw - 4, 5, "#e0a020"); K(c, x + 2, 49, vw - 4, 1, "#8a6010");
      for (j = x + 6; j < x + vw - 6; j += 3) K(c, j, 52, 1, 18, "#7e868a");
      for (j = x + 10; j + 16 < x + vw - 6; j += 24) {
        K(c, j - 1, 11, 18, 24, "#3a4246"); K(c, j, 12, 16, 22, "#dcecd8"); K(c, j, 12, 16, 3, "#a8bca8");
        if ((j * 7 + i) % 3) { P.elips(c, j + 6, 20, 2, 2, "#3a4440"); K(c, j + 4, 22, 5, 12, "#3a4440"); }
        if ((j * 3 + i) % 4 === 1) { P.elips(c, j + 12, 19, 2, 2, "#44403a"); K(c, j + 10, 21, 5, 13, "#44403a"); }
      }
      K(c, x + 50, 8, 1, 64, "#5a6266"); K(c, x + 74, 8, 1, 64, "#5a6266"); K(c, x + 62, 8, 1, 64, "#3a4246");
      K(c, x, 4, 2, 68, "#1a1c1e"); K(c, x + vw - 2, 4, 2, 68, "#1a1c1e");
      K(c, x + 2, 72, vw - 4, 6, "#141618");
    }
    K(c, 0, 4, 5, 68, "#7a8286"); K(c, 0, 6, 3, 30, "#2a3236"); K(c, 1, 56, 3, 3, "#fff8d0"); K(c, 1, 62, 3, 2, "#ff4040");
    return t.tuval;
  }

  SAHNE["metro"] = function (uzunluk) {
    uzunluk = Math.max(W + 300, Math.round(uzunluk || 2560));
    var rng = P.rastgele(20202), son = uzunluk - W;
    var TAVAN = 22, PERON = 140, GIRIS = 300, PF = 0.75, i, j, x;
    var enF = Math.ceil(son * PF) + W + 4;

    // ---- Uzak katman: rayların ötesindeki karo duvar, ray çukuru, tünel ağzı ----
    var ft = P.tuval(enF, 142), c = ft.ctx;
    K(c, 0, 0, enF, 142, "#090d0e");
    var tunelX = enF - 210, tunelW = 150;
    karoDuvar(c, rng, 0, TAVAN, enF, 118, "#cfc8a4", "#7e7a62", function (y) {
      if (y >= 47 && y < 52) return "#2e7d74";
      if (y >= 97 && y < 107) return "#255f58";
      return null;
    });
    K(c, 0, 52, enF, 1, "#1e4a44"); K(c, 0, 96, enF, 1, "#1e4a44");
    // tabelalar ve afişler
    var adlar = ["KESTREL AVE", "MARLOW SQ", "17TH ST", "IRONGATE"], hatlar = ["K", "M"];
    for (x = 70, i = 0; x < tunelX - 120; x += 170, i++) {
      if (i % 3 === 0) istasyonTabela(c, x, 28, adlar[(i / 3) % adlar.length], hatlar[(i / 3) % 2]);
      metroAfis(c, rng, x + 6, 60, (i * 3 + 1) % 5);
      if (i % 2 === 1) { // küçük yön levhası
        K(c, x + 80, 66, 30, 11, "#0e1212"); P.yazi(c, "EXIT", x + 82, 68, "#f0d040");
        K(c, x + 107, 70, 2, 3, "#f0d040"); K(c, x + 106, 71, 1, 1, "#f0d040");
      }
    }
    // duvar dibi ve ray çukuru
    K(c, 0, 118, enF, 6, "#2a302e"); K(c, 0, 118, enF, 1, "#4a5250"); K(c, 0, 123, enF, 1, "#151a19");
    K(c, 0, 124, enF, 18, "#05080a");
    K(c, 0, 126, enF, 2, "#3a3420"); K(c, 0, 125, enF, 1, "#5a5030");               // üçüncü ray kapağı
    for (x = 0; x < enF; x += 11) K(c, x, 131, 6, 9, "#161210");                    // traversler
    K(c, 0, 129, enF, 1, "#a4aeac"); K(c, 0, 130, enF, 2, "#3c4242");
    K(c, 0, 136, enF, 1, "#b8c2c0"); K(c, 0, 137, enF, 2, "#444a4a");
    for (i = 0; i < enF / 3; i++) K(c, Math.floor(rng() * enF), 132 + Math.floor(rng() * 9), 1, 1, rng() < 0.5 ? "#2a2826" : "#1c1a18");
    // tünel ağzı (sahnenin sonunda görünür)
    K(c, tunelX - 6, 34, tunelW + 12, 90, "#3a403c");
    for (j = 34; j < 124; j += 6) K(c, tunelX - 6, j, tunelW + 12, 1, "#2a302c");
    for (j = 0; j < 84; j++) {
      var kis = j < 10 ? Math.round(10 - Math.sqrt(100 - (10 - j) * (10 - j))) * 2 : 0;
      K(c, tunelX + kis, 40 + j, tunelW - kis * 2, 1, j < 6 ? "#0a0c0c" : "#030404");
    }
    for (j = 0; j < 4; j++) dama(c, tunelX, 41 + j, tunelW, 3 - (j >> 1), "#1a1e1c");
    K(c, tunelX, 124, tunelW, 18, "#020303");
    K(c, tunelX, 129, tunelW, 1, "#5a6260"); K(c, tunelX, 136, tunelW, 1, "#6a7270");
    var sinyalX = tunelX - 22;
    K(c, sinyalX, 66, 10, 24, "#101212"); K(c, sinyalX - 1, 65, 12, 1, "#3a4240"); K(c, sinyalX + 4, 90, 2, 28, "#2a302e");

    // ---- Geçen tren ----
    var tren = metroTreni(), trenW = tren.width;

    // ---- Yakın katman ----
    var nt = P.tuval(uzunluk, H), d = nt.ctx;
    bantlar(d, 0, 0, uzunluk, TAVAN, ["#06090a", "#090d0e", "#0d1213", "#111718"]);
    for (x = 0; x < uzunluk; x += 48) { K(d, x, 0, 5, TAVAN, "#0b1011"); K(d, x + 5, 0, 1, TAVAN, "#172021"); }
    K(d, 0, 9, uzunluk, 3, "#141a1b"); K(d, 0, 9, uzunluk, 1, "#1f2728");                // kablo kanalı
    K(d, 0, TAVAN - 3, uzunluk, 2, "#1e2627"); K(d, 0, TAVAN - 1, uzunluk, 1, "#2e3839");

    // giriş: turnike alanı
    karoDuvar(d, rng, 0, TAVAN, GIRIS, PERON, "#d8d2b4", "#8a8670", function (y) {
      if (y >= 47 && y < 52) return "#2e7d74";
      if (y >= 112) return "#235f58";
      return null;
    });
    // çıkış merdiveni
    K(d, 14, 36, 64, 104, "#2a302e"); K(d, 16, 38, 60, 102, "#080b0b");
    for (j = 0; j < 13; j++) {
      var sy0 = 134 - j * 6, ton = 1 - j * 0.065;
      K(d, 16, sy0, 60, 6, P.ton("#2c3432", ton)); K(d, 16, sy0, 60, 1, P.ton("#76807c", ton));
    }
    P.cizgi(d, 19, 130, 25, 52, 1, "#8a9290"); P.cizgi(d, 73, 130, 67, 52, 1, "#8a9290");
    K(d, 18, 130, 2, 10, "#6a7270"); K(d, 72, 130, 2, 10, "#6a7270");
    K(d, 22, 26, 48, 11, "#167a3a"); K(d, 22, 26, 48, 1, "#3ab060"); P.yazi(d, "EXIT", 28, 28, "#ffffff");
    K(d, 60, 29, 1, 6, "#ffffff"); K(d, 59, 30, 3, 1, "#ffffff"); K(d, 58, 31, 5, 1, "#ffffff");
    // bilet makineleri
    K(d, 90, 62, 64, 11, "#0e1212"); P.yazi(d, "TICKETS", 101, 64, "#f0f0e8");
    for (i = 0; i < 2; i++) {
      var mx = 92 + i * 32;
      K(d, mx, 78, 28, 64, "#2a4a7a"); K(d, mx, 78, 28, 3, "#4a6a9a"); K(d, mx + 26, 81, 2, 61, "#1a3258");
      K(d, mx + 4, 84, 20, 14, "#0e1a2a"); K(d, mx + 5, 85, 18, 12, "#6ad0dc"); K(d, mx + 5, 85, 18, 2, "#b0f0f4");
      K(d, mx + 7, 89, 10, 1, "#2a6a7a"); K(d, mx + 7, 92, 13, 1, "#2a6a7a");
      for (j = 0; j < 9; j++) K(d, mx + 6 + (j % 3) * 4, 102 + Math.floor(j / 3) * 4, 3, 2, "#c8d0d8");
      K(d, mx + 19, 103, 4, 6, "#101820"); K(d, mx + 6, 118, 16, 3, "#101820"); K(d, mx + 6, 132, 16, 6, "#1a2a44");
    }
    // turnikeler
    K(d, 166, 58, 80, 11, "#0e1212"); P.yazi(d, "TRAINS", 172, 60, "#f0f0e8");
    K(d, 233, 62, 2, 3, "#f0f0e8"); K(d, 235, 61, 1, 5, "#f0f0e8"); K(d, 236, 62, 1, 3, "#f0f0e8"); K(d, 237, 63, 1, 1, "#f0f0e8");
    for (i = 0; i < 3; i++) {
      var tx = 172 + i * 34;
      K(d, tx, 112, 12, 34, "#8a9294"); K(d, tx, 112, 12, 3, "#c0c8ca"); K(d, tx + 10, 115, 2, 31, "#5a6264"); K(d, tx, 115, 1, 31, "#aab2b4");
      K(d, tx + 2, 118, 7, 5, "#1a2024"); K(d, tx + 4, 119, 3, 2, "#40e070");
      P.elips(d, tx + 15, 126, 3, 3, "#6a7274"); K(d, tx + 15, 124, 12, 2, "#d0d8da"); K(d, tx + 15, 126, 1, 10, "#b0b8ba"); K(d, tx + 15, 126, 9, 1, "#9aa2a4");
      K(d, tx - 1, 145, 14, 1, "#2a302e");
    }
    // giriş duvarının bitişi: kalın kolon
    K(d, GIRIS - 16, TAVAN, 16, PERON - TAVAN + 4, "#3a4240"); K(d, GIRIS - 16, TAVAN, 2, PERON - TAVAN + 4, "#5a6462");
    K(d, GIRIS - 3, TAVAN, 3, PERON - TAVAN + 4, "#232a28");
    for (j = TAVAN + 12; j < PERON; j += 22) K(d, GIRIS - 14, j, 11, 1, "#2e3634");

    // taban
    K(d, 0, PERON, uzunluk, H - PERON, "#4a5452");
    bantlar(d, 0, PERON + 8, uzunluk, H, ["#4b5553", "#485250", "#444e4c", "#404947", "#3b4442", "#363e3c"]);
    for (x = 0; x < uzunluk; x += 64) K(d, x, PERON + 10, 1, H - PERON - 10, "#3a4240");
    K(d, 0, 178, uzunluk, 1, "#3a4240"); K(d, 0, 179, uzunluk, 1, "#55605d");
    for (i = 0; i < uzunluk * 1.4; i++) {
      var r = rng();
      K(d, Math.floor(rng() * uzunluk), PERON + 9 + Math.floor(rng() * (H - PERON - 9)), r < 0.15 ? 2 : 1, 1, r < 0.5 ? "#56605e" : r < 0.9 ? "#3c4644" : "#2a302f");
    }
    for (i = 0; i < uzunluk / 70; i++) P.elips(d, Math.floor(rng() * uzunluk), 160 + Math.floor(rng() * 50), 1 + Math.floor(rng() * 2), 1, "#323a38"); // sakız lekeleri
    for (i = 0; i < uzunluk / 400; i++) P.elips(d, 40 + Math.floor(rng() * (uzunluk - 80)), 170 + Math.floor(rng() * 34), 10 + Math.floor(rng() * 8), 3, "rgba(20,26,24,0.35)");
    // giriş tabanı: süpürgelik
    K(d, 0, PERON, GIRIS, 3, "#252c2a"); K(d, 0, PERON + 3, GIRIS, 1, "#5a6462");
    // peron kenarı ve sarı güvenlik şeridi
    var pl = uzunluk - GIRIS;
    K(d, GIRIS, PERON, pl, 2, "#9aa2a0"); K(d, GIRIS, PERON + 2, pl, 1, "#2a302f");
    K(d, GIRIS, PERON + 3, pl, 5, "#d4ae28"); K(d, GIRIS, PERON + 3, pl, 1, "#f0d050");
    for (x = GIRIS + 1; x < uzunluk; x += 3) { K(d, x, PERON + 4, 1, 1, "#a8861c"); K(d, x + 1, PERON + 6, 1, 1, "#a8861c"); }
    K(d, GIRIS, PERON + 8, pl, 1, "#353d3b"); dama(d, GIRIS, PERON + 9, pl, 2, "rgba(0,0,0,0.18)");
    for (i = 0; i < pl / 20; i++) K(d, GIRIS + Math.floor(rng() * pl), PERON + 3 + Math.floor(rng() * 5), 2 + Math.floor(rng() * 3), 1, "#8a7a3a");

    // kolonlar, banklar, çöp kutuları, saat
    var no = 1;
    for (x = GIRIS + 120, i = 0; x < uzunluk - 30; x += 200, i++) {
      K(d, x - 3, 136, 18, 9, "#3a4241"); K(d, x - 3, 136, 18, 1, "#5e6866"); K(d, x - 3, 144, 18, 1, "#1e2423");
      K(d, x, TAVAN - 2, 12, 138, "#2e6e66"); K(d, x, TAVAN - 2, 2, 138, "#1f4f4a"); K(d, x + 10, TAVAN - 2, 2, 138, "#173c38");
      K(d, x + 3, TAVAN - 2, 1, 138, "#4a9a90"); K(d, x + 7, TAVAN - 2, 1, 138, "#286059");
      for (j = 0; j < 6; j++) { K(d, x - 6 + j, TAVAN + j, 6 - j, 1, "#244a46"); K(d, x + 12, TAVAN + j, 6 - j, 1, "#1b3a36"); }
      for (j = TAVAN + 8; j < 134; j += 10) { K(d, x, j, 1, 1, "#7ac0b6"); K(d, x + 10, j, 1, 1, "#5a9a92"); }
      for (j = 0; j < 14; j++) K(d, x + Math.floor(rng() * 12), TAVAN + 6 + Math.floor(rng() * 110), 1, 1 + Math.floor(rng() * 2), "#6a4a34");
      K(d, x - 1, 74, 14, 9, "#e8e8e0"); K(d, x - 1, 82, 14, 1, "#8a8a80");
      P.yazi(d, (no < 10 ? "0" : "") + no, x, 75, "#1a1e1e"); no++;
      if (i % 2 === 0) { // bank
        var bx = x + 38;
        K(d, bx, 125, 44, 2, "#7a5030"); K(d, bx, 129, 44, 2, "#6a4428"); K(d, bx, 125, 44, 1, "#9a6a40");
        K(d, bx - 1, 134, 46, 3, "#8a5a34"); K(d, bx - 1, 134, 46, 1, "#b07a48"); K(d, bx - 1, 136, 46, 1, "#5a3a20");
        K(d, bx + 3, 125, 2, 21, "#2a3030"); K(d, bx + 39, 125, 2, 21, "#2a3030"); K(d, bx + 21, 137, 2, 9, "#2a3030");
        K(d, bx, 146, 46, 1, "rgba(0,0,0,0.3)");
      }
      if (i % 3 === 1) { // çöp kutusu
        var cx0 = x - 22;
        K(d, cx0, 130, 12, 16, "#245a3a"); K(d, cx0, 130, 2, 16, "#3a7a54"); K(d, cx0 + 10, 130, 2, 16, "#173a26");
        K(d, cx0 - 1, 128, 14, 3, "#1a2a20"); K(d, cx0 + 4, 127, 4, 1, "#1a2a20");
        for (j = 133; j < 145; j += 4) K(d, cx0, j, 12, 1, "#1d4a30");
      }
      if (i % 4 === 2) { // saat
        P.elips(d, x + 6, 50, 8, 8, "#1a2020"); P.elips(d, x + 6, 50, 7, 7, "#f0f0e6");
        K(d, x + 6, 45, 1, 5, "#1a1e1e"); K(d, x + 6, 50, 4, 1, "#1a1e1e"); K(d, x + 6, 43, 1, 1, "#8a8a80"); K(d, x + 6, 57, 1, 1, "#8a8a80");
      }
    }
    // tavandan asılı yön levhaları
    var asili = ["UPTOWN", "PLATFORM 2", "EXIT"];
    for (x = GIRIS + 220, i = 0; x < uzunluk - 120; x += 600, i++) {
      var tw = P.genislik(asili[i % 3], 1) + 10;
      K(d, x + 4, TAVAN - 1, 1, 6, "#3a4240"); K(d, x + tw - 5, TAVAN - 1, 1, 6, "#3a4240");
      K(d, x, TAVAN + 5, tw, 11, "#0e1212"); K(d, x, TAVAN + 5, tw, 1, "#3a4442");
      P.yazi(d, asili[i % 3], x + 5, TAVAN + 7, i % 3 === 2 ? "#f0d040" : "#f2f2ea");
    }
    // floresan yuvaları (ışığı ciz verir)
    var tupler = [];
    for (x = 36, i = 0; x < uzunluk - 30; x += 96, i++) {
      K(d, x + 3, TAVAN - 4, 1, 4, "#2a3232"); K(d, x + 26, TAVAN - 4, 1, 4, "#2a3232");
      K(d, x - 1, TAVAN, 32, 3, "#252d2d"); K(d, x, TAVAN + 1, 30, 2, "#58605e");
      tupler.push({ x: x, titrek: i % 7 === 3, bozuk: i % 11 === 6, faz: rng(), hiz: 0.15 + rng() * 0.1 });
    }

    // ---- Floresan ışığı (koni ve taban havuzu) ----
    var it = P.tuval(170, H - TAVAN), ic = it.ctx;
    for (j = 4; j < PERON - TAVAN; j += 2) { var yr = 15 + Math.round(j * 0.42); K(ic, 85 - yr, j, yr * 2, 2, "rgba(205,255,230,0.03)"); }
    P.elips(ic, 85, 150 - TAVAN + 14, 72, 11, "rgba(205,255,230,0.04)");
    P.elips(ic, 85, 150 - TAVAN + 12, 48, 7, "rgba(205,255,230,0.05)");
    K(ic, 66, 0, 38, 6, "rgba(205,255,230,0.12)"); K(ic, 68, 1, 34, 4, "rgba(220,255,240,0.2)");
    K(ic, 70, 1, 30, 2, "#f6fff9"); K(ic, 70, 1, 30, 1, "#ffffff");

    return {
      uzunluk: uzunluk,
      ciz: function (ctx, kamX, zaman, sx, sy, durum) {
        sx = Math.round(sx || 0); sy = Math.round(sy || 0); zaman = zaman || 0;
        kamX = kamSinir(kamX, son);
        ctx.fillStyle = "#090d0e"; ctx.fillRect(0, 0, W, H);
        var fx = Math.round(kamX * PF), ux = -fx + (sx >> 1), uy = sy >> 1;
        ctx.drawImage(ft.tuval, ux, uy);
        // tünel sinyali
        var sgx = sinyalX + ux;
        if (sgx > -12 && sgx < W) {
          var kir = (zaman % 19) > 15.5 && (zaman % 19) < 19;
          ctx.fillStyle = kir ? "#ff3030" : "#3a1010"; ctx.fillRect(sgx + 3, 69 + uy, 4, 4);
          ctx.fillStyle = kir ? "#103a18" : "#30ff70"; ctx.fillRect(sgx + 3, 79 + uy, 4, 4);
          ctx.fillStyle = kir ? "rgba(255,60,60,0.18)" : "rgba(60,255,120,0.15)"; ctx.fillRect(sgx, kir ? 66 + uy : 76 + uy, 10, 10);
        }
        // geçen tren (19 sn'de bir)
        var tz = zaman % 19;
        if (tz < 1.8) {
          var trx = Math.round(W + 30 - tz * ((W + trenW + 60) / 1.8));
          ctx.drawImage(tren, trx, 62 + uy);
          ctx.fillStyle = "rgba(220,240,220,0.05)"; ctx.fillRect(0, TAVAN, W, PERON - TAVAN);
        }
        var nx = -kamX + sx;
        ctx.drawImage(nt.tuval, nx, sy);
        // floresanlar
        for (var k = 0; k < tupler.length; k++) {
          var t = tupler[k], ex = t.x + nx;
          if (ex < -80 || ex > W + 60) continue;
          var acik = true;
          if (t.bozuk) acik = karma(Math.floor(zaman * 14) + k * 77) > 0.86;
          else if (t.titrek) { var fz = (zaman * t.hiz + t.faz) % 1; if (fz > 0.8) acik = karma(Math.floor(zaman * 20) + k * 131) > 0.5; }
          if (acik) ctx.drawImage(it.tuval, ex - 70, TAVAN + sy);
        }
        kenarDoldur(ctx, nx, uzunluk, "#0d1213");
        karart(ctx, durum, "#020404");
      }
    };
  };

  // =====================================================================
  // 2) TREN: hareket eden metro vagonunun içi
  // =====================================================================
  function camDelik(d, x, y, w, h) {
    K(d, x - 3, y - 3, w + 6, 1, "#c8d2dc");
    K(d, x - 2, y - 2, w + 4, h + 4, "#262a32");
    d.clearRect(x, y, w, h);
    K(d, x, y, 2, 1, "#262a32"); K(d, x, y, 1, 2, "#262a32"); K(d, x + w - 2, y, 2, 1, "#262a32"); K(d, x + w - 1, y, 1, 2, "#262a32");
    K(d, x, y + h - 1, 2, 1, "#262a32"); K(d, x, y + h - 2, 1, 2, "#262a32"); K(d, x + w - 2, y + h - 1, 2, 1, "#262a32"); K(d, x + w - 1, y + h - 2, 1, 2, "#262a32");
    K(d, x, y, w, h, "rgba(70,100,130,0.14)");
    for (var i = 0; i < h - 8; i++) { // yansıma çizgileri
      var yy = y + h - 4 - i, xx = x + 3 + (i >> 1);
      if (xx < x + w - 1) K(d, xx, yy, 1, 1, "rgba(220,235,255,0.13)");
      if (xx + 5 < x + w - 1) K(d, xx + 5, yy, 1, 1, "rgba(220,235,255,0.07)");
    }
    K(d, x + 1, y + h - 1, w - 2, 1, "rgba(255,255,255,0.08)");
  }

  function koltuklar(d, rng, a, b) {
    var w = b - a, x, i;
    K(d, a, 100, w, 20, "#b4552a"); K(d, a, 100, w, 2, "#dc7e46"); K(d, a, 102, w, 1, "#c8683a");
    for (i = 0; i < w * 2; i++) K(d, a + Math.floor(rng() * w), 103 + Math.floor(rng() * 16), 1, 1, rng() < 0.5 ? "#9a4420" : "#c86a36");
    for (x = a; x < b; x += 21) { K(d, x, 100, 1, 20, "#7a3418"); K(d, x + 1, 102, 1, 17, "#c86a38"); }
    K(d, a - 1, 119, w + 2, 6, "#cc6a34"); K(d, a - 1, 119, w + 2, 1, "#f09c5c"); K(d, a - 1, 124, w + 2, 1, "#8a3a1a");
    for (x = a; x < b; x += 21) K(d, x, 120, 1, 4, "#9a4a22");
    K(d, a, 125, w, 19, "#4a525e"); K(d, a, 125, w, 2, "#22262c");
    for (x = a + 6; x < b - 8; x += 14) { K(d, x, 132, 8, 1, "#2a3038"); K(d, x, 135, 8, 1, "#2a3038"); K(d, x, 138, 8, 1, "#2a3038"); }
    K(d, a, 144, w, 2, "#1e2228");
  }

  function kapiCift(d, x, w) {
    var lw = w >> 1, k;
    K(d, x - 4, 44, w + 8, 102, "#56606e"); K(d, x - 4, 44, w + 8, 1, "#c0cad4"); K(d, x - 4, 44, 1, 102, "#7a8492");
    for (k = 0; k < 2; k++) {
      var lx = x + k * lw;
      K(d, lx, 47, lw, 99, "#b4bec8"); K(d, lx, 47, 1, 99, "#dde4ea"); K(d, lx + lw - 1, 47, 1, 99, "#8a96a4");
      camDelik(d, lx + 4, 54, lw - 8, 46);
      K(d, lx + 3, 106, lw - 6, 1, "#94a0ae"); K(d, lx + 3, 126, lw - 6, 16, "#a6b0bc"); K(d, lx + 3, 126, lw - 6, 1, "#c8d0d8");
    }
    K(d, x + lw - 1, 47, 2, 99, "#22262c");
    K(d, x + lw - 9, 109, 6, 6, "#f0c020"); K(d, x + lw + 3, 109, 6, 6, "#f0c020");
    K(d, x + lw - 6, 110, 1, 3, "#1a1a1a"); K(d, x + lw - 6, 114, 1, 1, "#1a1a1a"); K(d, x + lw + 6, 110, 1, 3, "#1a1a1a"); K(d, x + lw + 6, 114, 1, 1, "#1a1a1a");
  }

  function direk(d, x) {
    K(d, x, 48, 2, 97, "#d4dce4"); K(d, x, 48, 1, 97, "#f6f9fc"); K(d, x + 2, 48, 1, 97, "#6e7884");
    K(d, x - 1, 46, 5, 3, "#9aa4b0"); K(d, x - 1, 143, 5, 3, "#4a525e");
  }

  SAHNE["tren"] = function (uzunluk) {
    uzunluk = Math.max(W, Math.round(uzunluk || 2560));
    var rng = P.rastgele(31337), son = uzunluk - W, V = 420, i, j, x;

    // ---- Tünel şeridi (pencerelerden görünür, akışla kayar) ----
    var TP = 512, TY = 34, TH = 74;
    var tn = P.tuval(TP, TH), tc = tn.ctx;
    bantlar(tc, 0, 0, TP, TH, ["#06070a", "#0a0c0f", "#0f1115", "#121419", "#0f1115", "#0a0b0e"]);
    for (x = 0; x < TP; x += 32) { K(tc, x, 0, 1, TH, "#171a1f"); K(tc, x + 1, 0, 1, TH, "#0b0c0f"); }
    for (i = 0; i < 2; i++) { // geçen kolonlar (hız izli)
      var px = 40 + i * 256;
      K(tc, px, 0, 12, TH, "#1c1f25"); K(tc, px, 0, 1, TH, "#30353c");
      K(tc, px + 12, 0, 10, TH, "rgba(28,31,37,0.55)"); K(tc, px + 22, 0, 10, TH, "rgba(28,31,37,0.25)");
    }
    for (var k = 0; k < 3; k++) {
      for (x = 0; x < TP; x++) {
        var u = (x % 128) / 128, yy = 14 + k * 3 + Math.round(16 * u * (1 - u));
        K(tc, x, yy, 1, 1, k === 1 ? "#2c2f34" : "#202226");
      }
    }
    for (x = 0; x < TP; x += 128) { K(tc, x, 12, 2, 14, "#363a40"); K(tc, x - 2, 12, 6, 1, "#363a40"); }
    var lambalar = [110, 366];
    for (i = 0; i < lambalar.length; i++) {
      var lx = lambalar[i];
      P.elips(tc, lx + 14, 41, 30, 8, "rgba(255,190,100,0.05)"); P.elips(tc, lx + 10, 41, 18, 5, "rgba(255,190,100,0.08)");
      K(tc, lx, 40, 18, 2, "#fff0c0"); K(tc, lx, 39, 18, 1, "#ffc870"); K(tc, lx, 42, 18, 1, "#ffc870");
      K(tc, lx + 18, 40, 16, 2, "rgba(255,200,110,0.55)"); K(tc, lx + 34, 40, 16, 2, "rgba(255,190,100,0.25)");
    }
    K(tc, 230, 30, 2, 2, "#40ff90"); K(tc, 228, 28, 6, 6, "rgba(60,255,140,0.15)");
    K(tc, 0, TH - 8, TP, 8, "#07080a");
    for (x = 0; x < TP; x += 9) K(tc, x, TH - 5, 5, 1, "#24262a");

    // ---- Vagon içi ----
    var nt = P.tuval(uzunluk, H), d = nt.ctx;
    bantlar(d, 0, 0, uzunluk, 24, ["#0f1115", "#15181d", "#1c2026", "#252a31"]);
    K(d, 0, 24, uzunluk, 1, "#4a525e"); K(d, 0, 25, uzunluk, 3, "#e4eef2"); K(d, 0, 25, uzunluk, 1, "#ffffff");
    K(d, 0, 28, uzunluk, 1, "#8e9aa6"); K(d, 0, 29, uzunluk, 2, "#5e6874");
    for (x = 60; x < uzunluk; x += 70) K(d, x, 25, 2, 3, "#5a626e");
    bantlar(d, 0, 31, uzunluk, 146, ["#a4afbc", "#9ba6b3", "#929eab", "#8a96a4", "#838f9d", "#7c8896"]);
    K(d, 0, 31, uzunluk, 14, "#aeb8c4"); K(d, 0, 44, uzunluk, 1, "#6e7884");
    K(d, 0, 96, uzunluk, 2, "#c4ccd6"); K(d, 0, 98, uzunluk, 1, "#6e7884");
    var ilanlar = [["SALE", "#d83a3a", "#ffffff"], ["JOBS", "#2a7ac8", "#ffffff"], ["TACO", "#f0b020", "#3a1a0a"], ["ZOO", "#3aa050", "#ffffff"], ["MILK", "#e8e8f0", "#2a4a9a"], ["GYM", "#1a1a22", "#f0d020"]];
    var ledler = [], askilar = [];
    for (var cx = 0; cx < uzunluk; cx += V) {
      // vagonlar arası geçit kapısı
      K(d, cx, 31, 28, 115, "#5a6472"); K(d, cx, 31, 6, 115, "#22252b");
      for (j = 33; j < 146; j += 3) K(d, cx, j, 6, 1, "#33373e");
      K(d, cx + 8, 40, 18, 106, "#3a404a"); K(d, cx + 9, 41, 16, 105, "#8a96a4"); K(d, cx + 9, 41, 1, 105, "#b0bac6");
      K(d, cx + 12, 50, 10, 34, "#262a32"); K(d, cx + 13, 51, 8, 32, "#c4d2d8"); K(d, cx + 13, 67, 8, 16, "#a8b8c0");
      K(d, cx + 15, 58, 3, 3, "#7a6a5a"); K(d, cx + 14, 61, 5, 9, "#5a6a7a");
      K(d, cx + 22, 92, 2, 8, "#e0e6ec"); K(d, cx + 26, 31, 2, 115, "#4a525e");
      // bölümler
      var bloklar = [[34, 118], [174, 246], [302, 392]], kapilar = [122, 250];
      for (i = 0; i < bloklar.length; i++) {
        var a = cx + bloklar[i][0], b = cx + bloklar[i][1];
        if (a >= uzunluk) break;
        b = Math.min(b, uzunluk);
        var n = Math.floor((b - a + 6) / 40), bas = a + Math.floor(((b - a) - (n * 40 - 6)) / 2);
        for (j = 0; j < n; j++) {
          var wx = bas + j * 40;
          if (i === 2 && j === 1) { // hat haritası
            K(d, wx - 2, 48, 38, 50, "#3a404a"); K(d, wx, 50, 34, 46, "#eef1f3"); K(d, wx, 50, 34, 9, "#1a6a9a");
            P.yazi(d, "LINE", wx + 5, 51, "#ffffff");
            K(d, wx + 3, 72, 28, 2, "#d83a2a"); K(d, wx + 16, 62, 2, 26, "#2a7ac8"); K(d, wx + 8, 86, 20, 2, "#3aa050"); K(d, wx + 8, 80, 2, 8, "#3aa050");
            for (k = 0; k < 5; k++) { K(d, wx + 3 + k * 6, 71, 3, 4, "#1a1a1a"); K(d, wx + 4 + k * 6, 72, 1, 2, "#ffffff"); K(d, wx + 3 + k * 6, 77, 4, 1, "#9aa2aa"); }
            K(d, wx + 15, 63, 4, 3, "#1a1a1a"); K(d, wx + 15, 85, 4, 4, "#1a1a1a"); K(d, wx + 16, 86, 2, 2, "#ffffff");
            K(d, wx + 3, 62, 8, 1, "#9aa2aa"); K(d, wx + 22, 66, 9, 1, "#9aa2aa"); K(d, wx + 20, 90, 10, 1, "#9aa2aa");
          } else camDelik(d, wx, 50, 34, 44);
          var il = ilanlar[(Math.floor(cx / V) * 5 + i * 2 + j) % ilanlar.length];
          if (j < 2 || i !== 0) {
            K(d, wx + 1, 34, 33, 9, il[1]); K(d, wx + 1, 34, 33, 1, P.ton(il[1], 1.2)); K(d, wx + 1, 42, 33, 1, P.ton(il[1], 0.7));
            P.yazi(d, il[0], wx + 3, 35, il[2]);
          }
        }
        koltuklar(d, rng, a, b);
        for (x = a + 7; x < b - 4; x += 14) askilar.push(x);
      }
      for (i = 0; i < kapilar.length; i++) {
        var kx = cx + kapilar[i];
        if (kx >= uzunluk) break;
        kapiCift(d, kx, 48);
        K(d, kx + 2, 33, 44, 10, "#0a0a0c"); K(d, kx + 2, 33, 44, 1, "#3a3a40");
        ledler.push(kx + 4);
        // kapı eşiği (taban bandında düz)
        K(d, kx - 4, 140, 56, 7, "#8e969e"); for (j = 0; j < 56; j += 2) K(d, kx - 4 + j, 141, 1, 5, "#6a7078"); K(d, kx - 4, 147, 56, 1, "#e0b420");
      }
      // arka uç paneli: yangın söndürücü
      if (cx + 396 < uzunluk) {
        K(d, cx + 395, 44, 25, 102, "#7e8a98"); K(d, cx + 395, 44, 1, 102, "#a8b4c0");
        K(d, cx + 402, 102, 8, 22, "#c8282a"); K(d, cx + 402, 102, 2, 22, "#e85a4a"); K(d, cx + 404, 98, 4, 4, "#2a2a2a"); K(d, cx + 408, 99, 4, 2, "#2a2a2a");
        K(d, cx + 402, 110, 8, 4, "#f0f0f0");
        K(d, cx + 399, 60, 16, 14, "#e8e8e8"); K(d, cx + 400, 61, 14, 4, "#d83a2a"); K(d, cx + 401, 67, 12, 1, "#5a5a5a"); K(d, cx + 401, 70, 9, 1, "#5a5a5a");
      }
      var dl = [30, 120, 172, 248, 300, 393];
      for (i = 0; i < dl.length; i++) if (cx + dl[i] < uzunluk - 2) direk(d, cx + dl[i]);
    }
    // tutamak borusu
    K(d, 0, 46, uzunluk, 2, "#d8e0e6"); K(d, 0, 46, uzunluk, 1, "#f6f9fc"); K(d, 0, 48, uzunluk, 1, "#6a7480");
    // taban: tırtıllı kauçuk
    K(d, 0, 146, uzunluk, H - 146, "#383e48");
    bantlar(d, 0, 146, uzunluk, H, ["#3c424d", "#393f49", "#363b45", "#323741", "#2e333c", "#2a2f37"]);
    for (j = 149; j < H; j += (j > 185 ? 4 : 3)) { K(d, 0, j, uzunluk, 1, "rgba(0,0,0,0.25)"); K(d, 0, j + 1, uzunluk, 1, "rgba(255,255,255,0.05)"); }
    K(d, 0, 140, uzunluk, 6, "#1c2026");
    for (cx = 0; cx < uzunluk; cx += V) for (i = 0; i < 2; i++) {
      var ex2 = cx + [122, 250][i];
      if (ex2 < uzunluk) { K(d, ex2 - 4, 140, 56, 7, "#8e969e"); for (j = 0; j < 56; j += 2) K(d, ex2 - 4 + j, 141, 1, 5, "#6a7078"); K(d, ex2 - 4, 147, 56, 1, "#e0b420"); }
    }
    dama(d, 0, 146, uzunluk, 3, "rgba(0,0,0,0.3)"); dama(d, 0, 147, uzunluk, 2, "rgba(0,0,0,0.25)"); dama(d, 0, 148, uzunluk, 1, "rgba(0,0,0,0.2)");
    K(d, 0, 160, uzunluk, 14, "rgba(210,225,240,0.035)");
    for (i = 0; i < uzunluk * 0.6; i++) K(d, Math.floor(rng() * uzunluk), 150 + Math.floor(rng() * 64), 1 + Math.floor(rng() * 2), 1, rng() < 0.5 ? "#464c58" : "#2a2e36");
    for (cx = V; cx < uzunluk; cx += V) { K(d, cx - 2, 140, 30, H - 140, "rgba(10,12,16,0.25)"); for (j = 150; j < H; j += 6) K(d, cx, j, 26, 1, "#4a505a"); }

    // LED duyuru yazısı
    var ledMetin = "NEXT: HARBOR ST    DOORS OPEN ON LEFT    ";
    var ledT = P.tuval(P.genislik(ledMetin, 1) + 6, 8);
    P.yazi(ledT.ctx, ledMetin, 0, 0, "#ff9a20");
    var ledW = ledT.tuval.width;

    return {
      uzunluk: uzunluk,
      ciz: function (ctx, kamX, zaman, sx, sy, durum) {
        sx = Math.round(sx || 0); sy = Math.round(sy || 0); zaman = zaman || 0;
        kamX = kamSinir(kamX, son);
        var akis = durum && typeof durum.akis === "number" ? durum.akis : zaman * 400;
        ctx.fillStyle = "#07080a"; ctx.fillRect(0, 0, W, H);
        doseYatay(ctx, tn.tuval, akis + kamX, TY + sy, TP);
        var nx = -kamX + sx;
        ctx.drawImage(nt.tuval, nx, sy);
        // askı kayışları: hafif sallanır
        var egim = 0.12 * Math.sin(zaman * 0.55) + 0.05 * Math.sin(akis * 0.004);
        for (var q = 0; q < askilar.length; q++) {
          var ax = askilar[q] + nx;
          if (ax < -8 || ax > W + 8) continue;
          var ac = egim + 0.07 * Math.sin(zaman * 2.3 + askilar[q] * 0.021);
          var dx = Math.round(Math.sin(ac) * 11), ay = 48 + sy;
          P.cizgi(ctx, ax, ay, ax + dx, ay + 10, 1, "#2e333c");
          var hx = ax + dx - 2, hy = ay + 11;
          ctx.fillStyle = "#e8e4d6"; ctx.fillRect(hx, hy, 5, 1); ctx.fillRect(hx, hy + 4, 5, 1); ctx.fillRect(hx, hy, 1, 5); ctx.fillRect(hx + 4, hy, 1, 5);
          ctx.fillStyle = "#9a968a"; ctx.fillRect(hx + 1, hy + 4, 4, 1);
        }
        // kayan LED yazısı
        for (var m = 0; m < ledler.length; m++) {
          var lx2 = ledler[m] + nx;
          if (lx2 < -44 || lx2 > W) continue;
          ctx.save(); ctx.beginPath(); ctx.rect(lx2, 34 + sy, 40, 8); ctx.clip();
          var ko = Math.floor(zaman * 24) % ledW;
          ctx.drawImage(ledT.tuval, lx2 + 40 - ko, 35 + sy); ctx.drawImage(ledT.tuval, lx2 + 40 - ko + ledW, 35 + sy);
          ctx.restore();
        }
        kenarDoldur(ctx, nx, uzunluk, "#22252b");
        // iç ışık titremesi
        var f = karma(Math.floor(zaman * 15));
        var dim = f > 0.96 ? 0.22 : f > 0.91 ? 0.1 : 0;
        if (dim) { ctx.fillStyle = "rgba(4,6,14," + dim + ")"; ctx.fillRect(0, 0, W, H); }
        karart(ctx, durum, "#020306");
      }
    };
  };

  // =====================================================================
  // 3) FABRİKA: çelik fabrikası (karanlık, sıcak turuncu vurgular)
  // =====================================================================
  function oluklu(c, rng, x0, y0, w, y1, renk) {
    var ac = P.ton(renk, 1.25), ko = P.ton(renk, 0.7), ort = P.ton(renk, 0.9), i, j;
    K(c, x0, y0, w, y1 - y0, renk);
    for (i = x0; i < x0 + w; i += 4) { K(c, i, y0, 1, y1 - y0, ac); K(c, i + 2, y0, 1, y1 - y0, ko); K(c, i + 3, y0, 1, y1 - y0, ort); }
    for (j = y0 + 34; j < y1 - 4; j += 34) {
      K(c, x0, j, w, 2, P.ton(renk, 0.55)); K(c, x0, j + 2, w, 1, ac);
      for (i = x0 + 3; i < x0 + w; i += 8) K(c, i, j - 2, 1, 1, "#8a8478");
    }
    for (i = 0; i < w / 14; i++) { // pas lekeleri
      var px = x0 + Math.floor(rng() * w), py = y0 + Math.floor(rng() * (y1 - y0)), rx = 3 + Math.floor(rng() * 8), ry = 2 + Math.floor(rng() * 6);
      P.elips(c, px, py, rx, ry, "rgba(122,62,30,0.45)");
      for (j = 0; j < 6; j++) K(c, px - rx + Math.floor(rng() * rx * 2), py - ry + Math.floor(rng() * ry * 2), 1, 1, "#7a4220");
      K(c, px, py + ry, 1, 4 + Math.floor(rng() * 12), "rgba(110,56,26,0.4)");
    }
  }
  function boruYatay(c, x, y, w, kal, renk) {
    K(c, x, y, w, kal, renk); K(c, x, y, w, 1, P.ton(renk, 1.4)); K(c, x, y + 1, w, 1, P.ton(renk, 1.15));
    K(c, x, y + kal - 1, w, 1, P.ton(renk, 0.45)); K(c, x, y + kal, w, 1, "rgba(0,0,0,0.35)");
    for (var i = x + 20; i < x + w - 4; i += 48) { K(c, i, y - 1, 3, kal + 2, P.ton(renk, 1.05)); K(c, i, y - 1, 1, kal + 2, P.ton(renk, 1.4)); K(c, i + 2, y - 1, 1, kal + 2, P.ton(renk, 0.5)); }
  }
  function boruDikey(c, x, y0, y1, kal, renk) {
    K(c, x, y0, kal, y1 - y0, renk); K(c, x, y0, 1, y1 - y0, P.ton(renk, 1.4)); K(c, x + 1, y0, 1, y1 - y0, P.ton(renk, 1.15));
    K(c, x + kal - 1, y0, 1, y1 - y0, P.ton(renk, 0.45));
    for (var j = y0 + 16; j < y1 - 4; j += 30) K(c, x - 1, j, kal + 2, 3, P.ton(renk, 1.05));
  }
  function vana(c, x, y) {
    K(c, x - 1, y, 3, 6, "#5a5650");
    P.elips(c, x, y - 2, 6, 5, "#5a1010"); P.elips(c, x, y - 2, 5, 4, "#c02a20"); P.elips(c, x, y - 2, 3, 2, "#2a1010");
    K(c, x - 5, y - 2, 11, 1, "#c02a20"); K(c, x, y - 6, 1, 9, "#c02a20"); K(c, x - 1, y - 3, 3, 3, "#e05a40");
    K(c, x - 3, y - 6, 2, 1, "#f08a6a");
  }
  function gosterge(c, x, y) {
    P.elips(c, x, y, 5, 5, "#1a1a1e"); P.elips(c, x, y, 4, 4, "#e8e4d4"); K(c, x, y, 1, 1, "#1a1a1a");
    P.cizgi(c, x, y, x + 2, y - 3, 1, "#c02020"); K(c, x - 3, y + 2, 1, 1, "#c02020"); K(c, x - 1, y + 6, 3, 3, "#5a5650");
  }
  function uyariLevha(c, x, y) {
    for (var j = 0; j < 12; j++) K(c, x + 6 - (j >> 1), y + j, (j >> 1) * 2 + 1, 1, "#e0b020");
    K(c, x, y + 12, 13, 1, "#7a5a10"); K(c, x + 6, y + 4, 1, 5, "#1a1a1a"); K(c, x + 6, y + 10, 1, 1, "#1a1a1a");
  }

  SAHNE["fabrika"] = function (uzunluk) {
    uzunluk = Math.max(W, Math.round(uzunluk || 2560));
    var rng = P.rastgele(77001), son = uzunluk - W, i, j, x, k;
    var ZEMIN = 140;
    // ---- Uzak katman (0.3): çatı makasları, isli pencereler, uzak fırın parıltısı ----
    var enU = Math.ceil(son * 0.3) + W + 4, ut = P.tuval(enU, 150), u = ut.ctx;
    bantlar(u, 0, 0, enU, 150, ["#070708", "#0a0a0c", "#0e0d0f", "#121011", "#171312", "#1d1512", "#241812"]);
    for (x = 0; x < enU; x += 90) {
      K(u, x + 30, 30, 30, 18, "#141820");
      for (i = 0; i < 3; i++) for (j = 0; j < 2; j++) K(u, x + 31 + i * 10, 31 + j * 9, 8, 7, rng() < 0.2 ? "#1a1e26" : "#242c38");
    }
    K(u, 0, 12, enU, 2, "#18171b"); K(u, 0, 28, enU, 2, "#18171b");
    for (x = 0; x < enU; x += 24) { P.cizgi(u, x, 14, x + 12, 28, 1, "#151418"); P.cizgi(u, x + 12, 28, x + 24, 14, 1, "#151418"); }
    for (i = 0; i < enU / 160; i++) {
      var gx = Math.floor(rng() * enU);
      P.elips(u, gx, 130, 60, 26, "rgba(255,100,30,0.05)"); P.elips(u, gx, 132, 34, 14, "rgba(255,110,40,0.06)");
      var th = 50 + Math.floor(rng() * 40), tw2 = 16 + Math.floor(rng() * 20);
      K(u, gx - tw2, 150 - th, tw2 * 2, th, "#121013"); K(u, gx - tw2, 150 - th, tw2 * 2, 1, "#2a1a14");
      K(u, gx - 3, 150 - th - 40, 6, 40, "#121013");
    }
    for (x = 20; x < enU; x += 70) K(u, x, 30, 6, 120, "#141317");
    for (j = 0; j < 4; j++) dama(u, 0, 134 + j * 3, enU, Math.min(3, j + 1), "#241812");

    // ---- Orta katman (0.6): dev kolonlar, uzak geçit, kanallar ----
    var enO = Math.ceil(son * 0.6) + W + 4, ot = P.tuval(enO, 150), o = ot.ctx;
    for (x = 40; x < enO; x += 230) {
      K(o, x, 0, 24, 150, "#1a191e"); K(o, x, 0, 3, 150, "#222128"); K(o, x + 21, 0, 3, 150, "#121116");
      K(o, x + 23, 0, 1, 150, "#3a2418");
      for (j = 10; j < 150; j += 16) K(o, x + 4, j, 16, 1, "#141318");
    }
    K(o, 0, 38, enO, 8, "#1c1b21"); K(o, 0, 38, enO, 1, "#2a282e"); K(o, 0, 45, enO, 1, "#0e0d10");
    for (x = 0; x < enO; x += 40) K(o, x, 37, 3, 10, "#24232a");
    K(o, 0, 88, enO, 2, "#17161a"); K(o, 0, 80, enO, 1, "#17161a");
    for (x = 0; x < enO; x += 10) K(o, x, 80, 1, 8, "#17161a");
    for (i = 0; i < enO / 300; i++) { // tanklar
      var tx = Math.floor(rng() * enO), tr = 18 + Math.floor(rng() * 10);
      K(o, tx - tr, 90, tr * 2, 60, "#18171c"); P.elips(o, tx, 90, tr, 5, "#1e1d23");
      K(o, tx - tr, 100, tr * 2, 1, "#121116"); K(o, tx - tr + 3, 90, 2, 60, "#24222a");
    }

    // ---- Yakın katman ----
    var nt = P.tuval(uzunluk, H), d = nt.ctx;
    var firinlar = [], buharlar = [], zincirler = [], lambalar = [];
    var plan = ["duvar", "firin", "zincir", "kontrol", "firin", "duvar", "zincir", "firin"];
    for (x = 0, k = 0; x < uzunluk; k++) {
      var tur = plan[k % plan.length];
      var w = tur === "firin" ? 200 : tur === "zincir" ? 180 : 230 + Math.floor(rng() * 60);
      if (uzunluk - (x + w) < 150) w = uzunluk - x;
      if (tur === "duvar" || tur === "kontrol") {
        oluklu(d, rng, x, 28, w, ZEMIN, ["#3a3c42", "#3e3a38", "#36383e"][k % 3]);
        K(d, x, 28, w, 3, "#1e1e22"); K(d, x, 31, w, 1, "#4e4e56");
        K(d, x, 28, 2, ZEMIN - 28, "#1a1a1e"); K(d, x + w - 2, 28, 2, ZEMIN - 28, "#16161a");
        seritTehlike(d, x, 128, w, 10);
        // geçit (catwalk) ve korkuluk
        K(d, x, 74, w, 4, "#26262c"); K(d, x, 74, w, 1, "#5a5a64");
        for (i = x + 1; i < x + w; i += 3) K(d, i, 75, 1, 2, "#121216");
        K(d, x, 62, w, 1, "#8a8a94"); K(d, x, 63, w, 1, "#3a3a42"); K(d, x, 68, w, 1, "#5a5a64");
        for (i = x + 4; i < x + w; i += 14) K(d, i, 62, 2, 12, "#5a5a64");
        for (i = x + 20; i < x + w - 10; i += 60) P.cizgi(d, i, 78, i + 10, 88, 2, "#202026");
        // borular
        boruYatay(d, x, 50, w, 6, "#5a5650");
        boruYatay(d, x, 92, w, 4, "#7a4a2a");
        var vx = x + 40 + Math.floor(rng() * (w - 100));
        boruDikey(d, vx, 56, ZEMIN, 6, "#5a5650"); K(d, vx - 1, 54, 8, 3, "#6a655c");
        vana(d, vx + 3, 112); gosterge(d, vx + 18, 104);
        buharlar.push({ x: vx + 3 + 40 > x + w - 10 ? vx - 20 : vx + 40, y: 49, faz: rng() * 4 });
        var bv = buharlar[buharlar.length - 1];
        K(d, bv.x - 2, 46, 5, 4, "#4a4640"); K(d, bv.x - 1, 44, 3, 2, "#2a2826");
        // merdiven
        if (w > 200) {
          var mx = x + w - 40;
          K(d, mx, 78, 1, 50, "#6a6a74"); K(d, mx + 9, 78, 1, 50, "#6a6a74");
          for (j = 82; j < 128; j += 5) K(d, mx, j, 10, 1, "#4a4a54");
        }
        uyariLevha(d, x + 14, 100);
        if (tur === "kontrol") { // kontrol panosu
          var kpx = x + Math.floor(w / 2) - 30;
          K(d, kpx - 1, 95, 62, 32, "#101012"); K(d, kpx, 96, 60, 30, "#4a5058"); K(d, kpx, 96, 60, 1, "#7a828a");
          K(d, kpx + 4, 100, 22, 14, "#0a1a10"); K(d, kpx + 5, 101, 20, 12, "#1a5a30");
          for (j = 0; j < 4; j++) K(d, kpx + 6, 103 + j * 3, 4 + Math.floor(rng() * 14), 1, "#5af08a");
          for (i = 0; i < 4; i++) { K(d, kpx + 32 + i * 6, 102, 4, 4, "#1a1a1e"); lambalar.push([kpx + 33 + i * 6, 103, ["#ff3030", "#30ff60", "#ffd030", "#30a0ff"][i], rng()]); }
          for (i = 0; i < 3; i++) { K(d, kpx + 32 + i * 8, 112, 6, 6, "#2a2a30"); K(d, kpx + 33 + i * 8, 113, 4, 4, ["#c02020", "#e0e0e0", "#20a040"][i]); }
          K(d, kpx + 4, 118, 22, 4, "#2a2e34"); K(d, kpx + 5, 119, 6, 2, "#d0a020");
          K(d, kpx + 10, 85, 40, 9, "#e0b020"); P.yazi(d, "HOT", kpx + 21, 86, "#1a1a1a");
        }
        if (rng() < 0.6) K(d, x + Math.floor(w * 0.6), 36, 20, 10, "#1a1a1e"), K(d, x + Math.floor(w * 0.6) + 2, 38, 16, 6, "#4a3a30");
        // tepeden aşağı kararma
        for (j = 0; j < 5; j++) K(d, x, 31 + j * 6, w, 6, "rgba(4,3,6," + (0.4 - j * 0.08).toFixed(2) + ")");
      } else if (tur === "firin") {
        var fx = x + Math.floor(w / 2);
        firinlar.push(fx);
        K(d, x, 28, 3, ZEMIN - 28, "#18181c"); K(d, x + w - 3, 28, 3, ZEMIN - 28, "#18181c"); // bölme kolonları
        // gövde: silindir gölgelemesi
        var fw = 76, fx0 = fx - fw / 2;
        for (i = 0; i < fw; i++) {
          var t = i / (fw - 1), sh = 0.55 + 0.6 * Math.sin(t * Math.PI) - (t > 0.6 ? (t - 0.6) * 0.6 : 0);
          K(d, fx0 + i, 48, 1, 84, P.ton("#4a3832", Math.max(0.35, sh)));
        }
        for (j = 58; j < 132; j += 30) { K(d, fx0, j, fw, 3, "#231a18"); for (i = fx0 + 3; i < fx0 + fw; i += 6) K(d, i, j + 1, 1, 1, "#7a6058"); }
        for (j = 0; j < 20; j++) { var hw = Math.round(fw / 2 - j * 1.3); K(d, fx - hw, 48 - j, hw * 2, 1, P.ton("#3a2c28", 1 - j * 0.02)); }
        K(d, fx - 10, 0, 20, 30, "#221a18"); K(d, fx - 10, 0, 3, 30, "#3a2c28"); K(d, fx + 7, 0, 3, 30, "#16100e");
        for (j = 6; j < 30; j += 8) K(d, fx - 11, j, 22, 2, "#2e2420");
        // ağız: kemerli açıklık
        K(d, fx - 19, 94, 38, 36, "#1a1210");
        for (j = 0; j < 32; j++) { var kis = j < 6 ? (6 - j) : 0; K(d, fx - 15 + kis, 96 + j, 30 - kis * 2, 1, "#3a0a04"); }
        K(d, fx - 20, 128, 40, 4, "#2a2220"); K(d, fx - 20, 128, 40, 1, "#5a4a40");
        P.elips(d, fx, 112, 30, 26, "rgba(255,110,40,0.06)");
        // kaide
        K(d, fx - 46, 130, 92, 12, "#26262a"); seritTehlike(d, fx - 46, 132, 92, 8); K(d, fx - 46, 130, 92, 2, "#4a4a52");
        // borular ve yan merdiven
        boruDikey(d, fx + 44, 40, 130, 5, "#5a5650"); boruYatay(d, fx + 44, 40, w / 2 - 44, 5, "#5a5650");
        buharlar.push({ x: fx - 54, y: 118, faz: rng() * 4 }); K(d, fx - 56, 118, 5, 12, "#3a3834"); K(d, fx - 57, 116, 7, 2, "#5a5650");
      } else { // zincir bölmesi: açık, variller ve sandıklar
        K(d, x, 28, 3, ZEMIN - 28, "#18181c");
        K(d, x + 3, 104, w - 6, 3, "#202026"); K(d, x + 3, 104, w - 6, 1, "#4a4a52"); // alçak korkuluk
        for (i = x + 6; i < x + w - 6; i += 20) K(d, i, 104, 2, 36, "#26262c");
        for (i = 0; i < 4; i++) {
          var vx2 = x + 14 + i * 18 + Math.floor(rng() * 4), vr = ["#2a4a3a", "#6a2a1e", "#2a3a5a", "#6a5a1e"][Math.floor(rng() * 4)];
          K(d, vx2, 124, 15, 22, vr); K(d, vx2, 124, 2, 22, P.ton(vr, 1.3)); K(d, vx2 + 12, 124, 3, 22, P.ton(vr, 0.6));
          K(d, vx2, 130, 15, 1, P.ton(vr, 0.5)); K(d, vx2, 139, 15, 1, P.ton(vr, 0.5)); K(d, vx2 - 1, 123, 17, 2, P.ton(vr, 0.7));
          if (i === 1) uyariLevha(d, vx2 + 1, 128);
        }
        var sx2 = x + w - 70;
        K(d, sx2, 120, 26, 26, "#6a4a2a"); K(d, sx2, 120, 26, 2, "#8a6a40"); P.cizgi(d, sx2 + 1, 121, sx2 + 25, 145, 2, "#4a3018"); K(d, sx2 + 24, 120, 2, 26, "#3a2410");
        K(d, sx2 + 28, 128, 20, 18, "#5e4226"); K(d, sx2 + 28, 128, 20, 2, "#7e6038"); K(d, sx2 + 46, 128, 2, 18, "#3a2410");
        for (i = 0; i < 2; i++) zincirler.push({ x: x + 50 + i * 80 + Math.floor(rng() * 20), boy: 48 + Math.floor(rng() * 40), faz: rng() * 6 });
      }
      x += w;
    }
    // vinç rayı (tepe, sakin)
    K(d, 0, 12, uzunluk, 2, "#2a2a30"); K(d, 0, 14, uzunluk, 6, "#1c1c22"); K(d, 0, 20, uzunluk, 2, "#2e2e36"); K(d, 0, 12, uzunluk, 1, "#46464e");
    for (x = 0; x < uzunluk; x += 120) { K(d, x, 0, 4, 12, "#18181c"); P.cizgi(d, x + 4, 2, x + 14, 12, 1, "#18181c"); }
    for (i = 0; i < zincirler.length; i++) {
      var zx = zincirler[i].x;
      K(d, zx - 9, 14, 18, 10, "#c8a020"); K(d, zx - 9, 14, 18, 1, "#f0c840"); K(d, zx - 9, 23, 18, 1, "#6a5010");
      for (j = 0; j < 18; j += 6) K(d, zx - 9 + j, 16, 3, 6, "#1a1a1a");
      K(d, zx - 7, 12, 3, 2, "#3a3a40"); K(d, zx + 4, 12, 3, 2, "#3a3a40");
    }
    // taban: perçinli çelik levhalar
    K(d, 0, ZEMIN, uzunluk, H - ZEMIN, "#2a2b30");
    bantlar(d, 0, ZEMIN, uzunluk, H, ["#2e2f35", "#2b2c32", "#28292f", "#25262b", "#222328", "#1e1f24"]);
    var satirlar = [ZEMIN + 4, 160, 184, 212];
    for (j = 0; j < satirlar.length - 1; j++) {
      var y0 = satirlar[j], y1 = satirlar[j + 1], pw = 64 + j * 8, kay = (j % 2) * (pw >> 1);
      for (x = -kay; x < uzunluk; x += pw) {
        for (var yy = y0 + 2; yy < y1 - 1; yy += 3) for (var xx = x + 2 + ((yy >> 1) % 2) * 3; xx < x + pw - 2; xx += 6) {
          if (xx >= 0) K(d, xx, yy, 2, 1, "#34353c");
        }
        K(d, x, y0, 1, y1 - y0, "#141418"); K(d, x + 1, y0, 1, y1 - y0, "#3a3c44");
        if (x + 3 >= 0) { K(d, x + 3, y0 + 2, 2, 2, "#4a4c54"); K(d, x + 4, y0 + 3, 1, 1, "#18181c"); K(d, x + 3, y1 - 4, 2, 2, "#4a4c54"); K(d, x + 4, y1 - 3, 1, 1, "#18181c"); }
      }
      K(d, 0, y1 - 1, uzunluk, 1, "#141418"); K(d, 0, y1, uzunluk, 1, "#3a3c44");
    }
    K(d, 0, ZEMIN, uzunluk, 4, "#18181c"); K(d, 0, ZEMIN, uzunluk, 1, "#3a3a42");
    for (x = 0; x < uzunluk; x += 1) if ((x % 40) < 28) K(d, x, 150, 1, 2, (karma(x) < 0.12) ? "#5a4a1a" : "#a8841c");
    for (i = 0; i < uzunluk / 120; i++) { var lx = 30 + Math.floor(rng() * (uzunluk - 60)), ly = 162 + Math.floor(rng() * 44); P.elips(d, lx, ly, 8 + Math.floor(rng() * 10), 2, "rgba(8,8,12,0.45)"); K(d, lx - 2, ly, 3, 1, "#3a2a4a"); }
    for (i = 0; i < uzunluk * 0.5; i++) K(d, Math.floor(rng() * uzunluk), ZEMIN + 5 + Math.floor(rng() * 70), 1, 1, rng() < 0.5 ? "#5a3a22" : "#3e4048");
    // fırınların önünde sıcak taban
    for (i = 0; i < firinlar.length; i++) { P.elips(d, firinlar[i], 156, 70, 12, "rgba(255,100,30,0.06)"); P.elips(d, firinlar[i], 152, 40, 6, "rgba(255,120,40,0.07)"); }

    // ---- Fırın parıltısı (nabız gibi) ----
    var ha = P.tuval(200, 110), hc = ha.ctx;
    P.elips(hc, 100, 60, 98, 48, "rgba(255,100,30,0.05)"); P.elips(hc, 100, 60, 70, 34, "rgba(255,110,35,0.06)");
    P.elips(hc, 100, 58, 42, 22, "rgba(255,130,45,0.08)"); P.elips(hc, 100, 56, 22, 14, "rgba(255,160,60,0.08)");

    function alevAgiz(ctx, fx, z, ox, oy) {
      for (var i = 0; i < 30; i++) {
        var kis = 0, top = 96 + oy, alt = 128 + oy, cx = fx - 15 + i + ox;
        var h = 16 + 5 * Math.sin(z * 9 + i * 0.7 + fx) + 4 * Math.sin(z * 15 + i * 1.9);
        h = Math.max(4, Math.min(30, Math.round(h)));
        ctx.fillStyle = "#c8301a"; ctx.fillRect(cx, alt - h - 4, 1, h + 4);
        ctx.fillStyle = "#ff7a20"; ctx.fillRect(cx, alt - h, 1, h);
        var h2 = Math.round(h * 0.6); ctx.fillStyle = "#ffb848"; ctx.fillRect(cx, alt - h2, 1, h2);
        var h3 = Math.round(h * 0.28); ctx.fillStyle = "#fff0a0"; ctx.fillRect(cx, alt - h3, 1, h3);
        if (i < 6 || i > 23) { kis = i < 6 ? 6 - i : i - 23; ctx.fillStyle = "#1a1210"; ctx.fillRect(cx, top, 1, kis); }
      }
    }

    return {
      uzunluk: uzunluk,
      ciz: function (ctx, kamX, zaman, sx, sy, durum) {
        sx = Math.round(sx || 0); sy = Math.round(sy || 0); zaman = zaman || 0;
        kamX = kamSinir(kamX, son);
        var i, j, q;
        ctx.fillStyle = "#08080a"; ctx.fillRect(0, 0, W, H);
        ctx.drawImage(ut.tuval, -Math.round(kamX * 0.3), 0);
        ctx.drawImage(ot.tuval, -Math.round(kamX * 0.6) + (sx >> 1), sy >> 1);
        if (sy < 0) { ctx.fillStyle = "#1e1f24"; ctx.fillRect(0, H + sy, W, -sy); }
        var nx = -kamX + sx;
        ctx.drawImage(nt.tuval, nx, sy);
        // fırınlar
        for (i = 0; i < firinlar.length; i++) {
          var fx = firinlar[i] + nx;
          if (fx < -120 || fx > W + 120) continue;
          alevAgiz(ctx, firinlar[i], zaman, nx, sy);
          ctx.globalAlpha = 0.7 + 0.3 * Math.sin(zaman * 3.1 + i * 1.7) * Math.sin(zaman * 1.3 + i);
          ctx.drawImage(ha.tuval, fx - 100, 66 + sy);
          ctx.globalAlpha = 1;
          for (q = 0; q < 6; q++) { // kıvılcımlar
            var p = (zaman * 0.8 + q * 0.17 + i * 0.31) % 1;
            ctx.fillStyle = q % 2 ? "#ffd060" : "#ff8a20";
            ctx.fillRect(Math.round(fx + Math.sin(zaman * 2 + q * 2.3 + i) * 12 + (q - 2.5) * 3), Math.round(118 + sy - p * 60), 1, 1);
          }
        }
        // buhar
        for (i = 0; i < buharlar.length; i++) {
          var b = buharlar[i], bx = b.x + nx;
          if (bx < -40 || bx > W + 40) continue;
          var dongu = (zaman + b.faz) % 5, guc = dongu < 2 ? 1 : dongu < 3 ? 3 - dongu : 0.25;
          for (q = 0; q < 7; q++) {
            var pp = (zaman * 0.7 + q / 7 + b.faz) % 1, a = (0.2 * (1 - pp) * guc);
            if (a < 0.02) continue;
            var r = Math.round(2 + pp * 8);
            P.elips(ctx, Math.round(bx + Math.sin(pp * 5 + q) * 3 + pp * 10), Math.round(b.y + sy - pp * 44), r, Math.max(1, Math.round(r * 0.8)), "rgba(200,198,205," + a.toFixed(3) + ")");
          }
        }
        // sallanan zincirler ve kancalar
        for (i = 0; i < zincirler.length; i++) {
          var z = zincirler[i], zx = z.x + nx;
          if (zx < -30 || zx > W + 30) continue;
          var ac = 0.07 * Math.sin(zaman * 0.9 + z.faz), sn = Math.sin(ac), cs = Math.cos(ac), sxx = 0, syy = 0;
          for (j = 0; j < z.boy; j += 3) {
            sxx = Math.round(zx + sn * j); syy = Math.round(24 + sy + cs * j);
            if ((j / 3) % 2) { ctx.fillStyle = "#5a5a62"; ctx.fillRect(sxx - 1, syy, 3, 3); ctx.fillStyle = "#1a1a1e"; ctx.fillRect(sxx, syy + 1, 1, 1); }
            else { ctx.fillStyle = "#74747e"; ctx.fillRect(sxx, syy, 1, 3); }
          }
          ctx.fillStyle = "#3a3a42"; ctx.fillRect(sxx - 4, syy + 3, 9, 6); ctx.fillStyle = "#c8a020"; ctx.fillRect(sxx - 3, syy + 4, 7, 4);
          ctx.fillStyle = "#6a6a74"; ctx.fillRect(sxx, syy + 9, 2, 6); ctx.fillRect(sxx - 4, syy + 14, 6, 2); ctx.fillRect(sxx - 4, syy + 11, 2, 4);
          ctx.fillStyle = "#a0a0aa"; ctx.fillRect(sxx, syy + 9, 1, 5);
        }
        // kontrol lambaları
        for (i = 0; i < lambalar.length; i++) {
          var l = lambalar[i], lx = l[0] + nx;
          if (lx < -4 || lx > W + 4) continue;
          if (Math.sin(zaman * (2 + l[3] * 3) + l[3] * 9) > -0.2) { ctx.fillStyle = l[2]; ctx.fillRect(lx, l[1] + sy, 2, 2); }
        }
        kenarDoldur(ctx, nx, uzunluk, "#101014");
        karart(ctx, durum, "#030204");
      }
    };
  };

  // =====================================================================
  // 4) KULÜP "PULSE": neon gece kulübü, ışıklı dans pisti
  // =====================================================================
  var KR = { mor: "#ff2fa8", cam: "#2ff0ff", sar: "#ffd23f", men: "#a05aff", yes: "#5aff8a" };

  function kadife(c, x0, y0, w, y1) { // dikey çıtalı koyu duvar
    K(c, x0, y0, w, y1 - y0, "#100a1a");
    for (var i = x0; i < x0 + w; i += 8) { K(c, i, y0, 1, y1 - y0, "#08050e"); K(c, i + 1, y0, 2, y1 - y0, "#161024"); K(c, i + 6, y0, 1, y1 - y0, "#0c0814"); }
  }
  function kapitone(c, x0, y0, w, y1, renk) { // VIP kapitone duvar
    K(c, x0, y0, w, y1 - y0, renk);
    var ko = P.ton(renk, 0.6), ac = P.ton(renk, 1.25);
    for (var j = y0; j < y1; j++) for (var i = x0; i < x0 + w; i++) {
      var a = (i - x0 + (j - y0)) % 16, b = (i - x0 - (j - y0) + 1600) % 16;
      if (a === 0 || b === 0) c.fillStyle = ko, c.fillRect(i, j, 1, 1);
      else if (a === 1 || b === 1) c.fillStyle = ac, c.fillRect(i, j, 1, 1);
    }
  }

  SAHNE["kulup"] = function (uzunluk) {
    uzunluk = Math.max(W, Math.round(uzunluk || 2560));
    var rng = P.rastgele(90210), son = uzunluk - W, i, j, x, k;
    var ZEMIN = 140, VIP = 420;
    var nt = P.tuval(uzunluk, H), d = nt.ctx;     // durağan
    var ne = P.tuval(uzunluk, H), n = ne.ctx;     // yalnız neonlar (karanlıkta da yanar)
    var sahneler = [], toplar = [], hoparlor = [], spotlar = [];

    // tavan ve ışık iskelesi
    K(d, 0, 0, uzunluk, 26, "#060409");
    K(d, 0, 14, uzunluk, 1, "#2a2434"); K(d, 0, 21, uzunluk, 1, "#2a2434");
    for (x = 0; x < uzunluk; x += 8) { P.cizgi(d, x, 15, x + 4, 20, 1, "#1e1a28"); P.cizgi(d, x + 4, 20, x + 8, 15, 1, "#1e1a28"); }
    for (x = 40, i = 0; x < uzunluk; x += 192, i++) {
      K(d, x - 3, 22, 7, 6, "#2a2632"); K(d, x - 2, 27, 5, 2, "#3a3444"); K(d, x - 1, 22, 1, 6, "#4a4458");
      spotlar.push({ x: x, renk: ["255,47,168", "47,240,255", "160,90,255", "255,210,63"][i % 4], faz: rng() * 6 });
    }
    kadife(d, 0, 26, uzunluk, ZEMIN);
    // üst ve alt neon şeritleri (bölümlerin üstüne çizilir)
    var plan = ["giris", "bar", "sahne", "lounge", "bar", "sahne", "lounge"];
    var vipX = uzunluk - VIP >= 600 ? uzunluk - VIP : uzunluk;
    for (x = 0, k = 0; x < vipX; k++) {
      var tur = plan[k % plan.length], w = tur === "giris" ? 300 : tur === "bar" ? 400 : tur === "sahne" ? 440 : 340;
      if (vipX - (x + w) < 200) w = vipX - x;
      if (tur === "giris") {
        // PULSE tabelası
        var tx = x + Math.floor(w / 2);
        K(d, tx - 62, 32, 124, 32, "#0a0610"); K(d, tx - 62, 32, 124, 1, "#2a2236");
        P.yazi(n, "PULSE", tx, 37, "#ffd0f0", { olcek: 3, hiza: "orta", kenar: KR.mor });
        neonTup(n, tx - 60, 32, 120, KR.cam, false); neonTup(n, tx - 60, 62, 120, KR.cam, false);
        // kapı
        K(d, tx - 32, 72, 64, 68, "#1c1626"); K(d, tx - 30, 74, 60, 66, "#08060c");
        K(d, tx - 28, 76, 27, 64, "#2a1a30"); K(d, tx + 1, 76, 27, 64, "#2a1a30"); K(d, tx - 1, 76, 2, 64, "#0a0610");
        for (j = 80; j < 136; j += 8) { K(d, tx - 26, j, 23, 1, "#3a2440"); K(d, tx + 3, j, 23, 1, "#3a2440"); }
        K(d, tx - 5, 100, 2, 14, "#d8d0e0"); K(d, tx + 3, 100, 2, 14, "#d8d0e0");
        neonTup(n, tx - 34, 70, 68, KR.mor, false);
        // kadife ip ve direkler
        for (i = 0; i < 2; i++) {
          var rx = tx + (i ? 46 : -58);
          for (j = 0; j < 2; j++) { var px = rx + j * 12; K(d, px, 122, 3, 22, "#c8c0a8"); K(d, px, 122, 1, 22, "#f8f0d8"); K(d, px - 1, 120, 5, 3, "#e8d890"); K(d, px - 2, 143, 7, 2, "#8a8470"); }
          for (j = 0; j < 10; j++) K(d, rx + 2 + j, 125 + Math.round(Math.sin(j / 9 * Math.PI) * 4), 2, 2, "#a0142a");
        }
        // afişler
        for (i = 0; i < 2; i++) {
          var ax = x + 16 + i * (w - 70);
          K(d, ax - 2, 76, 38, 46, "#2a2232"); K(d, ax, 78, 34, 42, i ? "#2a0a3a" : "#0a1a3a");
          P.elips(d, ax + 17, 94, 10, 10, i ? "#ff2fa8" : "#2ff0ff"); P.elips(d, ax + 17, 94, 6, 6, i ? "#2a0a3a" : "#0a1a3a"); P.elips(d, ax + 17, 94, 2, 2, "#ffffff");
          P.yazi(d, i ? "LIVE" : "DJ", ax + 17, 108, "#ffffff", { hiza: "orta" });
        }
      } else if (tur === "bar") {
        var bx0 = x + 30, bw = w - 60;
        // arka raf: arkadan aydınlatmalı
        K(d, bx0 - 2, 48, bw + 4, 62, "#06040a");
        bantlar(d, bx0, 50, bw, 106, ["#0e2a3a", "#12384a", "#164658", "#1a5468"]);
        for (j = 0; j < 3; j++) {
          var ry = 64 + j * 16;
          K(d, bx0, ry, bw, 2, "#a8e8f0"); K(d, bx0, ry + 2, bw, 1, "#3a7888");
          for (i = bx0 + 3; i < bx0 + bw - 6; i += 5 + Math.floor(rng() * 3)) {
            var sh = 6 + Math.floor(rng() * 6), sr = ["#2a6a3a", "#7a2a1a", "#c8a040", "#d8e0f0", "#5a2a6a", "#1a4a7a"][Math.floor(rng() * 6)];
            K(d, i, ry - sh, 4, sh, sr); K(d, i + 1, ry - sh - 3, 2, 3, sr); K(d, i, ry - sh, 1, sh, P.ton(sr, 1.4));
            if (rng() < 0.5) K(d, i, ry - sh + 2, 4, 2, "#e8e0c8");
          }
        }
        neonTup(n, bx0, 47, bw, KR.cam, false);
        P.yazi(n, "BAR", bx0 + Math.floor(bw / 2), 36, "#e0ffff", { olcek: 1, hiza: "orta", kenar: KR.cam });
        // barmen silueti
        var bmx = bx0 + 30 + Math.floor(rng() * (bw - 80));
        P.elips(d, bmx, 96, 4, 5, "#0a0610"); K(d, bmx - 7, 101, 14, 12, "#0a0610"); K(d, bmx - 9, 103, 3, 8, "#0a0610");
        // tezgâh
        K(d, x + 16, 110, w - 32, 5, "#2a2236"); K(d, x + 16, 110, w - 32, 1, "#5a4a6a");
        K(d, x + 18, 115, w - 36, 29, "#140e1c");
        for (i = x + 18; i < x + w - 18; i += 24) { K(d, i, 117, 1, 25, "#0a060e"); K(d, i + 1, 117, 1, 25, "#221a2c"); }
        neonTup(n, x + 16, 115, w - 32, KR.mor, false);
        neonTup(n, x + 18, 140, w - 36, KR.men, false);
        for (i = x + 40; i < x + w - 40; i += 70) { K(d, i, 102, 2, 8, "#c8c0d0"); K(d, i - 2, 101, 6, 2, "#8a8494"); K(d, i + 6, 104, 3, 6, "#e0c050"); }
        // tabureler
        for (i = x + 34; i < x + w - 30; i += 46) {
          K(d, i, 126, 12, 3, "#3a2a48"); K(d, i, 126, 12, 1, "#6a5a7a"); K(d, i + 5, 129, 2, 15, "#8a8494"); K(d, i + 1, 144, 10, 2, "#5a5464");
        }
      } else if (tur === "sahne") {
        var sx0 = x + 30, sw = w - 60, sc = x + Math.floor(w / 2);
        sahneler.push(sc);
        // LED duvar çerçevesi (çubukları ciz verir)
        K(d, sc - 74, 32, 148, 58, "#1a1424"); K(d, sc - 72, 34, 144, 54, "#06040a");
        // sahne platformu
        K(d, sx0, 114, sw, 4, "#3a2e4a"); K(d, sx0, 114, sw, 1, "#7a6a8a"); K(d, sx0, 118, sw, 26, "#120c1a");
        for (i = sx0; i < sx0 + sw; i += 16) K(d, i, 118, 1, 26, "#0a060e");
        neonTup(n, sx0, 118, sw, KR.cam, false);
        // DJ masası
        K(d, sc - 36, 92, 72, 4, "#4a4058"); K(d, sc - 36, 92, 72, 1, "#8a7a9a"); K(d, sc - 34, 96, 68, 18, "#1c1428");
        P.elips(d, sc - 20, 91, 7, 2, "#2a2a30"); P.elips(d, sc + 20, 91, 7, 2, "#2a2a30"); K(d, sc - 4, 89, 8, 3, "#3a3a44");
        P.yazi(n, "DJ", sc, 101, "#ffe0ff", { hiza: "orta", kenar: KR.mor });
        // hoparlör kuleleri
        for (i = 0; i < 2; i++) {
          var hx = i ? sx0 + sw - 34 : sx0 + 4;
          for (j = 0; j < 2; j++) {
            var hy = 58 + j * 28;
            K(d, hx, hy, 30, 27, "#16121e"); K(d, hx, hy, 30, 1, "#3a3248"); K(d, hx + 28, hy, 2, 27, "#0a080e");
            P.elips(d, hx + 15, hy + 15, 9, 9, "#08060c"); P.elips(d, hx + 15, hy + 15, 7, 7, "#2a2436"); P.elips(d, hx + 15, hy + 15, 3, 3, "#4a4258");
            P.elips(d, hx + 15, hy + 4, 3, 2, "#2a2436");
            hoparlor.push([hx + 15, hy + 15]);
          }
        }
        neonTup(n, sc - 78, 30, 4, KR.mor, true); neonTup(n, sc + 75, 30, 4, KR.mor, true);
        neonTup(n, sc - 78, 34, 80, KR.mor, true); neonTup(n, sc + 75, 34, 80, KR.mor, true);
        toplar.push(sc);
      } else { // lounge: koltuklar, sehpalar, neon sanat
        for (i = 0; i < 2; i++) {
          var lx = x + 30 + i * Math.floor(w / 2), lw = Math.floor(w / 2) - 50;
          K(d, lx, 98, lw, 30, "#3a1240"); K(d, lx, 98, lw, 3, "#5a2260");
          for (j = lx + 8; j < lx + lw - 4; j += 12) { K(d, j, 103, 1, 22, "#2a0a30"); K(d, j + 1, 108, 1, 1, "#7a3a80"); K(d, j + 1, 118, 1, 1, "#7a3a80"); }
          K(d, lx - 4, 122, lw + 8, 10, "#4a1850"); K(d, lx - 4, 122, lw + 8, 1, "#7a3a80"); K(d, lx - 4, 132, lw + 8, 12, "#22082a");
          K(d, lx - 6, 104, 6, 40, "#4a1850"); K(d, lx + lw, 104, 6, 40, "#4a1850");
          var sx3 = lx + Math.floor(lw / 2) - 10;
          K(d, sx3, 134, 20, 2, "#6a6474"); K(d, sx3 + 9, 136, 2, 9, "#4a4454"); K(d, sx3 + 4, 129, 2, 5, "#c8e0f0"); K(d, sx3 + 12, 130, 3, 4, "#e0a040");
          // neon sanat: daire ve şimşek
          if (i === 0) { for (j = 0; j < 24; j++) { var aa = j / 24 * Math.PI * 2; K(n, lx + Math.floor(lw / 2) + Math.round(Math.cos(aa) * 12), 62 + Math.round(Math.sin(aa) * 12), 2, 2, KR.cam); } }
          else { P.cizgi(n, lx + 30, 48, lx + 22, 64, 2, KR.sar); P.cizgi(n, lx + 22, 64, lx + 34, 64, 2, KR.sar); P.cizgi(n, lx + 34, 64, lx + 24, 82, 2, KR.sar); }
          K(d, lx + Math.floor(lw / 2) - 22, 44, 44, 40, "rgba(120,60,180,0.05)");
        }
        toplar.push(x + Math.floor(w / 2));
      }
      // bölüm arası ayırıcı kolon
      K(d, x + w - 6, 26, 6, ZEMIN - 26, "#08050c"); K(d, x + w - 6, 26, 1, ZEMIN - 26, "#2a2234");
      if (tur !== "sahne") { neonTup(n, x + 4, 28, w - 14, KR.mor, false); }
      x += w;
    }
    // VIP bölümü (patron alanı)
    if (vipX < uzunluk) {
      var vw = uzunluk - vipX;
      kapitone(d, vipX, 26, vw, ZEMIN, "#3a0c1a");
      for (i = vipX + 20; i < uzunluk - 10; i += 90) { // perde
        for (j = 0; j < 30; j++) K(d, i + j, 30, 1, 110, P.ton("#7a1020", 0.6 + 0.4 * Math.sin(j / 30 * Math.PI * 3)));
        K(d, i, 30, 30, 3, "#c8a040");
      }
      var vx = vipX + Math.floor(vw / 2);
      K(d, vx - 40, 34, 80, 26, "#0a0610");
      P.yazi(n, "VIP", vx, 38, "#fff4c0", { olcek: 2, hiza: "orta", kenar: KR.sar });
      neonTup(n, vx - 38, 34, 76, KR.sar, false); neonTup(n, vx - 38, 58, 76, KR.sar, false);
      K(d, vx - 60, 100, 120, 26, "#5a1020"); K(d, vx - 60, 100, 120, 3, "#8a2a3a"); K(d, vx - 64, 122, 128, 22, "#6a1428"); K(d, vx - 64, 122, 128, 1, "#a03a4a");
      K(d, vx - 68, 106, 8, 38, "#5a1020"); K(d, vx + 60, 106, 8, 38, "#5a1020"); K(d, vx - 68, 106, 8, 1, "#c8a040"); K(d, vx + 60, 106, 8, 1, "#c8a040");
      for (j = vx - 50; j < vx + 50; j += 14) K(d, j, 106, 1, 14, "#3a0814");
      K(d, vipX, 26, 4, ZEMIN - 26, "#c8a040");
      toplar.push(vx);
    }
    // alt neon şerit (duvar dibi), tavan neonu VIP'de altın
    for (x = 0; x < uzunluk; x += 1) {}
    neonTup(n, 0, 136, uzunluk, KR.cam, false);
    // taban: koyu çerçeve, kareleri ciz çizer
    K(d, 0, ZEMIN, uzunluk, H - ZEMIN, "#06030a");
    K(d, 0, ZEMIN, uzunluk, 6, "#0c0814"); K(d, 0, ZEMIN + 5, uzunluk, 1, "#1a1424");
    neonTup(n, 0, 143, uzunluk, KR.men, false);
    // neonların duvara yansıması zaten neonTup parıltısında

    // ayna topu
    var top = P.tuval(17, 17), tc = top.ctx;
    for (j = -8; j <= 8; j++) for (i = -8; i <= 8; i++) {
      if (i * i + j * j > 64) continue;
      var v = karma((i + 20) * 37 + (j + 20) * 911), bl = 0.45 + 0.4 * v - (i + j) * 0.03;
      K(tc, i + 8, j + 8, 1, 1, P.ton("#b8b4c8", Math.max(0.3, Math.min(1.2, bl))));
      if ((i + 8) % 3 === 0 || (j + 8) % 3 === 0) K(tc, i + 8, j + 8, 1, 1, "rgba(20,16,30,0.35)");
    }
    K(tc, 4, 4, 2, 2, "#ffffff");
    var noktalar = [], rr = P.rastgele(4242);
    for (i = 0; i < 46; i++) noktalar.push([rr() * Math.PI * 2, 30 + Math.floor(rr() * 170), 0.7 + rr() * 0.6]);
    // LED duvar maskesi (nokta ızgarası)
    var mk = P.tuval(144, 54), mc = mk.ctx;
    for (j = 0; j < 54; j++) for (i = 0; i < 144; i++) if (i % 4 === 3 || j % 4 === 3) K(mc, i, j, 1, 1, "#06040a");

    // dans pisti renkleri (3 düzey, aşırı parlak değil)
    var pistRenk = ["#ff2fa8", "#2ff0ff", "#a05aff", "#ffd23f", "#5aff8a"], pist = [];
    for (i = 0; i < pistRenk.length; i++) pist.push([P.ton(pistRenk[i], 0.32), P.ton(pistRenk[i], 0.62), P.ton(pistRenk[i], 0.85), P.ton(pistRenk[i], 1.1)]);
    var SATIR = [[146, 12], [158, 14], [172, 16], [188, 18], [206, 10]], KW = 32;

    function deger(desen, col, row, z, merkez) {
      var v;
      if (desen === 0) return ((col + row + Math.floor(z * 2)) % 2 === 0) ? 1 : 0;
      if (desen === 1) { v = Math.sin(col * 0.6 - z * 4 + row * 0.5); return v > 0.35 ? 1 : v > -0.2 ? 0.5 : 0; }
      if (desen === 2) { v = Math.sin((Math.abs(col - merkez) + row * 0.8) * 1.1 - z * 5); return v > 0.4 ? 1 : v > -0.1 ? 0.5 : 0; }
      v = karma(col * 31 + row * 977 + Math.floor(z * 2) * 7919);
      return v > 0.62 ? 1 : v > 0.42 ? 0.5 : 0;
    }
    function pistCiz(ctx, kamX, z, sx, sy, yalnizYanan) {
      var desen = Math.floor(z / 6) % 4, c0 = Math.floor((kamX - sx) / KW), c1 = Math.ceil((kamX - sx + W) / KW), merkez = Math.floor((kamX + W / 2) / KW);
      var vurus = Math.floor(z * 2), flas = (z * 2) % 1 < 0.12;
      for (var row = 0; row < SATIR.length; row++) {
        var y0 = SATIR[row][0] + sy, h = SATIR[row][1];
        for (var col = c0; col <= c1; col++) {
          var x0 = col * KW - kamX + sx, v = deger(desen, col, row, z, merkez);
          if (yalnizYanan && (v < 1 || karma(col * 13 + row * 7 + vurus * 3) < 0.45)) continue;
          var ri = desen === 1 ? (row + Math.floor(z / 6)) % 5 : desen === 2 ? (Math.abs(col - merkez) + vurus) % 5 : ((col * 3 + row * 5 + (vurus >> 2)) % 5 + 5) % 5;
          var p = pist[ri];
          if (v === 0) { ctx.fillStyle = "#170f22"; ctx.fillRect(x0 + 1, y0 + 1, KW - 2, h - 1); ctx.fillStyle = "#241834"; ctx.fillRect(x0 + 1, y0 + 1, KW - 2, 1); continue; }
          ctx.fillStyle = v === 1 ? p[1] : p[0]; ctx.fillRect(x0 + 1, y0 + 1, KW - 2, h - 1);
          ctx.fillStyle = v === 1 ? (flas ? p[3] : p[2]) : p[1]; ctx.fillRect(x0 + 5, y0 + 3, KW - 10, h - 5);
          ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(x0 + 1, y0 + 1, KW - 2, 1);
          ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(x0 + 1, y0 + h - 1, KW - 2, 1);
        }
      }
    }

    return {
      uzunluk: uzunluk,
      ciz: function (ctx, kamX, zaman, sx, sy, durum) {
        sx = Math.round(sx || 0); sy = Math.round(sy || 0); zaman = zaman || 0;
        kamX = kamSinir(kamX, son);
        var i, j, nx = -kamX + sx, vurus = (zaman * 2) % 1, nab = vurus < 0.15 ? 1 : 0;
        ctx.fillStyle = "#06030a"; ctx.fillRect(0, 0, W, H);
        ctx.drawImage(nt.tuval, nx, sy);
        // LED duvar: ekolayzer çubukları
        for (i = 0; i < sahneler.length; i++) {
          var lx = sahneler[i] - 72 + nx;
          if (lx < -150 || lx > W) continue;
          for (j = 0; j < 36; j++) {
            var hh = Math.round(18 + 14 * Math.sin(zaman * 3.3 + j * 0.45) * Math.sin(zaman * 1.1 + j * 0.13) + 12 * karma(j * 7 + Math.floor(zaman * 8)));
            hh = Math.max(4, Math.min(52, hh));
            ctx.fillStyle = hh > 40 ? "#ff3fb0" : hh > 26 ? "#c060ff" : "#3fd8ff";
            ctx.fillRect(lx + j * 4, 34 + 54 - hh + sy, 4, hh);
            ctx.fillStyle = "#ffffff"; ctx.fillRect(lx + j * 4, 34 + 54 - hh + sy, 4, 1);
          }
          ctx.drawImage(mk.tuval, lx, 34 + sy);
          // DJ: kulaklıklı siluet, vuruşa göre baş sallar
          var dx = sahneler[i] + nx, bob = vurus < 0.5 ? 1 : 0, by = 74 + sy + bob;
          ctx.fillStyle = "#0a0610"; ctx.fillRect(dx - 9, by + 9, 18, 10); ctx.fillRect(dx - 4, by, 8, 9); ctx.fillRect(dx - 3, by - 1, 6, 1);
          ctx.fillStyle = "#ff2fa8"; ctx.fillRect(dx - 6, by + 3, 2, 4); ctx.fillRect(dx + 4, by + 3, 2, 4); ctx.fillRect(dx - 4, by - 2, 8, 1);
          var kol = Math.sin(zaman * 8) > 0 ? 0 : 2;
          ctx.fillStyle = "#0a0610"; ctx.fillRect(dx - 13, by + 12 + kol, 5, 3); ctx.fillRect(dx + 8, by + 14 - kol, 5, 3);
          ctx.fillStyle = "#3fd8ff"; ctx.fillRect(dx - 3, 93 + sy, 6, 1);
        }
        // hoparlör zarları vuruşta büyür
        if (nab) for (i = 0; i < hoparlor.length; i++) {
          var hx = hoparlor[i][0] + nx;
          if (hx < -12 || hx > W + 12) continue;
          P.elips(ctx, hx, hoparlor[i][1] + sy, 8, 8, "#3a3248"); P.elips(ctx, hx, hoparlor[i][1] + sy, 4, 4, "#6a6280");
        }
        ctx.drawImage(ne.tuval, nx, sy);
        pistCiz(ctx, kamX, zaman, sx, sy, false);
        var isik = durum && typeof durum.isik === "number" ? Math.max(0, Math.min(1, durum.isik)) : 1;
        // dönen spot ışıkları
        if (isik > 0.05) for (i = 0; i < spotlar.length; i++) {
          var s = spotlar[i], fx = s.x + nx;
          if (fx < -160 || fx > W + 160) continue;
          var hedef = fx + Math.sin(zaman * 0.7 + s.faz) * 110, a = (0.06 * isik).toFixed(3);
          ctx.fillStyle = "rgba(" + s.renk + "," + a + ")";
          for (j = 30; j < 200; j += 3) {
            var t = (j - 30) / 170, cx = fx + (hedef - fx) * t, yw = 2 + Math.round(t * 16);
            ctx.fillRect(Math.round(cx - yw), j + sy, yw * 2, 3);
          }
          P.elips(ctx, Math.round(hedef), 196 + sy, 22, 5, "rgba(" + s.renk + "," + (0.1 * isik).toFixed(3) + ")");
        }
        // ayna topları ve duvarda gezen ışık noktaları
        for (i = 0; i < toplar.length; i++) {
          var bx = toplar[i] + nx;
          if (bx < -420 || bx > W + 420) continue;
          if (bx > -10 && bx < W + 10) {
            ctx.fillStyle = "#4a4458"; ctx.fillRect(bx, sy, 1, 30);
            ctx.drawImage(top.tuval, bx - 8, 30 + sy);
            var pk = Math.floor(zaman * 6) + i * 5;
            ctx.fillStyle = "#ffffff"; ctx.fillRect(bx - 6 + Math.floor(karma(pk) * 12), 33 + sy + Math.floor(karma(pk + 99) * 11), 1, 1);
          }
          ctx.fillStyle = "rgba(255,250,240," + (0.5 * Math.max(0.35, isik)).toFixed(3) + ")";
          for (j = 0; j < noktalar.length; j++) {
            var nk = noktalar[j], aci = nk[0] + zaman * 0.45 * nk[2];
            if (Math.cos(aci) < 0.1) continue;
            var px = Math.round(bx + Math.sin(aci) * 330);
            if (px < 0 || px >= W) continue;
            ctx.fillRect(px, nk[1] + sy, nk[1] > 146 ? 3 : 2, nk[1] > 146 ? 1 : 2);
          }
        }
        kenarDoldur(ctx, nx, uzunluk, "#06030a");
        // ışıklar sönünce: koyu örtü, neonlar ve bazı kareler yanmaya devam eder
        var a2 = karart(ctx, durum, "#030106");
        if (a2 > 0.01) {
          ctx.globalAlpha = a2; ctx.drawImage(ne.tuval, nx, sy);
          ctx.globalAlpha = a2 * 0.8; pistCiz(ctx, kamX, zaman, sx, sy, true);
          ctx.globalAlpha = 1;
        }
      }
    };
  };
})();
