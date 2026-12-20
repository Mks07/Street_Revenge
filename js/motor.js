// Motor: sabit zaman adımlı döngü, ekran ölçeği, girdi (klavye + gamepad). Global: window.Motor, window.Girdi
// Oyun mantığı her zaman ADIM (1/60 sn) ile ilerler; çizim ekran yenilenmesinde bir kez yapılır.
(function () {
  "use strict";

  var W = 384, H = 216, ADIM = 1 / 60;

  // ---------- Girdi ----------
  // Her oyuncunun tuşları. Eylemler: sol, sag, yukari, asagi, a (1. saldırı), b (2. saldırı), zipla, baslat
  var TUSLAR = [
    { sol: ["KeyA"], sag: ["KeyD"], yukari: ["KeyW"], asagi: ["KeyS"], a: ["KeyJ"], b: ["KeyK"], zipla: ["KeyL"], baslat: ["Enter", "Space"], kos: [], dur: ["KeyP", "Escape"] },
    { sol: ["ArrowLeft"], sag: ["ArrowRight"], yukari: ["ArrowUp"], asagi: ["ArrowDown"], a: ["Numpad1"], b: ["Numpad2"], zipla: ["Numpad3"], baslat: ["NumpadEnter"], kos: [], dur: [] }
  ];
  var EYLEMLER = ["sol", "sag", "yukari", "asagi", "a", "b", "zipla", "baslat", "kos", "dur"];
  var basili = {};          // klavye: kod -> true
  var sahte = [{}, {}];     // test ve dokunma: oyuncu -> eylem -> true
  var onceki = [{}, {}];    // önceki adımdaki durum (basış anını bulmak için)
  var durum = [{}, {}];
  var uzak = [null, null];  // çevrim içi: uzaktaki oyuncunun basılı tuşları (Cevrimici)
  var uzakBas = [{}, {}];   // iki adım arasında basılıp bırakılan uzak tuşlar kaybolmasın

  function oyuncuMu(kod) {
    for (var o = 0; o < TUSLAR.length; o++) for (var k in TUSLAR[o]) if (TUSLAR[o][k].indexOf(kod) >= 0) return true;
    return false;
  }
  window.addEventListener("keydown", function (e) { basili[e.code] = true; if (oyuncuMu(e.code)) e.preventDefault(); });
  window.addEventListener("keyup", function (e) { basili[e.code] = false; });
  window.addEventListener("blur", function () { basili = {}; });

  // Gamepad: 1. kol 1. oyuncu, 2. kol 2. oyuncu. Standart düzen: 0 zıpla (A), 2 saldırı a (X), 3 saldırı b (Y), 1 de b, 9 başlat
  function kol(o) {
    var l = navigator.getGamepads ? navigator.getGamepads() : [], k = l && l[o];
    if (!k || !k.connected) return null;
    var b = function (i) { return !!(k.buttons[i] && k.buttons[i].pressed); }, ax = k.axes || [];
    return {
      sol: b(14) || ax[0] < -0.4, sag: b(15) || ax[0] > 0.4, yukari: b(12) || ax[1] < -0.4, asagi: b(13) || ax[1] > 0.4,
      a: b(2), b: b(3) || b(1), zipla: b(0), baslat: b(9)
    };
  }

  // Her adımın başında: basılı tutulan (tut) ve bu adımda basılan (bas) eylemler
  function oku() {
    for (var o = 0; o < 2; o++) {
      var g = kol(o), d = {};
      EYLEMLER.forEach(function (e) {
        var k = TUSLAR[o][e].some(function (c) { return basili[c]; }) || !!sahte[o][e] || !!(g && g[e]) || !!(uzak[o] && uzak[o][e]) || !!uzakBas[o][e];
        d[e] = k;
        d[e + "Bas"] = k && !onceki[o][e];
      });
      onceki[o] = d;
      uzakBas[o] = {};
      durum[o] = d;
    }
  }

  window.Girdi = {
    TUSLAR: TUSLAR,
    oyuncu: function (o) { return durum[o] || {}; },
    // Test: sahte tuş. Girdi.ayarla(0, "sag", true)
    ayarla: function (o, e, v) { sahte[o][e] = !!v; },
    // Çevrim içi uzak oyuncu: d basılı tuşlar (null: bağlantı yok), bas bu arada basılanlar
    uzak: function (o, d, bas) { uzak[o] = d || null; if (bas) for (var e in bas) if (bas[e]) uzakBas[o][e] = true; },
    temizle: function () { sahte = [{}, {}]; basili = {}; }
  };

  // ---------- Ekran ----------
  var canvas = document.getElementById("ekran"), ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  function olcekle() {
    var k = Math.min(window.innerWidth / W, window.innerHeight / H);
    k = k >= 3 ? Math.floor(k) : k; // büyük ekranda tam sayı kat (pikseller eşit); telefonda ekranı doldur
    canvas.style.width = Math.round(W * k) + "px";
    canvas.style.height = Math.round(H * k) + "px";
  }
  window.addEventListener("resize", olcekle);
  olcekle();

  // ---------- Döngü ----------
  var guncelle = null, ciz = null, birikim = 0, son = 0, calisiyor = false;
  function kare(t) {
    if (!calisiyor) return;
    var dt = Math.min(0.25, son ? (t - son) / 1000 : ADIM);
    son = t;
    birikim += dt;
    var n = 0;
    while (birikim >= ADIM) { adim(); birikim -= ADIM; n++; }
    ciz(ctx);
    // Çevrim içi ev sahibi: kare çizildi (yalnız yeni adım varsa yayına gönderilir)
    if (n && window.Motor.sonra) window.Motor.sonra(ctx);
    requestAnimationFrame(kare);
  }
  function adim() { oku(); guncelle(ADIM); }

  window.Motor = {
    W: W, H: H, ADIM: ADIM, ctx: ctx, canvas: canvas,
    // g(dt): mantık, c(ctx): çizim
    baslat: function (g, c) { guncelle = g; ciz = c; calisiyor = true; requestAnimationFrame(kare); },
    durdur: function () { calisiyor = false; },
    // Test: döngü olmadan n adım ilerlet ve çiz
    ilerlet: function (n) { for (var i = 0; i < (n || 1); i++) adim(); },
    cizdir: function () { ciz(ctx); if (window.Motor.sonra) window.Motor.sonra(ctx); },
    sonra: null,
    kur: function (g, c) { guncelle = g; ciz = c; }
  };
})();
