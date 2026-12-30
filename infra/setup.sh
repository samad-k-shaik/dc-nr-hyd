#!/usr/bin/env bash
# Why this file: everyone creates the same Google Cloud resources, without clicking by hand.
# It prepares Google Cloud for Task 01: one bucket and one service account.
#
# THIS CHANGES GOOGLE CLOUD AND CAN COST MONEY. Ask the reviewer before you run it.
#
# How to run it (use your own values):
#   PROJECT=your-project-id USER_EMAIL=you@example.com bash infra/setup.sh
set -euo pipefail

: "${PROJECT:?Set PROJECT to your development project id}"
: "${USER_EMAIL:?Set USER_EMAIL to the email you use for Google Cloud}"

BUCKET="gs://${PROJECT}-doc-ai"
SA="doc-ai-backend@${PROJECT}.iam.gserviceaccount.com"

echo "1. Turn on the Google services we need"
gcloud services enable storage.googleapis.com iamcredentials.googleapis.com --project="$PROJECT"

echo "2. Create the bucket (skipped if it is already there)"
if ! gcloud storage buckets describe "$BUCKET" --project="$PROJECT" >/dev/null 2>&1; then
  gcloud storage buckets create "$BUCKET" --project="$PROJECT" \
    --location=asia-south1 --uniform-bucket-level-access
fi

echo "3. Create the service account (skipped if it is already there)"
if ! gcloud iam service-accounts describe "$SA" --project="$PROJECT" >/dev/null 2>&1; then
  gcloud iam service-accounts create doc-ai-backend --project="$PROJECT" \
    --display-name="Doc AI backend"
fi

echo "4. Let the service account use this bucket only"
gcloud storage buckets add-iam-policy-binding "$BUCKET" \
  --member="serviceAccount:$SA" --role=roles/storage.objectAdmin

echo "5. Let you sign links as the service account"
gcloud iam service-accounts add-iam-policy-binding "$SA" --project="$PROJECT" \
  --member="user:$USER_EMAIL" --role=roles/iam.serviceAccountTokenCreator

echo "Done. Now sign in with:"
echo "  gcloud auth application-default login --impersonate-service-account=$SA"
