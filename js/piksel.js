// Piksel: keskin piksel çizimi (yalnız fillRect), 5x7 bitmap yazı, tohumlu rastgele, renk yardımcıları. Global: window.Piksel
(function () {
  "use strict";

  // 5x7 yazı: her karakter 7 satır, satır başına 5 bit (bit 4 = en sol)
  var F = {
    A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [30, 17, 17, 17, 17, 17, 30],
    E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16], G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17],
    I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
    M: [17, 27, 21, 21, 17, 17, 17], N: [17, 17, 25, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16],
    Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4],
    U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17],
    Y: [17, 17, 17, 10, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31],
    "0": [14, 17, 19, 21, 25, 17, 14], "1": [4, 12, 4, 4, 4, 4, 14], "2": [14, 17, 1, 2, 4, 8, 31], "3": [31, 2, 4, 2, 1, 17, 14],
    "4": [2, 6, 10, 18, 31, 2, 2], "5": [31, 16, 30, 1, 1, 17, 14], "6": [6, 8, 16, 30, 17, 17, 14], "7": [31, 1, 2, 4, 8, 8, 8],
    "8": [14, 17, 17, 14, 17, 17, 14], "9": [14, 17, 17, 15, 1, 2, 12],
    " ": [0, 0, 0, 0, 0, 0, 0], ".": [0, 0, 0, 0, 0, 12, 12], ",": [0, 0, 0, 0, 12, 4, 8], "!": [4, 4, 4, 4, 4, 0, 4],
    "?": [14, 17, 1, 2, 4, 0, 4], ":": [0, 12, 12, 0, 12, 12, 0], "-": [0, 0, 0, 31, 0, 0, 0], "/": [1, 1, 2, 4, 8, 16, 16],
    "'": [4, 4, 8, 0, 0, 0, 0], "+": [0, 4, 4, 31, 4, 4, 0], "%": [24, 25, 2, 4, 8, 19, 3], "(": [2, 4, 8, 8, 8, 4, 2],
    ")": [8, 4, 2, 2, 2, 4, 8], "&": [12, 18, 20, 8, 21, 18, 13], ">": [8, 4, 2, 1, 2, 4, 8], "<": [2, 4, 8, 16, 8, 4, 2],
    "*": [0, 4, 21, 14, 21, 4, 0], "=": [0, 0, 31, 0, 31, 0, 0], "#": [10, 10, 31, 10, 31, 10, 10], '"': [10, 10, 0, 0, 0, 0, 0]
  };
  var TR = { "Ç": "C", "Ğ": "G", "İ": "I", "Ö": "O", "Ş": "S", "Ü": "U", "Â": "A" };

  function kutu(c, x, y, w, h, r) { c.fillStyle = r; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }

  // Kalın piksel çizgi: segment boyunca k x k kareler
  function cizgi(c, x0, y0, x1, y1, k, r) {
    c.fillStyle = r;
    var dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 1.5)), o = k / 2;
    for (var i = 0; i <= n; i++) { var t = i / n; c.fillRect(Math.round(x0 + dx * t - o), Math.round(y0 + dy * t - o), k, k); }
  }

  function elips(c, x, y, rx, ry, r) {
    c.fillStyle = r;
    for (var j = -ry; j <= ry; j++) {
      var w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j * j) / (ry * ry))));
      if (w > 0) c.fillRect(Math.round(x - w), Math.round(y + j), w * 2, 1);
    }
  }

  function genislik(s, k) { return String(s).length * 6 * (k || 1) - (k || 1); }

  function harfler(c, s, x, y, k, renk) {
    for (var i = 0; i < s.length; i++) {
      var g = F[s[i]] || F["?"];
      for (var r = 0; r < 7; r++) {
        var satir = g[r];
        if (!satir) continue;
        c.fillStyle = typeof renk === "function" ? renk(r) : renk;
        for (var b = 0; b < 5; b++) if (satir & (16 >> b)) c.fillRect(x + (i * 6 + b) * k, y + r * k, k, k);
      }
    }
  }

  // o: { olcek, hiza: 'orta'|'sag', golge: renk, kenar: renk }. renk bir fonksiyon olabilir: satır -> renk (degrade)
  function yazi(c, s, x, y, renk, o) {
    o = o || {};
    var k = o.olcek || 1;
    s = String(s).replace(/[çğıöşüÇĞİÖŞÜâÂ]/g, function (h) { return h === "ı" ? "I" : TR[h.toLocaleUpperCase("tr")] || h; }).toUpperCase();
    var w = genislik(s, k);
    if (o.hiza === "orta") x -= w / 2; else if (o.hiza === "sag") x -= w;
    x = Math.round(x); y = Math.round(y);
    if (o.kenar) { for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) if (dx || dy) harfler(c, s, x + dx, y + dy, k, o.kenar); }
    if (o.golge) harfler(c, s, x + k, y + k, k, o.golge);
    harfler(c, s, x, y, k, renk);
    return w;
  }

  // Tohumlu rastgele (mulberry32): arka planlar her açılışta aynı çizilir
  function rastgele(tohum) {
    var a = tohum >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function tuval(w, h) {
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var x = c.getContext("2d");
    x.imageSmoothingEnabled = false;
    return { tuval: c, ctx: x };
  }

  // Renk: "#rrggbb" -> k ile çarpılmış (k<1 koyu, k>1 açık)
  function ton(hex, k) {
    var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    function f(v) { return Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k))); }
    return "#" + ((1 << 24) | (f(r) << 16) | (f(g) << 8) | f(b)).toString(16).slice(1);
  }

  window.Piksel = { kutu: kutu, cizgi: cizgi, elips: elips, yazi: yazi, genislik: genislik, rastgele: rastgele, tuval: tuval, ton: ton, FONT: F };
})();
