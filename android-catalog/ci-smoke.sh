#!/usr/bin/env bash
# Runs on the CI emulator: install, open, scroll to the end, leave and come back.
set -euxo pipefail
PKG=com.mooretech.catalog.test
mkdir -p shots
tap() { # tap the centre of the first node whose text matches $1
  for _ in $(seq 20); do
    adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1 || true
    adb shell cat /sdcard/u.xml > u.xml || true
    xy=$(python3 -c "import re,sys;m=re.search(r'text=\"('+sys.argv[1]+r')\"[^>]*bounds=\"\[(\d+),(\d+)\]\[(\d+),(\d+)\]',open('u.xml').read());print((int(m[2])+int(m[4]))//2,(int(m[3])+int(m[5]))//2) if m else None" "$1" || true)
    if grep -q "isn't responding" u.xml && grep -q 'text="Wait"' u.xml; then # the emulator's own launcher froze: dismiss its popup
      adb shell input tap $(python3 -c "import re;m=re.search(r'text=\"Wait\"[^>]*bounds=\"\[(\d+),(\d+)\]\[(\d+),(\d+)\]',open('u.xml').read());print((int(m[1])+int(m[3]))//2,(int(m[2])+int(m[4]))//2)"); sleep 2; continue
    fi
    if [ -n "$xy" ]; then if [ "${2:-}" != look ]; then adb shell input tap $xy; fi; return 0; fi
    sleep 2
  done
  echo "Not found: $1"; cat u.xml; adb exec-out screencap -p > shots/fail.png; return 1
}
adb shell settings put global hide_error_dialogs 1 # slow emulators pop up 'Launcher isn't responding'
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb shell am start -n $PKG/com.mooretech.catalog.MainActivity
sleep 6; tap 'Tip jar' look; adb exec-out screencap -p > shots/1-top.png
tap '.5'; sleep 8 # a tip button must hand over to the phone's browser
adb shell dumpsys activity activities | grep 'ResumedActivity' | tee r.txt
if grep -q "$PKG" r.txt || ! grep -qi 'chrome\|browser' r.txt; then echo "Tip button did not open the browser"; exit 1; fi
adb shell am start -n $PKG/com.mooretech.catalog.MainActivity
sleep 3; tap 'Tip jar' look
for _ in $(seq 14); do adb shell input swipe 500 1700 500 500 200; done; sleep 2
tap 'Ideas are saved on this device only.' look; adb exec-out screencap -p > shots/2-end.png
adb shell input keyevent HOME; sleep 2
adb shell am start -n $PKG/com.mooretech.catalog.MainActivity
sleep 3; tap 'Ideas are saved on this device only.' look
! adb logcat -d | grep -A5 'FATAL EXCEPTION'
echo SMOKE-OK
