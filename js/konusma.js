// Konusma: bölüm başında görev başlığı ve portreli konuşmalar; final konuşması. Global: window.Konusma
// Konuşmacı: "o" 1. oyuncunun karakteri, "k" 2. oyuncunun karakteri (tek oyuncuda satır atlanır), öteki adlar Dusman.TIP türü.
// Portre, karakterin kendi iskeleti büyütülüp kırpılarak çizilir (ayrı resim yok).
(function () {
  "use strict";
  var P = window.Piksel, W = 384, H = 216;

  // Görev başlıkları (bölüm no -> amaç)
  var GOREV = ["", "TAKE DOWN BRUNO", "STOP THE MONEY TRAIN", "SHUT DOWN THE ARMORY", "FIND VIPER",
    "STOP THE COBRA SHIP", "CLIMB KANE TOWER", "BREAK INTO THE VAULT", "END VICTOR KANE"];

  var SATIR = {
    1: [["o", "THEY BURNED OUR GYM. DAD BUILT THAT PLACE WITH HIS OWN HANDS."],
        ["k", "THEN WE BUILD IT AGAIN. RIGHT AFTER WE CLEAN UP THIS STREET."],
        ["bruno", "THE CARTER BOYS! KANE SAID YOU WOULD COME CRYING."],
        ["o", "WE DIDN'T COME HERE TO CRY."]],
    2: [["razor", "NOBODY RIDES THE COBRA LINE WITHOUT A TICKET."],
        ["o", "WE BROUGHT OUR OWN."],
        ["k", "NEXT STOP: YOUR LAST CAR."]],
    3: [["ironjack", "YOU WANT THE ARMORY? COME AND TAKE IT."],
        ["k", "HE'S THE SIZE OF A TRUCK..."],
        ["o", "TRUCKS FALL OVER TOO. WATCH THE PRESSES."]],
    4: [["viper", "WELCOME TO CLUB PULSE, BOYS. THE DANCE FLOOR IS YOURS."],
        ["o", "WHERE IS KANE?"],
        ["viper", "DANCE WITH ME FIRST. IF YOU CAN KEEP UP."]],
    5: [["brutus", "YOU PUT MY LITTLE BROTHER IN THE HOSPITAL."],
        ["o", "HE PICKED THE WRONG GYM TO BURN."],
        ["brutus", "AND YOU PICKED THE WRONG SHIP."]],
    6: [["kane", "IMPRESSIVE. NOBODY HAS EVER CLIMBED THIS FAR."],
        ["o", "COME DOWN HERE AND SAY THAT."],
        ["kane", "MY SHADOW WILL KEEP YOU COMPANY."]],
    7: [["twinA", "THE VAULT STAYS SHUT."],
        ["twinB", "AND YOU STAY DOWN!"],
        ["k", "TWO OF THEM. TWO OF US. FAIR FIGHT."],
        ["o", "LET'S FINISH THIS AND GO HOME."]],
    8: [["kane", "YOU TOOK MY STREETS, MY TRAIN, MY SHIP... BUT NOT ME."],
        ["o", "IT'S OVER, KANE. THE CITY IS DONE BEING AFRAID."],
        ["kane", "THEN COME. MEET YOURSELF FIRST."]]
  };
  // Son patrondan sonra
  var SON = [["kane", "...THE COBRA... WAS NEVER... SUPPOSED TO FALL..."],
             ["o", "THE STREETS DON'T BELONG TO YOU. THEY NEVER DID."],
             ["k", "COME ON, BROTHER. WE HAVE A GYM TO REBUILD."]];

  var Kn = { GOREV: GOREV, SATIR: SATIR, SON: SON, liste: [], i: 0, t: 0 };

  function oyuncu(i) { var O = window.Oyun; return O && O.oyuncular.filter(function (p) { return p.no === i && !p.yok; })[0]; }
  // Konuşmacı: { ad, gor, sag (portre sağda mı), renk }
  function konusan(k) {
    if (k === "o" || k === "k") {
      var p = oyuncu(k === "o" ? 0 : 1) || (k === "o" ? oyuncu(1) : null);
      if (!p) return null;
      var kr = KARAKTERLER[p.kar];
      return { ad: kr.isim, gor: kr.gor, sag: false, renk: p.no ? "#ff9a80" : "#7fd8ff" };
    }
    var t = Dusman.TIP[k];
    if (!t) return null;
    return { ad: t.isim, gor: t.gor, sag: true, renk: "#ff6a6a", olcek: t.olcek || 1 };
  }

  // Konuşmayı hazırla: satırlar (tek oyuncuda "k" atlanır); döner: satır var mı
  Kn.baslat = function (satirlar) {
    Kn.liste = (satirlar || []).map(function (s) { var k = konusan(s[0]); return k ? { k: k, metin: s[1] } : null; }).filter(Boolean);
    Kn.i = 0; Kn.t = 0;
    return Kn.liste.length > 0;
  };
  Kn.bolum = function (no) { return Kn.baslat(SATIR[no]); };

  // Döner: "bitti" ya da null. onay: satırı tamamla / sonraki; atla: hepsini geç
  Kn.guncelle = function (dt, onay, atla) {
    if (!Kn.liste.length || atla) { Kn.liste = []; return "bitti"; }
    Kn.t += dt;
    var s = Kn.liste[Kn.i], tam = Kn.t * 40 >= s.metin.length;
    if (onay) {
      if (!tam) Kn.t = s.metin.length / 40 + 0.01;
      else { Kn.i++; Kn.t = 0; if (window.Ses) Ses.cal("sec"); if (Kn.i >= Kn.liste.length) { Kn.liste = []; return "bitti"; } }
    }
    return null;
  };

  // Portre: iskelet 3 kat büyütülür, baş ve omuzlar kutuya kırpılır
  function portre(c, x, y, k) {
    var B = 56;
    P.kutu(c, x - 2, y - 2, B + 4, B + 4, "#000");
    P.kutu(c, x - 1, y - 1, B + 2, B + 2, k.renk);
    P.kutu(c, x, y, B, B, "#1a1426");
    for (var i = 0; i < B; i += 4) P.kutu(c, x, y + i, B, 2, "rgba(255,255,255,0.03)");
    c.save();
    c.beginPath(); c.rect(x, y, B, B); c.clip();
    var ol = k.olcek || 1, s = 3 / Math.max(1, ol * 0.9);
    c.translate(x + B / 2 + (k.sag ? 4 : -4), y + 30 + 44 * ol * s);
    c.scale(s, s);
    Iskelet.ciz(c, 0, 0, k.sag ? -1 : 1, Iskelet.poz("durus", (window.Oyun ? Oyun.t : 0), 1.6), k.gor);
    c.restore();
  }

  // Metni satırlara böl (en çok n karakter)
  function sar(m, n) {
    var kel = m.split(" "), l = [], s = "";
    kel.forEach(function (w) { if ((s + " " + w).trim().length > n) { l.push(s); s = w; } else s = (s + " " + w).trim(); });
    if (s) l.push(s);
    return l;
  }

  Kn.ciz = function (c) {
    var s = Kn.liste[Kn.i];
    if (!s) return;
    var y0 = H - 74;
    P.kutu(c, 0, y0, W, 74, "rgba(6,4,14,0.88)");
    P.kutu(c, 0, y0, W, 1, s.k.renk);
    var px = s.k.sag ? W - 66 : 10;
    portre(c, px, y0 + 9, s.k);
    var tx = s.k.sag ? 12 : 78, n = Math.floor(Kn.t * 40);
    P.yazi(c, s.k.ad, tx, y0 + 8, s.k.renk, { golge: "#000" });
    var harf = n;
    sar(s.metin, 46).forEach(function (l, i) {
      var g = Math.max(0, Math.min(l.length, harf)); harf -= l.length + 1;
      P.yazi(c, l.slice(0, g), tx, y0 + 22 + i * 11, "#f0ecff", { golge: "#000" });
    });
    if (n >= s.metin.length && Math.floor(Kn.t * 3) % 2) P.yazi(c, ">", s.k.sag ? W - 80 : W - 12, y0 + 60, "#ffe14d");
    P.yazi(c, "ENTER: SKIP", W - 4, y0 - 9, "#6d6880", { hiza: "sag", golge: "#000" });
  };

  window.Konusma = Kn;
})();
