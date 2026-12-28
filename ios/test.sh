#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
python3 project.py
dst="$RUNNER_TEMP/Derived"
xcodebuild -project Saturn.xcodeproj -scheme Saturn -configuration Debug -destination 'generic/platform=iOS Simulator' -derivedDataPath "$dst" build CODE_SIGNING_ALLOWED=NO > "$RUNNER_TEMP/ios.log" || { grep -i -E 'error:|fatal|failed' "$RUNNER_TEMP/ios.log" | head -25; exit 1; }
app="$dst/Build/Products/Debug-iphonesimulator/Saturn.app"
test -x "$app/Saturn"
echo 'PASS Xcode iOS Simulator build'
id=$(xcrun simctl list devices available -j | python3 -c 'import sys,json;print(next(d["udid"] for k,v in json.load(sys.stdin)["devices"].items() if "iOS-" in k and int(k.split("iOS-")[1].split("-")[0])>=17 for d in v if "iPhone" in d["name"]))')
xcrun simctl bootstatus "$id" -b
xcrun simctl install "$id" "$app"
xcrun simctl launch "$id" org.saturn.localdesk --check
container=$(xcrun simctl get_app_container "$id" org.saturn.localdesk data)
for _ in $(seq 1 60); do
 if test -f "$container/Documents/smoke.txt" && grep -q '^passed$' "$container/Documents/smoke.txt"; then
  echo 'PASS iPhone simülatörü · açılış, komutlar, reddetme, saat, cihaz durumu, durdurma'
  exit 0
 fi
 sleep 1
done
echo 'FAIL Yerel uygulamadan sonuç gelmedi'
exit 1
