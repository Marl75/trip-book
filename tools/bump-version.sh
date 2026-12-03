#!/bin/sh
# Change le numéro de version des fichiers de l'appli dans index.html (style.css?v=…, app.js?v=…)
# pour que les téléphones prennent la nouvelle version dès la mise en ligne. À lancer avant chaque push.
cd "$(dirname "$0")/.." || exit 1
V=$(date +%Y%m%d%H%M)
sed -i.bak -E "s/(style\.css|galerie\.css|airports\.js|flights\.js|logic\.js|i18n\.js|demo\.js|days\.js|map\.js|choose\.js|app\.js)(\?v=[0-9]+)?\"/\1?v=$V\"/g" index.html && rm -f index.html.bak
echo "version $V"
