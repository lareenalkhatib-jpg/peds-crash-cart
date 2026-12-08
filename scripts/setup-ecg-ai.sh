#!/usr/bin/env bash
# One-time setup for the AI ECG reading (adult app).
# Run it in Google Cloud Shell (shell.cloud.google.com), signed in with the Google account that owns
# the Firebase project. Before running: the Firebase project must be on the Blaze (pay-as-you-go) plan,
# and you need an Anthropic API key (console.anthropic.com > API keys).
#
#   git clone https://github.com/lareenalkhatib-jpg/peds-crash-cart.git && bash peds-crash-cart/scripts/setup-ecg-ai.sh
#
# Run it again to update the server function after code changes (press Enter to keep the saved key).
set -euo pipefail
PROJECT=peds---crash--cart
cd "$(dirname "$0")/.."
FB="npx -y firebase-tools@15"

echo "== Checking access to Firebase project $PROJECT"
if ! $FB projects:list --json >/dev/null 2>&1; then $FB login --no-localhost; fi

echo "== Turning on the Google Cloud services the function needs"
gcloud services enable cloudfunctions.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com \
  run.googleapis.com secretmanager.googleapis.com eventarc.googleapis.com --project "$PROJECT"

echo
echo "Paste your Anthropic API key and press Enter (it will not be shown)."
echo "Press Enter on its own to keep the key that is already saved."
read -rs KEY; echo
if [ -n "$KEY" ]; then
  printf %s "$KEY" | $FB functions:secrets:set ANTHROPIC_API_KEY --project "$PROJECT" --data-file=- --force
fi
unset KEY

echo "== Installing and deploying the server function and the Firestore rules"
(cd functions && npm install --omit=dev --no-audit --no-fund)
$FB deploy --only functions,firestore:rules --project "$PROJECT" --force

echo
echo "Done. Next: open the adult app as an admin, go to the ECG tab and test with a real ECG photo."
echo "When you are happy, switch it on for staff in admin.html (AI ECG reading)."
