#!/usr/bin/env bash
# Prépare l'archive à déposer sur o2switch : dist/vtc-simulator-o2switch.zip
set -euo pipefail
racine="$(cd "$(dirname "$0")/.." && pwd)"
cd "$racine/simulateur"
npm run -s build
tmp="$(mktemp -d)"
cp dist/VTC_SIMULATOR.html "$tmp/index.html"
cp "$racine/deploiement/htaccess" "$tmp/.htaccess"
cp "$racine/deploiement/LISEZ-MOI.txt" "$tmp/LISEZ-MOI.txt"
mkdir "$tmp/api"
cp "$racine"/serveur/api/{index,noyau,config.exemple}.php "$tmp/api/"
archive="$racine/simulateur/dist/vtc-simulator-o2switch.zip"
(cd "$tmp" && zip -q -r -X -FS "$archive" index.html .htaccess LISEZ-MOI.txt api)
echo "$archive"
