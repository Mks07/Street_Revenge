#!/usr/bin/env bash
# Başsız Edge ile test / ekran görüntüsü. Oyun dosyaları değişmez; çıktılar geçici klasöre yazılır.
#   bash tests/calistir.sh test                  -> otomatik testler + bot 1. bölümü oynar
#   bash tests/calistir.sh shot-baslik shot-oyna -> ekran görüntüleri (adlar: tests/test.js SAHNELER)
#   TEST_JS=tests/baska.js bash tests/calistir.sh test -> başka test betiği (ajanların kendi testleri)
#   WS=844,390 bash tests/calistir.sh shot-dokunma -> başka pencere boyutu
#   TEST_ARG="z=1&b=3" ... -> test betiğine adres eki (#test-z=1&b=3); tests/bolum-bot.js, tests/dusman-test.js okur
DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(dirname "$DIR")"
export ROOT_URL="file:///$(cygpath -m "$ROOT")/"
OUT="${TEST_OUT:-$(cygpath -u "$TEMP")/street-revenge-test}"
mkdir -p "$OUT"
EDGE="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
[ -x "$EDGE" ] || EDGE="/c/Program Files/Microsoft/Edge/Application/msedge.exe"
# Hata yakalama başa; döngü yerine elle ilerletme ve test betiği oyun.js çevresine
export TJ="${TEST_JS:-tests/test.js}"
perl -0pe 's#<head>#<head><base href="$ENV{ROOT_URL}"><script>window.__errs=[];window.onerror=function(m,s,l){__errs.push(m+" "+s+":"+l)};(function(){var o=console.error;console.error=function(){__errs.push([].slice.call(arguments).map(String).join(" "));o.apply(console,arguments)}})();</script>#; s#<script src="js/oyun.js"></script>#<script>Motor.baslat=function(g,c){Motor.kur(g,c)};</script><script src="js/oyun.js"></script><script src="$ENV{TJ}"></script>#' "$ROOT/index.html" > "$OUT/test.html"
URL="file:///$(cygpath -m "$OUT")/test.html"
OPT=(--headless=new --disable-gpu --no-first-run --disable-extensions --disable-sync --disable-background-networking "--user-data-dir=$(cygpath -w "$OUT")\temizprofil")
# Ağ testi: gerçek zamanlı (WebRTC); sonuç konsoldan "SRAG" satırlarıyla okunur, BITTI gelince tarayıcı kapatılır
if [ "$1" = ag ]; then
  export TJ='tests/ag-sahte.js"></script><script src="api/oda.js"></script><script src="tests/ag-test.js'
  perl -0pe 's#<head>#<head><base href="$ENV{ROOT_URL}"><script>window.__errs=[];window.onerror=function(m,s,l){__errs.push(m+" "+s+":"+l)};</script>#; s#<script src="js/oyun.js"></script>#<script>Motor.baslat=function(g,c){Motor.kur(g,c)};</script><script src="js/oyun.js"></script><script src="$ENV{TJ}"></script>#' "$ROOT/index.html" > "$OUT/ag.html"
  LOG="$OUT/ag-log.txt"; : > "$LOG"
  "$EDGE" "${OPT[@]}" --enable-logging=stderr --v=0 --remote-debugging-port=0 --autoplay-policy=no-user-gesture-required "file:///$(cygpath -m "$OUT")/ag.html#test" 2> "$LOG" > /dev/null &
  PID=$!
  for i in $(seq 1 90); do sleep 1; grep -q "SRAG BITTI" "$LOG" && break; done
  # Yalnız bu testin başlattığı Edge süreç ağacı kapatılır
  WPID=$(cat /proc/$PID/winpid 2>/dev/null); [ -n "$WPID" ] && taskkill //PID "$WPID" //T //F >/dev/null 2>&1; kill $PID 2>/dev/null
  perl -ne 'print "$1\n" if /"SRAG (.*?)", source/' "$LOG" | tee "$OUT/ag-sonuc.txt"
  if grep -q "^HATA" "$OUT/ag-sonuc.txt" || ! grep -q "^BITTI" "$OUT/ag-sonuc.txt"; then echo "SONUÇ: KALDI"; exit 1; fi
  echo "SONUÇ: GEÇTİ"; exit 0
fi
if [ "$1" = test ]; then
  timeout 300 "$EDGE" "${OPT[@]}" --timeout=240000 --dump-dom "$URL#test${TEST_ARG:+-$TEST_ARG}" 2>/dev/null > "$OUT/dom.html"
  perl -0ne 'print "$1\n" if /<pre id="SONUC">(.*?)<\/pre>/s' "$OUT/dom.html" | tee "$OUT/sonuc.txt"
  [ -s "$OUT/sonuc.txt" ] || { echo "SONUÇ YOK: $OUT/dom.html dosyasına bakın"; exit 1; }
  if grep -q "^HATA" "$OUT/sonuc.txt" || ! grep -q "^BITTI" "$OUT/sonuc.txt"; then echo "SONUÇ: KALDI"; exit 1; fi
  echo "SONUÇ: GEÇTİ"
else
  for s in "$@"; do
    timeout 60 "$EDGE" "${OPT[@]}" "--window-size=${WS:-1152,648}" --hide-scrollbars "--screenshot=$(cygpath -w "$OUT")\\$s.png" "$URL#$s" >/dev/null 2>&1
    echo "$OUT/$s.png"
  done
fi
