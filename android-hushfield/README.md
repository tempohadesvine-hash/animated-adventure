# Hushfield for Android

Wraps [`../hushfield.html`](../hushfield.html) in a small native app. It works offline and has no internet permission. App ID `com.mooretech.hushfield`, Android 8 and up.

GitHub builds it on every change and tries it on an emulated phone: Actions → Hushfield Android → newest run → `hushfield-android`. The test app installs separately from the store version and shows the idea queue.

`./hushfield build | install | key | release | logs` does it locally (Java 17+ and the Android SDK).

## Put it on Google Play

1. Make a Play Console account: US$25 once, plus an ID check.
2. Run `./hushfield key`, back up the key and its password, then run `./hushfield release`.
3. Create the app in Play Console and upload the `.aab`. Text, answers and pictures are in `store/`.
4. New personal accounts need 12 testers opted in for 14 days in a row before going public.

Add 1 to `versionCode` in `app/build.gradle` for each upload. Never commit the key.
