// Çevrim içi oyun için tanıştırma sunucusu (Vercel Function). Oyun verisi buradan geçmez: iki tarayıcı yalnız
// bağlantı bilgisini (WebRTC SDP) oda koduyla değiş tokuş eder, sonra doğrudan bağlanır. Tek uç: POST /api/oda, gövde JSON.
//   { op: "ice" }                 -> { iceServers }  STUN (+ ortam değişkeni varsa TURN)
//   { op: "kur", teklif }         -> { kod }         ev sahibinin teklifiyle oda açar (10 dakika yaşar)
//   { op: "katil", kod }          -> { teklif }      404 yok, 409 dolu
//   { op: "cevap", kod, cevap }   -> { ok }          katılanın cevabı (yalnız ilk katılan)
//   { op: "bekle", kod }          -> { cevap|null }  ev sahibi cevabı bekler
//   { op: "kapat", kod }          -> { ok }
// Veritabanı: Upstash Redis REST (Vercel Marketplace; Kelime Koşusu'yla aynı depo olabilir, anahtarlar "sr:" önekli).
// Bağımlılık yok. Ayrıntı: docs/CEVRIMICI.md
"use strict";

var MAX_BODY = 20000, MAX_SDP = 16000, ODA_SN = 600;
var IP_MAX = 40, IP_SN = 60;              // IP başına dakikada en çok 40 istek
var HARF = "ABCDEFGHJKLMNPQRSTUVWXYZ";    // I ve O yok (1 ve 0 ile karışmasın)
var STUN = [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }];

// ---- Veritabanı ----
function credentials() {
  var env = process.env, url = null, token = null;
  Object.keys(env).forEach(function (k) {
    var m = /^(.*)_(REST_API|REDIS_REST)_URL$/.exec(k);
    if (!m || url || !/^https:/.test(env[k] || "")) return;
    var t = env[m[1] + "_" + m[2] + "_TOKEN"];
    if (t) { url = env[k]; token = t; }
  });
  return url ? { url: url, token: token } : null;
}
async function redis(cmd) {
  var c = credentials();
  var r = await fetch(c.url, {
    method: "POST",
    headers: { Authorization: "Bearer " + c.token, "Content-Type": "application/json" },
    body: JSON.stringify(cmd)
  });
  var j = await r.json();
  if (!r.ok || j.error) throw new Error("redis: " + (j.error || r.status));
  return j.result;
}

function parse(t) { try { return t ? JSON.parse(t) : null; } catch (e) { return null; } }
function clientIp(req) {
  var h = req.headers || {};
  return String(h["x-real-ip"] || h["x-forwarded-for"] || "?").split(",")[0].trim().slice(0, 60);
}
function kodGecerli(k) { return typeof k === "string" && /^[A-HJ-NP-Z]{4}$/.test(k); }
function sdpGecerli(s) { return typeof s === "string" && s.length <= MAX_SDP && s.indexOf("v=0") === 0; }
function yeniKod() { var s = ""; for (var i = 0; i < 4; i++) s += HARF[Math.floor(Math.random() * HARF.length)]; return s; }

// TURN (isteğe bağlı): Cloudflare (CF_TURN_KEY_ID + CF_TURN_API_TOKEN, kısa ömürlü kimlik üretir)
// ya da sabit sunucu (TURN_URLS virgüllü, TURN_USERNAME, TURN_CREDENTIAL). Yoksa yalnız STUN.
async function iceSunuculari() {
  var env = process.env, l = STUN.slice();
  try {
    if (env.CF_TURN_KEY_ID && env.CF_TURN_API_TOKEN) {
      // Yeni uç adı "generate-ice-servers", eskisi "generate"; ilki olmazsa ikincisi
      var s = null, uclar = ["generate-ice-servers", "generate"];
      for (var i = 0; i < uclar.length && !s; i++) {
        var r = await fetch("https://rtc.live.cloudflare.com/v1/turn/keys/" + encodeURIComponent(env.CF_TURN_KEY_ID) + "/credentials/" + uclar[i], {
          method: "POST", headers: { Authorization: "Bearer " + env.CF_TURN_API_TOKEN, "Content-Type": "application/json" }, body: JSON.stringify({ ttl: 7200 })
        });
        var j = r.ok ? await r.json() : null;
        s = j && j.iceServers;
      }
      if (s) l = l.concat(Array.isArray(s) ? s : [s]);
    } else if (env.TURN_URLS && env.TURN_USERNAME && env.TURN_CREDENTIAL) {
      l.push({ urls: env.TURN_URLS.split(",").map(function (u) { return u.trim(); }), username: env.TURN_USERNAME, credential: env.TURN_CREDENTIAL });
    }
  } catch (e) { console.error("oda: turn", e && e.message); }
  return l;
}

async function handle(req) {
  if (req.method !== "POST") return [405, { error: "yontem" }];
  var body = req.body;
  if (typeof body === "string") { if (body.length > MAX_BODY) return [413, { error: "buyuk" }]; body = parse(body); }
  if (!body || typeof body !== "object" || JSON.stringify(body).length > MAX_BODY) return [400, { error: "govde" }];
  if (body.op === "ice") return [200, { iceServers: await iceSunuculari() }];
  if (!credentials()) return [503, { error: "veritabani-yok" }];

  // Kötüye kullanıma karşı IP sınırı
  var ipKey = "sr:ip:" + clientIp(req), n = await redis(["INCR", ipKey]);
  if (+n === 1) await redis(["EXPIRE", ipKey, IP_SN]);
  if (+n > IP_MAX) return [429, { error: "cok-istek" }];

  var kod = body.kod, k = "sr:oda:" + kod;
  switch (body.op) {
    case "kur":
      if (!sdpGecerli(body.teklif)) return [400, { error: "teklif" }];
      for (var i = 0; i < 8; i++) {
        var yeni = yeniKod();
        if (await redis(["SET", "sr:oda:" + yeni + ":t", body.teklif, "EX", ODA_SN, "NX"])) return [200, { kod: yeni }];
      }
      return [503, { error: "kod-yok" }];
    case "katil":
      if (!kodGecerli(kod)) return [400, { error: "kod" }];
      var t = await redis(["GET", k + ":t"]);
      if (!t) return [404, { error: "oda-yok" }];
      if (await redis(["EXISTS", k + ":c"])) return [409, { error: "dolu" }];
      return [200, { teklif: t }];
    case "cevap":
      if (!kodGecerli(kod) || !sdpGecerli(body.cevap)) return [400, { error: "cevap" }];
      if (!(await redis(["EXISTS", k + ":t"]))) return [404, { error: "oda-yok" }];
      if (!(await redis(["SET", k + ":c", body.cevap, "EX", ODA_SN, "NX"]))) return [409, { error: "dolu" }];
      return [200, { ok: true }];
    case "bekle":
      if (!kodGecerli(kod)) return [400, { error: "kod" }];
      if (!(await redis(["EXISTS", k + ":t"]))) return [404, { error: "oda-yok" }];
      return [200, { cevap: (await redis(["GET", k + ":c"])) || null }];
    case "kapat":
      if (!kodGecerli(kod)) return [400, { error: "kod" }];
      await redis(["DEL", k + ":t", k + ":c"]);
      return [200, { ok: true }];
  }
  return [400, { error: "op" }];
}

module.exports = async function (req, res) {
  var out;
  try { out = await handle(req); }
  catch (e) { console.error("oda:", e && e.message); out = [500, { error: "sunucu" }]; }
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.statusCode = out[0];
  res.end(JSON.stringify(out[1]));
};
