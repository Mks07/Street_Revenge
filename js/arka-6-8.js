// Arka sahneleri 6-8. Kayıt: Arka.SAHNE["asansor"] (6. bölüm, şirket kulesi: açık yük asansörü boşlukta yukarı çıkar),
// Arka.SAHNE["us"] (7. bölüm, çetenin yeraltı üssü), Arka.SAHNE["cati"] (8. bölüm, fırtınada gökdelen çatısı ve helikopter pisti).
// Durağan katmanlar fabrikada ekran dışı tuvallere bir kez çizilir; ciz yalnız drawImage ve küçük canlandırmalar yapar.
// js/arka.js'den sonra yüklenir. durum alanları: asansor -> dikey, us -> isik, cati -> ruzgar (hepsi isteğe bağlı).
(function () {
  "use strict";
  if (!window.Arka || !window.Arka.SAHNE || !window.Piksel) return;
  var P = window.Piksel, K = P.kutu, W = 384, H = 216, SAHNE = window.Arka.SAHNE;

  function rgba(rgb, a) { return "rgba(" + rgb + "," + (Math.round(a * 1000) / 1000) + ")"; }
  function mod(a, b) { return ((a % b) + b) % b; }
  function sinir(v, a, b) { return v < a ? a : v > b ? b : v; }
  function karma(n) { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; }

  // Satır başına dama düzeninde geçiş (yoğunluk 1..3 / 4)
  function damaSatir(c, x, y, w, yogun, renk) {
    c.fillStyle = renk;
    for (var i = 0; i < w; i++) {
      var m = (i + y) % 4;
      if ((yogun === 1 && m === 0) || (yogun === 2 && (i + y) % 2 === 0) || (yogun === 3 && m !== 0)) c.fillRect(x + i, y, 1, 1);
    }
  }
  // Yukarıdan aşağı renk bantları, aralarında dama geçiş
  function bantlar(c, x, y0, w, y1, renkler) {
    var n = renkler.length, bh = (y1 - y0) / n, i;
    for (i = 0; i < n; i++) { var a = Math.round(y0 + i * bh), b = Math.round(y0 + (i + 1) * bh); K(c, x, a, w, b - a, renkler[i]); }
    for (i = 0; i < n - 1; i++) {
      var y = Math.round(y0 + (i + 1) * bh);
      damaSatir(c, x, y - 3, w, 1, renkler[i + 1]); damaSatir(c, x, y - 2, w, 2, renkler[i + 1]); damaSatir(c, x, y - 1, w, 3, renkler[i + 1]);
    }
  }
  // Sarı-siyah çapraz uyarı şeridi
  function serit(c, x, y, w, h, sari, siyah) {
    K(c, x, y, w, h, siyah || "#17171b");
    c.fillStyle = sari || "#e0b024";
    for (var j = 0; j < h; j++) for (var i = -8 + (j % 8); i < w; i += 8) {
      var a = Math.max(0, i), b = Math.min(w, i + 4);
      if (b > a) c.fillRect(x + a, y + j, b - a, 1);
    }
  }
  function percin(c, x, y) { K(c, x, y, 1, 1, "#a8aebb"); K(c, x + 1, y + 1, 1, 1, "#1c1e24"); }
  // Bir tuvalin koyu siluet kopyası (şimşekte)
  function siluet(tuv, renk) {
    var t = P.tuval(tuv.width, tuv.height);
    t.ctx.drawImage(tuv, 0, 0);
    t.ctx.globalCompositeOperation = "source-in";
    K(t.ctx, 0, 0, tuv.width, tuv.height, renk);
    return t.tuval;
  }
  function durumSayi(durum, ad, varsayilan) { return durum && typeof durum[ad] === "number" && isFinite(durum[ad]) ? durum[ad] : varsayilan; }

  // =====================================================================================
  // 6. bölüm: ASANSÖR. Platform sabit, boşluk duvarı aşağı kayar (durum.dikey px; yoksa zaman*90).
  // =====================================================================================
  SAHNE["asansor"] = function (uzunluk) {
    var uz = Math.max(W, Math.round(uzunluk || 420)), son = uz - W;
    var rng = P.rastgele(60601), i, j, k;
    var F = 150, PAR = 0.6;                           // kat yüksekliği, duvar paralaksı
    var tw = W + Math.ceil(son * PAR) + 6;
    var KY = 50, KH = 62, KW = 72, DOS = 112;          // kapı üstü, kapı boyu, kapı eni, kat döşemesi (karo içinde)
    var kn = Math.max(1, Math.round(tw / 240)), kapilar = [];
    for (i = 0; i < kn; i++) kapilar.push(Math.round((i + 0.5) * tw / kn) - 30);

    // ---- Boşluk duvarı (dikeyde kesintisiz tekrar eden karo) ----
    function temelDuvar() {
      var t = P.tuval(tw, F), c = t.ctx;
      K(c, 0, 0, tw, F, "#383a43");
      for (j = 0; j < F; j += 50) { K(c, 0, j + 24, tw, 1, "#2c2e36"); K(c, 0, j + 25, tw, 1, "#454752"); }
      for (i = 30; i < tw; i += 64) { K(c, i, 0, 1, F, "#2e3038"); K(c, i + 1, 0, 1, F, "#41434d"); }
      for (j = 12; j < F; j += 25) for (i = 14; i < tw; i += 32) { K(c, i, j, 2, 2, "#24262d"); K(c, i, j + 2, 2, 1, "#4c4e59"); }
      for (i = 0; i < tw * 4; i++) K(c, Math.floor(rng() * tw), Math.floor(rng() * F), 1, 1, rng() < 0.5 ? "#31333c" : "#42444e");
      for (i = 0; i < tw / 12; i++) {
        var lx = Math.floor(rng() * tw), ly = Math.floor(rng() * (F - 34));
        K(c, lx, ly, 1 + Math.floor(rng() * 2), 8 + Math.floor(rng() * 24), "rgba(8,8,14,0.22)");
      }
      // kılavuz raylar, braketler, kablo kanalı
      for (k = 0; k <= kn; k++) {
        var rx = Math.round(k * tw / kn) - 2;
        K(c, rx - 2, 0, 8, F, "#1e2026"); K(c, rx, 0, 4, F, "#6e7380"); K(c, rx, 0, 1, F, "#a4aab8"); K(c, rx + 3, 0, 1, F, "#464a55");
        for (j = 8; j < F; j += 50) {
          K(c, rx - 6, j, 16, 5, "#2a2c34"); K(c, rx - 6, j, 16, 1, "#525560"); percin(c, rx - 5, j + 2); percin(c, rx + 7, j + 2);
        }
        K(c, rx + 16, 0, 3, F, "#4a3a2e"); K(c, rx + 16, 0, 1, F, "#6e5642");
        for (j = 30; j < F; j += 50) { K(c, rx + 14, j, 7, 3, "#26282e"); }
        K(c, rx + 24, 0, 1, F, "#18191e"); K(c, rx + 27, 0, 1, F, "#18191e"); // karşı ağırlık halatları
      }
      // kat döşemesi (beton plaka, çelik köşebent), altında gölge
      K(c, 0, DOS, tw, 2, "#8c909c"); K(c, 0, DOS + 2, tw, 10, "#585b65"); K(c, 0, DOS + 12, tw, 4, "#28292f");
      for (i = 0; i < tw; i += 3) if (rng() < 0.5) K(c, i, DOS + 3 + Math.floor(rng() * 8), 1, 1, rng() < 0.5 ? "#4a4d56" : "#666a74");
      damaSatir(c, 0, DOS + 16, tw, 3, "#28292f"); damaSatir(c, 0, DOS + 17, tw, 2, "#28292f"); damaSatir(c, 0, DOS + 18, tw, 1, "#28292f");
      return t;
    }
    var temel = temelDuvar();

    function acikKapi(c, x) {
      K(c, x - 5, KY - 5, KW + 10, KH + 5, "#202228");
      K(c, x - 3, KY - 3, KW + 6, 2, "#6a6e7a"); K(c, x - 3, KY - 1, 2, KH + 1, "#5a5e6a"); K(c, x + KW + 1, KY - 1, 2, KH + 1, "#5a5e6a");
      // koridor: arka duvar, tavan, zemin (perspektif)
      K(c, x, KY, KW, KH, "#9aa292");
      K(c, x + 14, KY + 10, KW - 28, KH - 26, "#c6ccb8");
      K(c, x, KY, KW, 10, "#7a8074"); K(c, x, KY + KH - 16, KW, 16, "#6c665a");
      P.cizgi(c, x, KY, x + 14, KY + 10, 1, "#8a9084"); P.cizgi(c, x + KW - 1, KY, x + KW - 15, KY + 10, 1, "#8a9084");
      P.cizgi(c, x, KY + KH - 1, x + 14, KY + KH - 16, 1, "#58534a"); P.cizgi(c, x + KW - 1, KY + KH - 1, x + KW - 15, KY + KH - 16, 1, "#58534a");
      K(c, x + 14, KY + KH - 16, KW - 28, 1, "#8a8476");
      K(c, x + 20, KY + 4, KW - 40, 2, "#fffbe0"); K(c, x + 18, KY + 6, KW - 36, 1, "#dcdcc0");
      for (i = 0; i < KW; i += 6) K(c, x + i, KY + KH - 8 + (i % 12 ? 0 : 1), 3, 1, "#7a7466");
      K(c, x + KW / 2 - 6, KY + 20, 12, 26, "#6a5a48"); K(c, x + KW / 2 - 5, KY + 21, 10, 7, "#8aa4b4"); K(c, x + KW / 2 + 3, KY + 34, 1, 2, "#d0b070");
      // su sebili ve saksı
      K(c, x + 5, KY + KH - 26, 7, 16, "#d8dcd8"); K(c, x + 6, KY + KH - 34, 5, 8, "#6aa8d8"); K(c, x + 6, KY + KH - 20, 2, 2, "#3a6a9a");
      K(c, x + KW - 12, KY + KH - 16, 7, 6, "#7a4a2a"); P.elips(c, x + KW - 9, KY + KH - 22, 5, 6, "#3a7a3a"); K(c, x + KW - 10, KY + KH - 26, 2, 2, "#5aa04a");
      // kenarlarda ışık düşüşü
      damaSatir(c, x, KY + 20, KW, 1, "#86907e");
      for (j = KY; j < KY + KH; j++) { K(c, x, j, 2, 1, "rgba(20,20,24,0.35)"); K(c, x + KW - 2, j, 2, 1, "rgba(20,20,24,0.35)"); }
      serit(c, x - 5, DOS - 1, KW + 10, 3);
    }
    function kapaliKapi(c, x) {
      K(c, x - 5, KY - 5, KW + 10, KH + 5, "#202228");
      K(c, x - 3, KY - 3, KW + 6, 2, "#6a6e7a");
      var yw = KW / 2;
      for (k = 0; k < 2; k++) {
        var hx = x + k * yw;
        K(c, hx, KY, yw, KH, "#4c5767"); K(c, hx + 2, KY + 2, 1, KH - 4, "#6e7a8c"); K(c, hx + yw - 2, KY + 2, 1, KH - 4, "#38414e");
        for (j = 18; j < KH - 10; j += 18) { K(c, hx + 3, KY + j, yw - 6, 1, "#3a4452"); K(c, hx + 3, KY + j + 1, yw - 6, 1, "#5c687a"); }
        K(c, hx + yw / 2 - 3, KY + 8, 6, 9, "#16222e"); K(c, hx + yw / 2 - 2, KY + 9, 1, 3, "#4a6a88");
      }
      K(c, x + yw - 1, KY, 2, KH, "#1a1e26");
      serit(c, x, KY + KH - 9, KW, 5, "#c89a20", "#26282c");
      P.yazi(c, "NO ENTRY", x + KW / 2, KY + 26, "#b8bcc6", { hiza: "orta", golge: "#2a303a" });
      serit(c, x - 5, DOS - 1, KW + 10, 3);
    }
    function karoYap(acik) {
      var t = P.tuval(tw, F), c = t.ctx;
      c.drawImage(temel.tuval, 0, 0);
      for (i = 0; i < kapilar.length; i++) {
        var x = kapilar[i];
        if (acik) acikKapi(c, x); else kapaliKapi(c, x);
        // numara levhası yeri ve uyarı lambası tabanı
        K(c, x + KW + 7, KY + 3, 30, 20, "#24262c");
        K(c, x + KW / 2 - 4, KY - 12, 9, 5, "#2a2c34"); K(c, x + KW / 2 - 4, KY - 12, 9, 1, "#50535e");
      }
      return t.tuval;
    }
    var karoA = karoYap(true), karoB = karoYap(false);

    // Kat numarası levhaları (gerektikçe çizilir, saklanır)
    var levhalar = {};
    function levha(no) {
      if (levhalar[no]) return levhalar[no];
      var t = P.tuval(28, 18), c = t.ctx, s = String(no);
      K(c, 0, 0, 28, 18, "#d6d2c4"); K(c, 0, 17, 28, 1, "#9a968a"); K(c, 27, 0, 1, 18, "#a8a498");
      P.yazi(c, s, 14, 2, "#1a1a1e", { olcek: 2, hiza: "orta" });
      for (var n = 0; n < 6; n++) K(c, Math.floor(karma(no * 13 + n) * 26), Math.floor(karma(no * 7 + n) * 16), 1, 1, "#8a8476");
      levhalar[no] = t.tuval;
      return t.tuval;
    }

    // Boşluğun üst karanlığı (sabit)
    var golge = P.tuval(W, 120);
    (function () {
      var c = golge.ctx, a = [0.62, 0.5, 0.4, 0.31, 0.23, 0.16, 0.1, 0.05];
      for (var n = 0; n < a.length; n++) K(c, 0, n * 9, W, 9, "rgba(6,6,10," + a[n] + ")");
    })();

    // ---- Platform (paralaks 1): üst kiriş, halatlar, direkler, lambalar, korkuluk, ızgara zemin ----
    var plat = P.tuval(uz, H), lambalar = [];
    (function () {
      var c = plat.ctx, x;
      var sari = "#d8ac24", sariA = "#f4d060", sariK = "#8a6a14";
      // halatlar ve askı plakası
      var hx = Math.round(uz / 2);
      for (k = -12; k <= 12; k += 8) { K(c, hx + k, 0, 2, 22, "#1c1e24"); K(c, hx + k, 0, 1, 22, "#6a6e7a"); }
      K(c, hx - 20, 14, 42, 8, "#3a3d46"); K(c, hx - 20, 14, 42, 1, "#6a6e7a"); percin(c, hx - 17, 17); percin(c, hx + 18, 17);
      // üst kiriş
      K(c, 0, 22, uz, 11, "#2c2f37"); K(c, 0, 22, uz, 1, "#565a66"); K(c, 0, 31, uz, 2, "#5e626e");
      serit(c, 0, 25, uz, 4, "#c89a20", "#1c1d22");
      for (x = 6; x < uz; x += 14) percin(c, x, 23), percin(c, x, 31);
      // yan direkler (I kiriş)
      var direkler = [4, uz - 16];
      for (k = 0; k < 2; k++) {
        x = direkler[k];
        K(c, x, 33, 12, 107, sariK); K(c, x + 1, 33, 10, 107, sari); K(c, x + 4, 33, 4, 107, "#b88e1c");
        K(c, x + 1, 33, 1, 107, sariA); K(c, x + 10, 33, 1, 107, sariK);
        for (j = 40; j < 96; j += 12) percin(c, x + 2, j), percin(c, x + 9, j);
        serit(c, x + 1, 100, 10, 40, "#e0b024", "#1c1d22");
        K(c, x - 2, 33, 16, 3, "#3a3d46");
      }
      // iş lambaları ve ışık konileri
      for (x = 70; x < uz - 40; x += 122) {
        lambalar.push(x);
        for (j = 38; j < 140; j += 2) { var yar = Math.round(4 + (j - 38) * 0.42); K(c, x + 6 - yar, j, yar * 2, 2, "rgba(255,236,180,0.035)"); }
        K(c, x, 33, 12, 5, "#3a3c44"); K(c, x + 1, 38, 10, 2, "#fff4c8"); K(c, x + 2, 40, 8, 1, "#e8c870");
        for (i = 0; i < 12; i += 3) K(c, x + i, 37, 1, 4, "#24262c");
      }
      // korkuluk
      var r0 = 16, r1 = uz - 16;
      for (x = 24; x < uz - 16; x += 46) { K(c, x, 98, 3, 30, sariK); K(c, x, 98, 2, 30, sari); K(c, x, 98, 1, 30, sariA); }
      K(c, r0, 98, r1 - r0, 3, sari); K(c, r0, 98, r1 - r0, 1, sariA); K(c, r0, 101, r1 - r0, 1, sariK);
      K(c, r0, 112, r1 - r0, 2, sari); K(c, r0, 114, r1 - r0, 1, sariK);
      // taşıma kapasitesi levhası
      var lw = P.genislik("MAX 4000 KG", 1) + 8, lx = Math.round(uz / 2 - lw / 2) + 60;
      K(c, lx, 102, lw, 10, "#e8e4d8"); K(c, lx, 111, lw, 1, "#8a867a");
      P.yazi(c, "MAX 4000 KG", lx + 4, 103, "#b02020");
      // tekme plakası (uyarı şeridi)
      K(c, r0, 127, r1 - r0, 1, "#8a909c"); serit(c, r0, 128, r1 - r0, 12, "#d8a822", "#1c1d22");
      // kumanda kutusu (direk yanında)
      K(c, 22, 112, 3, 16, "#3a3c44");
      K(c, 18, 78, 22, 36, "#22242a"); K(c, 19, 79, 20, 34, "#5a5e68"); K(c, 19, 79, 20, 1, "#8a8e9a");
      K(c, 21, 81, 16, 10, "#0e0a06");                                     // kat göstergesi (ciz içinde yazılır)
      P.elips(c, 24, 97, 2, 2, "#2aa040"); P.elips(c, 33, 97, 2, 2, "#c02a20");
      K(c, 23, 96, 1, 1, "#8af09a"); K(c, 32, 96, 1, 1, "#ff9a8a");
      P.elips(c, 28, 106, 4, 4, "#1a1a1e"); P.elips(c, 28, 106, 3, 3, "#d02020"); K(c, 27, 104, 1, 1, "#ff8a80");
      // ızgara zemin (perspektifle sıklaşan çubuklar, delikler)
      K(c, 0, 140, uz, 76, "#262a32");
      K(c, 0, 140, uz, 2, "#7a808c"); K(c, 0, 142, uz, 1, "#3a3f48");
      var y = 143, adim = 3;
      while (y < 206) {
        var h = Math.min(adim, 206 - y);
        K(c, 0, y, uz, 1, "#5a6070");
        if (h > 2) {
          var dw = 2 + Math.round((y - 143) / 22);
          for (x = 0; x < uz; x += dw + 2) K(c, x, y + 1, dw, h - 2, "#101217");
          for (x = dw; x < uz; x += dw + 2) K(c, x, y + 1, 1, h - 2, "#4a505c");
        }
        y += h; adim = Math.min(8, adim + 0.6); adim = Math.round(adim * 10) / 10; y = Math.round(y);
      }
      // destek kirişleri (ızgaranın altında, delik aralarında daha koyu çizgi)
      for (x = 60; x < uz; x += 120) { for (j = 143; j < 206; j += 1) if ((j % 3) !== 0) K(c, x, j, 3, 1, "rgba(10,10,14,0.5)"); }
      // yağ lekeleri, aşınma
      for (i = 0; i < uz / 90; i++) P.elips(c, 30 + Math.floor(rng() * (uz - 60)), 160 + Math.floor(rng() * 40), 8 + Math.floor(rng() * 6), 2, "rgba(10,8,6,0.35)");
      for (i = 0; i < uz / 2; i++) K(c, Math.floor(rng() * uz), 143 + Math.floor(rng() * 62), 1, 1, rng() < 0.5 ? "#6a7080" : "#1a1c22");
      // ön kenar
      K(c, 0, 206, uz, 2, "#8a909c"); serit(c, 0, 208, uz, 8, "#e0b024", "#1c1d22");
      // lamba ışık havuzları
      for (i = 0; i < lambalar.length; i++) {
        P.elips(c, lambalar[i] + 6, 150, 46, 6, "rgba(255,236,180,0.07)"); P.elips(c, lambalar[i] + 6, 168, 40, 14, "rgba(255,236,180,0.05)");
      }
    })();

    return {
      uzunluk: uz,
      ciz: function (ctx, kamX, zaman, sx, sy, durum) {
        sx = Math.round(sx || 0); sy = Math.round(sy || 0); zaman = zaman || 0;
        kamX = sinir(kamX || 0, 0, son);
        var dikey = durumSayi(durum, "dikey", zaman * 90);
        var off = mod(dikey, F), taban = Math.floor(dikey / F), n;
        var dx = -Math.round(kamX * PAR) + (sx >> 1), isik = 0;
        ctx.fillStyle = "#1a1b20"; ctx.fillRect(0, 0, W, H);
        for (n = 0; n < 3; n++) {
          var ty = Math.round(off - F + n * F) + (sy >> 1);
          if (ty > H || ty + F < 0) continue;
          var no = 41 + taban + 1 - n, acik = mod(no, 3) === 0;
          ctx.drawImage(acik ? karoA : karoB, dx, ty);
          for (i = 0; i < kapilar.length; i++) {
            var kx = kapilar[i] + dx;
            if (kx > W + 10 || kx + KW + 40 < 0) continue;
            ctx.drawImage(levha(no), kx + KW + 8, ty + KY + 4);
            // dönen sarı uyarı lambası
            var bx = kx + KW / 2, by = ty + KY - 16, yan = Math.cos(zaman * 5 + i * 1.3 + no) > 0.2;
            K(ctx, bx - 3, by, 7, 4, yan ? "#ffb428" : "#6a4a14"); K(ctx, bx - 2, by - 1, 5, 1, yan ? "#ffd070" : "#5a3e10");
            if (yan) { P.elips(ctx, bx, by + 2, 14, 7, "rgba(255,170,40,0.14)"); K(ctx, bx - 1, by, 2, 1, "#fff0b0"); }
          }
          if (acik) { var yak = 1 - Math.abs(ty + DOS - 128) / 70; if (yak > isik) isik = yak; }
        }
        ctx.drawImage(golge.tuval, 0, 0);
        if (isik > 0) { ctx.fillStyle = rgba("255,236,190", 0.08 * isik); ctx.fillRect(0, 40, W, 100); }
        var nx = -Math.round(kamX) + sx;
        ctx.drawImage(plat.tuval, nx, sy);
        if (sy < 0) { ctx.fillStyle = "#1c1d22"; ctx.fillRect(0, H + sy, W, -sy); }
        if (isik > 0) { ctx.fillStyle = rgba("255,236,190", 0.07 * isik); ctx.fillRect(0, 140 + sy, W, 66); }
        // kumanda kutusu: kat göstergesi ve yanıp sönen ok
        var gx = nx + 21, gy = 81 + sy;
        if (gx > -20 && gx < W) {
          P.yazi(ctx, String(41 + taban).slice(-2), gx + 2, gy + 2, "#ffa020");
          if (mod(zaman, 0.8) < 0.4) { K(ctx, gx + 13, gy + 3, 1, 1, "#40ff60"); K(ctx, gx + 12, gy + 4, 3, 1, "#40ff60"); }
        }
      }
    };
  };

  // =====================================================================================
  // 7. bölüm: YERALTI ÜSSÜ. Beton ve çelik duvar, sığınak kapıları, ekranlar, sunucular, gözlem pencereleri,
  // dönen kırmızı alarm lambaları. durum.isik (0..1): düşükse elektrik kesik, yalnız acil kırmızı ışıklar.
  // =====================================================================================
  SAHNE["us"] = function (uzunluk) {
    var uz = Math.max(W, Math.round(uzunluk || 2400)), son = uz - W;
    var rng = P.rastgele(70707), i, j, k, x;
    var ZEM = 140;
    var enO = W + Math.ceil(son * 0.5) + 4;

    // ---- Orta katman: pencerelerden görünen mağara hangarı (paralaks 0.5) ----
    var orta = P.tuval(enO, ZEM);
    (function () {
      var c = orta.ctx;
      K(c, 0, 0, enO, ZEM, "#121216");
      for (i = 0; i < enO / 3; i++) P.elips(c, Math.floor(rng() * enO), Math.floor(rng() * 70), 3 + Math.floor(rng() * 8), 2 + Math.floor(rng() * 5), rng() < 0.5 ? "#1b1a20" : "#18171c");
      for (i = 0; i < enO / 2; i++) K(c, Math.floor(rng() * enO), Math.floor(rng() * 60), 1, 1, "#26242c");
      // uzak duvar ışıkları
      for (x = 6; x < enO; x += 14 + Math.floor(rng() * 20)) K(c, x, 44 + Math.floor(rng() * 4), 1, 1, "#c08a3a");
      // vinç kirişi
      K(c, 0, 50, enO, 4, "#4a4030"); K(c, 0, 50, enO, 1, "#6a5a40");
      for (x = 0; x < enO; x += 10) K(c, x, 52, 5, 2, "#a08020");
      for (x = 140; x < enO; x += 330) { K(c, x, 54, 1, 22, "#1a1a1e"); K(c, x - 3, 76, 7, 3, "#3a3a40"); K(c, x - 1, 79, 2, 4, "#8a8a90"); }
      // dev jeneratör tankları
      for (x = 30; x < enO; x += 96 + Math.floor(rng() * 40)) {
        var tw2 = 30 + Math.floor(rng() * 10);
        K(c, x, 58, tw2, 50, "#2c3240"); K(c, x + 3, 58, 4, 50, "#48505e"); K(c, x + tw2 - 4, 58, 4, 50, "#1e222c");
        P.elips(c, x + tw2 / 2, 58, tw2 / 2, 4, "#3a4250"); K(c, x + tw2 / 2 - 3, 50, 6, 6, "#2a2e38");
        for (k = 0; k < 2; k++) {
          var by = 70 + k * 20;
          K(c, x - 4, by - 3, tw2 + 8, 8, "rgba(40,210,230,0.08)");
          K(c, x, by, tw2, 2, "#2ad0e0"); K(c, x, by + 2, tw2, 1, "#1a8090"); K(c, x + 3, by, 4, 1, "#b0f8ff");
        }
        K(c, x + tw2, 96, 20, 3, "#3a3e48"); K(c, x + tw2, 96, 20, 1, "#5a5e6a");
      }
      // geçit iskelesi
      K(c, 0, 84, enO, 2, "#3a3e46");
      for (x = 0; x < enO; x += 8) K(c, x, 77, 1, 7, "#2e3238");
      K(c, 0, 77, enO, 1, "#4a4e58");
      // zemin ve pus
      K(c, 0, 104, enO, ZEM - 104, "#1c1d22"); K(c, 0, 104, enO, 1, "#2e3038");
      for (j = 0; j < 3; j++) damaSatir(c, 0, 98 + j * 2, enO, j + 1, "#22242c");
      // park etmiş zırhlı kamyonet siluetleri
      for (x = 200; x < enO; x += 420) {
        K(c, x, 92, 44, 12, "#24262e"); K(c, x + 30, 86, 14, 8, "#24262e"); K(c, x + 32, 88, 8, 4, "#3a5060");
        P.elips(c, x + 8, 104, 4, 3, "#0e0e12"); P.elips(c, x + 36, 104, 4, 3, "#0e0e12"); K(c, x + 43, 96, 1, 2, "#ffe0a0");
      }
    })();

    // ---- Ekran arka planları ----
    var EW = 36, EH = 28;
    function ekranBg(tur) {
      var t = P.tuval(EW, EH), c = t.ctx, cx = EW / 2, cy = EH / 2;
      if (tur === 0) { // radar
        K(c, 0, 0, EW, EH, "#041a0c");
        P.elips(c, cx, cy, 13, 12, "#0e4a22"); P.elips(c, cx, cy, 12, 11, "#041a0c");
        P.elips(c, cx, cy, 8, 7, "#0e4a22"); P.elips(c, cx, cy, 7, 6, "#041a0c");
        P.elips(c, cx, cy, 3, 3, "#0e4a22"); P.elips(c, cx, cy, 2, 2, "#041a0c");
        K(c, cx - 13, cy, 26, 1, "#0c3a1c"); K(c, cx, cy - 12, 1, 24, "#0c3a1c");
      } else if (tur === 1) { // dalga
        K(c, 0, 0, EW, EH, "#04141a");
        for (var a = 0; a < EW; a += 6) K(c, a, 0, 1, EH, "#0a2a34");
        for (var b = 0; b < EH; b += 6) K(c, 0, b, EW, 1, "#0a2a34");
        P.yazi(c, "SIG", 2, 2, "#1a6a7a");
      } else if (tur === 2) { // harita
        K(c, 0, 0, EW, EH, "#06101e");
        var r2 = P.rastgele(4242);
        for (var n = 0; n < 9; n++) P.elips(c, Math.floor(r2() * EW), Math.floor(r2() * EH), 3 + Math.floor(r2() * 5), 2 + Math.floor(r2() * 3), "#16405a");
        for (var a2 = 0; a2 < EW; a2 += 9) K(c, a2, 0, 1, EH, "#0e2236");
        for (var b2 = 0; b2 < EH; b2 += 9) K(c, 0, b2, EW, 1, "#0e2236");
      } else { // yazı akışı
        K(c, 0, 0, EW, EH, "#03120a");
      }
      // ekran yansıması
      K(c, 1, 1, EW - 2, 1, "rgba(255,255,255,0.08)");
      return t.tuval;
    }
    var ekranlar = [ekranBg(0), ekranBg(1), ekranBg(2), ekranBg(3)];

    // Acil çıkış levhası
    var cikis = P.tuval(26, 11);
    K(cikis.ctx, 0, 0, 26, 11, "#0a3a1a"); K(cikis.ctx, 1, 1, 24, 9, "#28c860"); P.yazi(cikis.ctx, "EXIT", 13, 2, "#e8fff0", { hiza: "orta" });

    // ---- Yakın katman ----
    var yakin = P.tuval(uz, H), ekranList = [], ledler = [], alarmlar = [], kapiLamba = [], cikislar = [], kapiX = [];
    (function () {
      var c = yakin.ctx;
      // tavan: kafes kirişler
      K(c, 0, 0, uz, 30, "#14161b");
      K(c, 0, 4, uz, 2, "#2a2d35"); K(c, 0, 22, uz, 8, "#33363f"); K(c, 0, 22, uz, 1, "#4a4e58"); K(c, 0, 29, uz, 1, "#22242a");
      for (x = 0; x < uz; x += 48) {
        K(c, x, 6, 3, 16, "#2a2d35"); P.cizgi(c, x + 2, 7, x + 24, 21, 1, "#24272e"); P.cizgi(c, x + 46, 7, x + 26, 21, 1, "#24272e");
        percin(c, x + 1, 24);
      }
      // duvar tabanı
      K(c, 0, 30, uz, ZEM - 30, "#444851");
      for (i = 0; i < uz * 3; i++) K(c, Math.floor(rng() * uz), 30 + Math.floor(rng() * 110), 1, 1, rng() < 0.5 ? "#3c4048" : "#4e525c");
      for (x = 0; x < uz; x += 48) { K(c, x, 30, 1, 82, "#363a42"); K(c, x + 1, 30, 1, 82, "#565a64"); }
      K(c, 0, 84, uz, 1, "#363a42"); K(c, 0, 85, uz, 1, "#545862");
      K(c, 0, 112, uz, 22, "#33373f"); K(c, 0, 111, uz, 1, "#c8a022"); K(c, 0, 112, uz, 1, "#1e2026");
      for (i = 0; i < uz / 10; i++) K(c, Math.floor(rng() * uz), 30 + Math.floor(rng() * 70), 1, 6 + Math.floor(rng() * 20), "rgba(10,10,16,0.16)");
      serit(c, 0, 134, uz, 6, "#c89a20", "#1c1d22");

      // ---- bölümler ----
      var plan = ["panel", "kapi", "ekran", "panel", "pencere", "sunucu", "kasa", "panel", "ekran", "pencere", "kapi", "sunucu", "kasa"];
      var en = { panel: 0, kapi: 128, ekran: 150, sunucu: 112, pencere: 150, kasa: 104 };
      var yazilar = ["LEVEL -3", "SECTOR 7", "B-12", "ZONE C", "SECTOR 4", "AUTHORIZED ONLY"];
      var pi = 0, sayac = 0;
      for (x = 0; x < uz; pi++) {
        var tur = plan[pi % plan.length], w = tur === "panel" ? 80 + Math.floor(rng() * 50) : en[tur];
        if (uz - (x + w) < 70) { w = uz - x; tur = "panel"; }
        if (tur === "panel") {
          for (var py = 52; py < 108; py += 28) for (var px = x + 6; px + 34 <= x + w - 4; px += 38) {
            K(c, px, py, 34, 24, "#2e3138"); K(c, px + 1, py + 1, 32, 22, "#525762"); K(c, px + 1, py + 1, 32, 1, "#6c717c");
            K(c, px + 1, py + 22, 32, 1, "#3a3e46");
            percin(c, px + 2, py + 3); percin(c, px + 30, py + 3); percin(c, px + 2, py + 19); percin(c, px + 30, py + 19);
          }
          var yz = yazilar[sayac % yazilar.length];
          if (P.genislik(yz, 1) < w - 16) P.yazi(c, yz, x + w / 2, 90, "#d8b030", { hiza: "orta", golge: "#24262c" });
          if (w > 90) { // yangın söndürücü ve sigorta kutusu
            var fx = x + 10;
            K(c, fx, 116, 6, 15, "#a01818"); K(c, fx + 1, 116, 1, 15, "#e04040"); K(c, fx + 1, 113, 4, 3, "#2a2a2a"); K(c, fx + 5, 114, 3, 1, "#2a2a2a");
            K(c, x + w - 30, 114, 18, 16, "#4a4e3a"); K(c, x + w - 30, 114, 18, 1, "#6a6e54"); K(c, x + w - 22, 118, 3, 6, "#e0c020");
          }
          if (sayac % 2 === 0) { var ex = x + Math.round(w / 2) - 13; c.drawImage(cikis.tuval, ex, 56); cikislar.push(ex); }
          sayac++;
        } else if (tur === "kapi") {
          var cx = x + w / 2, x0 = cx - 44;
          K(c, x0 - 9, 44, 106, 96, "#1e2026");
          serit(c, x0 - 8, 45, 6, 95); serit(c, x0 + 90, 45, 6, 95); serit(c, x0 - 8, 45, 104, 6);
          K(c, x0 - 2, 51, 92, 3, "#16171c");
          K(c, x0, 54, 88, 86, "#5a606a");
          K(c, x0 + 1, 54, 1, 86, "#7a808c"); K(c, x0 + 86, 54, 2, 86, "#3e434c");
          for (var ry = 66; ry < 140; ry += 24) { K(c, x0 + 2, ry, 84, 1, "#7c828e"); K(c, x0 + 2, ry + 1, 84, 3, "#4a4f58"); }
          for (var dy2 = 54; dy2 < 140; dy2 += 8) { K(c, cx - 3 + ((dy2 / 8) % 2 ? 3 : -3), dy2, 4, 4, "#2a2d34"); }
          K(c, cx - 1, 54, 2, 86, "#24262c");
          for (var bx2 = x0 + 3; bx2 < x0 + 86; bx2 += 10) { K(c, bx2, 56, 2, 2, "#8e94a0"); K(c, bx2 + 1, 57, 1, 1, "#24262c"); K(c, bx2, 136, 2, 2, "#8e94a0"); }
          for (var by2 = 62; by2 < 134; by2 += 10) { K(c, x0 + 3, by2, 2, 2, "#8e94a0"); K(c, x0 + 83, by2, 2, 2, "#8e94a0"); }
          P.yazi(c, ["B3", "07"][kapiX.length % 2], cx, 72, "#d8b030", { olcek: 3, hiza: "orta", golge: "#2a2d34" });
          K(c, x0 + 12, 104, 18, 3, "#2a2d34"); K(c, x0 + 58, 104, 18, 3, "#2a2d34");
          K(c, cx - 5, 38, 11, 6, "#24262c");
          kapiLamba.push(cx); kapiX.push(cx);
        } else if (tur === "ekran") {
          K(c, x + 6, 114, w - 12, 4, "#5a5e68"); K(c, x + 6, 114, w - 12, 1, "#7a7e8a");
          K(c, x + 8, 118, w - 16, 22, "#2c2f37"); K(c, x + 8, 118, w - 16, 1, "#1a1c22");
          for (j = 0; j < 2; j++) for (i = x + 14; i < x + w - 16; i += 6) K(c, i, 123 + j * 6, 3, 2, ["#c83030", "#30a040", "#d0a020", "#3070c0", "#50545e"][Math.floor(rng() * 5)]);
          K(c, x + Math.round(w / 2) - 18, 112, 36, 2, "#3a3e48");
          var mw = EW + 4, ara = Math.floor((w - 12 - mw * 3) / 2);
          for (k = 0; k < 3; k++) {
            var mx = x + 6 + k * (mw + ara), my = 60;
            K(c, mx + mw / 2 - 2, my + EH + 4, 4, 114 - (my + EH + 4), "#23252b");
            K(c, mx, my, mw, EH + 4, "#16181d"); K(c, mx, my, mw, 1, "#3a3d46"); K(c, mx + 2, my + 2, EW, EH, "#020304");
            K(c, mx + mw - 4, my + EH + 2, 2, 1, "#30a040");
            ekranList.push({ x: mx + 2, y: my + 2, tur: (ekranList.length + k) % 4 });
          }
        } else if (tur === "sunucu") {
          for (k = 0; k < 3; k++) {
            var rx = x + 8 + k * 34;
            K(c, rx + 12, 30, 4, 24, "#1c1e22");
            K(c, rx, 54, 30, 86, "#16181c"); K(c, rx, 54, 30, 1, "#3a3d46");
            for (var uy = 58; uy < 136; uy += 6) {
              K(c, rx + 2, uy, 26, 5, "#2a2e36"); K(c, rx + 2, uy, 26, 1, "#3c414b");
              for (i = rx + 4; i < rx + 18; i += 2) K(c, i, uy + 2, 1, 2, "#14161a");
              for (var l = 0; l < 2; l++) {
                var lxx = rx + 21 + l * 3, ry2 = rng();
                K(c, lxx, uy + 2, 1, 1, "#1a1e1a");
                ledler.push({ x: lxx, y: uy + 2, r: ry2 < 0.6 ? "#40ff70" : ry2 < 0.85 ? "#ffb030" : "#50a0ff", f: Math.floor(rng() * 100000), h: 2 + Math.floor(rng() * 5) });
              }
            }
            P.cizgi(c, rx + 4, 136, rx + 26, 60, 1, "rgba(255,255,255,0.05)");
          }
        } else if (tur === "pencere") {
          var wx0 = x + 10, wx1 = x + w - 10;
          K(c, wx0 - 4, 50, wx1 - wx0 + 8, 62, "#26292f"); K(c, wx0 - 4, 50, wx1 - wx0 + 8, 1, "#5a5e68");
          c.clearRect(wx0, 54, wx1 - wx0, 52);
          K(c, wx0, 54, wx1 - wx0, 52, "rgba(130,190,220,0.10)");
          for (i = 0; i < 3; i++) P.cizgi(c, wx0 + 10 + i * 46, 104, wx0 + 34 + i * 46, 56, 1, "rgba(255,255,255,0.09)");
          for (var mx2 = wx0 + 42; mx2 < wx1 - 10; mx2 += 44) { K(c, mx2, 54, 3, 52, "#3a3e46"); K(c, mx2, 54, 1, 52, "#5a5e68"); }
          K(c, wx0 - 6, 106, wx1 - wx0 + 12, 4, "#6a6e78"); K(c, wx0 - 6, 109, wx1 - wx0 + 12, 1, "#2a2c32");
          P.yazi(c, "HANGAR 2", x + w / 2, 116, "#b8bcc6", { hiza: "orta", golge: "#24262c" });
        } else if (tur === "kasa") {
          var sandik = function (sx0, sy0, sw, sh, metal, yazi) {
            if (metal) {
              K(c, sx0, sy0, sw, sh, "#3e4a3c"); K(c, sx0, sy0, sw, 1, "#5e6c5a"); K(c, sx0 + sw - 1, sy0, 1, sh, "#2a3228");
              for (var r = sy0 + 4; r < sy0 + sh - 2; r += 6) K(c, sx0 + 1, r, sw - 2, 1, "#33402f");
              K(c, sx0 + 3, sy0 + Math.round(sh / 2), 4, 2, "#1a1e18"); K(c, sx0 + sw - 7, sy0 + Math.round(sh / 2), 4, 2, "#1a1e18");
            } else {
              K(c, sx0, sy0, sw, sh, "#4a3420"); K(c, sx0 + 2, sy0 + 2, sw - 4, sh - 4, "#7a5a34");
              for (var r2 = sy0 + 6; r2 < sy0 + sh - 2; r2 += 5) K(c, sx0 + 2, r2, sw - 4, 1, "#5e4428");
              P.cizgi(c, sx0 + 2, sy0 + sh - 3, sx0 + sw - 3, sy0 + 2, 2, "#4a3420");
            }
            if (yazi) P.yazi(c, yazi, sx0 + sw / 2, sy0 + 4, metal ? "#c8c890" : "#2a1a0c", { hiza: "orta" });
          };
          sandik(x + 6, 116, 40, 28, false, "PARTS"); sandik(x + 48, 120, 34, 24, true, "FOOD"); sandik(x + 12, 94, 30, 22, true, "MED");
          sandik(x + 84, 126, 18, 18, false, null);
        }
        x += w;
      }

      // ---- borular (tavan altı, bütün duvar boyunca) ----
      function boru(y, h, renk, flans) {
        K(c, 0, y, uz, h, renk); K(c, 0, y, uz, 1, P.ton(renk, 1.35)); K(c, 0, y + h - 1, uz, 1, P.ton(renk, 0.55));
        K(c, 0, y + h, uz, 1, "rgba(0,0,0,0.3)");
        for (var fx2 = flans; fx2 < uz; fx2 += 72) { K(c, fx2, y - 1, 3, h + 2, P.ton(renk, 0.75)); K(c, fx2, y - 1, 1, h + 2, P.ton(renk, 1.3)); }
      }
      boru(34, 5, "#5e6e52", 20); boru(41, 4, "#8a5434", 50); K(c, 0, 47, uz, 3, "#24262c"); K(c, 0, 47, uz, 1, "#3a3d46");
      for (x = 120; x < uz; x += 260) {
        P.elips(c, x, 36, 4, 4, "#1a1a1e"); P.elips(c, x, 36, 3, 3, "#c02828"); K(c, x - 3, 36, 7, 1, "#1a1a1e"); K(c, x, 33, 1, 7, "#1a1a1e");
      }
      for (x = 64; x < uz; x += 190) { P.yazi(c, ">", x, 34, "#e8e4d0"); }
      // floresan armatürler ve duvara düşen ışık
      for (x = 40; x < uz; x += 96) {
        K(c, x, 30, 28, 3, "#3a3e46"); K(c, x + 2, 33, 24, 2, "#dff0ff"); K(c, x + 2, 35, 24, 1, "#8aa0b0");
        for (j = 36; j < 110; j += 2) { var yar = Math.round(12 + (j - 36) * 0.35); K(c, x + 14 - yar, j, yar * 2, 2, "rgba(220,240,255,0.03)"); }
      }
      // alarm lambaları (gövde)
      for (x = 100; x < uz; x += 232) {
        K(c, x - 1, 30, 3, 4, "#2a2c32"); K(c, x - 5, 34, 11, 3, "#2a2c32"); K(c, x - 5, 34, 11, 1, "#4a4e58");
        alarmlar.push({ x: x, faz: rng() * 6 });
      }

      // ---- zemin ----
      K(c, 0, ZEM, uz, H - ZEM, "#44464c");
      K(c, 0, ZEM, uz, 3, "#2a2c31"); damaSatir(c, 0, ZEM + 3, uz, 2, "#2a2c31");
      for (i = 0; i < uz * 2.5; i++) K(c, Math.floor(rng() * uz), ZEM + 4 + Math.floor(rng() * 72), 1 + (rng() < 0.2 ? 1 : 0), 1, rng() < 0.5 ? "#3c3e44" : "#4e5056");
      var sira = [ZEM + 4, 160, 180, 204, H];
      for (k = 1; k < sira.length - 1; k++) { K(c, 0, sira[k], uz, 1, "#2e3035"); K(c, 0, sira[k] + 1, uz, 1, "#56585e"); }
      for (k = 0; k < sira.length - 1; k++) for (x = (k * 37) % 80; x < uz; x += 80) K(c, x, sira[k] + 2, 1, sira[k + 1] - sira[k] - 2, "#36383d");
      // sarı şerit çizgileri
      K(c, 0, 148, uz, 2, "#c9a227"); K(c, 0, 150, uz, 1, "#7a6420");
      for (x = 0; x < uz; x += 24) { K(c, x, 197, 14, 2, "#c9a227"); K(c, x, 199, 14, 1, "#7a6420"); }
      for (i = 0; i < uz / 6; i++) K(c, Math.floor(rng() * uz), 148 + Math.floor(rng() * 2), 2, 1, "#44464c");
      // kapı önü taralı bölgeler
      for (i = 0; i < kapiX.length; i++) serit(c, kapiX[i] - 48, 152, 96, 6, "#a8881e", "#34363b");
      // çelik zemin plakaları (baklava desenli)
      for (x = 80 + Math.floor(rng() * 60); x < uz - 50; x += 150 + Math.floor(rng() * 120)) {
        var pyy = 166 + Math.floor(rng() * 6);
        K(c, x - 1, pyy - 1, 46, 14, "#2a2c31"); K(c, x, pyy, 44, 12, "#5c6068"); K(c, x, pyy, 44, 1, "#7c808a");
        for (j = 2; j < 11; j += 3) for (i = 2 + (j % 2) * 2; i < 42; i += 4) K(c, x + i, pyy + j, 2, 1, "#80848e");
        percin(c, x + 1, pyy + 1); percin(c, x + 41, pyy + 1); percin(c, x + 1, pyy + 9); percin(c, x + 41, pyy + 9);
      }
      // yağ lekeleri ve gider ızgarası
      for (i = 0; i < uz / 160; i++) P.elips(c, 40 + Math.floor(rng() * (uz - 80)), 184 + Math.floor(rng() * 26), 8 + Math.floor(rng() * 8), 2, "rgba(14,12,10,0.4)");
      for (x = 300; x < uz - 40; x += 640) { K(c, x, 206, 24, 5, "#1a1b1f"); for (i = 2; i < 24; i += 3) K(c, x + i, 207, 1, 3, "#50535a"); }
      // tavan lambalarının zemine vuran ışığı
      for (x = 40; x < uz; x += 96) P.elips(c, x + 14, 150, 30, 4, "rgba(220,240,255,0.05)");
    })();

    return {
      uzunluk: uz,
      ciz: function (ctx, kamX, zaman, sx, sy, durum) {
        sx = Math.round(sx || 0); sy = Math.round(sy || 0); zaman = zaman || 0;
        kamX = sinir(kamX || 0, 0, son);
        var isik = sinir(durumSayi(durum, "isik", 1), 0, 1), kar = 1 - isik, e, ex, n;
        ctx.drawImage(orta.tuval, -Math.round(kamX * 0.5) + (sx >> 1), sy >> 1);
        var nx = -Math.round(kamX) + sx;
        ctx.drawImage(yakin.tuval, nx, sy);
        if (nx > 0) { ctx.fillStyle = "#14161b"; ctx.fillRect(0, 0, nx, H); }
        if (nx + uz < W) { ctx.fillStyle = "#14161b"; ctx.fillRect(nx + uz, 0, W - nx - uz, H); }
        if (sy < 0) { ctx.fillStyle = "#44464c"; ctx.fillRect(0, H + sy, W, -sy); }
        if (kar > 0.01) { ctx.fillStyle = rgba("4,3,10", kar * 0.86); ctx.fillRect(0, 0, W, H); }

        // ekranlar (acil güçte sönükleşir)
        ctx.globalAlpha = 0.5 + 0.5 * isik;
        for (n = 0; n < ekranList.length; n++) {
          e = ekranList[n]; ex = e.x + nx;
          if (ex > W || ex + EW < 0) continue;
          var ey = e.y + sy;
          ctx.drawImage(ekranlar[e.tur], ex, ey);
          var cx = ex + EW / 2, cy = ey + EH / 2, a, b;
          if (e.tur === 0) {
            a = zaman * 2.4 + n;
            for (b = 3; b >= 0; b--) P.cizgi(ctx, cx, cy, cx + Math.cos(a - b * 0.14) * 12, cy + Math.sin(a - b * 0.14) * 11, 1, ["#7cff9a", "#3ac060", "#1e8a40", "#14602c"][b]);
            for (b = 0; b < 4; b++) {
              var ba = karma(n * 11 + b) * 6.283, bd = 3 + karma(n * 5 + b) * 9, fark = mod(a - ba, 6.283);
              if (fark < 2.4) { ctx.fillStyle = fark < 0.8 ? "#d0ffd8" : "#40c060"; ctx.fillRect(Math.round(cx + Math.cos(ba) * bd), Math.round(cy + Math.sin(ba) * bd * 0.9), 2, 1); }
            }
          } else if (e.tur === 1) {
            var gen = Math.sin(zaman * 1.7 + n);
            for (b = 0; b < EW; b++) {
              ctx.fillStyle = "#5af0ff"; ctx.fillRect(ex + b, Math.round(cy + Math.sin(b * 0.45 + zaman * 7) * 8 * gen), 1, 1);
              ctx.fillStyle = "#ffb040"; ctx.fillRect(ex + b, Math.round(cy + 6 + Math.sin(b * 0.9 - zaman * 5) * 3), 1, 1);
            }
          } else if (e.tur === 2) {
            var t = mod(zaman * 0.15 + n * 0.3, 1);
            ctx.fillStyle = "#40e0ff"; ctx.fillRect(Math.round(ex + 4 + t * (EW - 8)), Math.round(cy + Math.sin(t * 6.28) * 7), 2, 2);
            if (mod(zaman, 0.9) < 0.5) { ctx.fillStyle = "#ff3030"; ctx.fillRect(ex + 24, ey + 8, 3, 3); ctx.fillStyle = "rgba(255,40,40,0.3)"; ctx.fillRect(ex + 22, ey + 6, 7, 7); }
          } else {
            var kay = Math.floor(zaman * 3);
            for (b = 0; b < 6; b++) {
              var satir = kay + b, sw2 = 6 + Math.floor(karma(satir * 7 + n) * 26);
              ctx.fillStyle = b === 5 ? "#c0ffd0" : "#3ac868"; ctx.fillRect(ex + 2, ey + 3 + b * 4, sw2, 2);
            }
            if (mod(zaman, 0.6) < 0.3) { ctx.fillStyle = "#c0ffd0"; ctx.fillRect(ex + 2, ey + 25, 3, 2); }
          }
        }
        // sunucu ışıkları
        for (n = 0; n < ledler.length; n++) {
          e = ledler[n]; ex = e.x + nx;
          if (ex < -2 || ex > W) continue;
          if (karma(e.f + Math.floor(zaman * e.h)) > 0.38) { ctx.fillStyle = e.r; ctx.fillRect(ex, e.y + sy, 1, 1); }
        }
        ctx.globalAlpha = 1;
        // karanlıkta acil çıkış levhaları parlar
        if (kar > 0.2) for (n = 0; n < cikislar.length; n++) {
          ex = cikislar[n] + nx;
          if (ex > W || ex + 26 < 0) continue;
          ctx.globalAlpha = kar; ctx.drawImage(cikis.tuval, ex, 56 + sy); ctx.globalAlpha = 1;
          P.elips(ctx, ex + 13, 61 + sy, 22, 10, rgba("60,255,120", 0.08 * kar));
        }
        // sığınak kapısı durum lambası
        for (n = 0; n < kapiLamba.length; n++) {
          ex = kapiLamba[n] + nx;
          if (ex < -20 || ex > W + 20) continue;
          var yan = mod(zaman + n * 0.37, 1) < 0.5;
          K(ctx, ex - 3, 39 + sy, 7, 4, yan ? "#ff3828" : "#5a1410");
          if (yan) P.elips(ctx, ex, 41 + sy, 10, 5, rgba("255,50,30", 0.18 + 0.2 * kar));
        }
        // dönen kırmızı alarm lambaları
        for (n = 0; n < alarmlar.length; n++) {
          var al = alarmlar[n]; ex = al.x + nx;
          if (ex < -110 || ex > W + 110) continue;
          var aci = zaman * 3.4 + al.faz, s = Math.sin(aci), f = Math.cos(aci), guc = 0.45 + 0.55 * kar;
          var spx = Math.round(ex + s * 66), aa = (0.05 + 0.17 * kar) * (0.35 + 0.65 * Math.abs(s));
          for (var yy = 40; yy < 86; yy += 2) {
            var tt = (yy - 40) / 46, yar2 = Math.round(1 + tt * 14);
            ctx.fillStyle = rgba("255,30,20", aa * 0.7); ctx.fillRect(Math.round(ex + (spx - ex) * tt) - yar2, yy + sy, yar2 * 2, 2);
          }
          P.elips(ctx, spx, 86 + sy, 22, 18, rgba("255,40,30", aa));
          K(ctx, ex - 4, 37 + sy, 9, 5, f > 0 ? "#ff3020" : "#9a1a12"); K(ctx, ex - 3, 36 + sy, 7, 1, f > 0 ? "#ff7060" : "#7a1410");
          K(ctx, ex + Math.round(s * 3), 38 + sy, 2, 2, "#ffd0c0");
          if (f > 0.7) { P.elips(ctx, ex, 39 + sy, 18, 9, rgba("255,40,30", 0.2 * guc)); P.elips(ctx, ex, 39 + sy, 7, 4, rgba("255,140,120", 0.45)); }
          if (kar > 0.05) P.elips(ctx, ex, 160 + sy, 70, 10, rgba("255,20,10", 0.1 * kar * (0.5 + 0.5 * Math.abs(f))));
        }
      }
    };
  };

  // =====================================================================================
  // 8. bölüm: ÇATI. Fırtınalı gece, aşağıda şehir, şimşek, yağmur (eğimi durum.ruzgar), antenler,
  // klimalar, sonda helikopter pisti ve kötü adamın helikopteri (pervane döner).
  // =====================================================================================
  SAHNE["cati"] = function (uzunluk) {
    var uz = Math.max(W + 360, Math.round(uzunluk || 2000)), son = uz - W;
    var rng = P.rastgele(80808), i, j, k, x;
    var UFUK = 118, PU = 0.1, PO = 0.3;
    var enU = W + Math.ceil(son * PU) + 4, enO = W + Math.ceil(son * PO) + 4;

    // ---- Gökyüzü ----
    var gok = P.tuval(W, 150);
    bantlar(gok.ctx, 0, 0, W, 150, ["#05060b", "#080a11", "#0c0e17", "#10131d", "#161825", "#1e1d2c", "#292232", "#382a38"]);

    // ---- Bulutlar (yatayda sarmal, sürüklenir) ----
    var BW = 768, bulut = P.tuval(BW, 120);
    (function () {
      var c = bulut.ctx, kume = [], n;
      for (n = 0; n < 34; n++) kume.push([Math.floor(rng() * BW), 6 + Math.floor(rng() * 70), 18 + Math.floor(rng() * 34), 6 + Math.floor(rng() * 10)]);
      function her(fn) { for (var a = 0; a < kume.length; a++) for (var d = -1; d <= 1; d++) fn(kume[a][0] + d * BW, kume[a][1], kume[a][2], kume[a][3]); }
      her(function (x0, y0, rx, ry) { P.elips(c, x0, y0 + 3, rx, ry, "#3a2e3e"); });
      her(function (x0, y0, rx, ry) { P.elips(c, x0, y0 + 1, rx, ry, "#251f2e"); });
      her(function (x0, y0, rx, ry) { P.elips(c, x0, y0 - 1, rx - 1, ry - 1, "#15161f"); P.elips(c, x0 - Math.round(rx / 3), y0 - 3, Math.round(rx / 2), Math.round(ry / 2), "#1a1b26"); });
      K(c, 0, 0, BW, 10, "#0a0b11"); damaSatir(c, 0, 10, BW, 3, "#0a0b11"); damaSatir(c, 0, 11, BW, 2, "#0a0b11"); damaSatir(c, 0, 12, BW, 1, "#0a0b11");
    })();

    // ---- Uzak şehir (paralaks 0.1): kuleler ve ufka yayılan ışık halısı ----
    var uzak = P.tuval(enU, 150), kuleIsik = [];
    (function () {
      var c = uzak.ctx;
      damaSatir(c, 0, UFUK - 4, enU, 1, "#3a2c3c"); damaSatir(c, 0, UFUK - 3, enU, 2, "#3a2c3c"); damaSatir(c, 0, UFUK - 2, enU, 3, "#3a2c3c"); K(c, 0, UFUK - 1, enU, 1, "#3a2c3c");
      for (x = 4; x < enU; x += 18 + Math.floor(rng() * 40)) {
        var w = 8 + Math.floor(rng() * 16), ust = 46 + Math.floor(rng() * 50);
        K(c, x, ust, w, UFUK - ust, "#11121b"); K(c, x, ust, 1, UFUK - ust, "#1c1c2a");
        if (rng() < 0.5) { K(c, x + Math.floor(w / 2), ust - 10, 1, 10, "#11121b"); kuleIsik.push([x + Math.floor(w / 2), ust - 11, rng()]); }
        else if (rng() < 0.5) { for (j = 0; j < 5; j++) K(c, x + j, ust - 5 + j, w - j * 2, 1, "#11121b"); }
        for (j = ust + 3; j < UFUK - 2; j += 3) for (i = x + 1; i < x + w - 1; i += 2) if (rng() < 0.09) K(c, i, j, 1, 1, rng() < 0.6 ? "#a08a5a" : "#6a7aa0");
      }
      K(c, 0, UFUK, enU, 150 - UFUK, "#141220");
      for (i = 0; i < enU * 1.8; i++) {
        var ly = UFUK + Math.floor(Math.sqrt(rng()) * (150 - UFUK)), r = rng();
        K(c, Math.floor(rng() * enU), ly, 1, 1, r < 0.5 ? "#d8a050" : r < 0.75 ? "#f0e0b0" : r < 0.9 ? "#7a90c8" : "#e06040");
      }
      K(c, 0, 125, enU, 3, "#0c0b14"); for (i = 0; i < enU; i += 9) if (rng() < 0.5) K(c, i, 126, 3, 1, "#3a3048"); // nehir ve yansıması
      for (i = 0; i < enU; i += 3) K(c, i, 133 + Math.round(i * 0.012) % 4, 1, 1, "#ffb048");                     // otoyol
      for (i = 1; i < enU; i += 4) K(c, i, 140 - Math.round(i * 0.02) % 5, 1, 1, "#ff6040");
      damaSatir(c, 0, UFUK, enU, 2, "#2a2030");
    })();

    // ---- Orta katman (paralaks 0.3): çatıdan alçak komşu binalar ----
    var orta = P.tuval(enO, 150);
    (function () {
      var c = orta.ctx;
      for (x = -4; x < enO; x += w + Math.floor(rng() * 8)) {
        var w = 34 + Math.floor(rng() * 44), ust = 92 + Math.floor(rng() * 40), renk = ["#151824", "#181b28", "#131520"][Math.floor(rng() * 3)];
        K(c, x, ust, w, 150 - ust, renk); K(c, x, ust, w, 1, "#2a2d3e"); K(c, x, ust + 1, 1, 149 - ust, "#20233a");
        for (j = ust + 5; j < 148; j += 6) for (i = x + 3; i < x + w - 4; i += 5) {
          var r = rng();
          K(c, i, j, 3, 3, r < 0.1 ? "#d8b060" : r < 0.15 ? "#7aa0c8" : "#1c1f2c");
        }
        var cat = rng();
        if (cat < 0.3) { K(c, x + 5, ust - 8, 10, 8, renk); K(c, x + 6, ust - 10, 8, 2, renk); K(c, x + 7, ust - 4, 1, 4, "#0c0d14"); }
        else if (cat < 0.55) { K(c, x + w - 10, ust - 18, 1, 18, "#0e1018"); K(c, x + w - 13, ust - 12, 7, 1, "#0e1018"); }
        else if (cat < 0.7 && w > 50) { // ışıklı reklam panosu
          var px = x + 8, pw = w - 16;
          K(c, px, ust - 16, pw, 12, "#2a1030"); K(c, px + 1, ust - 15, pw - 2, 10, "#c03a8a"); K(c, px + 3, ust - 13, pw - 6, 2, "#ff8ad0");
          K(c, px + 3, ust - 9, Math.floor(pw / 2), 2, "#ff8ad0"); K(c, px + 2, ust - 4, 1, 4, "#0e1018"); K(c, px + pw - 3, ust - 4, 1, 4, "#0e1018");
        }
      }
      for (j = 0; j < 3; j++) damaSatir(c, 0, 138 + j * 3, enO, j + 1, "#2a2434");
    })();
    var uzakSil = siluet(uzak.tuval, "#07070c"), ortaSil = siluet(orta.tuval, "#0a0a10");

    // ---- Şimşek çizgileri (3 çeşit) ----
    var simsekler = [];
    for (k = 0; k < 3; k++) {
      var st = P.tuval(200, 120), sc = st.ctx, bx = 100, by = 0, yol = [[bx, by]];
      while (by < 108) { bx += Math.round((rng() - 0.5) * 14); by += 4 + Math.floor(rng() * 6); yol.push([bx, by]); }
      for (i = 1; i < yol.length; i++) P.cizgi(sc, yol[i - 1][0], yol[i - 1][1], yol[i][0], yol[i][1], 4, "rgba(170,180,255,0.35)");
      for (var d = 0; d < 2; d++) {
        var ba = yol[3 + Math.floor(rng() * (yol.length - 6))], qx = ba[0], qy = ba[1], yon = rng() < 0.5 ? -1 : 1;
        for (i = 0; i < 6; i++) { var nx2 = qx + yon * (3 + Math.floor(rng() * 6)), ny2 = qy + 3 + Math.floor(rng() * 5); P.cizgi(sc, qx, qy, nx2, ny2, 1, "#c8d0ff"); qx = nx2; qy = ny2; }
      }
      for (i = 1; i < yol.length; i++) P.cizgi(sc, yol[i - 1][0], yol[i - 1][1], yol[i][0], yol[i][1], 2, "#f6f6ff");
      simsekler.push(st.tuval);
    }

    // ---- Yakın katman: çatı ----
    var padX = uz - 160, hx = padX - 74;   // pist merkezi, helikopter burnu
    var yakin = P.tuval(uz, H), kirmizi = [], fanlar = [], birikinti = [], pistIsik = [], soketX = uz - 318;
    (function () {
      var c = yakin.ctx;
      // korkuluk ve parapet
      for (x = 0; x < uz; x += 32) { K(c, x, 108, 2, 18, "#555a66"); K(c, x, 108, 1, 18, "#7a7f8c"); }
      K(c, 0, 108, uz, 2, "#6a6f7c"); K(c, 0, 110, uz, 1, "#2a2d36"); K(c, 0, 117, uz, 1, "#4a4e5a");
      K(c, 0, 126, uz, 3, "#70727e"); K(c, 0, 126, uz, 1, "#9a9ca8"); K(c, 0, 129, uz, 11, "#3c3e4a");
      for (x = 0; x < uz; x += 40) K(c, x, 129, 1, 11, "#2e303a");
      for (i = 0; i < uz / 8; i++) K(c, Math.floor(rng() * uz), 130 + Math.floor(rng() * 4), 1, 3 + Math.floor(rng() * 6), "rgba(10,10,18,0.3)");
      for (x = 90; x < uz; x += 230) { K(c, x, 134, 6, 3, "#16171d"); K(c, x + 2, 137, 2, 3, "rgba(120,140,180,0.4)"); }

      // çatı çıkışı (merdiven kulübesi)
      K(c, 12, 58, 100, 84, "#464855"); K(c, 10, 54, 104, 5, "#6a6c78"); K(c, 10, 54, 104, 1, "#8a8c98"); K(c, 112, 59, 2, 83, "#2a2c36");
      for (j = 66; j < 140; j += 10) K(c, 12, j, 100, 1, "#3e404c");
      for (i = 0; i < 160; i++) K(c, 12 + Math.floor(rng() * 100), 59 + Math.floor(rng() * 82), 1, 1, rng() < 0.5 ? "#3a3c48" : "#525462");
      K(c, 40, 94, 28, 48, "#1c1e24"); K(c, 42, 96, 24, 46, "#3a4250"); K(c, 42, 96, 24, 1, "#5a6474"); K(c, 61, 118, 3, 3, "#c8b070");
      K(c, 45, 100, 18, 10, "#202a36"); K(c, 46, 101, 6, 1, "#5a7a9a");
      K(c, 48, 86, 12, 5, "#2a2c34"); K(c, 50, 91, 8, 2, "#ffe8a0");
      for (j = 93; j < 142; j += 2) { var yar0 = Math.round(4 + (j - 93) * 0.4); K(c, 54 - yar0, j, yar0 * 2, 2, "rgba(255,220,150,0.04)"); }
      P.yazi(c, "R-01", 88, 70, "#c8c8d0", { hiza: "orta", golge: "#24262e" });
      K(c, 22, 40, 4, 14, "#3a3c46"); K(c, 19, 38, 10, 3, "#4a4c58");             // havalandırma bacası

      // arka eşyalar: klima, havalandırma, anten, çanak
      var plan = ["klima", "anten", "baca", "canak", "klima", "baca", "anten", "klima", "canak"];
      var pi = 0;
      for (x = 150; x < uz - 380; pi++) {
        var tur = plan[pi % plan.length];
        if (tur === "klima") {
          K(c, x, 110, 52, 32, "#1e2028"); K(c, x + 1, 111, 50, 30, "#7e828c"); K(c, x + 1, 111, 50, 1, "#a8acb6"); K(c, x + 50, 111, 1, 30, "#4a4e58");
          for (j = 115; j < 139; j += 3) K(c, x + 30, j, 18, 1, "#555962");
          P.elips(c, x + 15, 126, 11, 11, "#2a2c34"); P.elips(c, x + 15, 126, 9, 9, "#16171c");
          K(c, x + 3, 141, 6, 2, "#2a2c34"); K(c, x + 43, 141, 6, 2, "#2a2c34");
          fanlar.push([x + 15, 126]);
          x += 52 + 40 + Math.floor(rng() * 50);
        } else if (tur === "anten") {
          var ay = 14 + Math.floor(rng() * 16);
          for (j = ay; j < 142; j++) {
            var yr = Math.round(1 + (j - ay) * 0.035);
            K(c, x - yr, j, 1, 1, "#4a4e5a"); K(c, x + yr, j, 1, 1, "#4a4e5a");
            if ((j - ay) % 8 === 0) K(c, x - yr, j, yr * 2 + 1, 1, "#4a4e5a");
            if ((j - ay) % 8 === 4) P.cizgi(c, x - yr, j - 4, x + yr, j + 4, 1, "#3a3e48");
          }
          K(c, x, ay - 10, 1, 10, "#4a4e5a"); K(c, x - 3, ay + 20, 7, 1, "#4a4e5a"); K(c, x - 5, ay + 34, 11, 2, "#3a3e48");
          P.cizgi(c, x, ay + 30, x - 34, 126, 1, "rgba(120,124,140,0.5)"); P.cizgi(c, x, ay + 30, x + 34, 126, 1, "rgba(120,124,140,0.5)");
          kirmizi.push([x, ay - 11, rng()]); kirmizi.push([x, ay + 44, rng()]);
          x += 80 + Math.floor(rng() * 40);
        } else if (tur === "baca") {
          for (k = 0; k < 3; k++) {
            var bx2 = x + k * 14, bh = 14 + Math.floor(rng() * 16);
            K(c, bx2, 142 - bh, 6, bh, "#5a5e6a"); K(c, bx2, 142 - bh, 1, bh, "#7a7e8a");
            K(c, bx2 - 3, 142 - bh - 4, 12, 4, "#3e424c"); K(c, bx2 - 2, 142 - bh - 5, 10, 1, "#6a6e7a");
          }
          K(c, x - 10, 132, 60, 5, "#4e525c"); K(c, x - 10, 132, 60, 1, "#6e727c");
          x += 50 + 40 + Math.floor(rng() * 40);
        } else {
          K(c, x + 10, 118, 4, 24, "#3a3e48"); K(c, x + 4, 138, 16, 4, "#2e3038");
          P.elips(c, x + 12, 106, 16, 14, "#24262e"); P.elips(c, x + 13, 106, 14, 12, "#9a9ea8"); P.elips(c, x + 15, 107, 10, 9, "#7a7e88");
          P.cizgi(c, x + 15, 106, x + 2, 96, 1, "#3a3e48"); K(c, x, 94, 4, 4, "#3a3e48");
          x += 34 + 40 + Math.floor(rng() * 40);
        }
      }

      // ---- zemin: ıslak beton döşeme ----
      K(c, 0, 140, uz, H - 140, "#333643");
      K(c, 0, 140, uz, 2, "#22242d");
      var sira = [142, 148, 155, 163, 172, 182, 193, 205, H];
      for (k = 0; k < sira.length - 1; k++) {
        K(c, 0, sira[k], uz, 1, "#272933"); if (k > 0) K(c, 0, sira[k] - 1, uz, 1, "#3c3f4c");
        var aralik = 28 + k * 3;
        for (x = (k % 2) * Math.round(aralik / 2); x < uz; x += aralik) K(c, x, sira[k] + 1, 1, sira[k + 1] - sira[k] - 1, "#292b35");
      }
      for (i = 0; i < uz * 1.6; i++) K(c, Math.floor(rng() * uz), 142 + Math.floor(rng() * 74), 1 + (rng() < 0.3 ? 2 : 0), 1, rng() < 0.5 ? "#3e4250" : "#2b2d37");
      for (i = 0; i < uz / 40; i++) K(c, Math.floor(rng() * uz), 150 + Math.floor(rng() * 60), 4 + Math.floor(rng() * 10), 1, "#454a5c"); // ıslak parıltı
      // su birikintileri
      for (x = 120; x < uz - 340; x += 140 + Math.floor(rng() * 160)) {
        var py = 166 + Math.floor(rng() * 40), prx = 12 + Math.floor(rng() * 14);
        P.elips(c, x, py, prx + 1, 4, "#22242e"); P.elips(c, x, py, prx, 3, "#1d2536");
        K(c, x - prx + 4, py - 1, prx - 2, 1, "#3a4a6e"); K(c, x + prx - 8, py + 1, 4, 1, "#4a5a8a");
        birikinti.push([x, py, prx, rng()]);
      }
      // yansımalar: kapı lambası, anten ışıkları
      for (j = 142; j < 196; j += 2) K(c, 51, j, 6, 1, rgba("255,220,150", 0.12 * (1 - (j - 142) / 54)));
      for (i = 0; i < kirmizi.length; i += 2) for (j = 142; j < 180; j += 3) K(c, kirmizi[i][0] - 1, j, 3, 1, rgba("255,40,40", 0.1 * (1 - (j - 142) / 38)));

      // ---- helikopter pisti ----
      var p0 = padX - 150;
      K(c, p0, 143, 300, 73, "#2b2e3a"); K(c, p0, 143, 300, 1, "#4a4e5c"); K(c, p0, 143, 1, 73, "#4a4e5c");
      for (i = 0; i < 300 * 0.8; i++) K(c, p0 + Math.floor(rng() * 300), 144 + Math.floor(rng() * 72), 1, 1, rng() < 0.5 ? "#353948" : "#24262f");
      P.elips(c, padX, 182, 124, 27, "#e0c040"); P.elips(c, padX, 182, 117, 23, "#2b2e3a");
      P.elips(c, padX, 182, 104, 20, "#d8d8dc"); P.elips(c, padX, 182, 101, 18, "#2b2e3a");
      K(c, padX - 26, 171, 10, 22, "#ececf0"); K(c, padX + 16, 171, 10, 22, "#ececf0"); K(c, padX - 16, 180, 32, 5, "#ececf0");
      K(c, padX - 26, 192, 10, 1, "#a0a0a8"); K(c, padX + 16, 192, 10, 1, "#a0a0a8"); K(c, padX - 16, 184, 32, 1, "#a0a0a8");
      for (i = 0; i < 90; i++) K(c, padX - 120 + Math.floor(rng() * 240), 158 + Math.floor(rng() * 48), 1 + Math.floor(rng() * 2), 1, "#2b2e3a"); // aşınma
      for (i = 0; i < 20; i++) { var aa = i / 20 * Math.PI * 2; pistIsik.push([Math.round(padX + Math.cos(aa) * 136), Math.round(182 + Math.sin(aa) * 31)]); }
      for (i = 0; i < pistIsik.length; i++) K(c, pistIsik[i][0] - 1, pistIsik[i][1], 3, 2, "#1a1c22");
      // projektörler ve ışık konileri
      var proj = [p0 + 6, uz - 12];
      for (k = 0; k < 2; k++) {
        var qx = proj[k], yon = k === 0 ? 1 : -1;
        for (j = 104; j < 200; j += 2) { var t = (j - 104) / 96, yar = Math.round(3 + t * 40); K(c, Math.round(qx + yon * t * 80) - yar, j, yar * 2, 2, "rgba(220,230,255,0.025)"); }
        P.elips(c, qx + yon * 80, 186, 60, 12, "rgba(220,230,255,0.05)");
        K(c, qx - 1, 104, 3, 38, "#3a3e48"); K(c, qx - 4, 140, 9, 2, "#2a2c34");
        K(c, qx - 5, 98, 10, 7, "#2a2c34"); K(c, qx + (yon > 0 ? 3 : -5), 100, 3, 4, "#f0f4ff");
      }
      // rüzgâr gülü direği
      K(c, soketX - 1, 62, 3, 80, "#c8c8d0"); for (j = 66; j < 142; j += 12) K(c, soketX - 1, j, 3, 6, "#c83020");
      K(c, soketX - 5, 140, 11, 2, "#2a2c34"); K(c, soketX - 3, 60, 7, 2, "#6a6e7a");

      // ---- helikopter (özgün tasarım; burun sola bakar, kızaklar y 148) ----
      var gv = "#2a2e3a", gvA = "#4a5266", gvK = "#171920";
      for (x = hx + 70; x <= hx + 148; x++) { // kuyruk kolu
        var tt2 = (x - hx - 70) / 78, ust2 = Math.round(112 + tt2 * 4), alt2 = Math.round(128 - tt2 * 8);
        K(c, x, ust2, 1, alt2 - ust2, gv); K(c, x, ust2, 1, 1, gvA); K(c, x, alt2 - 1, 1, 1, gvK);
      }
      for (x = hx + 138; x <= hx + 154; x++) { var fu = Math.round(92 + (hx + 154 - x) * 0.5); K(c, x, fu, 1, 122 - fu, gv); K(c, x, fu, 1, 1, gvA); } // dikey kanat
      K(c, hx + 124, 121, 18, 3, gv); K(c, hx + 124, 121, 18, 1, gvA);                                                             // yatay denge
      P.elips(c, hx + 44, 124, 45, 19, gvK); P.elips(c, hx + 44, 124, 43, 17, gv);                                                // gövde
      P.elips(c, hx + 46, 118, 38, 9, "#353a4a"); P.elips(c, hx + 48, 112, 30, 3, gvA);
      P.elips(c, hx + 46, 134, 38, 5, "#1f222c");
      K(c, hx + 30, 101, 44, 9, gv); K(c, hx + 32, 100, 40, 1, gvA); K(c, hx + 70, 103, 6, 5, "#14161c"); K(c, hx + 74, 104, 3, 3, "#3a2018"); // motor
      for (i = hx + 36; i < hx + 66; i += 4) K(c, i, 104, 2, 1, "#1a1c24");
      P.elips(c, hx + 17, 118, 15, 10, "#0e1828"); P.elips(c, hx + 18, 117, 13, 8, "#1e3a58");                                   // kokpit camı
      P.cizgi(c, hx + 10, 122, hx + 20, 110, 1, "#5a90c0"); P.cizgi(c, hx + 14, 123, hx + 24, 111, 1, "#3a6a98"); K(c, hx + 11, 113, 3, 1, "#a8d0f0");
      K(c, hx + 37, 111, 12, 11, "#0e1828"); K(c, hx + 38, 112, 10, 9, "#1e3a58"); K(c, hx + 39, 113, 3, 1, "#5a90c0");
      K(c, hx + 52, 111, 12, 11, "#0e1828"); K(c, hx + 53, 112, 10, 9, "#1e3a58"); K(c, hx + 54, 113, 3, 1, "#5a90c0");
      K(c, hx + 35, 109, 1, 30, gvK); K(c, hx + 66, 109, 1, 30, gvK);                                                            // kapı aralığı
      K(c, hx + 4, 128, 84, 2, "#b02028"); K(c, hx + 6, 130, 80, 1, "#6a1018"); K(c, hx + 88, 122, 56, 2, "#b02028");              // kırmızı şerit
      K(c, hx + 143, 100, 6, 6, "#b02028"); K(c, hx + 144, 101, 4, 4, "#e03a3a"); K(c, hx + 145, 102, 2, 2, "#1a0a0a");             // kanat amblemi
      K(c, hx + 20, 141, 2, 6, "#3a3e48"); K(c, hx + 64, 141, 2, 6, "#3a3e48");                                                  // kızak
      K(c, hx + 2, 146, 82, 2, "#5a5e6a"); K(c, hx + 2, 146, 82, 1, "#8a8e9a"); K(c, hx - 2, 144, 4, 2, "#5a5e6a");
      K(c, hx + 45, 94, 4, 7, "#1e2028"); K(c, hx + 42, 92, 10, 3, "#3a3e48");                                                   // rotor mili
      P.elips(c, hx + 44, 150, 50, 3, "rgba(0,0,0,0.35)");
    })();

    return {
      uzunluk: uz,
      ciz: function (ctx, kamX, zaman, sx, sy, durum) {
        sx = Math.round(sx || 0); sy = Math.round(sy || 0); zaman = zaman || 0;
        kamX = sinir(kamX || 0, 0, son);
        var ruz = sinir(durumSayi(durum, "ruzgar", 0.25 + 0.45 * Math.sin(zaman * 0.35)), -1, 1);
        var n, e, ex;
        // şimşek zamanlaması
        var PER = 6.5, dong = Math.floor(zaman / PER), st = zaman - dong * PER - (1.2 + karma(dong * 977 + 5) * 3.6), I = 0;
        if (st >= 0 && st < 0.5) I = st < 0.06 ? 1 : st < 0.11 ? 0.25 : st < 0.17 ? 0.85 : Math.max(0, 0.85 * (1 - (st - 0.17) / 0.33));

        ctx.drawImage(gok.tuval, 0, 0);
        if (sy < 0 || sy > 0) { ctx.fillStyle = "#333643"; ctx.fillRect(0, 150, W, H - 150); }
        var bk = Math.round(mod(kamX * 0.06 + zaman * 4, BW));
        ctx.drawImage(bulut.tuval, -bk, 0); ctx.drawImage(bulut.tuval, BW - bk, 0);
        if (I > 0) {
          ctx.fillStyle = rgba("205,210,245", 0.55 * I); ctx.fillRect(0, 0, W, 150);
          if (st < 0.22) ctx.drawImage(simsekler[dong % 3], Math.round(karma(dong * 31 + 1) * (W - 200)), 6);
        }
        var fu = Math.round(kamX * PU), fo = Math.round(kamX * PO);
        var sil = I > 0.3;
        ctx.drawImage(sil ? uzakSil : uzak.tuval, -fu, 0);
        if (!sil) for (n = 0; n < kuleIsik.length; n++) {
          e = kuleIsik[n]; ex = e[0] - fu;
          if (ex < -4 || ex > W + 4) continue;
          if (mod(zaman * 0.7 + e[2], 1) < 0.4) { K(ctx, ex - 1, e[1], 3, 1, "#ff3040"); K(ctx, ex, e[1] - 1, 1, 3, "#ff3040"); }
        }
        ctx.drawImage(sil ? ortaSil : orta.tuval, -fo + (sx >> 1), sy >> 1);
        var nx = -Math.round(kamX) + sx;
        ctx.drawImage(yakin.tuval, nx, sy);
        if (sy < 0) { ctx.fillStyle = "#333643"; ctx.fillRect(0, H + sy, W, -sy); }
        if (I > 0) { ctx.fillStyle = rgba("200,210,255", 0.16 * I); ctx.fillRect(0, 0, W, H); }

        // anten kırmızı ışıkları
        for (n = 0; n < kirmizi.length; n++) {
          e = kirmizi[n]; ex = e[0] + nx;
          if (ex < -12 || ex > W + 12) continue;
          if (mod(zaman / 1.6 + e[2], 1) < 0.4) {
            P.elips(ctx, ex, e[1] + sy, 9, 7, "rgba(255,30,30,0.16)"); K(ctx, ex - 1, e[1] - 1 + sy, 3, 3, "#ff2a2a"); K(ctx, ex, e[1] + sy, 1, 1, "#ffc0c0");
          } else K(ctx, ex, e[1] + sy, 1, 1, "#5a1010");
        }
        // klima pervaneleri
        for (n = 0; n < fanlar.length; n++) {
          e = fanlar[n]; ex = e[0] + nx;
          if (ex < -12 || ex > W + 12) continue;
          var fa = zaman * 7 + n;
          for (k = 0; k < 3; k++) { var a3 = fa + k * 2.094; P.cizgi(ctx, ex, e[1] + sy, ex + Math.cos(a3) * 7, e[1] + sy + Math.sin(a3) * 7, 2, "#5a5e68"); }
          K(ctx, ex - 1, e[1] - 1 + sy, 3, 3, "#8a8e98");
          K(ctx, ex - 9, e[1] + sy, 18, 1, "#3a3d46"); K(ctx, ex, e[1] - 9 + sy, 1, 18, "#3a3d46");
        }
        // pist kenar ışıkları (dönen sıra)
        var sira = Math.floor(zaman * 12);
        for (n = 0; n < pistIsik.length; n++) {
          e = pistIsik[n]; ex = e[0] + nx;
          if (ex < -6 || ex > W + 6) continue;
          var parlak = mod(sira - n, pistIsik.length) < 3;
          K(ctx, ex - 1, e[1] + sy, 3, 1, parlak ? "#a0ffb0" : "#2a8a40");
          if (parlak) P.elips(ctx, ex, e[1] + sy, 5, 2, "rgba(80,255,120,0.25)");
        }
        // helikopter: ana pervane, kuyruk pervanesi, seyir ışıkları
        var rhx = hx + 47 + nx, rhy = 92 + sy;
        if (rhx > -110 && rhx < W + 110) {
          var ra = zaman * 2.2;
          for (k = 0; k < 4; k++) {
            var ta = ra + k * Math.PI / 2, uc = Math.round(Math.cos(ta) * 92), dz = Math.sin(ta) > 0 ? 1 : 0;
            var a0 = Math.min(rhx, rhx + uc), wd = Math.abs(uc);
            if (wd < 1) continue;
            K(ctx, a0, rhy + dz, wd, 2, "#14161c"); K(ctx, a0, rhy + dz, wd, 1, "#3a3e4a");
            K(ctx, uc > 0 ? rhx + uc - 4 : rhx + uc, rhy + dz, 4, 2, "#d0a020");
          }
          K(ctx, rhx - 4, rhy - 1, 9, 4, "#2a2e3a"); K(ctx, rhx - 2, rhy - 2, 5, 1, "#5a6070");
          var tx = hx + 146 + nx, ty = 106 + sy, tb = zaman * 9;
          var tl = Math.round(Math.cos(tb) * 11), tv = Math.round(Math.sin(tb) * 11);
          K(ctx, tx - 1, ty - Math.abs(tl), 2, Math.abs(tl) * 2 + 1, "#20232c");
          K(ctx, tx - Math.round(Math.abs(tv) * 0.25), ty - 1 + (tv > 0 ? 0 : 0), Math.max(1, Math.round(Math.abs(tv) * 0.5)), 2, "#20232c");
          K(ctx, tx - 1, ty - 1, 3, 3, "#4a5060");
          if (mod(zaman, 1.1) < 0.5) { K(ctx, hx + 150 + nx, 90 + sy, 2, 2, "#ff3030"); P.elips(ctx, hx + 151 + nx, 91 + sy, 5, 4, "rgba(255,40,40,0.25)"); }
          K(ctx, hx + nx + 2, 126 + sy, 2, 2, "#40ff70");
          if (mod(zaman, 1.3) < 0.06) { P.elips(ctx, hx + 50 + nx, 100 + sy, 8, 4, "rgba(255,255,255,0.5)"); K(ctx, hx + 49 + nx, 99 + sy, 3, 2, "#ffffff"); }
        }
        // rüzgâr gülü (rüzgâr yönü ve gücü)
        var wx = soketX + nx;
        if (wx > -50 && wx < W + 50) {
          var yon = ruz >= 0 ? 1 : -1, sis = Math.min(1, Math.abs(ruz) * 1.3 + 0.1), uzn = Math.round(3 + 3 * sis);
          var gx = wx + yon * 2, gy = 63 + sy;
          for (k = 0; k < 5; k++) {
            var hh = Math.max(2, 7 - k), sark = Math.round(k * k * (1 - sis) * 0.9 + Math.sin(zaman * 10 + k) * sis * 0.8);
            K(ctx, yon > 0 ? gx : gx - uzn, gy + sark - Math.floor(hh / 2), uzn, hh, k % 2 ? "#f0f0f0" : "#f06020");
            gx += yon * uzn;
          }
        }
        // birikintilerde halkalar
        for (n = 0; n < birikinti.length; n++) {
          e = birikinti[n]; ex = e[0] + nx;
          if (ex < -40 || ex > W + 40) continue;
          for (k = 0; k < 2; k++) {
            var ph = mod(zaman * 1.3 + e[3] + k * 0.5, 1), rr = Math.round(2 + ph * e[2] * 0.6), al = 0.5 * (1 - ph);
            var ox = Math.round((karma(n * 7 + k + Math.floor(zaman * 1.3 + e[3] + k * 0.5) * 3) - 0.5) * e[2]);
            ctx.fillStyle = rgba("150,170,220", al);
            ctx.fillRect(ex + ox - rr, e[1] + sy, 1, 1); ctx.fillRect(ex + ox + rr, e[1] + sy, 1, 1);
            ctx.fillRect(ex + ox - Math.round(rr / 2), e[1] - 1 + sy, rr, 1); ctx.fillRect(ex + ox - Math.round(rr / 2), e[1] + 1 + sy, rr, 1);
          }
        }
        // yağmur: iki katman, eğim rüzgâra göre
        var egim = ruz * 0.8;
        for (k = 0; k < 2; k++) {
          var adet = k ? 60 : 80, boy = k ? 11 : 6, hiz = k ? 470 : 310, par = k ? 1 : 0.5;
          ctx.fillStyle = k ? "rgba(170,190,225,0.42)" : "rgba(140,155,195,0.28)";
          for (n = 0; n < adet; n++) {
            var tohum = n * 2 + k * 977;
            var yy = mod(karma(tohum * 29 + 7) * 240 + zaman * hiz * (0.85 + karma(tohum) * 0.3), 240) - 20;
            var xx = mod(karma(tohum * 17 + 3) * (W + 80) - kamX * par + yy * egim, W + 80) - 40;
            for (var s2 = 0; s2 < boy; s2 += 2) ctx.fillRect(Math.round(xx + s2 * egim), Math.round(yy + s2), 1, 2);
          }
        }
        // zemine sıçrayan damlalar
        ctx.fillStyle = "rgba(190,205,240,0.5)";
        for (n = 0; n < 26; n++) {
          var faz = zaman * 2.4 + karma(n * 13 + 1), dn = Math.floor(faz), yerel = faz - dn;
          if (yerel > 0.22) continue;
          var px2 = Math.round(karma(n * 7 + dn * 131) * W), py2 = 144 + Math.round(karma(n * 11 + dn * 71) * 70);
          if (yerel < 0.1) ctx.fillRect(px2, py2 - 1, 1, 2); else { ctx.fillRect(px2 - 2, py2 - 1, 1, 1); ctx.fillRect(px2 + 2, py2 - 1, 1, 1); ctx.fillRect(px2 - 1, py2, 3, 1); }
        }
      }
    };
  };
})();
