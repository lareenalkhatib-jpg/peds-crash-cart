#!/usr/bin/env bash
# Publish the admin-approved preview to the live app.
set -euo pipefail
cd "$(dirname "$0")/.."
test -f preview/index.html
cp preview/index.html preview/auth-gate.js preview/admin.html preview/fb-config.js preview/icon-192.png .
cp preview/img/* img/
cp preview/fb/* fb/
# Force phones to fetch the new version: bump the offline-cache name.
n=$(grep -o "peds-cart-v[0-9]*" sw.js | grep -o "[0-9]*$")
sed -i "s/peds-cart-v$n/peds-cart-v$((n + 1))/" sw.js
echo "Published preview to live (cache v$((n + 1)))."
