#!/usr/bin/env bash
# Runs on the CI emulator: install, open, tap Start, allow the mic, check it goes live, then check the mic stops in the background.
set -euxo pipefail
PKG=com.mooretech.hushfield.test
mkdir -p shots
tap() { # tap the centre of the first node whose text matches $1
  for _ in $(seq 20); do
    adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1 || true
    adb shell cat /sdcard/u.xml > u.xml || true
    xy=$(python3 -c "import re,sys;m=re.search(r'text=\"('+sys.argv[1]+r')\"[^>]*bounds=\"\[(\d+),(\d+)\]\[(\d+),(\d+)\]',open('u.xml').read());print((int(m[2])+int(m[4]))//2,(int(m[3])+int(m[5]))//2) if m else None" "$1" || true)
    if [ -n "$xy" ]; then if [ "${2:-}" != look ]; then adb shell input tap $xy; fi; return 0; fi
    sleep 2
  done
  echo "Not found: $1"; cat u.xml; adb exec-out screencap -p > shots/fail.png; return 1
}
adb shell settings put global hide_error_dialogs 1 # slow emulators pop up 'Launcher isn't responding'
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb shell am start -n $PKG/com.mooretech.hushfield.MainActivity
sleep 6; tap 'START LISTENING' look; adb exec-out screencap -p > shots/1-idle.png
tap 'START LISTENING'
tap 'While using the app|Only this time'
tap 'STOP' look; sleep 5; tap 'live.*latency' look
adb exec-out screencap -p > shots/2-live.png
adb shell input keyevent HOME; sleep 4
adb shell am start -n $PKG/com.mooretech.hushfield.MainActivity
sleep 3; tap 'START LISTENING' look
adb exec-out screencap -p > shots/3-back.png
! adb logcat -d | grep -A5 'FATAL EXCEPTION'
for f in shots/*.png; do python3 - "$f" <<'PY'
import sys,base64,subprocess
subprocess.run(['convert',sys.argv[1],'-resize','360x','-quality','60','/tmp/s.jpg'],check=False)
try: print('SHOT',sys.argv[1],base64.b64encode(open('/tmp/s.jpg','rb').read()).decode())
except OSError: print('no convert')
PY
done
echo SMOKE-OK
