#!/usr/bin/env bash
# hirecall gcp-deploy: put the HireCall site on Firebase Hosting in a Google Cloud project.
# Usage (in Google Cloud Shell, which has git and firebase preinstalled):
#   ./gcp-deploy.sh [PROJECT_ID]        deploy the site
#   ./gcp-deploy.sh preview [PROJECT_ID] deploy to a 7-day preview link only
#   ./gcp-deploy.sh status [PROJECT_ID]  show the live site's address
set -euo pipefail
cd "$(dirname "$0")"
cmd=deploy
case "${1:-}" in preview|status|deploy) cmd=$1; shift;; esac
PROJECT="${1:-${GOOGLE_CLOUD_PROJECT:-project-d36a4e41-cb82-458c-9e2}}"
command -v firebase >/dev/null || npm i -g firebase-tools
# In Cloud Shell, reuse the signed-in Google account.
if [ -n "${CLOUD_SHELL:-}" ] && ! firebase projects:list >/dev/null 2>&1; then
  firebase login --no-localhost
fi
# Turn the Google Cloud project into a Firebase project once (no-op if it already is).
firebase projects:list 2>/dev/null | grep -q "$PROJECT" || firebase projects:addfirebase "$PROJECT"
case "$cmd" in
  deploy)  firebase deploy --only hosting --project "$PROJECT" ;;
  preview) firebase hosting:channel:deploy preview --expires 7d --project "$PROJECT" ;;
  status)  firebase hosting:sites:list --project "$PROJECT" ;;
esac
echo "Site: https://$PROJECT.web.app"
