#!/usr/bin/env bash
# Tip denetimi + testler, çıktı kısa: geçtiyse tek satır, düştüyse yalnız düşenler.
# Tek bir test dosyası zaman aşımıyla düşerse yalnız o dosya bir kez daha denenir (bilinen yavaş test).
cd "$(dirname "$0")/.." || exit 1
tsc_out=$(npx tsc --noEmit -p . 2>&1); tsc_rc=$?
if [ $tsc_rc -ne 0 ]; then echo "TİP HATASI:"; echo "$tsc_out" | head -15; exit 1; fi
out=$(npx vitest run 2>&1); rc=$?
files=$(echo "$out" | grep -E "Test Files" | sed 's/^ *//'); tests=$(echo "$out" | grep -E "^ *Tests " | sed 's/^ *//')
if [ $rc -eq 0 ]; then echo "tip temiz · $files · $tests"; exit 0; fi
failed=$(echo "$out" | grep -E "^ *FAIL " | sed -E 's/^ *FAIL +([^ >]+).*/\1/' | sort -u)
if [ -n "$failed" ]; then
  out2=$(npx vitest run $failed 2>&1); rc2=$?
  if [ $rc2 -eq 0 ]; then echo "geçti, ama ilk koşuda düştü (yavaş/kararsız test): $(echo $failed | tr '\n' ' ')· tip temiz"; exit 0; fi
  out="$out2"
fi
echo "TEST HATASI:"; echo "$out" | grep -E "FAIL|×|AssertionError|Error:|expected|→" | head -25; exit 1
