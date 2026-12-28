#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
python3 project.py
dst="$RUNNER_TEMP/Derived"
xcodebuild -version
xcrun simctl list runtimes
xcodebuild -project Saturn.xcodeproj -scheme Saturn -configuration Debug -destination 'generic/platform=iOS Simulator' -derivedDataPath "$dst" build CODE_SIGNING_ALLOWED=NO > "$RUNNER_TEMP/ios.log" 2>&1 || { tail -100 "$RUNNER_TEMP/ios.log"; exit 1; }
app="$dst/Build/Products/Debug-iphonesimulator/Saturn.app"
test -x "$app/Saturn"
echo 'PASS Xcode iOS Simulator build'
id=$(xcrun simctl list devices available -j | python3 -c 'import sys,json,re;d=json.load(sys.stdin)["devices"];valid=[(tuple(map(int,re.findall(r"\d+",k))),x["udid"]) for k,v in d.items() if "iOS-" in k and int(k.split("iOS-")[1].split("-")[0])>=17 for x in v if "iPhone" in x["name"]];print(max(valid)[1] if valid else "")')
test -n "$id" || { echo 'FAIL iOS 17+ iPhone simülatörü yok'; exit 1; }
xcrun simctl bootstatus "$id" -b
xcrun simctl install "$id" "$app"
container=$(xcrun simctl get_app_container "$id" org.saturn.localdesk data)
rm -f "$container/Documents/smoke.txt"
xcrun simctl launch "$id" org.saturn.localdesk --check
for _ in $(seq 1 90); do
 if test -f "$container/Documents/smoke.txt" && grep -q '^passed$' "$container/Documents/smoke.txt"; then
  echo 'PASS iPhone simülatörü · açılış, komutlar, reddetme, saat, cihaz durumu, iptal ve durdurma'
  exit 0
 fi
 sleep 1
done
echo 'FAIL Yerel uygulamadan sonuç gelmedi'
xcrun simctl spawn "$id" log show --last 2m --predicate 'process == "Saturn"' --style compact | tail -50 || true
exit 1
