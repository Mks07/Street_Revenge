// Kayit: tarayıcıda (localStorage "sr-kayit") ilerleme, ayarlar ve puan tablosu. Global: window.Kayit
// Depolama yoksa (gizli pencere, dosya izni) bellekte çalışır; oyun yine oynanır.
(function () {
  "use strict";
  var ANAHTAR = "sr-kayit";

  // Zorluk: alınan / verilen hasar çarpanı, aynı anda saldıran düşman, düşman hızı, düşmanın düşünme süresi, başlangıç hakkı
  var ZORLUK = [
    { ad: "EASY", alinan: 0.7, verilen: 1.25, saldiriMaks: 1, dusmanHiz: 0.9, bekleme: 1.3, hak: 5, sure: 1.1 },
    { ad: "NORMAL", alinan: 1, verilen: 1, saldiriMaks: 2, dusmanHiz: 1, bekleme: 1, hak: 3, sure: 1 },
    { ad: "HARD", alinan: 1.35, verilen: 0.85, saldiriMaks: 3, dusmanHiz: 1.1, bekleme: 0.8, hak: 3, sure: 1.12 }
  ];

  // Başlangıç puan tablosu (uydurma oyuncular)
  function ilkSkorlar() {
    return [["NFG", 120000, 8], ["ACE", 90000, 6], ["RIO", 70000, 5], ["MAX", 50000, 4], ["JIN", 35000, 3], ["SAM", 20000, 2], ["KAI", 10000, 1], ["BOB", 5000, 1]]
      .map(function (s) { return { ad: s[0], puan: s[1], bolum: s[2] }; });
  }
  function bos() {
    return { surum: 1, acik: 1, devam: null, skorlar: ilkSkorlar(), ayar: { zorluk: 1, muzik: 7, efekt: 8, kan: true } };
  }

  var K = { ZORLUK: ZORLUK, veri: bos() };

  K.yukle = function () {
    try {
      var s = localStorage.getItem(ANAHTAR);
      if (s) {
        var v = JSON.parse(s), b = bos();
        if (v && v.surum === 1) {
          K.veri = { surum: 1, acik: Math.max(1, Math.min(8, v.acik | 0)), devam: v.devam || null,
            skorlar: Array.isArray(v.skorlar) && v.skorlar.length ? v.skorlar.slice(0, 8) : b.skorlar,
            ayar: Object.assign(b.ayar, v.ayar || {}) };
        }
      }
    } catch (e) {}
    K.uygula();
    return K.veri;
  };
  K.kaydet = function () { try { localStorage.setItem(ANAHTAR, JSON.stringify(K.veri)); } catch (e) {} };
  K.sifirla = function () { K.veri = bos(); K.kaydet(); K.uygula(); };

  // Ayarları oyuna uygula: zorluk çarpanları, müzik ve efekt sesi, kan
  K.uygula = function () {
    var a = K.veri.ayar, z = ZORLUK[a.zorluk] || ZORLUK[1];
    if (window.Savas && Savas.Z) ["alinan", "verilen", "saldiriMaks", "dusmanHiz", "bekleme"].forEach(function (k) { Savas.Z[k] = z[k]; });
    if (window.Ses) Ses.ayar({ efekt: a.efekt / 10 });
    if (window.Muzik && Muzik.seviye) Muzik.seviye(a.muzik / 10);
    if (window.Dunya) Dunya.kan = !!a.kan;
  };
  K.zorluk = function () { return ZORLUK[K.veri.ayar.zorluk] || ZORLUK[1]; };
  K.ayarla = function (ad, deger) { K.veri.ayar[ad] = deger; K.kaydet(); K.uygula(); };

  // İlerleme: bölüm açılır, "CONTINUE" için nereden devam edileceği saklanır
  K.bolumAc = function (no) { K.veri.acik = Math.max(K.veri.acik, Math.min(8, no)); K.kaydet(); };
  K.devamYaz = function (no, karlar) { K.veri.devam = no ? { no: no, kar: karlar } : null; K.kaydet(); };

  // Puan tablosu: girerse sırası (0..7), girmezse -1
  K.sira = function (puan) {
    if (!(puan > 0)) return -1;
    for (var i = 0; i < 8; i++) if (!K.veri.skorlar[i] || puan > K.veri.skorlar[i].puan) return i;
    return -1;
  };
  K.skorEkle = function (ad, puan, bolum) {
    var i = K.sira(puan);
    if (i < 0) return -1;
    K.veri.skorlar.splice(i, 0, { ad: ad, puan: puan, bolum: bolum });
    K.veri.skorlar = K.veri.skorlar.slice(0, 8);
    K.kaydet();
    return i;
  };

  window.Kayit = K;
})();
