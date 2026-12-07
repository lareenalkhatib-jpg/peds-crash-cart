#!/usr/bin/env bash
# Copy the live app into preview/ (admins-only test copy).
# The preview has no manifest or service worker, so it is never installed or cached.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p preview
cp index.html admin.html icon-192.png preview/
cp *.js preview/
rm -f preview/sw.js
mkdir -p preview/img preview/fb
cp img/* preview/img/
cp fb/* preview/fb/
mkdir -p preview/adult
cp adult/* preview/adult/
echo "Preview refreshed from the live app."
