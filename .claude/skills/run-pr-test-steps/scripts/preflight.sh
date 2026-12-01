#!/bin/bash
# Checks what a test run needs before step 1: a device, the dev server (for dev builds), the backend.
#   preflight.sh [backend-url]   e.g. preflight.sh http://localhost:3000
set -uo pipefail
echo "Devices:"; adb devices | sed 1d | grep -v '^$' || echo "  none: start an emulator or plug in a phone"
printf "Metro (dev builds need it): "; curl -s -m 3 -o /dev/null -w "%{http_code}\n" localhost:8081/status || echo "not running"
if [ -n "${1:-}" ]; then printf "Backend %s: " "$1"; curl -s -m 5 -o /dev/null -w "%{http_code}\n" "$1" || echo "unreachable"; fi
printf "Keyboard shown: "; adb shell dumpsys input_method | grep -m1 -o 'mInputShown=[a-z]*' || echo "unknown"
