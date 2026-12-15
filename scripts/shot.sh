#!/usr/bin/env bash
# Usage: [COURSE=id] scripts/shot.sh '#/l/rag-request-path/4' out.png [dark]
# Screenshots the app with headless Chrome (or Chromium) and prints console errors.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
HASH="${1:-#/}"; OUT="${2:-/tmp/shot.png}"
QUERY="${COURSE:+?course=$COURSE}"   # a course other than the first one
BROWSER="$(command -v google-chrome-stable || command -v google-chrome || ls /opt/google/chrome/chrome 2>/dev/null || command -v chromium)"
PROFILE="$(mktemp -d)"; trap 'rm -rf "$PROFILE"' EXIT   # throwaway profile: never touches your own browser profile
FLAGS=(--headless=new --disable-gpu --hide-scrollbars --window-size=1440,1000 --virtual-time-budget=2500 --no-first-run --no-default-browser-check --user-data-dir="$PROFILE" --enable-logging=stderr --v=0)
[ "${3:-}" = dark ] && FLAGS+=(--force-dark-mode --blink-settings=preferredColorScheme=0)
"$BROWSER" "${FLAGS[@]}" --screenshot="$OUT" "file://$ROOT/index.html$QUERY$HASH" 2>&1 \
  | grep -E 'CONSOLE|Uncaught|ERROR:.*(js|html)' | grep -v -E 'dbus|gpu|viz|sandbox' || true
echo "saved $OUT"
