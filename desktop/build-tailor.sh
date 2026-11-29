#!/bin/sh
# Builds the "Ilelah Tailor" Windows installer (separate app name, install folder, data folder and licence from the main app).
# Run from the desktop/ folder on a machine that has already done "npm install" in desktop/ and has makensis.
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
IBS_EDITION=tailor node build.mjs
rm -rf .tailor && mkdir -p .tailor
cp -r desktop .tailor/desktop && rm -rf .tailor/desktop/dist .tailor/desktop/node_modules .tailor/desktop/*.exe
cp -r www .tailor/www
ln -s "$ROOT/desktop/node_modules" .tailor/desktop/node_modules
cd .tailor/desktop
node -e '
const fs=require("fs");const p=JSON.parse(fs.readFileSync("package.json"));
p.name="ilelah-tailor-desktop";p.productName="Ilelah Tailor";p.build.appId="com.ilelah.tailor.desktop";p.build.productName="Ilelah Tailor";
fs.writeFileSync("package.json",JSON.stringify(p,null,2));'
npx electron-builder --win dir --x64
makensis -V1 -DTAILOR installer.nsi
cp Ilelah-Tailor-Setup-*.exe "$ROOT/desktop/"
echo "Done: desktop/Ilelah-Tailor-Setup-*.exe"
