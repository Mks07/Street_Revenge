// Dokunma: telefonda ekran düğmeleri (yalnız 1. oyuncu). Global: window.Dokunma
// Solda yüzen çubuk (sol/sag/yukari/asagi, uzun çekişte kos), sağda A (yumruk), B (tekme), JUMP ve A+B (özel),
// sağ üstte II (dur). Düğme dışında ekrana dokunmak kısa bir "baslat" verir (menüde onay).
// Girdi.ayarla(0, eylem, bool) ile çalışır; motor.js'den sonra yüklenmelidir.
(function () {
  "use strict";

  var OLU = 10;       // çubukta bu kadar pikselden az çekiş yön vermez
  var KOS = 55;       // yatayda bu kadar çekiş koşturur
  var EYLEMLER = ["sol", "sag", "yukari", "asagi", "kos", "a", "b", "zipla", "dur", "baslat"];
  // 8 yön dilimi: açı 0 = sağ, saat yönünde (ekranda y aşağı doğru artar)
  var DILIM = [["sag"], ["sag", "asagi"], ["asagi"], ["sol", "asagi"], ["sol"], ["sol", "yukari"], ["yukari"], ["sag", "yukari"]];

  var kuruldu = false, gorunur = true, ilkDokunus = true;
  var kok, alan, halka, topuz, cevir;
  var gonderilen = {};          // Girdi'ye en son yazılan değerler
  var cubuk = null;             // { id, x, y, dx, dy, t }
  var parmak = {};              // pointerId -> düğmenin eylemleri (dizi)
  var baslatSonu = 0, baslatZaman = null;

  function dokunmatikMi() {
    return ("ontouchstart" in window) || (navigator.maxTouchPoints > 0);
  }

  // Bütün kaynakları birleştirip yalnız değişen eylemleri Girdi'ye yaz
  function yansit() {
    var d = {};
    if (cubuk) {
      var uz = Math.sqrt(cubuk.dx * cubuk.dx + cubuk.dy * cubuk.dy);
      if (uz > OLU) {
        var aci = Math.atan2(cubuk.dy, cubuk.dx);
        var i = ((Math.round(aci / (Math.PI / 4)) % 8) + 8) % 8;
        DILIM[i].forEach(function (e) { d[e] = true; });
        if (Math.abs(cubuk.dx) > KOS) d.kos = true;
      }
    }
    for (var id in parmak) parmak[id].forEach(function (e) { d[e] = true; });
    if (Date.now() < baslatSonu) d.baslat = true;
    EYLEMLER.forEach(function (e) {
      var v = !!d[e];
      if (gonderilen[e] !== v) {
        gonderilen[e] = v;
        if (window.Girdi) window.Girdi.ayarla(0, e, v);
      }
    });
    // Basılı düğmelerin görünümü
    var dugmeler = kok.querySelectorAll(".dk-dugme");
    for (var j = 0; j < dugmeler.length; j++) {
      var b = dugmeler[j], basik = false;
      for (var p in parmak) if (parmak[p].dugme === b) basik = true;
      b.classList.toggle("basili", basik);
    }
  }

  // Kısa "baslat" (menü onayı)
  function baslatVurusu() {
    baslatSonu = Date.now() + 100;
    yansit();
    clearTimeout(baslatZaman);
    baslatZaman = setTimeout(yansit, 110);
  }

  // İlk dokunuşta tam ekran ve yatay kilit dene
  function tamEkran() {
    if (!ilkDokunus) return;
    ilkDokunus = false;
    try {
      var el = document.documentElement, f = el.requestFullscreen || el.webkitRequestFullscreen;
      if (f && !document.fullscreenElement) {
        var p = f.call(el, { navigationUI: "hide" });
        if (p && p.then) p.then(kilitle).catch(function () {}); else kilitle();
      } else kilitle();
    } catch (e) {}
  }
  function kilitle() {
    try {
      if (screen.orientation && screen.orientation.lock) {
        var p = screen.orientation.lock("landscape");
        if (p && p.catch) p.catch(function () {});
      }
    } catch (e) {}
  }

  function yakala(el, id) { try { el.setPointerCapture(id); } catch (e) {} }

  // ---------- Çubuk ----------
  function cubukBas(e) {
    if (cubuk) return;
    e.preventDefault();
    tamEkran();
    yakala(alan, e.pointerId);
    cubuk = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, t: Date.now(), oyna: false };
    halka.style.left = e.clientX + "px";
    halka.style.top = e.clientY + "px";
    halka.classList.add("etkin");
    topuzKoy();
    yansit();
  }
  function cubukOyna(e) {
    if (!cubuk || e.pointerId !== cubuk.id) return;
    e.preventDefault();
    cubuk.dx = e.clientX - cubuk.x;
    cubuk.dy = e.clientY - cubuk.y;
    if (Math.abs(cubuk.dx) > OLU || Math.abs(cubuk.dy) > OLU) cubuk.oyna = true;
    topuzKoy();
    yansit();
  }
  function cubukBirak(e) {
    if (!cubuk || e.pointerId !== cubuk.id) return;
    // Kımıldamadan kısa dokunuş: menüde onay sayılır
    var vurus = !cubuk.oyna && Date.now() - cubuk.t < 250 && e.type === "pointerup";
    cubuk = null;
    halka.classList.remove("etkin");
    halka.style.left = halka.style.top = "";
    topuz.style.transform = "";
    yansit();
    if (vurus) baslatVurusu();
  }
  function topuzKoy() {
    var r = halka.offsetWidth / 2 || 50, dx = cubuk.dx, dy = cubuk.dy, uz = Math.sqrt(dx * dx + dy * dy);
    if (uz > r) { dx = dx / uz * r; dy = dy / uz * r; }
    topuz.style.transform = "translate(" + dx + "px," + dy + "px)";
  }

  // ---------- Düğmeler ----------
  // Parmağın altındaki düğme: kayınca bırakılır, başka düğmeye geçerse o basılır
  function altindaki(x, y) {
    var el = document.elementFromPoint(x, y);
    return el && el.closest ? el.closest(".dk-dugme") : null;
  }
  function dugmeAta(id, b) {
    var eski = parmak[id];
    if (eski && eski.dugme === b) return;
    if (!b) { parmak[id] = []; parmak[id].dugme = null; }
    else { parmak[id] = b.getAttribute("data-e").split(" "); parmak[id].dugme = b; }
    yansit();
  }
  function dugmeBas(e) {
    e.preventDefault();
    tamEkran();
    yakala(e.currentTarget, e.pointerId);
    dugmeAta(e.pointerId, e.currentTarget);
  }
  function dugmeOyna(e) {
    if (!(e.pointerId in parmak)) return;
    e.preventDefault();
    dugmeAta(e.pointerId, altindaki(e.clientX, e.clientY));
  }
  function dugmeBirak(e) {
    if (!(e.pointerId in parmak)) return;
    delete parmak[e.pointerId];
    yansit();
  }

  function hepsiniBirak() {
    cubuk = null; parmak = {}; baslatSonu = 0;
    if (halka) { halka.classList.remove("etkin"); halka.style.left = halka.style.top = ""; topuz.style.transform = ""; }
    if (kok) yansit();
  }

  function dugme(sinif, eylem, harf, alt) {
    var b = document.createElement("div");
    b.className = "dk-dugme " + sinif;
    b.setAttribute("data-e", eylem);
    b.innerHTML = '<span class="dk-harf">' + harf + "</span>" + (alt ? '<span class="dk-alt">' + alt + "</span>" : "");
    b.addEventListener("pointerdown", dugmeBas);
    b.addEventListener("pointermove", dugmeOyna);
    b.addEventListener("pointerup", dugmeBirak);
    b.addEventListener("pointercancel", dugmeBirak);
    b.addEventListener("lostpointercapture", dugmeBirak);
    return b;
  }

  function kur() {
    if (kuruldu) return;
    kuruldu = true;
    document.documentElement.classList.add("dokunmatik");

    kok = document.createElement("div");
    kok.id = "dokunma";

    alan = document.createElement("div");
    alan.id = "dk-cubuk-alan";
    halka = document.createElement("div");
    halka.id = "dk-halka";
    topuz = document.createElement("div");
    topuz.id = "dk-topuz";
    halka.appendChild(topuz);
    alan.appendChild(halka);
    alan.addEventListener("pointerdown", cubukBas);
    alan.addEventListener("pointermove", cubukOyna);
    alan.addEventListener("pointerup", cubukBirak);
    alan.addEventListener("pointercancel", cubukBirak);
    alan.addEventListener("lostpointercapture", cubukBirak);
    kok.appendChild(alan);

    var kume = document.createElement("div");
    kume.id = "dk-dugmeler";
    kume.appendChild(dugme("dk-a", "a", "A", "PUNCH"));
    kume.appendChild(dugme("dk-b", "b", "B", "KICK"));
    kume.appendChild(dugme("dk-zipla", "zipla", "&#9650;", "JUMP"));
    kume.appendChild(dugme("dk-ozel", "a b", "A+B", "SPECIAL"));
    kok.appendChild(kume);

    kok.appendChild(dugme("dk-dur", "dur", "II", ""));
    document.body.appendChild(kok);

    // Dik tutulunca: "telefonu çevir" örtüsü (CSS yalnız dikte gösterir)
    cevir = document.createElement("div");
    cevir.id = "dk-cevir";
    cevir.innerHTML = '<div class="dk-telefon"><div class="dk-ekrancik"></div></div><div class="dk-cevir-yazi">ROTATE YOUR PHONE</div>';
    document.body.appendChild(cevir);

    // Düğme dışında ekrana dokunmak: kısa baslat
    window.addEventListener("pointerdown", function (e) {
      if (e.target && e.target.closest && e.target.closest("#dokunma .dk-dugme, #dk-cubuk-alan")) return;
      tamEkran();
      baslatVurusu();
    });
    // Kaydırma, yakınlaştırma, uzun basış menüsü olmasın
    document.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    document.addEventListener("touchmove", function (e) { e.preventDefault(); }, { passive: false });
    document.addEventListener("gesturestart", function (e) { e.preventDefault(); });
    window.addEventListener("blur", hepsiniBirak);
    document.addEventListener("visibilitychange", function () { if (document.hidden) hepsiniBirak(); });

    goster(gorunur);
  }

  function goster(v) {
    gorunur = v !== false;
    if (!kok) return;
    kok.classList.toggle("dk-gizli", !gorunur);
    if (!gorunur) hepsiniBirak();
  }

  window.Dokunma = {
    // Dokunmatik ekran varsa kendiliğinden kurulur; masaüstünde test için zorla()
    zorla: function () { if (document.body) kur(); else document.addEventListener("DOMContentLoaded", kur); },
    goster: goster,
    acik: function () { return kuruldu; },
    birak: hepsiniBirak
  };

  if (dokunmatikMi()) window.Dokunma.zorla();
})();
