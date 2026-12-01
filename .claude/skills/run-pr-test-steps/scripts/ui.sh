#!/bin/bash
# Lists what's on screen, one element per line: class | text | content-desc.
#   ui.sh                 the app's elements
#   ui.sh --all           every window, including system UI (share sheet, permission dialogs, launcher)
#   ui.sh shot <file.png> saves a screenshot first, then lists the app's elements
# Env: ANDROID_SERIAL picks the device when several are connected.
set -euo pipefail
scope=app
if [ "${1:-}" = "--all" ]; then scope=all; shift; fi
if [ "${1:-}" = "shot" ]; then
  out="${2:?usage: ui.sh shot <file.png>}"
  mkdir -p "$(dirname "$out")"
  android screen capture --output "$out" >/dev/null
  echo "screenshot: $out"
fi
android layout --flat --no-idle 2>/dev/null | SCOPE=$scope python3 -c '
import json, os, sys
data = json.load(sys.stdin)
windows = data if isinstance(data, list) else [data]
if os.environ["SCOPE"] == "app":
    windows = [w for w in windows if w.get("type") == "APPLICATION"]
for w in windows:
    for e in w.get("content", []):
        text = (e.get("text") or "").strip()
        desc = (e.get("content-desc") or e.get("contentDesc") or "").strip()
        if text or desc:
            print((e.get("class") or "").split(".")[-1], "|", text[:70], "|", desc[:90])
'
