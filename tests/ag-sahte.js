// api/oda.js'i tarayıcıda çalıştırmak için sahte Node ortamı ve bellekte Redis (yalnız ağ testi: tests/ag-test.js).
(function () {
  "use strict";
  var db = {}, sure = {};
  var env = { KV_REST_API_URL: "https://sahte", KV_REST_API_TOKEN: "t" };
  var srv = window.__ag = { db: db, env: env, kapali: false, istek: 0 };
  function run(c) {
    var k = c[1];
    switch (c[0]) {
      case "GET": return db[k] == null ? null : db[k];
      case "SET":
        var nx = c.indexOf("NX") >= 0;
        if (nx && db[k] != null) return null;
        db[k] = c[2]; return "OK";
      case "EXISTS": return db[k] != null ? 1 : 0;
      case "DEL": var n = 0; c.slice(1).forEach(function (x) { if (db[x] != null) n++; delete db[x]; }); return n;
      case "INCR": db[k] = String((+db[k] || 0) + 1); return +db[k];
      case "EXPIRE": sure[k] = c[2]; return 1;
    }
    throw new Error("sahte redis: " + c[0]);
  }
  srv.run = run;
  // Oda süresi dolmuş gibi: odanın anahtarlarını sil
  srv.sureDoldur = function (kod) { delete db["sr:oda:" + kod + ":t"]; delete db["sr:oda:" + kod + ":c"]; };
  window.fetch = function (url, opt) {
    srv.istek++;
    var r = run(JSON.parse(opt.body));
    return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({ result: r }); } });
  };
  window.module = { exports: null };
  window.process = { get env() { return srv.kapali ? {} : env; } };
})();
