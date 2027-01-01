# TulipDoku for Android

A small app that opens https://klorluabi.github.io/flower-doku/ full screen in the phone's own browser engine (a Trusted Web Activity). Game updates reach players through the website; a new app version is needed only for changes in this folder.

## Where to change what

| What | File |
| --- | --- |
| Version | `gradle.properties` (raise `VERSION_CODE` for every upload) |
| Icon foreground | `app/src/main/res/drawable-xxxhdpi/ic_launcher_foreground.png`, 432 x 432, main shape inside the middle 264 x 264 |
| Icon background | `app/src/main/res/drawable/ic_launcher_background.xml`, or delete it and add `drawable-xxxhdpi/ic_launcher_background.png`, 432 x 432 |
| Splash picture | `app/src/main/res/drawable-xxhdpi/splash.png`, transparent corners |
| Pink, name, address | `app/src/main/res/values/` |

The current pictures are placeholders made from the website's icons.

## Building

Needs JDK 17 or newer and the Android SDK (platform 36): `./gradlew :app:assembleDebug`.

On GitHub: put this folder in the repository as `android/`, copy `workflow/android.yml` to `.github/workflows/android.yml`, then run "Android app" from the Actions tab. It always makes a debug APK. It makes a signed AAB only when these repository secrets exist:

- `ANDROID_KEYSTORE_BASE64`: the upload keystore, from `base64 -w0 upload.keystore`
- `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`

Make the key on your own computer and keep a backup outside the repository:
`keytool -genkeypair -v -keystore upload.keystore -alias upload -keyalg RSA -keysize 2048 -validity 10000`

In a public repository, anyone signed in to GitHub can download the files that a run produces.

## Removing the address bar: assetlinks.json

The browser hides its address bar only after the website confirms that it belongs to this app. It looks in one place, the root of the domain:

    https://klorluabi.github.io/.well-known/assetlinks.json

The game's repository is published under `/flower-doku/`, so it cannot serve that address. What is needed:

1. A public repository named exactly `klorluabi.github.io`, with GitHub Pages on. The game keeps its address.
2. In it, `.well-known/assetlinks.json` (template: `assetlinks/assetlinks.json`) and an empty file named `.nojekyll`; without that file GitHub Pages leaves out folders that start with a dot.
3. Real fingerprints instead of the placeholders. The address must then answer directly, without a redirect.

**Without it** the game still opens and plays, but as a browser tab inside the app: the address bar stays at the top, and the full screen and hidden clock from the app do not apply at the start.

**Which fingerprint.** Google Play signs the app again with its own key before it reaches players (Play App Signing). So the SHA-256 that matters is that of the *app signing key certificate*, shown in Play Console on the app signing page after the first upload. The *upload key* fingerprint covers only copies you sign and install yourself; list both if you do that. Using only the upload key is the usual reason the address bar stays for players.

The file approves the app for the whole `klorluabi.github.io` domain, not just the game.

**Testing before that:** each GitHub run signs its debug APK with a new throwaway key, so the address bar is expected there, and an older debug APK must be uninstalled first.
