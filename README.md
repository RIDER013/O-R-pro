# Q-R Pro

Q-R Pro is an Android QR code and barcode utility. It scans QR codes and common barcode formats using the camera or an image, creates QR codes for links, text, Wi-Fi, phone numbers, and email addresses, and lets users save/share QR images and back up scan history. Scan history and settings are stored locally on the device.

## Requirements

- Node.js 22
- JDK 21
- Android SDK 36 (including Android build-tools 36.0.0)
- Android Studio (only for the Android Studio build route)

## Development commands

```bash
npm install
npm run dev
npm run build
npm run test
npm run lint
```

- `npm run dev` starts the Vite development server.
- `npm run build` creates the production web build in `dist/`.
- `npm run test` runs the QR utility tests.
- `npm run lint` runs the TypeScript check.

## Build an APK with GitHub Actions

1. Open the repository on GitHub and select **Actions**.
2. Select **Build Android APK**, then choose **Run workflow** (or open a completed workflow run).
3. Wait until the workflow completes successfully.
4. In the completed run, download the **Q-R-Pro-debug-apk** artifact ZIP.
5. Extract the ZIP on your computer or phone.
6. Install the extracted `app-debug.apk` on your Android device. Allow installation from that source if Android asks.

**Important:** Extract the artifact ZIP before installing. If Android reports **“Parsing failed”**, the ZIP was not extracted or the APK file is incomplete.

## Build with Android Studio

From the project root, run:

```bash
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

Android Studio opens the generated `android/` project. Let Gradle sync finish, then build the debug APK from **Build > Build Bundle(s) / APK(s) > Build APK(s)**. The APK is generated under `android/app/build/outputs/apk/debug/app-debug.apk`.

If an `android/` folder already exists, skip `npx cap add android` and run `npx cap sync android`.

## Rebranding

Edit only `src/config.ts` to change the visible app name, developer name, and generated file prefix:

```ts
export const appName = 'Q-R Pro';
export const developerName = 'RIDER';
export const filePrefix = 'qr-pro';
```

To change the Android application ID, edit `appId` in `capacitor.config.json` **before** generating the Android project. For an existing Android project, also update the Android Gradle namespace/application ID in the generated Android project, then run `npx cap sync android`. Application IDs should be unique, lowercase, and use reverse-domain format (for example, `com.example.qrpro`).

The launcher icon can be customized by adding a 512×512 `public/icon.png`; the GitHub Actions workflow copies it into the Android launcher icon resources during the build.

## Privacy

- The app requests camera permission for scanning.
- Scan data, history, and settings are stored locally on the device.
- The app does not send scan data to a remote service.
- No API keys are required or used by the app.

## Troubleshooting

- **“Parsing failed” while installing:** download the artifact ZIP and extract it first; install the extracted `app-debug.apk`, not the ZIP.
- **Camera does not start:** allow camera permission in Android app settings and retry.
- **Android build fails after changing the app ID:** make sure the Capacitor app ID and generated Android Gradle application ID/namespace match, then sync and rebuild.
