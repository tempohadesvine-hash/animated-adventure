# Camera Guard

An Android app that watches every camera on the phone and won't stop alerting while any app has one open.

- Listens to Android's camera availability signal (`CameraManager.AvailabilityCallback`), which changes whenever any app opens or closes a camera, so it catches any app using one.
- While a camera is on: a red "Turn the camera off" alarm notification, vibration every 5 seconds, and an optional alarm sound, until every camera is closed.
- One tap opens camera access settings. On Android 12 and later, the **Camera access** tile in Quick Settings turns the camera off for every app.
- Restarts itself after a reboot unless you switched it off.
- Idea queue built in.

## Get the APK

Every push to this folder builds an APK with GitHub Actions. Download `CameraGuard.apk` from the newest **Camera Guard build** under Releases, open it on the phone and allow the install. Then open the app and allow notifications.

## Build it yourself

Open this folder in Android Studio and press Run, or with Gradle 8.7+ and JDK 17: `gradle assembleDebug`.

## CLI: `camguard`

From a computer with adb and USB debugging on:

```
./camguard status        # CAMERA ON (with the app's package) or All cameras off
./camguard watch 2       # beep while a camera is on
./camguard block         # Camera access off for every app (Android 12+)
./camguard unblock
./camguard install CameraGuard.apk
```
