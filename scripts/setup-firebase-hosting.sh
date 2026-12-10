#!/usr/bin/env bash
# One-time setup, run in Google Cloud Shell by the owner of the Firebase project.
# Creates a deploy-only service account so GitHub can publish the app to Firebase Hosting.
set -euo pipefail
P=peds---crash--cart
NAME=github-hosting-deploy
SA=$NAME@$P.iam.gserviceaccount.com
KEY=~/firebase-deploy-key.json
gcloud config set project "$P" >/dev/null
echo "Turning on Firebase Hosting..."
gcloud services enable firebasehosting.googleapis.com iam.googleapis.com serviceusage.googleapis.com >/dev/null
curl -s -o /dev/null -X POST -H "Authorization: Bearer $(gcloud auth print-access-token)" \
  -H "Content-Type: application/json" -d '{}' \
  "https://firebasehosting.googleapis.com/v1beta1/projects/$P/sites?siteId=$P" || true
echo "Creating the deploy account..."
gcloud iam service-accounts describe "$SA" >/dev/null 2>&1 || \
  gcloud iam service-accounts create "$NAME" --display-name="GitHub Hosting deploy" >/dev/null
for r in roles/firebasehosting.admin roles/serviceusage.serviceUsageConsumer roles/serviceusage.apiKeysViewer; do
  gcloud projects add-iam-policy-binding "$P" --member="serviceAccount:$SA" --role="$r" --condition=None -q >/dev/null
done
rm -f "$KEY"
gcloud iam service-accounts keys create "$KEY" --iam-account="$SA" >/dev/null
echo
echo "=== Copy EVERYTHING between the two lines (including the { and }) ==="
echo "------------------------------------------------------------------"
cat "$KEY"
echo "------------------------------------------------------------------"
echo "Paste it into GitHub as the secret FIREBASE_SERVICE_ACCOUNT."
read -r -p "Press Enter once you have saved it in GitHub (the key file will then be deleted)... " _
rm -f "$KEY"
echo "Done. Tell Claude it's ready."
