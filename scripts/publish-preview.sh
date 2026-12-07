#!/usr/bin/env bash
# Publish the admin-approved preview to the live app.
set -euo pipefail
cd "$(dirname "$0")/.."
test -f preview/index.html
cp preview/index.html preview/admin.html preview/icon-192.png .
cp preview/*.js .
cp preview/img/* img/
cp preview/fb/* fb/
mkdir -p adult
cp preview/adult/* adult/
# Force phones to fetch the new version: bump the offline-cache name.
n=$(grep -o "peds-cart-v[0-9]*" sw.js | grep -o "[0-9]*$")
sed -i "s/peds-cart-v$n/peds-cart-v$((n + 1))/" sw.js
sed -i -E "s/(codeblue|arrhythmia|auth-gate|fig|adult|ecg|practice)\.js(\?v=[0-9]+)?\"/\1.js?v=$((n + 1))\"/g" index.html adult/index.html
echo "Published preview to live (cache v$((n + 1)))."
