// Arka 5-6: 5. bölüm LİMAN ("liman": şafakta rıhtım, "gemi": açık denizde yük gemisi güvertesi)
// ve 6. bölüm ŞİRKET KULESİ ("kule": gece yüksek ofis katı). Arka.SAHNE'ye kaydolur; js/arka.js'den sonra yüklenir.
// Durağan katmanlar fabrikada ekran dışı tuvallere bir kez çizilir; ciz yalnız drawImage ve küçük canlandırmalar yapar.
(function () {
  "use strict";
  if (!window.Arka || !window.Piksel) return;
  var P = window.Piksel, K = P.kutu;
  var W = 384, H = 216, ARENA = 420;

  // ---------------- Ortak yardımcılar ----------------
  function sayi(v, d) { return typeof v === "number" && isFinite(v) ? v : d; }
  function mod(a, b) { return ((a % b) + b) % b; }
  function karma(n) { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; }

  // Satır başına dama düzeninde geçiş (yoğunluk 1..3 / 4)
  function dama(c, x, y, w, yogun, renk) {
    c.fillStyle = renk;
    for (var i = 0; i < w; i++) {
      var m = (i + y) % 4;
      if ((yogun === 1 && m === 0) || (yogun === 2 && (i + y) % 2 === 0) || (yogun === 3 && m !== 0)) c.fillRect(x + i, y, 1, 1);
    }
  }
  // Dama geçişli renk bantları (yumuşak degrade yerine)
  function bantlar(c, renk, y0, y1, w) {
    var n = renk.length, bh = (y1 - y0) / n, i;
    for (i = 0; i < n; i++) {
      var a = Math.round(y0 + i * bh), b = Math.round(y0 + (i + 1) * bh);
      K(c, 0, a, w, b - a, renk[i]);
    }
    for (i = 0; i < n - 1; i++) {
      var y = Math.round(y0 + (i + 1) * bh);
      if (bh >= 6) dama(c, 0, y - 3, w, 1, renk[i + 1]);
      dama(c, 0, y - 2, w, 2, renk[i + 1]); dama(c, 0, y - 1, w, 3, renk[i + 1]);
    }
  }
  // Sarsıntıda ekran kenarında açılan boşluğu doldur; karanlık bölümde odayı karart
  function kenarlar(ctx, nx, sy, en, renk) {
    ctx.fillStyle = renk;
    if (nx > 0) ctx.fillRect(0, 0, nx, H);
    if (nx + en < W) ctx.fillRect(nx + en, 0, W - nx - en, H);
    if (sy < 0) ctx.fillRect(0, H + sy, W, -sy);
  }
  function karart(ctx, durum, renk) {
    var isik = durum ? sayi(durum.isik, 1) : 1;
    if (isik >= 1) return;
    isik = Math.max(0, isik);
    ctx.fillStyle = "rgba(" + renk + "," + ((1 - isik) * 0.78).toFixed(3) + ")";
    ctx.fillRect(0, 0, W, H);
  }

  // Uydurma nakliye şirketleri ve renkleri (gerçek firma yok)
  var FIRMA = [
    { ad: "MAREX", r: "#2c5c9c", y: "#e8eef4" }, { ad: "OKTA LINE", r: "#cc7428", y: "#fff4e0" },
    { ad: "BLUEFIN", r: "#25808a", y: "#e8fff8" }, { ad: "TERRAMAR", r: "#a8322c", y: "#ffeee0" },
    { ad: "NORDA", r: "#7a828c", y: "#1c2028" }, { ad: "KOYO", r: "#3a7a48", y: "#eef8e0" },
    { ad: "SOLMAR", r: "#c8a03a", y: "#2a1c10" }, { ad: "VELA", r: "#6e2c50", y: "#ffe4f0" }
  ];

  // Oluklu konteyner (yükseklik 17)
  function konteyner(c, rng, x, y, w, f, yazili) {
    var h = 17, r = f.r, koyu = P.ton(r, 0.72), acik = P.ton(r, 1.1), i;
    K(c, x, y, w, h, r);
    for (i = x + 3; i < x + w - 3; i += 3) { K(c, i, y + 2, 1, h - 4, koyu); K(c, i + 1, y + 2, 1, h - 4, acik); }
    K(c, x, y, w, 2, P.ton(r, 1.25)); K(c, x, y + h - 2, w, 2, P.ton(r, 0.5));
    K(c, x, y, 2, h, P.ton(r, 0.58)); K(c, x + w - 2, y, 2, h, P.ton(r, 0.58));
    K(c, x, y, 2, 2, "#22201e"); K(c, x + w - 2, y, 2, 2, "#22201e"); K(c, x, y + h - 2, 2, 2, "#22201e"); K(c, x + w - 2, y + h - 2, 2, 2, "#22201e");
    if (yazili && P.genislik(f.ad, 1) < w - 8) {
      K(c, x + Math.round(w / 2 - P.genislik(f.ad, 1) / 2) - 2, y + 4, P.genislik(f.ad, 1) + 4, 9, P.ton(r, 0.85));
      P.yazi(c, f.ad, x + w / 2, y + 5, f.y, { hiza: "orta" });
    } else if (w >= 30) { // kapı ucu: kilit çubukları
      for (i = 0; i < 4; i++) K(c, x + 6 + i * Math.floor((w - 12) / 3), y + 3, 1, h - 6, P.ton(r, 0.45));
    }
    for (i = 0; i < w / 6; i++) K(c, x + Math.floor(rng() * w), y + 2 + Math.floor(rng() * (h - 4)), 1 + Math.floor(rng() * 2), 1, rng() < 0.6 ? "#6a3a22" : "#8a5a32"); // pas
  }

  // Kısa martı (iki kare)
  function marti(ctx, x, y, kanat, renk) {
    ctx.fillStyle = renk;
    if (kanat) { ctx.fillRect(x - 3, y - 2, 1, 1); ctx.fillRect(x - 2, y - 1, 2, 1); ctx.fillRect(x, y, 1, 1); ctx.fillRect(x + 1, y - 1, 2, 1); ctx.fillRect(x + 3, y - 2, 1, 1); }
    else { ctx.fillRect(x - 3, y, 3, 1); ctx.fillRect(x, y, 1, 1); ctx.fillRect(x + 1, y, 3, 1); ctx.fillRect(x - 1, y + 1, 3, 1); }
  }

  // =====================================================================
  // LİMAN: şafakta rıhtım
  // =====================================================================
  var L_GOK = ["#1a1234", "#251642", "#341c4e", "#4a2458", "#662c5c", "#88365c", "#ac465a", "#ca6254", "#e2824e", "#f2a650"];
  var L_DENIZ = ["#7c5676", "#62466c", "#4e3a64", "#3e305a", "#322850", "#282246"];
  var L_UFUK = 90, L_GUNES = 262;

  function limanGok(rng) {
    var t = P.tuval(W, 142), c = t.ctx, i, j;
    bantlar(c, L_GOK, 0, L_UFUK, W);
    for (i = 0; i < 30; i++) K(c, Math.floor(rng() * W), Math.floor(rng() * rng() * 34), 1, 1, rng() < 0.7 ? "#4a3a78" : "#9a8ac8"); // son yıldızlar
    // güneş: hale ve disk (alt yarısı denizin altında kalır)
    P.elips(c, L_GUNES, L_UFUK, 46, 26, "rgba(255,190,110,0.10)");
    P.elips(c, L_GUNES, L_UFUK, 30, 18, "rgba(255,210,130,0.14)");
    P.elips(c, L_GUNES, L_UFUK, 14, 14, "#ffcf78"); P.elips(c, L_GUNES, L_UFUK, 12, 12, "#ffe2a0"); P.elips(c, L_GUNES - 1, L_UFUK - 1, 8, 8, "#fff2cc");
    // katman bulutlar: koyu mor gövde, güneşe bakan alt kenar turuncu
    var bulut = [[20, 34, 90], [70, 40, 60], [150, 56, 120], [190, 52, 70], [290, 46, 80], [250, 68, 110], [330, 30, 60], [10, 64, 70], [110, 74, 50]];
    for (i = 0; i < bulut.length; i++) {
      var bx = bulut[i][0], by = bulut[i][1], bw = bulut[i][2], yakin = Math.abs(bx + bw / 2 - L_GUNES) < 70;
      K(c, bx + 8, by - 2, bw - 26, 2, "#4c2a5a"); K(c, bx, by, bw, 3, "#55305e"); K(c, bx + 14, by - 4, bw - 50 > 0 ? bw - 50 : 10, 2, "#4c2a5a");
      K(c, bx + 3, by + 3, bw - 8, 1, yakin ? "#ffb878" : "#e0865c"); K(c, bx + 10, by + 4, bw - 24, 1, yakin ? "#ffd49a" : "#c8705a");
    }
    // deniz
    bantlar(c, L_DENIZ, L_UFUK, 142, W);
    K(c, 0, L_UFUK, W, 1, "#d48c80"); K(c, 0, L_UFUK + 1, W, 1, "#9a6a80");
    for (j = L_UFUK + 3; j < 142; j += 2 + Math.floor((j - L_UFUK) / 12)) {
      for (i = 0; i < 6 + (j - L_UFUK) / 3; i++) {
        var dx = Math.floor(rng() * W), ul = 2 + Math.floor(rng() * (2 + (j - L_UFUK) / 6));
        K(c, dx, j, ul, 1, rng() < 0.5 ? "rgba(20,10,40,0.35)" : "rgba(220,150,170,0.18)");
      }
    }
    // güneşin denizdeki sabit yolu
    for (j = L_UFUK + 2; j < 142; j += 2) {
      var gw = 4 + Math.round((j - L_UFUK) * 0.55);
      K(c, L_GUNES - gw / 2 + Math.floor(rng() * 6) - 3, j, gw, 1, "rgba(255,180,110,0.28)");
    }
    return t.tuval;
  }

  function limanUzak(rng, en) {
    var t = P.tuval(en, 92), c = t.ctx, x, i, j;
    // karşı kıyı tepeleri
    var y = 84;
    for (x = 0; x < en; x++) {
      y += (rng() - 0.5) * 1.6; y = Math.max(78, Math.min(88, y));
      K(c, x, Math.round(y), 1, 90 - Math.round(y), "#4a2a58");
      K(c, x, Math.round(y), 1, 1, "#7a3e66");
    }
    // uzak şehir kümesi
    var sx = Math.floor(en * 0.62);
    for (x = sx; x < sx + 70; x += 4 + Math.floor(rng() * 3)) {
      var ust = 72 + Math.floor(rng() * 12), w = 3 + Math.floor(rng() * 4);
      K(c, x, ust, w, 90 - ust, "#3e2450"); K(c, x + w - 1, ust, 1, 90 - ust, "#8a4a68");
      for (j = ust + 2; j < 88; j += 3) if (rng() < 0.3) K(c, x + 1, j, 1, 1, "#f0b060");
    }
    // deniz feneri
    var fx = Math.floor(en * 0.3);
    K(c, fx - 6, 85, 13, 5, "#3a2248");
    for (j = 66; j < 86; j++) { var yar = 2 + Math.floor((j - 66) / 8); K(c, fx - yar, j, yar * 2 + 1, 1, (Math.floor((j - 66) / 4) % 2) ? "#b84050" : "#e8d8d0"); }
    K(c, fx - 2, 62, 5, 4, "#2a1a30"); K(c, fx - 3, 61, 7, 1, "#2a1a30");
    // ufuktaki gemiler
    for (i = 0; i < 3; i++) {
      var gx = Math.floor((0.12 + i * 0.34) * en + rng() * 40);
      K(c, gx, 87, 22, 3, "#2e1c3c"); K(c, gx + 2, 86, 20, 1, "#2e1c3c"); K(c, gx + 15, 82, 5, 4, "#3a2448"); K(c, gx + 4, 84, 8, 2, "#5a2c3c");
    }
    return { tuval: t.tuval, fener: fx };
  }

  function limanOrta(rng, en) {
    var t = P.tuval(en, 142), c = t.ctx, x, w, i, j, isiklar = [];
    var soluk = ["#5a3456", "#3e3c64", "#6a3a46", "#3a4a54", "#6a5440", "#4a3050"];
    for (x = -10; x < en; x += w) {
      if (rng() < 0.38) { w = 50 + Math.floor(rng() * 80); continue; } // açık deniz
      w = 140 + Math.floor(rng() * 110);
      // rıhtım
      K(c, x, 114, w, 3, "#6a4460"); K(c, x, 117, w, 8, "#3a2648"); K(c, x, 125, w, 1, "#2a1c3a");
      for (i = x + 4; i < x + w; i += 12) K(c, i, 118, 1, 6, "#2e1e3c");
      // depolar
      var dx = x + 4 + Math.floor(rng() * 20), dw = 40 + Math.floor(rng() * 30), du = 90 + Math.floor(rng() * 8);
      K(c, dx, du, dw, 114 - du, "#4a2e52"); K(c, dx, du - 3, dw, 3, "#6a3e5e"); K(c, dx + dw - 2, du, 2, 114 - du, "#8a4e64");
      for (i = dx + 3; i < dx + dw - 4; i += 6) K(c, i, du + 5, 3, 2, rng() < 0.4 ? "#f0b060" : "#2e1c3c");
      K(c, dx + 8, 104, 12, 10, "#2e1c3c");
      // küçük konteyner yığınları
      for (i = dx + dw + 6; i < x + w - 16; i += 14) {
        var kat = 1 + Math.floor(rng() * 4);
        for (j = 0; j < kat; j++) {
          var sr = soluk[Math.floor(rng() * soluk.length)];
          K(c, i, 109 - j * 5, 12, 5, sr); K(c, i, 109 - j * 5, 12, 1, P.ton(sr, 1.3)); K(c, i + 11, 109 - j * 5, 1, 5, "#c86a5a");
        }
      }
      // konteyner vinci (portal ayaklar, uzun bom, A çerçeve, gergi telleri)
      if (w > 150) {
        var cx = x + Math.floor(w * 0.45) + Math.floor(rng() * 20), gov = "#7a3440", isik = "#e07a5c", ky = 28;
        for (j = 0; j < 2; j++) {
          var lx = cx + j * 26;
          K(c, lx, 56, 3, 58, gov); K(c, lx + 2, 56, 1, 58, isik);
          P.cizgi(c, lx + 1, 60, lx + 1 + (j ? -10 : 10), 84, 1, gov);
        }
        K(c, cx - 2, 84, 32, 3, gov); K(c, cx - 2, 84, 32, 1, isik);
        K(c, cx - 4, 112, 8, 2, "#2a1c30"); K(c, cx + 22, 112, 8, 2, "#2a1c30");
        K(c, cx - 58, 50, 132, 4, gov); K(c, cx - 58, 50, 132, 1, isik); K(c, cx - 58, 53, 132, 1, "#4a1e2c");
        for (i = cx - 56; i < cx + 72; i += 6) P.cizgi(c, i, 51, i + 3, 53, 1, "#4a1e2c");
        K(c, cx - 4, 42, 34, 8, "#8a3c46"); K(c, cx - 4, 42, 34, 1, "#e89070"); K(c, cx + 22, 44, 5, 3, "#ffd27a"); // makine dairesi
        P.cizgi(c, cx, 42, cx + 13, ky, 2, gov); P.cizgi(c, cx + 26, 42, cx + 13, ky, 2, gov);
        P.cizgi(c, cx + 13, ky, cx - 56, 50, 1, "#5a2a3a"); P.cizgi(c, cx + 13, ky, cx + 72, 50, 1, "#5a2a3a");
        P.cizgi(c, cx + 13, ky, cx - 20, 50, 1, "#5a2a3a");
        K(c, cx + 2, 54, 6, 5, "#5a2a3a"); K(c, cx + 4, 59, 1, 18 + Math.floor(rng() * 20), "#3a1c2a"); // araba ve halat
        isiklar.push([cx + 13, ky - 1], [cx - 58, 49]);
      }
      // rıhtım lambası
      for (i = x + 30; i < x + w - 10; i += 70) { K(c, i, 96, 1, 18, "#2e1e3c"); K(c, i - 2, 95, 5, 1, "#ffcf80"); }
    }
    // alçak pus
    for (j = 0; j < 3; j++) dama(c, 0, 120 + j * 2, en, j + 1, "rgba(120,70,110,0.35)");
    return { tuval: t.tuval, isiklar: isiklar };
  }

  function limanYakin(rng, en) {
    var t = P.tuval(en, H), c = t.ctx, x, w, i, j;
    var arenaX = en - ARENA, TABAN = 138, KIYI = 146;
    var plan = ["yigin", "acik", "depo", "yigin", "acik", "yigin", "yigin", "acik", "depo", "yigin", "acik"];
    var babalar = [], lambalar = [];

    function yigin(x0, sutun) {
      var cx = x0, k;
      for (k = 0; k < sutun; k++) {
        var cw = rng() < 0.45 ? 40 : 76, kat = 1 + Math.floor(rng() * 4);
        for (j = 0; j < kat; j++) {
          var f = FIRMA[Math.floor(rng() * FIRMA.length)], ky = TABAN - (j + 1) * 17;
          konteyner(c, rng, cx, ky, cw, f, cw > 50 || rng() < 0.3);
          K(c, cx + cw - 1, ky, 1, 17, "rgba(255,160,100,0.35)"); // güneş tarafı
        }
        K(c, cx, TABAN - kat * 17, cw, 1, "rgba(255,190,130,0.5)");
        // alt katlar gölgede
        K(c, cx, TABAN - 17, cw, 17, "rgba(30,10,50,0.22)"); K(c, cx, TABAN - 34, cw, 17, "rgba(30,10,50,0.10)");
        if (kat < 3 && rng() < 0.5) { // üstte bağlama çubukları
          K(c, cx + 4, TABAN - kat * 17 - 6, 1, 6, "#2a2a30"); K(c, cx + cw - 5, TABAN - kat * 17 - 6, 1, 6, "#2a2a30");
        }
        cx += cw + 2;
      }
      return cx - x0;
    }

    function depo(x0, dw) {
      var ust = 44, i2;
      K(c, x0, ust, dw, TABAN - ust, "#56606e");
      for (i2 = x0 + 2; i2 < x0 + dw - 2; i2 += 4) { K(c, i2, ust + 4, 1, TABAN - ust - 4, "#48505c"); K(c, i2 + 1, ust + 4, 1, TABAN - ust - 4, "#6a7482"); }
      K(c, x0 - 2, ust - 4, dw + 4, 4, "#3a404c"); K(c, x0 - 2, ust - 4, dw + 4, 1, "#c89a8a");
      K(c, x0, ust, 2, TABAN - ust, "#3e4652"); K(c, x0 + dw - 2, ust, 2, TABAN - ust, "#8a8a96");
      // yüksek pencere bandı: şafak yansıması
      for (i2 = x0 + 8; i2 < x0 + dw - 12; i2 += 14) { K(c, i2, ust + 8, 10, 6, "#24203a"); K(c, i2, ust + 8, 10, 2, "#c8806a"); K(c, i2 + 6, ust + 10, 2, 2, "#ffb88a"); }
      // büyük kepenk kapı, tehlike şeritli çerçeve
      var kw = Math.min(84, dw - 50), kx = x0 + dw - kw - 18;
      K(c, kx - 5, 80, kw + 10, TABAN - 80, "#202430");
      for (j = 82; j < TABAN; j++) for (i2 = 0; i2 < 4; i2++) {
        var s = ((j + i2) >> 2) % 2 ? "#e8b830" : "#1a1a1e";
        K(c, kx - 4 + i2, j, 1, 1, s); K(c, kx + kw + i2, j, 1, 1, s);
      }
      for (j = 84; j < TABAN; j += 3) { K(c, kx, j, kw, 2, "#7a7c86"); K(c, kx, j + 2, kw, 1, "#4e505a"); }
      K(c, kx, 84, kw, 3, "#2a2c36"); K(c, kx + kw / 2 - 4, TABAN - 4, 8, 2, "#2a2c36");
      K(c, kx, 84, kw, 14, "rgba(10,10,30,0.25)");
      // tabela ve büyük numara
      var no = ["07", "12", "03", "21"][Math.floor(rng() * 4)];
      K(c, kx + kw / 2 - 26, 66, 52, 11, "#1e3e78"); K(c, kx + kw / 2 - 26, 66, 52, 1, "#5a7ab8");
      P.yazi(c, "DOCK " + no, kx + kw / 2, 68, "#f0f0f0", { hiza: "orta" });
      P.yazi(c, no, x0 + 22, 86, "rgba(240,236,220,0.55)", { olcek: 3, hiza: "orta" });
      // yan kapı ve lamba
      K(c, x0 + 10, 112, 14, 26, "#3a3e4a"); K(c, x0 + 12, 114, 10, 8, "#2a2e3a"); K(c, x0 + 20, 125, 2, 2, "#c8b070");
      K(c, x0 + 13, 106, 8, 3, "#2a2a30"); K(c, x0 + 14, 109, 6, 1, "#ffd890");
      lambalar.push(x0 + 17);
      // şafak gölgesi üstte
      for (i2 = 0; i2 < 4; i2++) K(c, x0, ust + i2 * 10, dw, 10, "rgba(40,10,60," + (0.22 - i2 * 0.05).toFixed(2) + ")");
    }

    var pi = 0;
    for (x = 0; x < arenaX; pi++) {
      var tur = plan[pi % plan.length];
      if (tur === "acik") {
        w = 60 + Math.floor(rng() * 60);
        if (rng() < 0.6) { // can simidi direği
          var cx2 = x + 14 + Math.floor(rng() * (w - 28));
          K(c, cx2, 112, 2, 26, "#3a3a44"); P.elips(c, cx2 + 1, 120, 5, 5, "#e85a28"); P.elips(c, cx2 + 1, 120, 2, 2, "rgba(0,0,0,0)");
          c.clearRect(cx2 - 1, 118, 4, 4); K(c, cx2, 112, 2, 26, "#3a3a44");
          K(c, cx2 - 5, 119, 2, 2, "#f0f0f0"); K(c, cx2 + 5, 119, 2, 2, "#f0f0f0"); K(c, cx2, 114, 2, 2, "#f0f0f0");
        }
        babalar.push(x + Math.floor(w / 2));
      } else if (tur === "depo") {
        w = Math.min(150 + Math.floor(rng() * 50), arenaX - x);
        if (w > 110) depo(x, w); else w = Math.max(w, 1);
      } else {
        var sut = 1 + Math.floor(rng() * 3);
        w = yigin(x, sut);
        if (x + w > arenaX) { c.clearRect(arenaX, 0, x + w - arenaX, TABAN); w = arenaX - x; }
        w += 4;
      }
      x += w;
    }

    // ---- Patron alanı: yanaşmış yük gemisi gövdesi ----
    var gx = arenaX + 20;
    function solKenar(yy) { return gx + Math.round((yy - 26) * 0.42); }
    K(c, arenaX, 128, ARENA, TABAN - 128, "#2a2448"); // gemi ile rıhtım arası su
    for (j = 0; j < 30; j++) K(c, arenaX + Math.floor(rng() * ARENA), 129 + Math.floor(rng() * 8), 3 + Math.floor(rng() * 5), 1, rng() < 0.5 ? "#6a4a78" : "#1c1836");
    for (j = 26; j < 130; j++) {
      var lx2 = solKenar(j), renk = j < 30 ? "#d8ccd0" : j < 32 ? "#6a6070" : j < 114 ? (j % 2 ? "#1c2538" : "#1e283c") : j < 116 ? "#d8d0c8" : "#8a2a2c";
      K(c, lx2, j, en - lx2, 1, renk);
      K(c, lx2, j, 2, 1, j < 114 ? "#3a4a66" : "#b84a40");
    }
    for (i = gx + 60; i < en; i += 34) for (j = 34; j < 114; j += 2) if (i > solKenar(j) + 3) K(c, i, j, 1, 1, "#141c2c"); // levha dikişleri
    for (i = gx + 40; i < en; i += 6) { K(c, Math.max(i, solKenar(70)), 70, 1, 1, "#2a3448"); K(c, Math.max(i, solKenar(98)), 98, 1, 1, "#2a3448"); }
    K(c, solKenar(70), 70, en, 1, "#141c2c"); K(c, solKenar(98), 98, en, 1, "#141c2c");
    // ad, liman, su çekimi işaretleri, çapa, pas akıntısı
    P.yazi(c, "KAPELLA", gx + 120, 44, "#ece6dc", { olcek: 2, kenar: "#0e1220" });
    P.yazi(c, "PORT SEREN", gx + 150, 62, "#b8b0a8");
    for (j = 0; j < 4; j++) { var dy2 = 84 + j * 10; P.yazi(c, String(12 - j * 2), solKenar(dy2) + 6, dy2, "#e8e0d0"); }
    var ax = solKenar(40) + 18;
    P.elips(c, ax, 40, 4, 3, "#0a0c14"); K(c, ax - 1, 43, 2, 8, "#2a2a30"); K(c, ax - 5, 50, 10, 2, "#2a2a30"); K(c, ax - 6, 48, 2, 3, "#2a2a30"); K(c, ax + 4, 48, 2, 3, "#2a2a30");
    for (j = 0; j < 6; j++) K(c, ax - 3 + j, 44 + j, 1, 14 + Math.floor(rng() * 30), "rgba(130,60,30,0.45)");
    for (i = 0; i < 14; i++) { var rx = gx + 80 + Math.floor(rng() * (en - gx - 90)), rh = 8 + Math.floor(rng() * 30); K(c, rx, 72 + Math.floor(rng() * 20), 1, rh, "rgba(120,55,30,0.35)"); }
    // güvertede birkaç konteyner (üst kenar sakin)
    for (i = gx + 90; i < en - 50; i += 82) konteyner(c, rng, i, 9, 78, FIRMA[Math.floor(rng() * FIRMA.length)], true);
    K(c, gx + 80, 25, en - gx - 80, 1, "#8a8090");
    // bağlama halatları (babalara)
    var bb = [arenaX + 70, arenaX + 250, en - 40];
    for (i = 0; i < bb.length; i++) {
      var hx = Math.max(solKenar(36) + 10, bb[i] + 40);
      P.cizgi(c, hx, 36, bb[i] + 3, 139, 1, "#c8a878"); P.cizgi(c, hx + 1, 36, bb[i] + 4, 139, 1, "rgba(60,40,30,0.6)");
      babalar.push(bb[i]);
    }

    // ---- Rıhtım kenarı (beton taç) ----
    K(c, 0, TABAN, en, 1, "#a8949a"); K(c, 0, TABAN + 1, en, 2, "#8a7a84"); K(c, 0, TABAN + 3, en, 5, "#6a5c68");
    for (i = 0; i < en; i += 30) K(c, i, TABAN + 1, 1, 7, "#4e4450");
    for (i = 0; i < en / 3; i++) K(c, Math.floor(rng() * en), TABAN + 2 + Math.floor(rng() * 6), 1, 1, rng() < 0.5 ? "#7e6e7a" : "#584c58");
    for (i = 0; i < en; i += 8) K(c, i, TABAN + 5, 5, 1, "#c8a03a"); // sarı güvenlik çizgisi
    K(c, 0, KIYI, en, 1, "#2a1e24");

    // ---- Tahta iskele: boylamasına tahtalar, ek yerleri, çiviler ----
    var TAHTA = ["#6e4c3a", "#634434", "#775440", "#684838", "#5c3e30"];
    for (var y = KIYI + 1, sira = 0; y < H; sira++) {
      var th = Math.min(5 + Math.floor(sira / 2), H - y);
      K(c, 0, y, en, th, TAHTA[sira % TAHTA.length]);
      for (x = -Math.floor(rng() * 80); x < en; x += w) {
        w = 46 + Math.floor(rng() * 70);
        var tr = TAHTA[Math.floor(rng() * TAHTA.length)];
        K(c, x, y, w, th, tr); K(c, x, y, w, 1, P.ton(tr, 1.18));
        K(c, x, y, 1, th, "#24160f"); // ek yeri
        K(c, x + 2, y + 1, 1, 1, "#b8a898"); K(c, x + 2, y + th - 2, 1, 1, "#3a2a22"); K(c, x - 3, y + 1, 1, 1, "#b8a898");
        for (i = 0; i < w / 10; i++) K(c, x + Math.floor(rng() * w), y + 1 + Math.floor(rng() * Math.max(1, th - 2)), 3 + Math.floor(rng() * 8), 1, P.ton(tr, 0.82)); // damar
        if (rng() < 0.15) { var bx2 = x + 8 + Math.floor(rng() * (w - 16)); K(c, bx2, y + Math.floor(th / 2), 2, 1, "#3a2418"); } // budak
      }
      K(c, 0, y + th - 1, en, 1, "#24160f"); // tahta arası
      y += th;
    }
    // ıslak lekeler: gökyüzünü yansıtır
    for (i = 0; i < en / 260; i++) {
      var px = 30 + Math.floor(rng() * (en - 60)), py = 166 + Math.floor(rng() * 40);
      P.elips(c, px, py, 12 + Math.floor(rng() * 8), 2, "rgba(110,70,120,0.55)"); K(c, px - 4, py - 1, 7, 1, "rgba(255,170,130,0.5)");
    }
    // şafak ışığı: sıcak geniş parıltılar
    for (i = 0; i < en / 200; i++) { var sx2 = Math.floor(rng() * en); for (j = 0; j < 4; j++) dama(c, sx2, 150 + j * 3, 60 + j * 10, 1, "rgba(255,180,120,0.18)"); }
    // kıyı gölgesi
    K(c, 0, KIYI + 1, en, 2, "rgba(20,8,20,0.35)");

    // ---- Eşyalar: babalar, halat kangalı, variller, sandıklar ----
    function baba(px) {
      K(c, px - 3, 147, 10, 2, "rgba(0,0,0,0.35)");
      K(c, px - 1, 139, 6, 8, "#2a2a32"); K(c, px - 2, 137, 8, 3, "#34343e"); K(c, px - 2, 137, 8, 1, "#7a7486"); K(c, px, 140, 1, 6, "#5a5a68");
      K(c, px + 4, 140, 1, 7, "#16161c");
    }
    for (i = 0; i < babalar.length; i++) baba(babalar[i]);
    for (i = 0; i < en / 240; i++) {
      var ex = 20 + Math.floor(rng() * (arenaX - 60)), r = rng();
      if (r < 0.35) { // variller
        for (j = 0; j < 2 + Math.floor(rng() * 2); j++) {
          var vx = ex + j * 11, vr = rng() < 0.5 ? "#2a5a9a" : "#a8402c";
          K(c, vx, 126, 10, 14, vr); K(c, vx, 126, 2, 14, P.ton(vr, 1.3)); K(c, vx + 8, 126, 2, 14, P.ton(vr, 0.6));
          K(c, vx, 130, 10, 1, P.ton(vr, 0.5)); K(c, vx, 136, 10, 1, P.ton(vr, 0.5)); K(c, vx + 1, 125, 8, 1, P.ton(vr, 0.4));
        }
      } else if (r < 0.65) { // halat kangalı
        P.elips(c, ex + 8, 142, 9, 4, "#4a3624"); P.elips(c, ex + 8, 141, 8, 3, "#b89868"); P.elips(c, ex + 8, 141, 5, 2, "#8a7048"); P.elips(c, ex + 8, 141, 2, 1, "#3a2a1a");
      } else { // tahta sandıklar
        K(c, ex, 124, 18, 15, "#8a6a40"); K(c, ex, 124, 18, 1, "#b08a58"); P.cizgi(c, ex + 1, 125, ex + 16, 137, 1, "#6a4e2c"); K(c, ex, 130, 18, 1, "#6a4e2c");
        K(c, ex + 17, 124, 1, 15, "#4a3420"); P.yazi(c, "X", ex + 6, 116, "#d8c8a8");
        K(c, ex + 3, 114, 12, 10, "#7a5a36"); K(c, ex + 3, 114, 12, 1, "#a8844e"); K(c, ex + 14, 114, 1, 10, "#4a3420");
        c.clearRect(ex + 6, 116, 5, 7); K(c, ex + 3, 114, 12, 10, "#7a5a36"); K(c, ex + 3, 114, 12, 1, "#a8844e"); K(c, ex + 5, 118, 8, 1, "#5a4028");
      }
    }
    // depo lambalarının kıyıya ışığı
    for (i = 0; i < lambalar.length; i++) P.elips(c, lambalar[i], 146, 26, 3, "rgba(255,200,120,0.12)");
    return { tuval: t.tuval };
  }

  window.Arka.SAHNE.liman = function (uzunluk) {
    var en = Math.max(W + ARENA, Math.round(uzunluk || 2560)), son = en - W;
    var rng = P.rastgele(50501);
    var gok = limanGok(rng);
    var uzak = limanUzak(rng, Math.ceil(son * 0.2) + W + 2);
    var orta = limanOrta(rng, Math.ceil(son * 0.5) + W + 2);
    var yakin = limanYakin(rng, en);
    var dalga = [], i;
    for (i = 0; i < 70; i++) {
      var y = L_UFUK + 3 + Math.floor(Math.sqrt(rng()) * 46);
      dalga.push({ y: y, x: rng() * (W + 40), l: 2 + Math.floor((y - L_UFUK) / 7 + rng() * 3), h: 2 + rng() * 4, f: rng() * 6.3, p: 0.2 + (y - L_UFUK) / 50 * 0.3 });
    }
    return {
      uzunluk: en,
      ciz: function (ctx, kamX, zaman, sx, sy, durum) {
        sx = Math.round(sx || 0); sy = Math.round(sy || 0); zaman = zaman || 0;
        kamX = Math.max(0, Math.min(son, kamX || 0));
        var i, d, x;
        ctx.drawImage(gok, 0, 0);
        // dalga pırıltıları ve güneş yolunun titreşimi
        for (i = 0; i < dalga.length; i++) {
          d = dalga[i];
          if (Math.sin(zaman * 1.7 + d.f) < -0.2) continue;
          x = Math.round(mod(d.x - kamX * d.p + zaman * d.h, W + 40) - 20);
          ctx.fillStyle = Math.abs(x - L_GUNES) < 34 ? "#ffd6a0" : (d.y < 110 ? "#c890a8" : "#9a78a8");
          ctx.fillRect(x, d.y, d.l, 1);
        }
        var t6 = Math.floor(zaman * 6);
        ctx.fillStyle = "#ffe4b0";
        for (var yy = L_UFUK + 2; yy < 140; yy += 3) {
          if (karma(t6 * 31 + yy) < 0.45) continue;
          var gw = 2 + Math.round((yy - L_UFUK) * 0.3 * karma(t6 + yy * 7));
          ctx.fillRect(L_GUNES - 8 + Math.round(karma(yy * 13 + t6) * 16) - (gw >> 1), yy, gw, 1);
        }
        var fx = Math.round(kamX * 0.2);
        ctx.drawImage(uzak.tuval, -fx, 0);
        if ((zaman % 2.4) < 0.5) { // fener
          x = uzak.fener - fx;
          ctx.fillStyle = "rgba(255,230,150,0.3)"; ctx.fillRect(x - 6, 62, 13, 3);
          ctx.fillStyle = "#fff0b0"; ctx.fillRect(x - 1, 62, 3, 3);
        }
        for (i = 0; i < 4; i++) { // martılar
          x = Math.round(mod(zaman * (9 + i * 2) + i * 140 - kamX * 0.35, W + 80) - 40);
          marti(ctx, x, Math.round(36 + i * 10 + Math.sin(zaman * 1.3 + i * 2) * 3), Math.floor(zaman * 5 + i) % 2 === 0, i % 2 ? "#f4e8ec" : "#d8c4d0");
        }
        var ox = -Math.round(kamX * 0.5) + (sx >> 1);
        ctx.drawImage(orta.tuval, ox, sy >> 1);
        if (Math.sin(zaman * 3.2) > 0.2) { // vinç ikaz ışıkları
          for (i = 0; i < orta.isiklar.length; i++) {
            x = orta.isiklar[i][0] + ox;
            if (x < -3 || x > W + 3) continue;
            ctx.fillStyle = "rgba(255,40,60,0.3)"; ctx.fillRect(x - 2, orta.isiklar[i][1] - 2 + (sy >> 1), 5, 5);
            ctx.fillStyle = "#ff3a4a"; ctx.fillRect(x - 1, orta.isiklar[i][1] - 1 + (sy >> 1), 2, 2);
          }
        }
        var nx = -Math.round(kamX) + sx;
        ctx.drawImage(yakin.tuval, nx, sy);
        kenarlar(ctx, nx, sy, en, "#2a1c2a");
        karart(ctx, durum, "10,4,20");
      }
    };
  };

  // =====================================================================
  // GEMİ: açık denizde yük gemisi güvertesi (gündüz)
  // =====================================================================
  var G_PAY = 16, G_UFUK = 92; // gökyüzü tuvali ekranın 16 px üstünden başlar
  var G_GOK = ["#2464b4", "#2c70c0", "#367cc8", "#428ad0", "#5098d6", "#60a6dc", "#72b2e0", "#88c0e4", "#a2cee8"];
  var G_DENIZ = ["#3a6e9a", "#2c5e8c", "#245280", "#1e4874", "#1a3e68", "#163660"];

  function gemiGok(rng) {
    var t = P.tuval(W, 166), c = t.ctx, i, j, u = G_UFUK + G_PAY;
    bantlar(c, G_GOK, 0, u, W);
    // kümülüs bulutlar
    var bulut = [[40, 40, 1.2], [150, 26, 0.8], [230, 54, 1], [330, 34, 1.3], [100, 70, 0.6], [300, 78, 0.5]];
    for (i = 0; i < bulut.length; i++) {
      var bx = bulut[i][0], by = bulut[i][1], s = bulut[i][2], par = [[-18, 2, 12, 6], [-6, -4, 12, 9], [8, -2, 11, 8], [20, 3, 10, 5], [0, 4, 26, 5]];
      for (j = 0; j < par.length; j++) P.elips(c, bx + Math.round(par[j][0] * s), by + Math.round(par[j][1] * s) + 1, Math.round(par[j][2] * s), Math.round(par[j][3] * s), "#b8cce0");
      for (j = 0; j < par.length; j++) P.elips(c, bx + Math.round(par[j][0] * s), by + Math.round(par[j][1] * s) - 1, Math.round(par[j][2] * s) - 1, Math.round(par[j][3] * s) - 1, "#f4f8fc");
      K(c, bx - Math.round(26 * s), by + Math.round(7 * s), Math.round(52 * s), 2, "#9ab4cc");
      for (j = 0; j < 6; j++) K(c, bx - Math.round(10 * s) + j * 3, by - Math.round(8 * s) + (j % 2), 2, 1, "#ffffff");
    }
    // deniz
    bantlar(c, G_DENIZ, u, 166, W);
    K(c, 0, u - 2, W, 1, "#b4d4ea"); K(c, 0, u - 1, W, 1, "#8ab4d4"); K(c, 0, u, W, 1, "#4a80aa");
    for (j = u + 2; j < 166; j += 2 + Math.floor((j - u) / 14)) {
      for (i = 0; i < 5 + (j - u) / 3; i++) {
        var dx = Math.floor(rng() * W), ul = 2 + Math.floor(rng() * (3 + (j - u) / 5));
        K(c, dx, j, ul, 1, rng() < 0.55 ? "rgba(10,30,70,0.35)" : "rgba(160,210,240,0.25)");
      }
    }
    // güneş parıltısı (sağ üstten)
    for (j = u + 1; j < 166; j += 2) for (i = 0; i < 3; i++) K(c, 250 + Math.floor(rng() * 90), j, 2 + Math.floor(rng() * 4), 1, "rgba(255,255,240,0.3)");
    return t.tuval;
  }

  function gemiUzak(rng, en) {
    var t = P.tuval(en, 166), c = t.ctx, i, j, u = G_UFUK + G_PAY;
    // adalar: puslu mavi tepeler
    for (i = 0; i < 3; i++) {
      var ix = Math.floor((0.1 + i * 0.36) * en + rng() * 50), iw = 40 + Math.floor(rng() * 50), ih = 6 + Math.floor(rng() * 9);
      for (j = 0; j < iw; j++) {
        var h = Math.round(ih * Math.sin(Math.PI * j / iw) * (0.8 + 0.2 * Math.sin(j * 0.5)));
        K(c, ix + j, u - h, 1, h, "#6a96b8"); if (h > 1) K(c, ix + j, u - h, 1, 1, "#88aec8");
      }
      if (i === 1) { K(c, ix + iw / 2, u - ih - 6, 2, 6, "#e8eef4"); K(c, ix + iw / 2, u - ih - 7, 2, 1, "#c84040"); }
    }
    // uzak tanker
    var tx = Math.floor(en * 0.55);
    K(c, tx, u - 3, 34, 3, "#3a4a5e"); K(c, tx + 2, u - 4, 30, 1, "#4a5a6e"); K(c, tx + 26, u - 9, 6, 5, "#6a7a8a"); K(c, tx + 28, u - 12, 2, 3, "#3a4a5e");
    return t.tuval;
  }

  function gemiYakin(rng, en) {
    var t = P.tuval(en, H), c = t.ctx, x, w, i, j;
    var arenaX = en - ARENA, TABAN = 140;
    var dumanlar = [];

    // ---- Korkuluk (bütün boyunca; konteynerler önüne gelir) ----
    function korkuluk(x0, x1) {
      K(c, x0, 115, x1 - x0, 2, "#e4e8ea"); K(c, x0, 117, x1 - x0, 1, "#8a98a2");
      K(c, x0, 124, x1 - x0, 1, "#c8d0d6"); K(c, x0, 131, x1 - x0, 1, "#c8d0d6");
      for (var p = x0 + 2; p < x1; p += 16) { K(c, p, 115, 2, 21, "#d0d8de"); K(c, p + 1, 117, 1, 19, "#8a98a2"); }
    }
    korkuluk(0, en);
    K(c, 0, 136, en, 4, "#56666c"); K(c, 0, 136, en, 1, "#8a9aa0"); // alt siper sacı
    for (i = 0; i < en; i += 40) K(c, i + 20, 138, 6, 2, "#22302e"); // frengi delikleri
    for (i = 0; i < en / 4; i++) K(c, Math.floor(rng() * en), 137 + Math.floor(rng() * 3), 1, 1, "#7a4a30");
    // can simitleri
    for (i = 120; i < arenaX; i += 300) {
      P.elips(c, i, 123, 6, 6, "#f06a20"); P.elips(c, i, 123, 3, 3, "#36689a");
      K(c, i - 6, 122, 3, 2, "#f4f4f0"); K(c, i + 4, 122, 3, 2, "#f4f4f0"); K(c, i - 1, 117, 2, 3, "#f4f4f0"); K(c, i - 1, 127, 2, 3, "#f4f4f0");
    }

    // ---- Baş direği (sahne başı) ----
    K(c, 40, 30, 4, 106, "#d8dcd8"); K(c, 43, 30, 1, 106, "#9aa2a6"); K(c, 30, 46, 24, 3, "#c8ccc8"); K(c, 30, 49, 24, 1, "#8a9296");
    K(c, 34, 38, 16, 8, "#e8e8e0"); K(c, 34, 46, 16, 1, "#6a7276"); K(c, 40, 26, 4, 4, "#2a2e30"); K(c, 41, 27, 2, 1, "#ffe080");
    P.cizgi(c, 42, 34, 6, 136, 1, "#5a6266"); P.cizgi(c, 42, 34, 82, 136, 1, "#5a6266");

    function yigin(x0, sutun) {
      var cx = x0, k;
      for (k = 0; k < sutun; k++) {
        var cw = rng() < 0.4 ? 40 : 76, kat = 2 + Math.floor(rng() * 3);
        for (j = 0; j < kat; j++) {
          var f = FIRMA[Math.floor(rng() * FIRMA.length)];
          konteyner(c, rng, cx, TABAN - (j + 1) * 17, cw, f, cw > 50 && rng() < 0.7);
          K(c, cx, TABAN - (j + 1) * 17, 1, 17, "rgba(255,255,255,0.18)"); // güneş tarafı (sol)
        }
        K(c, cx, TABAN - kat * 17, cw, 1, "rgba(255,255,255,0.4)");
        K(c, cx, TABAN - 17, cw, 17, "rgba(10,20,40,0.15)");
        // çapraz bağlama çubukları ve gerdirmeler
        var u = TABAN - 34;
        P.cizgi(c, cx + 1, u, cx + 14, TABAN - 1, 1, "#b8c0c8"); P.cizgi(c, cx + cw - 2, u, cx + cw - 15, TABAN - 1, 1, "#b8c0c8");
        K(c, cx + 9, TABAN - 9, 2, 4, "#e0b030"); K(c, cx + cw - 11, TABAN - 9, 2, 4, "#e0b030");
        cx += cw + 3;
      }
      return cx - x0;
    }

    function vinc(x0) { // güverte vinci: sarı kaide, kabin, eğik bom, kanca
      var px = x0 + 20;
      K(c, px, 64, 16, 76, "#d8a828"); K(c, px, 64, 3, 76, "#f0c84a"); K(c, px + 12, 64, 4, 76, "#a07818");
      for (j = 70; j < 136; j += 14) K(c, px, j, 16, 1, "#b08820");
      K(c, px - 4, 134, 24, 6, "#5a6266"); K(c, px - 4, 134, 24, 1, "#8a9296");
      K(c, px - 6, 50, 28, 14, "#e0b030"); K(c, px - 6, 50, 28, 1, "#f8d860"); K(c, px + 10, 53, 9, 6, "#2a4a6a"); K(c, px + 11, 53, 3, 1, "#8ac0e8");
      K(c, px - 6, 63, 28, 1, "#8a6a14");
      P.cizgi(c, px + 6, 52, px + 96, 30, 4, "#d8a828"); P.cizgi(c, px + 6, 50, px + 96, 28, 1, "#f8d860");
      for (i = 0; i < 9; i++) { var bx = px + 10 + i * 10, by = 51 - i * 2.4; P.cizgi(c, bx, by, bx + 5, by - 2, 1, "#9a7414"); }
      K(c, px + 95, 29, 1, 38, "#3a3a3e"); K(c, px + 92, 66, 7, 3, "#2a2a2e"); K(c, px + 94, 69, 2, 4, "#c8a020"); K(c, px + 93, 72, 2, 1, "#c8a020");
      P.yazi(c, "SWL 25T", px + 8, 96, "#1a1a1a");
    }

    function havalandirma(px) { // mantar başlıklı havalandırma
      K(c, px, 126, 8, 14, "#d0d4d2"); K(c, px + 6, 126, 2, 14, "#8a9294"); K(c, px - 2, 122, 12, 4, "#e4e6e4"); K(c, px - 2, 125, 12, 1, "#7a8284");
    }

    var plan = ["korkuluk", "yigin", "yigin", "korkuluk", "vinc", "yigin", "korkuluk", "yigin", "yigin", "vinc", "korkuluk"];
    var pi = 0;
    for (x = 100; x < arenaX; pi++) {
      var tur = plan[pi % plan.length];
      if (tur === "korkuluk") { w = 70 + Math.floor(rng() * 70); havalandirma(x + 10 + Math.floor(rng() * (w - 30))); }
      else if (tur === "vinc") { w = 130; if (x + w > arenaX) { x = arenaX; break; } vinc(x); }
      else {
        w = yigin(x, 1 + Math.floor(rng() * 3));
        if (x + w > arenaX) { c.clearRect(arenaX, 0, x + w - arenaX, TABAN); korkuluk(arenaX, x + w); K(c, arenaX, 136, x + w - arenaX, 4, "#56666c"); w = arenaX - x; }
      }
      x += w;
    }

    // ---- Patron alanı: köprüüstü binası, filika, baca ----
    var sx0 = arenaX + 70, BEYAZ = "#e8e8e0";
    K(c, sx0, 30, en - sx0, TABAN - 30, BEYAZ);
    K(c, sx0, 30, 2, TABAN - 30, "#ffffff");
    for (j = 30; j < TABAN; j += 26) { // kat çizgileri: güverte saçağı, gölge
      K(c, sx0 - 2, j, en - sx0 + 2, 3, "#c8ccc8"); K(c, sx0, j + 3, en - sx0, 2, "rgba(40,50,60,0.25)");
    }
    for (j = 56; j < TABAN - 20; j += 26) for (i = sx0 + 40; i < en - 10; i += 18) { // kamara pencereleri
      K(c, i, j + 8, 9, 7, "#2a3a4c"); K(c, i, j + 8, 9, 1, "#8a9aa8"); K(c, i + 1, j + 9, 3, 2, "#6aa0c8");
    }
    K(c, sx0 - 30, 33, en - sx0 + 30, 12, "#2a4050"); // köprüüstü camları ve kanadı
    for (i = sx0 - 30; i < en; i += 12) { K(c, i, 33, 1, 12, "#e8e8e0"); K(c, i + 2, 34, 4, 1, "#8ac0e0"); }
    K(c, sx0 - 32, 30, en - sx0 + 32, 3, "#f4f4ee"); K(c, sx0 - 32, 45, 34, 2, "#c8ccc8");
    for (i = sx0 - 32; i < sx0; i += 5) K(c, i, 47, 1, 6, "#c8ccc8"); K(c, sx0 - 32, 52, 32, 1, "#c8ccc8");
    K(c, sx0 + 30, 26, 2, 4, "#3a3e40"); K(c, sx0 + 24, 24, 14, 2, "#3a3e40"); // radar direği
    // filika: turuncu kapalı tekne, mataforalar
    var fx0 = sx0 + 14, fy0 = 64;
    K(c, fx0 + 4, fy0 - 8, 3, 10, "#5a6266"); K(c, fx0 + 52, fy0 - 8, 3, 10, "#5a6266"); K(c, fx0 + 4, fy0 - 8, 51, 2, "#5a6266");
    K(c, fx0 + 10, fy0 - 6, 1, 6, "#2a2a2a"); K(c, fx0 + 48, fy0 - 6, 1, 6, "#2a2a2a");
    P.elips(c, fx0 + 30, fy0 + 10, 30, 8, "#e8641c"); K(c, fx0 + 2, fy0 + 3, 56, 6, "#e8641c");
    K(c, fx0 + 6, fy0, 48, 6, "#f4ece0"); K(c, fx0 + 10, fy0 - 2, 40, 2, "#f4ece0"); K(c, fx0 + 6, fy0, 48, 1, "#ffffff");
    for (i = 0; i < 6; i++) K(c, fx0 + 12 + i * 7, fy0 + 2, 3, 2, "#2a3a4c");
    K(c, fx0 + 2, fy0 + 10, 56, 1, "#a8400c"); K(c, fx0 + 8, fy0 + 15, 44, 2, "#b84a14");
    P.yazi(c, "KAPELLA", fx0 + 30, fy0 + 9, "#ffffff", { hiza: "orta" });
    // kapı ve dış merdiven
    var kx = en - 120;
    K(c, kx, 110, 16, 28, "#b8bcb6"); K(c, kx, 110, 16, 1, "#6a7070"); K(c, kx + 1, 111, 14, 26, "#c8ccc6"); P.elips(c, kx + 8, 120, 3, 3, "#6a7070"); P.elips(c, kx + 8, 120, 1, 1, "#c8ccc6");
    K(c, kx - 4, 100, 24, 7, "#c83030"); P.yazi(c, "CREW", kx + 8, 100, "#ffffff", { hiza: "orta" });
    for (i = 0; i < 9; i++) K(c, sx0 + 110 + i * 5, 136 - i * 5, 6, 1, "#5a6266");
    P.cizgi(c, sx0 + 110, 130, sx0 + 154, 86, 1, "#8a9296");
    // baca (üst kenarda sakin; duman ciz içinde)
    var bc = en - 96;
    K(c, bc, 8, 40, 22, "#c83030"); K(c, bc, 8, 40, 4, "#1a1a1e"); K(c, bc, 8, 3, 22, "#e85050"); K(c, bc + 35, 8, 5, 22, "#8a1e1e");
    P.elips(c, bc + 20, 20, 6, 5, "#f4f4ee"); K(c, bc + 15, 20, 11, 2, "#2a6ab0"); K(c, bc + 17, 22, 7, 1, "#2a6ab0");
    dumanlar.push(bc + 20);
    // gölgeli sağ kenar ve üst gölge
    K(c, en - 6, 30, 6, TABAN - 30, "#b8bcb6");

    // ---- Güverte: yeşil boyalı çelik, kırmızı-kahve ambar kapakları, perçin, zincir ----
    var Y = TABAN;
    K(c, 0, Y, en, 4, "#24302c"); K(c, 0, Y + 3, en, 1, "#3a4a42");
    K(c, 0, Y + 4, en, H - Y - 4, "#3e6a4e");
    for (j = Y + 4; j < H; j += 6) dama(c, 0, j, en, 1, "#386248");
    for (i = 0; i < en; i += 64) { // levha dikişleri ve perçinler
      K(c, i, Y + 4, 1, H - Y - 4, "#2e5038");
      for (j = Y + 7; j < H; j += 6) K(c, i + 3, j, 1, 1, "#5a8a68");
    }
    for (j = Y + 18; j < H; j += 28) K(c, 0, j, en, 1, "#2e5038");
    for (i = 0; i < en * 1.2; i++) K(c, Math.floor(rng() * en), Y + 5 + Math.floor(rng() * (H - Y - 5)), 1 + Math.floor(rng() * 2), 1, rng() < 0.5 ? "#4e7a5c" : "#2f533b");
    // yürüme yolu çizgileri
    for (i = 0; i < en; i += 1) { if (i % 12 < 8) { K(c, i, Y + 8, 1, 1, "#e8c840"); K(c, i, 211, 1, 1, "#e8c840"); } }
    // ambar kapakları
    for (x = 60; x < en - 120; x += 200 + Math.floor(rng() * 40)) {
      var hw = 150, hy = 162, hh = 44;
      K(c, x - 1, hy - 1, hw + 2, hh + 3, "#1e2a22");
      K(c, x, hy, hw, hh, "#7a3e2e"); K(c, x, hy, hw, 2, "#a85a44"); K(c, x, hy + hh - 2, hw, 2, "#4a2418");
      for (i = x + 50; i < x + hw; i += 50) { K(c, i, hy, 1, hh, "#4a2418"); K(c, i + 1, hy, 1, hh, "#9a5240"); }
      for (i = x + 3; i < x + hw - 2; i += 6) { K(c, i, hy + 4, 1, 1, "#b87058"); K(c, i, hy + hh - 5, 1, 1, "#4a2418"); }
      for (j = hy + 10; j < hy + hh - 6; j += 9) for (i = x + 6; i < x + hw - 6; i += 50) { K(c, i, j, 1, 1, "#b87058"); K(c, i + 38, j, 1, 1, "#b87058"); }
      for (i = 0; i < 30; i++) K(c, x + Math.floor(rng() * hw), hy + 2 + Math.floor(rng() * (hh - 4)), 1 + Math.floor(rng() * 3), 1, rng() < 0.5 ? "#8a4a34" : "#5e2e20");
      P.yazi(c, "HATCH " + (1 + Math.floor(x / 200) % 9), x + 8, hy + 8, "rgba(240,230,210,0.55)");
      K(c, x - 4, hy + 8, 4, 6, "#2a2a2e"); K(c, x + hw, hy + 8, 4, 6, "#2a2a2e"); K(c, x - 4, hy + 30, 4, 6, "#2a2a2e"); K(c, x + hw, hy + 30, 4, 6, "#2a2a2e"); // kilit kulakları
    }
    // zincirler (siper boyunca)
    for (x = 20; x < en - 20; x += 260 + Math.floor(rng() * 200)) {
      var zl = 60 + Math.floor(rng() * 80);
      for (i = 0; i < zl; i += 6) {
        K(c, x + i, 147, 4, 1, "#8a8e94"); K(c, x + i, 149, 4, 1, "#4a4e54"); K(c, x + i, 148, 1, 1, "#8a8e94"); K(c, x + i + 3, 148, 1, 1, "#5a5e64");
        K(c, x + i + 4, 147, 2, 3, "#6a6e74"); K(c, x + i + 4, 147, 1, 1, "#b0b4ba");
      }
    }
    // ıslak parıltı ve pas lekeleri
    for (i = 0; i < en / 160; i++) { var px = Math.floor(rng() * en); for (j = 0; j < 3; j++) dama(c, px + j * 6, 152 + j * 4, 70, 1, "rgba(220,240,255,0.12)"); }
    for (i = 0; i < en / 120; i++) { var rx = Math.floor(rng() * en), ry = 145 + Math.floor(rng() * 66); P.elips(c, rx, ry, 3 + Math.floor(rng() * 5), 1 + Math.floor(rng() * 2), "rgba(130,70,40,0.5)"); }
    K(c, 0, Y + 4, en, 2, "rgba(0,0,0,0.25)"); // siper gölgesi

    return { tuval: t.tuval, dumanlar: dumanlar };
  }

  window.Arka.SAHNE.gemi = function (uzunluk) {
    var en = Math.max(W + ARENA, Math.round(uzunluk || 2560)), son = en - W;
    var rng = P.rastgele(50777);
    var gok = gemiGok(rng);
    var enU = Math.ceil(son * 0.1) + W + 2, uzak = gemiUzak(rng, enU);
    var yakin = gemiYakin(rng, en);
    var dalga = [], i;
    for (i = 0; i < 80; i++) {
      var y = G_UFUK + 2 + Math.floor(Math.sqrt(rng()) * 48);
      dalga.push({ y: y, x: rng() * (W + 40), l: 2 + Math.floor((y - G_UFUK) / 6 + rng() * 3), f: rng() * 6.3, p: 0.1 + (y - G_UFUK) / 48 * 0.5, k: rng() < 0.4 });
    }
    var SERIT = 48;
    return {
      uzunluk: en,
      ciz: function (ctx, kamX, zaman, sx, sy, durum) {
        sx = Math.round(sx || 0); sy = Math.round(sy || 0); zaman = zaman || 0;
        kamX = Math.max(0, Math.min(son, kamX || 0));
        var sal = durum ? sayi(durum.sallanma, Math.sin(zaman * 0.7)) : Math.sin(zaman * 0.7);
        sal = Math.max(-1, Math.min(1, sal));
        var akis = durum ? sayi(durum.akis, zaman * 18) : zaman * 18;
        var bob = sal * 3, egim = sal * 3, s, oy, i, d, x;
        // ufuk: şeritler halinde kaydırılarak eğilir ve iner-kalkar
        var fx = Math.round(kamX * 0.1 + akis * 0.04) % Math.max(1, enU - W - SERIT);
        for (s = 0; s < W / SERIT; s++) {
          oy = Math.round(-G_PAY + bob + egim * ((s + 0.5) * SERIT - W / 2) / (W / 2));
          ctx.drawImage(gok, s * SERIT, 0, SERIT, 166, s * SERIT, oy, SERIT, 166);
          ctx.drawImage(uzak, fx + s * SERIT, 0, SERIT, 166, s * SERIT, oy, SERIT, 166);
        }
        // dalgalar ve köpükler (gemi ilerledikçe akar)
        for (i = 0; i < dalga.length; i++) {
          d = dalga[i];
          if (Math.sin(zaman * 1.4 + d.f) < -0.3) continue;
          x = Math.round(mod(d.x - (kamX + akis) * d.p, W + 40) - 20);
          oy = Math.round(bob + egim * (x - W / 2) / (W / 2));
          ctx.fillStyle = d.k ? "#e8f4fa" : "#7aaed4";
          ctx.fillRect(x, d.y + oy, d.l, 1);
          if (d.k && d.y > 120) { ctx.fillStyle = "#b8d8ec"; ctx.fillRect(x + 1, d.y + oy + 1, d.l - 2, 1); }
        }
        var nx = -Math.round(kamX) + sx;
        ctx.drawImage(yakin.tuval, nx, sy);
        // baca dumanı
        for (i = 0; i < yakin.dumanlar.length; i++) {
          var bx = yakin.dumanlar[i] + nx;
          if (bx < -60 || bx > W + 60) continue;
          for (var k = 0; k < 5; k++) {
            var p = (zaman * 0.35 + k / 5) % 1, r = Math.round(3 + p * 6);
            P.elips(ctx, Math.round(bx - p * 40), Math.round(6 - p * 10 + sy), r, Math.max(1, r - 2), "rgba(90,96,104," + (0.45 * (1 - p)).toFixed(3) + ")");
          }
        }
        kenarlar(ctx, nx, sy, en, "#24302c");
        karart(ctx, durum, "4,10,20");
      }
    };
  };

  // =====================================================================
  // KULE: gece, yüksek ofis katı (KANE INDUSTRIES)
  // =====================================================================
  var K_GOK = ["#03050e", "#050915", "#080e1e", "#0c1426", "#101a30", "#16223a", "#1c2c48", "#263a5a"];
  var CAM_UST = 24, CAM_ALT = 136;

  function kuleGok(rng) {
    var t = P.tuval(W, 140), c = t.ctx, i;
    bantlar(c, K_GOK, 0, 70, W); K(c, 0, 70, W, 70, "#263a5a");
    for (i = 0; i < 60; i++) K(c, Math.floor(rng() * W), Math.floor(rng() * rng() * 60), 1, 1, rng() < 0.7 ? "#3a4878" : "#b8c8f0");
    P.elips(c, 70, 40, 7, 7, "#c8d4e8"); P.elips(c, 72, 39, 6, 6, "#050915"); // ince hilal
    return t.tuval;
  }

  function kuleUzak(rng, en) { // aşağıda uzanan şehir (uzak), üstünden geçen otoyol
    var t = P.tuval(en, 140), c = t.ctx, x, w, i, j;
    for (j = 0; j < 4; j++) dama(c, 0, 58 + j * 2, en, 3 - Math.min(2, j), "rgba(70,110,190,0.25)");
    K(c, 0, 66, en, 4, "rgba(70,110,190,0.18)");
    for (x = 0; x < en; x += w) {
      w = 5 + Math.floor(rng() * 10);
      var ust = 64 + Math.floor(rng() * 22), r = rng() < 0.5 ? "#0c1428" : "#101a32";
      K(c, x, ust, w, 140 - ust, r); K(c, x, ust, w, 1, "#1e2c4c");
      for (j = ust + 2; j < 140; j += 2) for (i = x + 1; i < x + w - 1; i += 2) {
        var q = rng();
        if (q < 0.16) K(c, i, j, 1, 1, q < 0.1 ? "#e8d8a0" : q < 0.13 ? "#a8d0ff" : "#ffffff");
      }
    }
    // otoyol
    K(c, 0, 102, en, 4, "#0a0f1c"); K(c, 0, 102, en, 1, "#2a3858");
    for (i = 0; i < en; i += 22) K(c, i, 106, 2, 10, "#0a0f1c");
    for (j = 0; j < 3; j++) dama(c, 0, 116 + j * 4, en, j + 1, "rgba(10,16,32,0.6)");
    return t.tuval;
  }

  function kuleOrta(rng, en) { // daha yakın kuleler: çatı yüzleri yukarıdan görünür
    var t = P.tuval(en, 140), c = t.ctx, x, w, i, j, isiklar = [];
    for (x = -6; x < en; x += w + 2 + Math.floor(rng() * 8)) {
      w = 18 + Math.floor(rng() * 26);
      var ust = 92 + Math.floor(rng() * 26), r = ["#0e1830", "#12203a", "#0c1428"][Math.floor(rng() * 3)];
      K(c, x, ust, w, 140 - ust, r);
      K(c, x, ust - 4, w, 4, P.ton(r, 1.35)); K(c, x, ust - 4, w, 1, "#3a5078"); // çatı yüzü
      if (rng() < 0.5) { K(c, x + 3, ust - 7, 6, 3, "#1a2846"); K(c, x + w - 9, ust - 6, 5, 2, "#1a2846"); }
      if (rng() < 0.25) { P.elips(c, x + w / 2, ust - 2, 5, 1, "#2a3c60"); P.yazi(c, "H", x + w / 2 - 2, ust - 5, "rgba(220,230,255,0.4)"); }
      K(c, x + w - 2, ust, 2, 140 - ust, P.ton(r, 0.7));
      for (j = ust + 3; j < 140; j += 4) for (i = x + 2; i < x + w - 3; i += 3) {
        var q = rng();
        K(c, i, j, 2, 2, q < 0.22 ? "#e8cf8a" : q < 0.3 ? "#9ac4f0" : q < 0.34 ? "#f4f4ff" : P.ton(r, 0.8));
      }
      if (rng() < 0.4) isiklar.push([x + Math.floor(w / 2), ust - 5]);
    }
    return { tuval: t.tuval, isiklar: isiklar };
  }

  function kuleYakin(rng, en) {
    var t = P.tuval(en, H), c = t.ctx, x, w, i, j;
    var arenaX = en - ARENA;
    var ekranlar = [], pencereler = [], gostergeler = [], logolar = [];
    var KOLON = "#141a2a";

    // tavan ve duvar zemini
    K(c, 0, 0, en, CAM_UST, "#0a0e1a");
    for (i = 12; i < en; i += 64) { K(c, i, 14, 30, 2, "#2a3654"); K(c, i + 2, 14, 26, 1, "#8aa8d8"); } // gömme ışık
    K(c, 0, CAM_UST - 3, en, 3, "#1c2438"); K(c, 0, CAM_UST - 1, en, 1, "#2e3a56");
    K(c, 0, CAM_UST, en, 140 - CAM_UST, KOLON);

    function pencere(x0, pw) { // camı boşalt: arkadaki şehir görünür
      c.clearRect(x0, CAM_UST, pw, CAM_ALT - CAM_UST);
      for (var m = x0; m < x0 + pw; m += 48) { K(c, m, CAM_UST, 2, CAM_ALT - CAM_UST, "#1a2236"); K(c, m + 1, CAM_UST, 1, CAM_ALT - CAM_UST, "#2e3c5a"); }
      K(c, x0 + pw - 2, CAM_UST, 2, CAM_ALT - CAM_UST, "#1a2236");
      // cam yansımaları: çapraz soluk şeritler, tavan ışıklarının yansıması
      for (var yy = CAM_UST; yy < CAM_ALT; yy++) {
        var o = Math.round((yy - CAM_UST) * 0.6);
        var a1 = x0 + 10 + o, a2 = x0 + 34 + o;
        if (a1 < x0 + pw - 8) K(c, a1, yy, Math.min(8, x0 + pw - a1), 1, "rgba(150,190,255,0.05)");
        if (a2 < x0 + pw - 3 && pw > 60) K(c, a2, yy, Math.min(3, x0 + pw - a2), 1, "rgba(150,190,255,0.06)");
      }
      for (m = x0 + 6; m < x0 + pw - 20; m += 64) K(c, m, CAM_UST + 2, 26, 1, "rgba(160,190,240,0.25)");
      K(c, x0, CAM_ALT, pw, 4, "#1e2638"); K(c, x0, CAM_ALT, pw, 1, "#4a5a7c"); // eşik ve ısıtıcı ızgarası
      for (m = x0 + 2; m < x0 + pw - 2; m += 3) K(c, m, CAM_ALT + 2, 1, 2, "#0e1220");
      pencereler.push([x0, pw]);
    }
    function kolon(x0) { K(c, x0, CAM_UST, 12, 140 - CAM_UST, "#1c2438"); K(c, x0, CAM_UST, 1, 140 - CAM_UST, "#3a4a6e"); K(c, x0 + 11, CAM_UST, 1, 140 - CAM_UST, "#0a0e18"); }

    function masa(x0) { // çalışma masası, parlayan ekran, sandalye
      K(c, x0 + 6, 134, 34, 2, "rgba(0,0,0,0.4)");
      K(c, x0, 118, 44, 3, "#2a3246"); K(c, x0, 118, 44, 1, "#6a7a9a"); K(c, x0 + 2, 121, 2, 15, "#1a2030"); K(c, x0 + 40, 121, 2, 15, "#1a2030");
      K(c, x0 + 28, 121, 12, 12, "#1e2434");
      var mx = x0 + 8;
      K(c, mx, 104, 18, 12, "#0a0c14"); K(c, mx + 1, 105, 16, 10, "#3a8ad0");
      for (var l = 0; l < 4; l++) K(c, mx + 3, 107 + l * 2, 4 + Math.floor(rng() * 9), 1, "#a8dcff");
      K(c, mx + 8, 116, 2, 2, "#0a0c14"); K(c, mx + 5, 117, 8, 1, "#1a1e2a");
      K(c, mx - 4, 102, 26, 16, "rgba(80,160,255,0.08)");
      K(c, x0 + 30, 115, 6, 3, "#c8c8c0"); // kahve fincanı ve kâğıt
      ekranlar.push([mx + 1, 105]);
      // sandalye arkalığı
      K(c, x0 + 12, 112, 12, 14, "#0c1018"); K(c, x0 + 12, 112, 12, 1, "#2a3246"); K(c, x0 + 17, 126, 2, 8, "#0c1018"); K(c, x0 + 12, 134, 12, 2, "#0c1018");
    }
    function bitki(x0) {
      K(c, x0, 124, 12, 14, "#d8d4cc"); K(c, x0, 124, 12, 1, "#ffffff"); K(c, x0 + 10, 124, 2, 14, "#a8a49c");
      var yap = [[6, 112, 6, 10], [2, 104, 3, 8], [10, 102, 3, 9], [6, 96, 2, 7], [0, 116, 4, 5], [12, 114, 4, 5]];
      for (var q = 0; q < yap.length; q++) P.elips(c, x0 + yap[q][0], yap[q][1], yap[q][2], yap[q][3], q % 2 ? "#1e5a3a" : "#2a7048");
      for (q = 0; q < 8; q++) K(c, x0 + Math.floor(rng() * 14) - 1, 98 + Math.floor(rng() * 22), 2, 1, "#4a9a62");
    }
    function asansor(x0) { // kapalı çelik kapılar, kat göstergesi
      K(c, x0 - 4, 70, 40, 70, "#2a3248"); K(c, x0 - 4, 70, 40, 1, "#5a6a8a");
      K(c, x0, 76, 32, 62, "#6e7a90"); K(c, x0 + 15, 76, 2, 62, "#3a4458");
      for (var q = 0; q < 32; q += 2) K(c, x0 + q, 76, 1, 62, q % 4 ? "#7a869c" : "#646e84");
      K(c, x0 + 2, 78, 4, 58, "rgba(200,220,255,0.15)");
      K(c, x0 + 6, 62, 20, 7, "#05070c"); P.yazi(c, "47", x0 + 9, 62, "#ffb040");
      gostergeler.push([x0 + 22, 63]);
      K(c, x0 + 38, 102, 4, 10, "#3a4458"); K(c, x0 + 39, 104, 2, 2, "#8ad0ff"); K(c, x0 + 39, 108, 2, 2, "#5a6a8a");
    }
    function logo(cx, cy, s) { // uydurma amblem: çift baklava içinde K
      var r = 10 * s, q;
      for (q = -r; q <= r; q++) { var w2 = r - Math.abs(q); K(c, cx - w2 - 2, cy + q, (w2 + 2) * 2, 1, "#2a6ab8"); }
      for (q = -r + 2; q <= r - 2; q++) { var w3 = r - 2 - Math.abs(q); K(c, cx - w3, cy + q, w3 * 2, 1, "#0c1830"); }
      P.yazi(c, "K", cx - Math.round(2.5 * s), cy - Math.round(3.5 * s), "#9ad8ff", { olcek: s });
      K(c, cx - r - 2, cy, 2, 1, "#c8f0ff"); K(c, cx + r, cy, 2, 1, "#c8f0ff");
    }
    function tasDuvar(x0, dw) { // koyu cilalı taş paneller
      K(c, x0, CAM_UST, dw, 140 - CAM_UST, "#121828");
      for (var q = x0; q < x0 + dw; q += 28) { K(c, q, CAM_UST, 1, 140 - CAM_UST, "#0a0e18"); K(c, q + 1, CAM_UST, 1, 140 - CAM_UST, "#202a40"); }
      for (q = 0; q < dw / 3; q++) { var vx = x0 + Math.floor(rng() * dw), vy = CAM_UST + Math.floor(rng() * 100); P.cizgi(c, vx, vy, vx + 4 + Math.floor(rng() * 8), vy + 6 + Math.floor(rng() * 10), 1, "#1a2236"); }
      K(c, x0, 136, dw, 4, "#1e2638"); K(c, x0, 136, dw, 1, "#4a5a7c");
    }

    var plan = ["ofis", "asansor", "bitki", "toplanti", "ofis", "resepsiyon", "ofis", "asansor", "toplanti", "bitki"];
    var pi = 0;
    for (x = 0; x < arenaX; pi++) {
      var tur = plan[pi % plan.length];
      kolon(x); x += 12;
      if (tur === "ofis" || tur === "bitki") {
        w = Math.min(tur === "ofis" ? 192 : 144, arenaX - x);
        if (w < 48) { tasDuvar(x, w); x += w; continue; }
        pencere(x, w);
        if (tur === "ofis") for (i = x + 6; i < x + w - 46; i += 60) masa(i);
        else { bitki(x + 8); bitki(x + w - 22); masa(x + Math.floor(w / 2) - 22); }
      } else if (tur === "asansor") {
        w = Math.min(120, arenaX - x); tasDuvar(x, w);
        if (w >= 100) { asansor(x + 12); asansor(x + 64); }
      } else if (tur === "toplanti") {
        w = Math.min(192, arenaX - x);
        pencere(x, w);
        if (w >= 120) { // cam toplantı odası: ince çerçeve, buzlu bant, masa, sandalyeler
          var tx = x + 10, tw = w - 20;
          K(c, tx, 40, tw, 98, "rgba(110,160,220,0.10)");
          K(c, tx, 40, tw, 2, "#8a9ab8"); K(c, tx, 40, 2, 98, "#8a9ab8"); K(c, tx + tw - 2, 40, 2, 98, "#8a9ab8");
          for (i = tx + 42; i < tx + tw - 10; i += 42) K(c, i, 42, 1, 96, "#5a6a8a");
          for (i = 0; i < 2; i++) dama(c, tx + 2, 90 + i, tw - 4, 2, "rgba(220,235,255,0.35)");
          K(c, tx + 2, 92, tw - 4, 3, "rgba(220,235,255,0.22)");
          for (i = tx + 20; i < tx + tw - 26; i += 18) { K(c, i, 108, 10, 14, "#0e121e"); K(c, i, 108, 10, 1, "#3a4462"); }
          K(c, tx + 12, 120, tw - 24, 3, "#3a2a22"); K(c, tx + 12, 120, tw - 24, 1, "#8a6a4a"); K(c, tx + tw / 2 - 2, 123, 4, 13, "#1a1410");
          K(c, tx + 30, 52, 40, 24, "#d8dce4"); K(c, tx + 30, 52, 40, 1, "#ffffff"); // beyaz tahta: grafik
          P.cizgi(c, tx + 34, 72, tx + 46, 64, 1, "#2a6ab8"); P.cizgi(c, tx + 46, 64, tx + 54, 68, 1, "#2a6ab8"); P.cizgi(c, tx + 54, 68, tx + 66, 56, 1, "#c83030");
          P.yazi(c, "Q4", tx + 34, 54, "#2a3248");
        }
      } else { // resepsiyon: taş duvar, küçük logo, alçak tezgâh
        w = Math.min(160, arenaX - x); tasDuvar(x, w);
        if (w >= 140) {
          logo(x + w / 2, 62, 1); logolar.push([x + w / 2, 62, 1]);
          P.yazi(c, "KANE", x + w / 2, 80, "#8ac8f0", { hiza: "orta" });
          K(c, x + 20, 112, w - 40, 24, "#1e2840"); K(c, x + 20, 112, w - 40, 2, "#8ab0e0"); K(c, x + 20, 114, w - 40, 1, "#2e3c5a");
          K(c, x + 24, 134, w - 48, 2, "rgba(0,0,0,0.4)"); K(c, x + 30, 106, 14, 6, "#0a0c14"); K(c, x + 31, 107, 12, 4, "#3a8ad0"); ekranlar.push([x + 31, 107]);
          bitki(x + w - 30);
        }
      }
      x += w;
    }

    // ---- Patron alanı: pencere | dev logo duvarı + iki asansör | pencere ----
    var aw = ARENA, ax = arenaX;
    kolon(ax); pencere(ax + 12, 84); kolon(ax + 96);
    var lx = ax + 108, lw = aw - 108 - 108;
    tasDuvar(lx, lw);
    K(c, lx, 44, lw, 2, "#2a6ab8"); K(c, lx, 46, lw, 1, "rgba(90,170,255,0.4)");
    logo(lx + lw / 2, 70, 2); logolar.push([lx + lw / 2, 70, 2]);
    P.yazi(c, "KANE INDUSTRIES", lx + lw / 2, 96, "#b8e4ff", { olcek: 1, hiza: "orta", kenar: "#0a1428" });
    K(c, lx + lw / 2 - 50, 106, 100, 1, "#2a6ab8");
    asansor(lx + 8); asansor(lx + lw - 40);
    kolon(en - 108); pencere(en - 96, 96);

    // ---- Zemin: koyu cilalı mermer, derz çizgileri, damarlar, yansımalar ----
    var Z = 140;
    K(c, 0, Z, en, H - Z, "#0e1424");
    var derz = [Z, 150, 163, 180, 202];
    for (j = 1; j < derz.length; j++) K(c, 0, derz[j], en, 1, "#1e2840");
    for (i = 0; i < en; i += 72) for (j = 0; j < derz.length; j++) {
      var y0 = derz[j], y1 = j + 1 < derz.length ? derz[j + 1] : H, kay = Math.round((y0 - Z) * 0.25);
      K(c, i + kay + (j % 2) * 36, y0 + 1, 1, y1 - y0 - 1, "#1a2238");
    }
    for (i = 0; i < en / 14; i++) { // mermer damarları
      var vx = Math.floor(rng() * en), vy = Z + 4 + Math.floor(rng() * (H - Z - 6));
      for (j = 0; j < 4; j++) { var nx2 = vx + 3 + Math.floor(rng() * 7), ny2 = vy + Math.floor(rng() * 5) - 2; P.cizgi(c, vx, vy, nx2, Math.max(Z + 2, Math.min(H - 1, ny2)), 1, rng() < 0.6 ? "#18203a" : "#222c48"); vx = nx2; vy = ny2; }
    }
    K(c, 0, Z, en, 2, "#1a2234"); K(c, 0, Z + 2, en, 1, "#05070c"); // süpürgelik
    // pencere ışığının yansıması (aşağı doğru sönen)
    for (i = 0; i < pencereler.length; i++) {
      var p = pencereler[i];
      for (j = 0; j < 30; j++) {
        var a = 0.13 * (1 - j / 30), yy = Z + 3 + j;
        if (j > 14 && j % 2) continue;
        K(c, p[0] + 2, yy, p[1] - 4, 1, "rgba(110,150,230," + a.toFixed(3) + ")");
      }
      for (j = p[0]; j < p[0] + p[1]; j += 48) K(c, j, Z + 3, 2, 22, "rgba(5,8,16,0.5)"); // kayıt çubuklarının yansıması
      for (j = 0; j < 10; j++) K(c, p[0] + 4 + Math.floor(rng() * (p[1] - 8)), Z + 4 + Math.floor(rng() * 20), 1, 2, rng() < 0.5 ? "rgba(232,207,138,0.35)" : "rgba(160,200,255,0.35)");
    }
    for (i = 0; i < ekranlar.length; i++) K(c, ekranlar[i][0], Z + 6, 16, 8, "rgba(60,140,220,0.12)");
    for (i = 0; i < logolar.length; i++) { var lg = logolar[i]; P.elips(c, lg[0], Z + 14, 22 * lg[2], 6, "rgba(60,130,230,0.10)"); }
    // geniş parlak süpürme şeritleri
    for (i = 0; i < en / 300; i++) { var sx3 = Math.floor(rng() * en); for (j = 0; j < 5; j++) dama(c, sx3 + j * 4, 170 + j * 6, 90, 1, "rgba(150,180,240,0.08)"); }

    return { tuval: t.tuval, ekranlar: ekranlar, gostergeler: gostergeler, logolar: logolar };
  }

  window.Arka.SAHNE.kule = function (uzunluk) {
    var en = Math.max(W + ARENA, Math.round(uzunluk || 2560)), son = en - W;
    var rng = P.rastgele(60601);
    var gok = kuleGok(rng);
    var uzak = kuleUzak(rng, Math.ceil(son * 0.1) + W + 2);
    var orta = kuleOrta(rng, Math.ceil(son * 0.3) + W + 2);
    var yakin = kuleYakin(rng, en);
    return {
      uzunluk: en,
      ciz: function (ctx, kamX, zaman, sx, sy, durum) {
        sx = Math.round(sx || 0); sy = Math.round(sy || 0); zaman = zaman || 0;
        kamX = Math.max(0, Math.min(son, kamX || 0));
        var i, x, y;
        ctx.drawImage(gok, 0, 0);
        var ux = -Math.round(kamX * 0.1);
        ctx.drawImage(uzak, ux, 0);
        // otoyoldaki araç ışıkları (beyaz sağa, kırmızı sola)
        for (i = 0; i < 14; i++) {
          x = Math.round(mod(i * 53 + zaman * 16 + ux, W + 20) - 10);
          ctx.fillStyle = "#f4f0d8"; ctx.fillRect(x, 103, 1, 1);
          x = Math.round(mod(i * 61 + 17 - zaman * 13 + ux, W + 20) - 10);
          ctx.fillStyle = "#ff4a4a"; ctx.fillRect(x, 104, 1, 1);
        }
        var ox = -Math.round(kamX * 0.3) + (sx >> 1);
        ctx.drawImage(orta.tuval, ox, sy >> 1);
        for (i = 0; i < orta.isiklar.length; i++) { // çatı uçak ikaz ışıkları
          x = orta.isiklar[i][0] + ox;
          if (x < -2 || x > W + 2 || Math.sin(zaman * 2.4 + i * 1.9) < 0.4) continue;
          ctx.fillStyle = "rgba(255,50,60,0.3)"; ctx.fillRect(x - 1, orta.isiklar[i][1] - 1 + (sy >> 1), 3, 3);
          ctx.fillStyle = "#ff4050"; ctx.fillRect(x, orta.isiklar[i][1] + (sy >> 1), 1, 1);
        }
        var nx = -Math.round(kamX) + sx;
        ctx.drawImage(yakin.tuval, nx, sy);
        // ekranlarda kayan satır, asansör göstergesi oku, logo parıltısı
        for (i = 0; i < yakin.ekranlar.length; i++) {
          x = yakin.ekranlar[i][0] + nx;
          if (x < -20 || x > W) continue;
          y = yakin.ekranlar[i][1] + Math.floor(mod(zaman * 6 + i * 3, 10)) + sy;
          ctx.fillStyle = "rgba(200,240,255,0.45)"; ctx.fillRect(x, y, 16, 1);
        }
        for (i = 0; i < yakin.gostergeler.length; i++) {
          x = yakin.gostergeler[i][0] + nx;
          if (x < -5 || x > W || (zaman + i * 0.4) % 1.2 < 0.5) continue;
          y = yakin.gostergeler[i][1] + sy;
          ctx.fillStyle = "#ffb040"; ctx.fillRect(x + 1, y, 1, 1); ctx.fillRect(x, y + 1, 3, 1); ctx.fillRect(x + 1, y + 2, 1, 3);
        }
        var g = (0.06 + 0.04 * Math.sin(zaman * 1.6)).toFixed(3);
        for (i = 0; i < yakin.logolar.length; i++) {
          var lg = yakin.logolar[i]; x = lg[0] + nx;
          if (x < -60 || x > W + 60) continue;
          P.elips(ctx, x, lg[1] + sy, 16 * lg[2] + 6, 12 * lg[2] + 4, "rgba(80,160,255," + g + ")");
        }
        kenarlar(ctx, nx, sy, en, "#0a0e1a");
        karart(ctx, durum, "2,4,12");
      }
    };
  };
})();
