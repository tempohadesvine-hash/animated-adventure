#!/usr/bin/env bash
# Moore Tech app launcher: ./mt list | open <app> | serve [port]
set -euo pipefail
cd "$(dirname "$0")"
apps() { for f in *.html; do [ "$f" = index.html ] || echo "${f%.html}"; done; }
case "${1:-list}" in
  list) apps ;;
  open)
    app="${2:-index}"
    [ -f "$app.html" ] || { echo "No app called '$app'. Try: ./mt list" >&2; exit 1; }
    if command -v open >/dev/null; then open "$app.html"
    elif command -v xdg-open >/dev/null; then xdg-open "$app.html"
    else echo "$PWD/$app.html"; fi ;;
  serve) echo "http://localhost:${2:-8080}"; python3 -m http.server "${2:-8080}" --bind 127.0.0.1 ;;
  *) echo "Usage: ./mt list | open <app> | serve [port]" >&2; exit 1 ;;
esac
