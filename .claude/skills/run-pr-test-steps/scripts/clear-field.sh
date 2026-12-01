#!/bin/bash
# Empties a text field. `android input text` appends, so clear before typing a new value.
#   clear-field.sh "<selector>" [max-chars]   e.g. clear-field.sh "desc=/^Invite code$/" 80
set -euo pipefail
selector="${1:?usage: clear-field.sh <selector> [max-chars]}"
count="${2:-80}"
android input tap "$selector" >/dev/null
adb shell input keyevent KEYCODE_MOVE_END
# One adb call with many keycodes is much faster than one call per character.
adb shell input keyevent $(printf 'KEYCODE_DEL %.0s' $(seq 1 "$count"))
