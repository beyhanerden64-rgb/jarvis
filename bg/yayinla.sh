#!/usr/bin/env bash
# SATÜRN'ü canlıya almanın TEK yolu. Kullanım: bg/yayinla.sh   (commit atılmış olmalı)
# Testler kapi/<sürüm> dalında koşar; hepsi yeşilse aynı commit jarvis-gemini'ye geçer. Kırmızıysa canlıya DOKUNULMAZ.
set -euo pipefail
R=beyhanerden64-rgb/jarvis; cd "$(git rev-parse --show-toplevel)"
[ -z "$(git status --porcelain)" ] || { echo "Commit atılmamış değişiklik var."; exit 1; }
V=$(grep -o "jarvis-app-[0-9.]*" sw.js | head -1 | sed 's/jarvis-app-//'); H=$(git rev-parse HEAD)
git fetch -q origin jarvis-gemini
git merge-base --is-ancestor FETCH_HEAD HEAD || { echo "Canlıda sende olmayan yeni sürüm var: önce git rebase origin/jarvis-gemini"; exit 1; }
[ "$(git show FETCH_HEAD:sw.js | grep -o "jarvis-app-[0-9.]*" | head -1)" != "jarvis-app-$V" ] || { echo "Sürüm yükseltilmemiş ($V): telefonlar eski dosyayı kullanır."; exit 1; }
D=kapi/$V-${H:0:7}   # dal adı commit'e özel: aynı sürüm numarasını seçen başka oturumun koşusunu iptal etmez, kodunu ezmez
git -c push.negotiate=true push -qf origin "$H:refs/heads/$D"; echo "Kapı: $D ($H)"
kosu() { gh api "repos/$R/actions/workflows/saturn-kapi.yml/runs?head_sha=$H&per_page=1" --jq '.workflow_runs[0]|"\(.id) \(.status) \(.conclusion)"' 2>/dev/null; }
read -r ID S C <<<"$(kosu)" || true
if [ "${S:-}" = completed ] && [ "${C:-}" != success ]; then gh run rerun "$ID" --failed -R "$R"; sleep 15; fi   # aynı commit yeniden deneniyor: eski sonucu okuma
for _ in $(seq "${KAPI_TUR:-160}"); do sleep 20; read -r ID S C <<<"$(kosu)"; [ "$S" = completed ] && break; done
if [ "${C:-}" != success ]; then echo "✗ KAPI AÇILMADI (${S:-?} ${C:-?}) — canlı sürüm değişmedi: https://github.com/$R/actions/runs/${ID:-}"; gh api "repos/$R/actions/runs/$ID/jobs" --jq '.jobs[]|"\(.name): \(.conclusion)"'; exit 1; fi
git -c push.negotiate=true push -q origin "$H:refs/heads/jarvis-gemini"; echo "✓ $V canlıya alındı."; git push -q origin ":refs/heads/$D" 2>/dev/null || true
