// Arka: bölüm arka planı (gökyüzü, uzak ve orta binalar, yakın cepheler, kaldırım, yol, patron sokağı). Global: window.Arka
// Durağan katmanlar olustur içinde ekran dışı tuvallere bir kez çizilir; ciz yalnız birkaç drawImage ve küçük canlandırma yapar.
(function () {
  "use strict";
  var P = window.Piksel, K = P.kutu;
  var W = 384, H = 216;
  var KALDIRIM = 140, BORDUR = 148, YOL = 152;   // kaldırım üstü, bordür, asfalt başlangıcı
  var ARENA = 420;                               // son 420 px: patron sokağı

  // Renkler: 1. bölüm gece; diğer bölümler şimdilik gökyüzü değişik aynı sokak
  var GECE = {
    gok: ["#05041a", "#090722", "#0e0a2c", "#140e36", "#1b1240", "#25174a", "#311c52", "#3e2258"],
    uzakA: "#241f4c", uzakB: "#191635", uzakIsik: ["#6c6aa8", "#c8a45c", "#5a86b0", "#8a80c0"],
    orta: ["#221f3e", "#26223f", "#1e2140", "#2a2343"],
    tugla: ["#5a2a30", "#4e2834", "#5e3329", "#4a2a2a"],
    beton: ["#45465a", "#3e4256", "#4c4a58"],
    kaldirim: "#3a3647", bordur: "#69647a", asfalt: "#232130",
    lamba: "255,172,84", neon: ["#ff3fb4", "#3fe8ff", "#ffd23f", "#ff5a3f", "#b46cff"]
  };
  function paletAl(no) {
    if (no === 1) return GECE;
    var p = {}, k;
    for (k in GECE) p[k] = GECE[k];
    // Diğer bölümler: alacakaranlık gökyüzü (şimdilik)
    p.gok = ["#0b0614", "#140a1e", "#1e0e28", "#2a1230", "#381636", "#4a1c3a", "#5c243c", "#6e2e3e"];
    return p;
  }

  function rgba(rgb, a) { return "rgba(" + rgb + "," + a + ")"; }

  // Elips biçiminde yarı saydam ışık havuzu (satır satır fillRect)
  function havuz(c, x, y, rx, ry, renk) { P.elips(c, Math.round(x), Math.round(y), rx, ry, renk); }

  // Satır başına dama düzeninde geçiş (yoğunluk 0..3 / 4)
  function damaSatir(c, x, y, w, yogun, renk) {
    c.fillStyle = renk;
    for (var i = 0; i < w; i++) {
      var m = (i + y) % 4;
      if ((yogun === 1 && m === 0) || (yogun === 2 && (i + y) % 2 === 0) || (yogun === 3 && m !== 0)) c.fillRect(x + i, y, 1, 1);
    }
  }

  // ---------------- Gökyüzü ----------------
  function gokyuzu(pal, rng) {
    var t = P.tuval(W, H), c = t.ctx, n = pal.gok.length, bh = 150 / n, i, y;
    for (i = 0; i < n; i++) {
      var y0 = Math.round(i * bh), y1 = Math.round((i + 1) * bh);
      K(c, 0, y0, W, y1 - y0, pal.gok[i]);
    }
    K(c, 0, 150, W, H - 150, pal.gok[n - 1]);
    for (i = 0; i < n - 1; i++) { // bantlar arası dama geçiş
      y = Math.round((i + 1) * bh);
      damaSatir(c, 0, y - 3, W, 1, pal.gok[i + 1]); damaSatir(c, 0, y - 2, W, 2, pal.gok[i + 1]);
      damaSatir(c, 0, y - 1, W, 3, pal.gok[i + 1]);
    }
    var yildiz = [];
    for (i = 0; i < 90; i++) {
      var sx = Math.floor(rng() * W), sy = Math.floor(rng() * rng() * 110);
      var r = rng(), renk = r < 0.6 ? "#5c5a8c" : r < 0.85 ? "#a8a8d8" : "#f0f0ff";
      K(c, sx, sy, 1, 1, renk);
      if (r > 0.96) { K(c, sx - 1, sy, 3, 1, "#7a78b0"); K(c, sx, sy - 1, 1, 3, "#7a78b0"); K(c, sx, sy, 1, 1, "#ffffff"); }
      if (r > 0.8 && yildiz.length < 10) yildiz.push([sx, sy]);
    }
    // Ay: hale, disk, gölge, kraterler, önünden geçen ince bulut
    var ax = 318, ay = 30;
    havuz(c, ax, ay, 22, 22, "rgba(170,160,255,0.05)");
    havuz(c, ax, ay, 16, 16, "rgba(190,180,255,0.07)");
    havuz(c, ax, ay, 11, 11, "#e9e3c6");
    havuz(c, ax + 3, ay + 1, 9, 10, "#d6cfb0");
    havuz(c, ax - 2, ay - 2, 7, 7, "#f4efd6");
    havuz(c, ax - 4, ay + 3, 2, 2, "#cbc3a2"); havuz(c, ax + 3, ay - 4, 2, 1, "#d2caa8"); havuz(c, ax + 4, ay + 5, 1, 1, "#c4bc9a");
    K(c, ax - 20, ay + 5, 26, 2, "#2c1d4c"); K(c, ax - 12, ay + 7, 34, 1, "#24183f"); K(c, ax + 6, ay + 3, 24, 1, "#2c1d4c");
    K(c, 40, 52, 60, 2, "#1d1342"); K(c, 52, 50, 30, 2, "#1d1342"); K(c, 150, 70, 80, 1, "#22164a"); K(c, 170, 68, 34, 2, "#22164a");
    return { tuval: t.tuval, yildiz: yildiz };
  }

  // ---------------- Uzak katman (paralaks 0.2) ----------------
  function uzakKatman(pal, rng, en) {
    var t = P.tuval(en, 150), c = t.ctx, x, w, ust, i, j;
    // Arka sıra: açık, ince uzun
    for (x = -10; x < en; x += w + Math.floor(rng() * 6)) {
      w = 12 + Math.floor(rng() * 22); ust = 18 + Math.floor(rng() * 48);
      K(c, x, ust, w, 150 - ust, pal.uzakA);
      if (rng() < 0.3) K(c, x + 3, ust - 6, w - 6, 6, pal.uzakA);
      if (rng() < 0.2) K(c, x + Math.floor(w / 2), ust - 16, 1, 16, pal.uzakA);
    }
    // Ön sıra: koyu, pencereli
    var kule = Math.floor(en * 0.55);
    for (x = -6; x < en; x += w) {
      w = 18 + Math.floor(rng() * 30); ust = 40 + Math.floor(rng() * 50);
      if (rng() < 0.18) ust -= 24;
      K(c, x, ust, w, 150 - ust, pal.uzakB);
      var bas = rng();
      if (bas < 0.25) { K(c, x + 2, ust - 4, w - 4, 4, pal.uzakB); K(c, x + 5, ust - 8, w - 10, 4, pal.uzakB); }
      else if (bas < 0.4) { for (j = 0; j < 6; j++) K(c, x + j, ust - 6 + j, w - j * 2, 1, pal.uzakB); }
      K(c, x, ust, 1, 150 - ust, "#221e42"); // ay tarafı ince kenar
      for (j = ust + 4; j < 140; j += 4) for (i = x + 2; i < x + w - 2; i += 3) {
        var r = rng();
        if (r < 0.07) K(c, i, j, 1, 2, pal.uzakIsik[Math.floor(rng() * pal.uzakIsik.length)]);
        else if (r < 0.1) K(c, i, j, 1, 2, "#26234a");
      }
    }
    // Radyo kulesi (kafes)
    var ky = 30, kh = 120 - ky;
    for (j = 0; j < kh; j++) {
      var yar = Math.round(1 + j * 0.08);
      K(c, kule - yar, ky + j, 1, 1, "#2a2652"); K(c, kule + yar, ky + j, 1, 1, "#2a2652");
      if (j % 7 === 0) K(c, kule - yar, ky + j, yar * 2 + 1, 1, "#2a2652");
      if (j % 7 === 3) P.cizgi(c, kule - yar, ky + j, kule + yar, ky + j + 4, 1, "#24214a");
    }
    K(c, kule, ky - 8, 1, 8, "#2a2652");
    // Uzaktaki pus: alt kısım
    for (j = 0; j < 4; j++) damaSatir(c, 0, 132 + j * 4, en, Math.min(3, j + 1), "#2a2048");
    K(c, 0, 146, en, 4, "#2a2048");
    return { tuval: t.tuval, kule: kule, kuleY: ky - 9 };
  }

  // ---------------- Orta katman (paralaks 0.5) ----------------
  function ortaKatman(pal, rng, en) {
    var t = P.tuval(en, 150), c = t.ctx, x, w, i, j;
    for (x = -8; x < en; x += w + (rng() < 0.3 ? 4 + Math.floor(rng() * 10) : 0)) {
      w = 40 + Math.floor(rng() * 54);
      var ust = 14 + Math.floor(rng() * 42), renk = pal.orta[Math.floor(rng() * pal.orta.length)];
      K(c, x, ust, w, 150 - ust, renk);
      K(c, x, ust, w, 2, P.ton(renk, 1.25));     // korniş
      K(c, x + w - 2, ust + 2, 2, 148 - ust, P.ton(renk, 0.8));
      K(c, x, ust + 2, 1, 148 - ust, P.ton(renk, 1.15));
      // pencereler
      var sicak = P.ton("#f0c060", 0.95), soguk = "#7fb4d6", koyu = P.ton(renk, 0.7);
      for (j = ust + 7; j < 140; j += 9) for (i = x + 4; i < x + w - 6; i += 7) {
        var r = rng();
        if (r < 0.14) { K(c, i, j, 4, 5, sicak); K(c, i, j + 3, 4, 2, "#c08838"); if (rng() < 0.4) K(c, i + 1, j + 1, 1, 2, "#8a5a30"); }
        else if (r < 0.2) { K(c, i, j, 4, 5, soguk); K(c, i, j + 3, 4, 2, "#5a88a8"); }
        else K(c, i, j, 4, 5, koyu);
      }
      // çatı: su deposu ya da klima ve anten
      var cat = rng();
      if (cat < 0.45) {
        var dx = x + 6 + Math.floor(rng() * Math.max(1, w - 26)), dy = ust - 16;
        K(c, dx + 2, dy + 10, 1, 6, "#15132a"); K(c, dx + 11, dy + 10, 1, 6, "#15132a"); P.cizgi(c, dx + 2, dy + 11, dx + 11, dy + 15, 1, "#15132a");
        K(c, dx, dy, 14, 11, "#2e2638"); K(c, dx, dy, 1, 11, "#463a4e");
        for (i = 0; i < 3; i++) K(c, dx, dy + 2 + i * 3, 14, 1, "#241d2e");
        K(c, dx + 1, dy - 2, 12, 2, "#2e2638"); K(c, dx + 3, dy - 4, 8, 2, "#2e2638"); K(c, dx + 6, dy - 5, 2, 1, "#2e2638");
      } else if (cat < 0.75) {
        K(c, x + 5, ust - 5, 10, 5, P.ton(renk, 0.85)); K(c, x + 7, ust - 4, 6, 3, P.ton(renk, 0.65));
        K(c, x + w - 12, ust - 14, 1, 14, "#16142a"); K(c, x + w - 15, ust - 10, 7, 1, "#16142a");
      }
      // yangın merdiveni
      if (rng() < 0.45 && w > 50) {
        var fx = x + Math.floor(w * 0.3), fw = 22;
        for (j = ust + 16; j < 136; j += 18) {
          K(c, fx, j, fw, 1, "#100e1e"); K(c, fx, j - 4, fw, 1, "#100e1e");
          for (i = 0; i <= fw; i += 4) K(c, fx + i, j - 4, 1, 4, "#100e1e");
          if (j + 18 < 136) P.cizgi(c, fx + 3, j + 1, fx + fw - 4, j + 14, 1, "#100e1e");
        }
      }
    }
    return t.tuval;
  }

  // ---------------- Yakın katman yardımcıları ----------------
  function tuglaDuvar(c, rng, x, y0, w, y1, renk) {
    var harc = P.ton(renk, 0.55), tonlar = [renk, P.ton(renk, 0.86), P.ton(renk, 1.1), P.ton(renk, 0.94)], ust = P.ton(renk, 1.18);
    K(c, x, y0, w, y1 - y0, harc);
    for (var y = y0, r = 0; y < y1; y += 4, r++) {
      var off = (r % 2) * 4;
      for (var bx = x - off; bx < x + w; bx += 8) {
        var a = Math.max(x, bx), b = Math.min(x + w, bx + 7);
        if (b <= a) continue;
        var v = rng(), col = v < 0.55 ? tonlar[0] : v < 0.75 ? tonlar[3] : v < 0.9 ? tonlar[1] : tonlar[2];
        K(c, a, y, b - a, Math.min(3, y1 - y), col);
        if (v > 0.93) K(c, a, y, b - a, 1, ust);
      }
    }
  }
  function betonDuvar(c, rng, x, y0, w, y1, renk) {
    K(c, x, y0, w, y1 - y0, renk);
    var ek = P.ton(renk, 0.75), isik = P.ton(renk, 1.12), i, j;
    for (j = y0 + 22; j < y1; j += 22) { K(c, x, j, w, 1, ek); K(c, x, j + 1, w, 1, isik); }
    for (i = x + 26; i < x + w - 2; i += 26) K(c, i, y0, 1, y1 - y0, ek);
    for (i = 0; i < w / 10; i++) { // akıntı lekeleri
      var lx = x + Math.floor(rng() * w), ly = y0 + Math.floor(rng() * (y1 - y0 - 20));
      K(c, lx, ly, 1 + Math.floor(rng() * 2), 6 + Math.floor(rng() * 16), "rgba(10,8,20,0.18)");
    }
    for (i = 0; i < w * 2; i++) K(c, x + Math.floor(rng() * w), y0 + Math.floor(rng() * (y1 - y0)), 1, 1, rng() < 0.5 ? ek : isik);
  }
  // Gece karanlığı: cephenin üst kısmı daha koyu
  function geceGolgesi(c, x, y0, w, y1) {
    var adim = [0.32, 0.26, 0.2, 0.14, 0.08];
    var h = Math.max(1, Math.round((y1 - y0) / adim.length));
    for (var i = 0; i < adim.length; i++) K(c, x, y0 + i * h, w, h, "rgba(8,4,24," + adim[i] + ")");
  }

  function pencere(c, rng, x, y, w, h, kenar) {
    K(c, x - 1, y - 1, w + 2, h + 2, kenar);
    var r = rng();
    if (r < 0.22) { // sıcak ışık, perde
      K(c, x, y, w, h, "#f2c868"); K(c, x, y + h - 4, w, 4, "#d89a44");
      K(c, x, y, 2, h, "#b86a40"); K(c, x + w - 2, y, 2, h, "#b86a40");
      if (rng() < 0.4) { K(c, x + 3, y + h - 7, 3, 7, "#7a4a30"); K(c, x + 3, y + h - 9, 3, 2, "#7a4a30"); }
    } else if (r < 0.32) { // soğuk ışık (televizyon)
      K(c, x, y, w, h, "#4a7aa8"); K(c, x, y, w, 3, "#7ab4d8"); K(c, x + 2, y + 5, w - 4, 1, "#9ad0f0");
    } else { // karanlık, yansıma
      K(c, x, y, w, h, "#121428"); K(c, x + 1, y + h - 3, w - 2, 1, "#1c1e38");
      P.cizgi(c, x + w - 3, y + 1, x + w - 7, y + 6, 1, "#2a2e50");
    }
    K(c, x, y + Math.floor(h / 2), w, 1, kenar);
    K(c, x - 2, y + h + 1, w + 4, 1, "#7a7488"); K(c, x - 2, y + h + 2, w + 4, 1, "#2a2434");
  }

  function grafiti(c, rng, x, y, w, h) {
    var renk = ["#e8409c", "#34d4e8", "#9ee040", "#f0a228", "#8a62f0", "#f0e050"];
    var a = renk[Math.floor(rng() * renk.length)], b = renk[Math.floor(rng() * renk.length)];
    var n = 2 + Math.floor(rng() * 3), i, bx, by, rx, ry, top = [];
    for (i = 0; i < n; i++) {
      rx = 5 + Math.floor(rng() * 5); ry = 5 + Math.floor(rng() * 4);
      bx = x + 6 + Math.floor((i + 0.5) * (w - 12) / n); by = y + Math.floor(h / 2) + Math.floor(rng() * 5) - 2;
      top.push([bx, by, rx, ry]);
    }
    for (i = 0; i < n; i++) P.elips(c, top[i][0], top[i][1], top[i][2] + 2, top[i][3] + 2, "#0c0a12");
    for (i = 0; i < n; i++) P.elips(c, top[i][0], top[i][1], top[i][2], top[i][3], i % 2 ? b : a);
    for (i = 0; i < n; i++) {
      P.elips(c, top[i][0], top[i][1] + 2, top[i][2] - 1, top[i][3] - 3, P.ton(i % 2 ? b : a, 0.75));
      K(c, top[i][0] - 2, top[i][1] - top[i][3] + 2, 2, 1, "#ffffff");
      K(c, top[i][0] - 3, top[i][1] - top[i][3] + 3, 1, 1, "#ffffff");
      if (rng() < 0.6) K(c, top[i][0] + 1, top[i][1] + top[i][3], 1, 2 + Math.floor(rng() * 6), i % 2 ? b : a);
    }
    // karalama imza
    var px = x + 4, py = y + h - 6, renk3 = renk[Math.floor(rng() * renk.length)];
    for (i = 0; i < 8; i++) {
      var nx = px + 3 + Math.floor(rng() * 5), ny = y + 4 + Math.floor(rng() * (h - 8));
      P.cizgi(c, px, py, nx, ny, 1, renk3); px = nx; py = ny;
    }
  }

  function afis(c, rng, x, y) {
    var renk = ["#c84040", "#e0c040", "#40a0c0", "#d0d0c0", "#a050c0"][Math.floor(rng() * 5)];
    K(c, x, y, 12, 16, renk); K(c, x + 2, y + 2, 8, 6, P.ton(renk, 0.5));
    K(c, x + 2, y + 10, 8, 1, "#201828"); K(c, x + 2, y + 12, 6, 1, "#201828");
    K(c, x + 9, y + 13, 3, 3, "rgba(0,0,0,0.35)"); // yırtık köşe
    K(c, x, y, 12, 16, "rgba(10,6,30,0.25)");
  }

  function kapi(c, x, y, w, h, renk) {
    K(c, x - 2, y - 2, w + 4, h + 2, "#2a2434");
    K(c, x, y, w, h, renk); K(c, x + 2, y + 2, w - 4, 7, "#3a5a78"); K(c, x + 2, y + 2, w - 4, 1, "#6a8aa8");
    K(c, x + 2, y + 12, w - 4, 1, P.ton(renk, 0.7)); K(c, x + 2, y + 20, w - 4, 1, P.ton(renk, 0.7));
    K(c, x + w - 4, y + Math.floor(h / 2), 2, 2, "#c8b070");
    K(c, x - 4, y + h, w + 8, 2, "#5a5666");
  }

  // ---------------- Neon tabelalar (açık / kapalı iki küçük tuval) ----------------
  function neonYap(metin, renk, dikey) {
    var m = 6, bw, bh;
    if (dikey) { bw = 13; bh = metin.length * 9 + 5; } else { bw = P.genislik(metin, 1) + 10; bh = 13; }
    var tw = bw + m * 2, th = bh + m * 2, acik = P.tuval(tw, th), kapali = P.tuval(tw, th);
    function yaz(c, yan) {
      var cekirdek = yan ? P.ton(renk, 1.55) : "#3a3044", kenar = yan ? renk : "#2a2232";
      if (yan) {
        c.fillStyle = "rgba(255,255,255,0)";
        var rr = parseInt(renk.slice(1, 3), 16) + "," + parseInt(renk.slice(3, 5), 16) + "," + parseInt(renk.slice(5, 7), 16);
        K(c, 0 + 2, 0, tw - 4, th, rgba(rr, 0.07)); K(c, 0, 2, tw, th - 4, rgba(rr, 0.07));
        K(c, m - 3, m - 3, bw + 6, bh + 6, rgba(rr, 0.12));
      }
      K(c, m, m, bw, bh, "#120e1e"); K(c, m, m, bw, 1, "#2a2438"); K(c, m, m + bh - 1, bw, 1, "#0a0812");
      // çerçeve tüpü
      var cer = yan ? P.ton(renk, 0.8) : "#2e2638";
      K(c, m + 1, m + 1, bw - 2, 1, cer); K(c, m + 1, m + bh - 2, bw - 2, 1, cer);
      K(c, m + 1, m + 1, 1, bh - 2, cer); K(c, m + bw - 2, m + 1, 1, bh - 2, cer);
      if (dikey) {
        for (var i = 0; i < metin.length; i++) P.yazi(c, metin[i], m + 4, m + 3 + i * 9, cekirdek, { kenar: kenar });
      } else P.yazi(c, metin, m + 5, m + 3, cekirdek, { kenar: kenar });
      // kapalıyken bile bozuk bir harf hafif yanar gibi görünmesin: düz
    }
    yaz(acik.ctx, true); yaz(kapali.ctx, false);
    return { acik: acik.tuval, kapali: kapali.tuval, w: tw, h: th, m: m };
  }

  // ---------------- Yakın katman (paralaks 1) ----------------
  function yakinKatman(pal, rng, en, no) {
    var t = P.tuval(en, H), c = t.ctx, i, j, x;
    var arenaX = en - ARENA;
    var neonlar = [], lambalar = [], dukkanIsik = [];
    var plan = [
      { d: "tugla", z: "kepenk" }, { d: "beton", z: "dukkan", neon: "24H", soguk: true }, { ara: true },
      { d: "tugla", z: "bar", neon: "BAR" }, { d: "beton", z: "kepenk", cop: true }, { d: "tugla", z: "dukkan", neon: "NOODLES" },
      { d: "tugla", z: "kapi", otel: true, araba: true }, { d: "beton", z: "kepenk" }, { ara: true },
      { d: "tugla", z: "dukkan", neon: "PAWN" }, { d: "beton", z: "kapi", cop: true }, { d: "tugla", z: "kepenk" },
      { d: "beton", z: "bar", neon: "BAR" }, { ara: true }, { d: "tugla", z: "dukkan", neon: "NOODLES" }
    ];
    var araba = null, cop = [];
    var pi = 0;
    for (x = 0; x < arenaX; pi++) {
      var s = plan[pi % plan.length];
      var w = s.ara ? 14 + Math.floor(rng() * 10) : 110 + Math.floor(rng() * 120);
      if (arenaX - (x + w) < 60) w = arenaX - x;      // son parça arenaya kadar uzar
      if (s.ara) {
        // binalar arası dar geçit: derin gölge
        K(c, x, 44, w, KALDIRIM - 44, "#0b0916"); K(c, x, 44, 2, KALDIRIM - 44, "#15122a");
        for (j = 60; j < KALDIRIM; j += 14) K(c, x + 2, j, w - 4, 1, "#12101f");
        K(c, x + 3, 118, 6, 22, "#181428"); // dipte çöp kutusu gölgesi
        x += w; continue;
      }
      var renk = s.d === "tugla" ? pal.tugla[Math.floor(rng() * pal.tugla.length)] : pal.beton[Math.floor(rng() * pal.beton.length)];
      var ust = 16 + Math.floor(rng() * 36);
      if (s.d === "tugla") tuglaDuvar(c, rng, x, ust, w, KALDIRIM, renk); else betonDuvar(c, rng, x, ust, w, KALDIRIM, renk);
      // korniş ve çatı süsü
      K(c, x - 1, ust - 3, w + 2, 3, P.ton(renk, 1.25)); K(c, x - 1, ust, w + 2, 1, P.ton(renk, 0.6));
      if (rng() < 0.5) { K(c, x + 8, ust - 8, 12, 5, "#3a3848"); K(c, x + 10, ust - 7, 8, 3, "#2a2836"); }
      K(c, x, ust, 1, KALDIRIM - ust, P.ton(renk, 1.15)); K(c, x + w - 1, ust, 1, KALDIRIM - ust, P.ton(renk, 0.7));
      // üst kat pencereleri
      var kenar = P.ton(renk, 0.5), pw = 10, ph = 14, aralik = 20;
      var say = Math.max(1, Math.floor((w - 12) / aralik)), bas = x + Math.floor((w - (say * aralik - (aralik - pw))) / 2);
      for (j = ust + 10; j + ph <= 76; j += 22) for (i = 0; i < say; i++) pencere(c, rng, bas + i * aralik, j, pw, ph, kenar);
      // yangın merdiveni (tuğla binalarda)
      if (s.d === "tugla" && w > 120 && rng() < 0.6) {
        var fx = bas + aralik - 4, fw = aralik * 2 + 8;
        for (j = ust + 26; j < 84; j += 22) {
          K(c, fx, j, fw, 2, "#14121c"); K(c, fx, j - 6, fw, 1, "#14121c"); K(c, fx, j, fw, 1, "#4a4656");
          for (i = 0; i <= fw; i += 5) K(c, fx + i, j - 6, 1, 6, "#14121c");
          if (j + 22 < 84) P.cizgi(c, fx + 4, j + 2, fx + fw - 6, j + 20, 1, "#14121c");
        }
        K(c, fx + fw - 8, j - 22 + 2, 1, 14, "#14121c"); K(c, fx + fw - 4, j - 22 + 2, 1, 14, "#14121c");
      }
      // zemin kat
      K(c, x, 92, w, 2, P.ton(renk, 1.2)); K(c, x, 94, w, 1, "#18141f");
      if (s.z === "dukkan") {
        var cx0 = x + 8, cw = w - 40;
        // tente
        for (i = 0; i < cw + 8; i += 6) K(c, cx0 - 4 + i, 96, 3, 7, i % 12 ? "#b83040" : "#e8dcc8");
        K(c, cx0 - 4, 96, cw + 8, 1, "#3a1820"); for (i = 0; i < cw + 8; i += 3) K(c, cx0 - 4 + i, 103, 2, 1, "#8a2030");
        // vitrin
        var ic = s.soguk ? "#a8dcd8" : "#e0a858", ic2 = s.soguk ? "#78b8b8" : "#b87838";
        K(c, cx0 - 2, 105, cw + 4, 33, "#1a1622");
        K(c, cx0, 107, cw, 29, ic); K(c, cx0, 124, cw, 12, ic2);
        for (j = 112; j < 134; j += 8) { // raflar ve ürünler
          K(c, cx0 + 2, j + 5, cw - 4, 1, "#5a3a2a");
          for (i = cx0 + 3; i < cx0 + cw - 4; i += 3) if (rng() < 0.7) K(c, i, j + 2, 2, 3, ["#c83838", "#3870c8", "#e8e0c0", "#48a048", "#e8a028"][Math.floor(rng() * 5)]);
        }
        if (rng() < 0.6) { K(c, cx0 + cw - 18, 116, 6, 20, "#3a2a2a"); K(c, cx0 + cw - 17, 112, 4, 4, "#3a2a2a"); } // tezgâhtar silueti
        P.cizgi(c, cx0 + 4, 134, cx0 + 14, 108, 1, "rgba(255,255,255,0.35)"); P.cizgi(c, cx0 + 9, 134, cx0 + 19, 108, 1, "rgba(255,255,255,0.18)");
        for (i = 0; i < cw; i += 30) K(c, cx0 + i, 107, 1, 29, "#1a1622");
        kapi(c, x + w - 26, 108, 16, 32, "#2a3440");
        K(c, x + w - 24, 110, 12, 14, ic);
        dukkanIsik.push([cx0, cw, s.soguk]);
      } else if (s.z === "kepenk") {
        var kw = w - 16, kx = x + 8;
        K(c, kx - 2, 97, kw + 4, 6, "#3a3c48"); K(c, kx - 2, 97, kw + 4, 1, "#6a6c78");
        for (j = 103; j < KALDIRIM; j += 2) K(c, kx, j, kw, 2, j % 4 ? "#4c5060" : "#5e6272");
        for (j = 103; j < KALDIRIM; j += 2) K(c, kx, j + 1, kw, 1, "#3e4250");
        K(c, kx + Math.floor(kw / 2) - 3, KALDIRIM - 3, 6, 2, "#2a2c36");
        for (i = 0; i < 80; i++) K(c, kx + Math.floor(rng() * kw), 103 + Math.floor(rng() * 37), 1 + Math.floor(rng() * 2), 1, "#6a4a3a"); // pas
        grafiti(c, rng, kx + 4, 108, Math.min(kw - 8, 70), 28);
        if (kw > 100) grafiti(c, rng, kx + 80, 110, kw - 86, 26);
        if (rng() < 0.5) P.yazi(c, ["ZOK", "KRX", "VEX", "J7"][Math.floor(rng() * 4)], kx + kw - 22, 104, "#f0f0f0", { kenar: "#101018" });
      } else if (s.z === "bar") {
        K(c, x + 6, 96, w - 12, 44, "#1c1420"); K(c, x + 6, 96, w - 12, 1, "#3a2834");
        for (i = x + 12; i < x + w - 40; i += 26) { // yuvarlak pencereler, kırmızı loş ışık
          P.elips(c, i + 8, 116, 8, 8, "#0e0a10"); P.elips(c, i + 8, 116, 6, 6, "#8a2a30"); P.elips(c, i + 7, 118, 4, 3, "#c84a3a");
          K(c, i + 2, 116, 12, 1, "#0e0a10"); K(c, i + 8, 110, 1, 12, "#0e0a10");
        }
        kapi(c, x + w - 32, 108, 18, 32, "#3a1c24");
        K(c, x + w - 26, 103, 6, 3, "#ff5040"); K(c, x + w - 27, 106, 8, 1, "rgba(255,80,60,0.5)");
        afis(c, rng, x + w - 52, 112);
      } else { // kapi: apartman girişi, parmaklıklı pencere, afişler
        var kx2 = x + Math.floor(w / 2) - 10;
        K(c, kx2 - 6, 96, 32, 4, P.ton(renk, 1.3)); // giriş saçağı
        kapi(c, kx2, 106, 20, 34, "#2c2a3a");
        K(c, kx2 + 6, 100, 8, 4, "#f0d080"); // kapı lambası
        for (i = x + 10; i < kx2 - 24; i += 26) {
          K(c, i - 1, 105, 20, 18, kenar); K(c, i, 106, 18, 16, "#141628");
          for (j = 0; j < 18; j += 4) K(c, i + j, 104, 1, 20, "#5a5868");
        }
        afis(c, rng, kx2 + 30, 110); if (rng() < 0.7) afis(c, rng, kx2 + 44, 108);
      }
      // kaide
      K(c, x, KALDIRIM - 3, w, 3, P.ton(renk, 0.6));
      // tabelalar
      if (s.neon) {
        var rn = s.neon === "24H" ? pal.neon[1] : s.neon === "BAR" ? pal.neon[0] : s.neon === "PAWN" ? pal.neon[2] : pal.neon[3];
        var nt = neonYap(s.neon, rn, false), nx = x + Math.floor(w / 2 - nt.w / 2), ny = 80 - nt.m;
        K(c, nx + nt.m + 3, ny + nt.m - 3, 1, 3, "#14121c"); K(c, nx + nt.w - nt.m - 4, ny + nt.m - 3, 1, 3, "#14121c");
        neonlar.push({ t: nt, x: nx, y: ny, titrek: neonlar.length % 2 === 1, faz: rng(), hiz: 0.18 + rng() * 0.12 });
      }
      if (s.otel) {
        var ot = neonYap("HOTEL", pal.neon[4], true), ox = x + w - 30 - ot.m, oy = 30 - ot.m;
        K(c, x + w - 34, 36, 8, 2, "#14121c"); K(c, x + w - 34, 70, 8, 2, "#14121c");
        neonlar.push({ t: ot, x: ox, y: oy, titrek: true, faz: rng(), hiz: 0.23 });
      }
      geceGolgesi(c, x, ust - 3, w, 96);
      if (s.araba && !araba) araba = x + Math.floor(w * 0.25);
      if (s.cop) cop.push(x + 20 + Math.floor(rng() * (w - 60)));
      x += w;
    }

    // ---- Patron sokağı: köşe binası, tuğla duvar, COBRA yazısı, tel örgü ----
    var ax = arenaX;
    betonDuvar(c, rng, ax, 14, 26, KALDIRIM, "#34364a");
    K(c, ax + 25, 14, 1, KALDIRIM - 14, "#1a1828"); K(c, ax - 1, 11, 28, 3, "#4a4c60");
    for (j = 30; j < 130; j += 22) { K(c, ax + 6, j, 14, 12, "#0e0e1c"); K(c, ax + 6, j + 12, 14, 1, "#5a5a6a"); }
    geceGolgesi(c, ax, 11, 26, 96);
    var dx0 = ax + 26, dw = en - dx0, duvarUst = 30;
    tuglaDuvar(c, rng, dx0, duvarUst, dw, KALDIRIM, "#47252c");
    for (i = dx0; i < en; i += 4) { // kırık üst kenar
      var oy2 = Math.floor(rng() * 4);
      K(c, i, duvarUst - 1 - oy2 + 1, 4, oy2, "#47252c");
    }
    K(c, dx0, duvarUst, dw, 1, "#6a3a40");
    // dev yılan imzası (kıvrılmış, başı kalkık)
    var cx = dx0 + Math.floor(dw / 2) - 6, cy = 70, nokta = [], a0 = -Math.PI / 2;
    for (i = 0; i <= 90; i++) {
      var tt = i / 90, aci = a0 + tt * Math.PI * 3.4, yr = 5 + tt * 21;
      nokta.push([cx + Math.cos(aci) * yr * 1.35, cy + Math.sin(aci) * yr * 0.85, 2 + tt * 2.5]);
    }
    var son = nokta[nokta.length - 1], bx = cx + 44, by = 40;
    for (i = 1; i <= 24; i++) { var u = i / 24; nokta.push([son[0] + (bx - son[0]) * u + Math.sin(u * 3.1) * 6, son[1] + (by - son[1]) * u, 4.5 + u * 0.5]); }
    for (i = 0; i < nokta.length; i++) P.elips(c, Math.round(nokta[i][0]), Math.round(nokta[i][1]), Math.round(nokta[i][2]) + 2, Math.round(nokta[i][2]) + 2, "#0a0a10");
    for (i = 0; i < nokta.length; i++) P.elips(c, Math.round(nokta[i][0]), Math.round(nokta[i][1]), Math.round(nokta[i][2]), Math.round(nokta[i][2]), "#2fae54");
    for (i = 0; i < nokta.length; i += 4) K(c, Math.round(nokta[i][0]) - 1, Math.round(nokta[i][1]) - 1, 2, 2, "#8ff07a");
    for (i = 2; i < nokta.length; i += 4) K(c, Math.round(nokta[i][0]), Math.round(nokta[i][1]) + 1, 2, 1, "#1a6a34");
    // başlık (kobra yelesi) ve baş
    P.elips(c, bx, by + 4, 12, 9, "#0a0a10"); P.elips(c, bx, by + 4, 10, 7, "#2fae54"); P.elips(c, bx, by + 5, 5, 5, "#e8d050");
    P.elips(c, bx, by - 5, 8, 6, "#0a0a10"); P.elips(c, bx, by - 5, 6, 4, "#3fc864");
    K(c, bx - 4, by - 7, 2, 2, "#ff2a2a"); K(c, bx + 2, by - 7, 2, 2, "#ff2a2a"); K(c, bx - 4, by - 7, 1, 1, "#ffffff"); K(c, bx + 2, by - 7, 1, 1, "#ffffff");
    K(c, bx - 2, by - 2, 4, 1, "#0a0a10");
    P.cizgi(c, bx, by - 1, bx, by + 1, 1, "#ff3030"); // dil (aşağı sarkar)
    K(c, bx, by - 11, 1, 3, "#ff3030"); K(c, bx - 1, by - 13, 1, 2, "#ff3030"); K(c, bx + 1, by - 13, 1, 2, "#ff3030");
    // COBRA yazısı: sprey, damlalar
    var yaziY = 100, renkFn = function (r) { return ["#ff4fd0", "#ff4fd0", "#ff6ab0", "#ff8a8a", "#ffaa60", "#ffc840", "#ffe040"][r]; };
    var yw = P.genislik("COBRA", 3);
    P.yazi(c, "COBRA", cx + 10, yaziY, renkFn, { olcek: 3, hiza: "orta", golge: "#200814", kenar: "#0a0a10" });
    for (i = 0; i < 9; i++) { var ddx = cx + 10 - yw / 2 + Math.floor(rng() * yw); K(c, ddx, yaziY + 21, 1, 2 + Math.floor(rng() * 7), "#ffb040"); }
    for (i = 0; i < 160; i++) { // sprey tozu
      var sa = rng() * Math.PI * 2, sr = 28 + rng() * 30;
      K(c, Math.round(cx + Math.cos(sa) * sr * 1.5), Math.round(cy + 14 + Math.sin(sa) * sr * 0.7), 1, 1, rng() < 0.5 ? "rgba(47,174,84,0.5)" : "rgba(255,79,208,0.4)");
    }
    geceGolgesi(c, dx0, duvarUst, dw, 100);
    // tel örgü (çapraz göz), direkler, dikenli tel
    var cx1 = dx0 + 4, cy0 = 60, cy1 = 142;
    c.fillStyle = "rgba(150,150,180,0.55)";
    for (j = cy0; j < cy1; j++) for (i = cx1; i < en; i++) if ((i + j) % 6 === 0 || (i - j + 6000) % 6 === 0) c.fillRect(i, j, 1, 1);
    c.fillStyle = "rgba(210,210,235,0.6)";
    for (j = cy0; j < cy1; j += 3) for (i = cx1; i < en; i++) if ((i + j) % 6 === 0 && (i - j + 6000) % 6 === 0) c.fillRect(i, j, 1, 1);
    for (i = cx1; i < en; i += 56) { K(c, i, cy0 - 4, 3, cy1 - cy0 + 4, "#6e6e80"); K(c, i, cy0 - 4, 1, cy1 - cy0 + 4, "#a0a0b4"); }
    K(c, cx1, cy0, en - cx1, 2, "#7a7a8c"); K(c, cx1, cy1 - 2, en - cx1, 1, "#5a5a6c");
    for (i = cx1; i < en - 4; i += 4) P.cizgi(c, i, cy0 - 3 + (i % 8 ? 0 : 2), i + 4, cy0 - 3 + (i % 8 ? 2 : 0), 1, "#58586a");
    // varil konumları (alev ciz içinde)
    var variller = [ax + 92, en - 74];

    // ---- Kaldırım ve bordür ----
    K(c, 0, KALDIRIM, en, BORDUR - KALDIRIM, pal.kaldirim);
    K(c, 0, KALDIRIM, en, 1, "#2a2636");
    for (i = 0; i < en; i += 18) K(c, i, KALDIRIM + 1, 1, BORDUR - KALDIRIM - 1, "#2e2a3a");
    K(c, 0, KALDIRIM + 4, en, 1, "#332f40");
    for (i = 0; i < en * 0.3; i++) K(c, Math.floor(rng() * en), KALDIRIM + 1 + Math.floor(rng() * 7), 1, 1, rng() < 0.5 ? "#443f52" : "#2f2b3c");
    K(c, 0, BORDUR, en, 1, pal.bordur); K(c, 0, BORDUR + 1, en, 2, "#4a4658"); K(c, 0, BORDUR + 3, en, 1, "#15131e");
    // ---- Asfalt ----
    K(c, 0, YOL, en, H - YOL, pal.asfalt);
    K(c, 0, YOL, en, 4, "#1a1826");
    damaSatir(c, 0, YOL + 4, en, 2, "#1a1826");
    for (i = 0; i < en * 2.2; i++) {
      var ry2 = YOL + 4 + Math.floor(rng() * (H - YOL - 4)), r2 = rng();
      K(c, Math.floor(rng() * en), ry2, r2 < 0.2 ? 2 : 1, 1, r2 < 0.55 ? "#2b2938" : r2 < 0.9 ? "#1c1a28" : "#3a3848");
    }
    var gecit = Math.floor(en * 0.36);
    // şerit çizgileri
    for (i = 10; i < arenaX - 30; i += 42) {
      if (i > gecit - 50 && i < gecit + 70) continue;
      K(c, i, 183, 20, 2, "#8a846c"); K(c, i, 185, 20, 1, "#5a5648");
      for (j = 0; j < 4; j++) K(c, i + Math.floor(rng() * 20), 183 + Math.floor(rng() * 2), 1 + Math.floor(rng() * 2), 1, pal.asfalt);
    }
    // yaya geçidi
    for (j = YOL + 3; j < H - 2; j += 7) {
      var kay = Math.round((j - YOL) * 0.35);
      K(c, gecit + kay, j, 46, 4, "#8e8a96"); K(c, gecit + kay, j + 3, 46, 1, "#6a6672");
      for (i = 0; i < 14; i++) K(c, gecit + kay + Math.floor(rng() * 46), j + Math.floor(rng() * 4), 2, 1, "#4a4656");
    }
    // rögar kapakları
    var rogar = [Math.floor(en * 0.12), Math.floor(en * 0.55), Math.floor(en * 0.8)];
    for (i = 0; i < rogar.length; i++) {
      var rx0 = rogar[i], ry0 = 198;
      P.elips(c, rx0, ry0, 13, 4, "#121019"); P.elips(c, rx0, ry0, 11, 3, "#3a3644");
      for (j = -8; j <= 8; j += 4) K(c, rx0 + j, ry0 - 2, 1, 5, "#26222e");
      K(c, rx0 - 9, ry0, 18, 1, "#26222e"); K(c, rx0 - 6, ry0 - 3, 12, 1, "#4e4a5a");
    }
    // çatlaklar
    for (i = 0; i < en / 90; i++) {
      var kx3 = Math.floor(rng() * en), ky3 = 160 + Math.floor(rng() * 50);
      for (j = 0; j < 6; j++) {
        var kx4 = kx3 + 2 + Math.floor(rng() * 6), ky4 = ky3 + Math.floor(rng() * 5) - 2;
        if (ky4 < YOL + 2 || ky4 > H - 1) break;
        P.cizgi(c, kx3, ky3, kx4, ky4, 1, "#121019"); kx3 = kx4; ky3 = ky4;
      }
    }
    // yağ lekeleri
    for (i = 0; i < en / 300; i++) {
      var lx = 40 + Math.floor(rng() * (en - 80)), ly = 170 + Math.floor(rng() * 36);
      P.elips(c, lx, ly, 9 + Math.floor(rng() * 6), 2, "#16141e"); K(c, lx - 3, ly, 3, 1, "#4a2a5a"); K(c, lx, ly, 3, 1, "#2a4a5a");
    }
    // yağmur ızgarası (bordürde)
    for (i = 300; i < en - 40; i += 690) {
      K(c, i, BORDUR + 1, 18, 3, "#0a0910");
      for (j = 1; j < 18; j += 3) K(c, i + j, BORDUR + 1, 1, 3, "#3a3646");
    }
    // patron sokağı zemini biraz daha karanlık ve dağınık
    K(c, arenaX, YOL, ARENA, H - YOL, "rgba(6,4,14,0.22)");
    for (i = 0; i < 30; i++) K(c, arenaX + Math.floor(rng() * ARENA), YOL + 6 + Math.floor(rng() * 56), 2 + Math.floor(rng() * 3), 1, rng() < 0.5 ? "#4a4458" : "#3a2e2a");

    // ---- Dükkân ışığı kaldırıma vurur ----
    for (i = 0; i < dukkanIsik.length; i++) {
      var d = dukkanIsik[i], ir = d[2] ? "170,230,230" : "255,190,110";
      K(c, d[0], KALDIRIM, d[1], BORDUR - KALDIRIM, rgba(ir, 0.13));
      K(c, d[0] + 4, BORDUR, d[1] - 8, 4, rgba(ir, 0.08)); K(c, d[0] + 8, YOL, d[1] - 16, 5, rgba(ir, 0.05));
    }

    // ---- Su birikintileri (yansımalı) ----
    function birikinti(px, py, rx, lamba) {
      P.elips(c, px, py, rx + 1, 4, "#14141f"); P.elips(c, px, py, rx, 3, "#1a2440");
      K(c, px - rx + 4, py - 1, rx - 2, 1, "#34446e"); K(c, px - 2, py + 1, rx - 4, 1, "#2a385c");
      if (lamba) { K(c, px - 3, py - 2, 3, 1, "#d08a40"); K(c, px - 2, py, 4, 1, "#a8703a"); K(c, px - 1, py + 2, 2, 1, "#805030"); }
      K(c, px + rx - 8, py - 1, 3, 1, "#5a6a9a");
    }

    // ---- Sokak lambaları ve ışık havuzları ----
    for (x = 130; x < arenaX + 40; x += 260) {
      var lx2 = x, lr = pal.lamba;
      // cepheye düşen koni
      for (j = 66; j < KALDIRIM; j += 2) { var yar2 = Math.round((j - 62) * 0.42); K(c, lx2 + 12 - yar2, j, yar2 * 2, 2, rgba(lr, 0.045)); }
      havuz(c, lx2 + 12, 152, 52, 11, rgba(lr, 0.07)); havuz(c, lx2 + 12, 151, 36, 7, rgba(lr, 0.08)); havuz(c, lx2 + 12, 147, 22, 3, rgba(lr, 0.1));
      // direk
      K(c, lx2 - 2, 142, 7, 5, "#2a2a36"); K(c, lx2 - 1, 140, 5, 2, "#3a3a48");
      K(c, lx2, 62, 3, 80, "#353646"); K(c, lx2, 62, 1, 80, "#5a5c70");
      K(c, lx2 + 1, 60, 9, 2, "#353646"); K(c, lx2 + 9, 59, 9, 3, "#2a2a36"); K(c, lx2 + 8, 62, 11, 2, "#ffe2a0"); K(c, lx2 + 10, 64, 7, 1, "#ffb860");
      K(c, lx2 + 1, 100, 3, 6, "#2e3a4a"); // levha kutusu
      lambalar.push(lx2);
      if (rng() < 0.7) birikinti(lx2 + 30 + Math.floor(rng() * 30), 168 + Math.floor(rng() * 24), 16 + Math.floor(rng() * 8), true);
    }
    for (i = 0; i < en / 500; i++) birikinti(60 + Math.floor(rng() * (en - 120)), 190 + Math.floor(rng() * 18), 12 + Math.floor(rng() * 10), false);

    // ---- Eşyalar: çöp torbaları, kutular, konteyner, araba ----
    function torba(px, py) {
      P.elips(c, px, py, 6, 5, "#0c0e10"); P.elips(c, px, py, 5, 4, "#1e2a24"); K(c, px - 2, py - 3, 2, 1, "#3e5a4a"); K(c, px, py - 6, 1, 2, "#1e2a24");
    }
    function kutu(px, py, w2, h2) {
      K(c, px, py, w2, h2, "#6a4a30"); K(c, px, py, w2, 1, "#8a6a44"); K(c, px + Math.floor(w2 / 2) - 1, py, 2, h2, "#a08a5a");
      K(c, px + w2 - 1, py, 1, h2, "#4a3020");
    }
    for (i = 0; i < en / 180; i++) {
      var tx = 30 + Math.floor(rng() * (arenaX - 60)), r3 = rng();
      if (r3 < 0.5) { torba(tx, 142); torba(tx + 8, 143); if (rng() < 0.5) torba(tx + 4, 138); }
      else kutu(tx, 132, 12 + Math.floor(rng() * 6), 10), kutu(tx + 3, 124, 10, 8);
    }
    for (i = 0; i < cop.length; i++) { // konteyner
      var kx5 = cop[i], ky5 = 120;
      K(c, kx5, ky5 + 4, 36, 20, "#2c4a38"); K(c, kx5, ky5 + 4, 36, 1, "#4a6e56");
      for (j = 6; j < 34; j += 6) K(c, kx5 + j, ky5 + 6, 1, 17, "#203628");
      P.cizgi(c, kx5 - 1, ky5 + 3, kx5 + 37, ky5, 2, "#1e3226"); K(c, kx5 + 8, ky5 + 2, 10, 2, "#1e3226");
      K(c, kx5 + 3, ky5 + 24, 4, 3, "#121212"); K(c, kx5 + 29, ky5 + 24, 4, 3, "#121212");
      torba(kx5 + 42, 142); kutu(kx5 - 14, 134, 12, 10);
      P.yazi(c, "J7", kx5 + 12, ky5 + 10, "#e8409c", { kenar: "#0c0a12" });
    }
    if (araba !== null) { // park etmiş eski araba (tekerlek alt kenarı y 150)
      var ca = araba, cb = 128;
      K(c, ca + 4, 149, 58, 2, "rgba(0,0,0,0.35)");
      K(c, ca + 2, cb + 6, 62, 12, "#2a4658"); K(c, ca, cb + 9, 66, 8, "#2a4658"); K(c, ca + 14, cb - 4, 34, 10, "#2a4658");
      K(c, ca + 17, cb - 2, 13, 8, "#1a2232"); K(c, ca + 32, cb - 2, 13, 8, "#1a2232"); K(c, ca + 18, cb - 2, 4, 1, "#5a7a9a");
      K(c, ca + 14, cb - 4, 34, 1, "#4a6e86"); K(c, ca + 2, cb + 6, 62, 1, "#4a6e86"); K(c, ca, cb + 12, 66, 1, "#1a2c3a");
      K(c, ca + 31, cb + 7, 1, 10, "#1a2c3a"); K(c, ca + 22, cb + 9, 4, 1, "#8aa0b0");
      K(c, ca + 63, cb + 9, 3, 3, "#ffe8a0"); K(c, ca, cb + 9, 2, 3, "#c02828");
      for (j = 0; j < 2; j++) { var tx2 = ca + 14 + j * 38; P.elips(c, tx2, cb + 17, 6, 5, "#0c0c10"); P.elips(c, tx2, cb + 17, 3, 2, "#5a5a66"); }
    }
    // patron sokağı varilleri
    for (i = 0; i < variller.length; i++) {
      var vx = variller[i];
      havuz(c, vx + 8, 146, 20, 4, "rgba(255,120,40,0.08)");
      K(c, vx, 124, 16, 22, "#5a3424"); K(c, vx, 124, 2, 22, "#7a4a30"); K(c, vx + 13, 124, 3, 22, "#3a2018");
      K(c, vx, 130, 16, 1, "#2e1a14"); K(c, vx, 139, 16, 1, "#2e1a14"); K(c, vx - 1, 123, 18, 2, "#3a2a24");
      for (j = 0; j < 10; j++) K(c, vx + Math.floor(rng() * 16), 125 + Math.floor(rng() * 20), 1, 1, "#8a5a30");
      K(c, vx + 1, 122, 14, 1, "#1a0e0a");
    }
    torba(arenaX + 150, 142); torba(arenaX + 158, 143); kutu(en - 120, 132, 14, 12); torba(en - 30, 142);

    return { tuval: t.tuval, neonlar: neonlar, variller: variller };
  }

  // ---------------- Canlı parçalar ----------------
  function karma(n) { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; }

  function neonAcik(s, i, z) {
    if (!s.titrek) return true;
    var faz = (z * s.hiz + s.faz) % 1;
    if (faz < 0.86) return true;
    return karma(Math.floor(z * 22) + i * 131) > 0.45;
  }

  function alev(ctx, x, y, z, tohum) {
    var g = 0.09 + 0.035 * Math.sin(z * 11 + tohum) + 0.02 * Math.sin(z * 27 + tohum * 2);
    P.elips(ctx, x, y - 4, 30, 20, "rgba(255,110,40," + g.toFixed(3) + ")");
    P.elips(ctx, x, y - 2, 14, 9, "rgba(255,150,60," + (g + 0.04).toFixed(3) + ")");
    for (var i = -8; i <= 8; i++) {
      var a = Math.abs(i);
      var h = 17 - a * 1.6 + 3.5 * Math.sin(z * 14 + i * 1.7 + tohum) + 2.5 * Math.sin(z * 23 + i * 0.9 + tohum * 3);
      h = Math.max(1, Math.round(h));
      ctx.fillStyle = "#c8301a"; ctx.fillRect(x + i, y - h, 1, h);
      if (a <= 5) { var h2 = Math.max(1, Math.round(h * 0.72)); ctx.fillStyle = "#ff8a24"; ctx.fillRect(x + i, y - h2, 1, h2); }
      if (a <= 2) { var h3 = Math.max(1, Math.round(h * 0.42)); ctx.fillStyle = "#ffe066"; ctx.fillRect(x + i, y - h3, 1, h3); }
    }
    // kıvılcımlar
    ctx.fillStyle = "#ffc040";
    for (var k = 0; k < 4; k++) {
      var p = (z * 0.9 + k * 0.27 + tohum * 0.13) % 1;
      ctx.fillRect(Math.round(x + Math.sin(z * 3 + k * 2 + tohum) * 5 + (k - 1.5) * 2), Math.round(y - 12 - p * 26), 1, 1);
    }
  }

  // Başka dosyalar sahne kaydeder: Arka.SAHNE[ad] = function (uzunluk) { return { ciz: function (ctx, kamX, zaman, sx, sy, durum) {} } }
  var SAHNE = {};
  function olustur(no, uzunluk) {
    if (typeof no === "string" && no !== "sokak") { if (SAHNE[no]) return SAHNE[no](uzunluk || 2560); no = 1; }
    if (no === "sokak") no = 1;
    no = no || 1;
    uzunluk = Math.max(W + ARENA, Math.round(uzunluk || 2560));
    var pal = paletAl(no), rng = P.rastgele(1984 + no * 7919);
    var gok = gokyuzu(pal, rng);
    var enU = Math.ceil((uzunluk - W) * 0.2) + W + 2, enO = Math.ceil((uzunluk - W) * 0.5) + W + 2;
    var uzak = uzakKatman(pal, rng, enU);
    var orta = ortaKatman(pal, rng, enO);
    var yakin = yakinKatman(pal, rng, uzunluk, no);
    var son = uzunluk - W;

    return {
      uzunluk: uzunluk,
      ciz: function (ctx, kamX, zaman, sx, sy) {
        sx = Math.round(sx || 0); sy = Math.round(sy || 0); zaman = zaman || 0;
        kamX = Math.max(0, Math.min(son, kamX || 0));
        var i;
        ctx.drawImage(gok.tuval, 0, 0);
        for (i = 0; i < gok.yildiz.length; i++) { // göz kırpan yıldızlar
          if (Math.sin(zaman * (1.3 + i * 0.17) + i * 2.1) > 0.7) { ctx.fillStyle = "#ffffff"; ctx.fillRect(gok.yildiz[i][0], gok.yildiz[i][1], 1, 1); }
        }
        var fx = Math.round(kamX * 0.2);
        ctx.drawImage(uzak.tuval, -fx, 0);
        var kx = uzak.kule - fx;
        if (kx > -4 && kx < W + 4 && (zaman % 1.6) < 0.45) {
          ctx.fillStyle = "rgba(255,40,60,0.25)"; ctx.fillRect(kx - 2, uzak.kuleY - 2, 5, 5);
          ctx.fillStyle = "#ff3048"; ctx.fillRect(kx - 1, uzak.kuleY - 1, 3, 3); ctx.fillStyle = "#ffb0b8"; ctx.fillRect(kx, uzak.kuleY, 1, 1);
        }
        ctx.drawImage(orta, -Math.round(kamX * 0.5) + (sx >> 1), sy >> 1);
        if (sy < 0) { ctx.fillStyle = pal.asfalt; ctx.fillRect(0, H + sy, W, -sy); }
        var nx = -Math.round(kamX) + sx;
        ctx.drawImage(yakin.tuval, nx, sy);
        if (nx > 0) { ctx.fillStyle = "#1a1220"; ctx.fillRect(0, 30, nx, H - 30); }              // sarsıntıda kenar boşluğu
        if (nx + uzunluk < W) { ctx.fillStyle = "#1a1220"; ctx.fillRect(nx + uzunluk, 30, W - nx - uzunluk, H - 30); }
        for (i = 0; i < yakin.neonlar.length; i++) {
          var s = yakin.neonlar[i], ex = s.x + nx;
          if (ex + s.t.w < 0 || ex > W) continue;
          ctx.drawImage(neonAcik(s, i, zaman) ? s.t.acik : s.t.kapali, ex, s.y + sy);
        }
        for (i = 0; i < yakin.variller.length; i++) {
          var vx = yakin.variller[i] + 8 + nx;
          if (vx < -40 || vx > W + 40) continue;
          alev(ctx, vx, 122 + sy, zaman, i * 1.7 + 0.5);
        }
      }
    };
  }

  window.Arka = { olustur: olustur, SAHNE: SAHNE };
})();
