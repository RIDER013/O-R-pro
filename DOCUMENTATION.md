# Q-R Pro — Full Documentation

## 1. Overview

Q-R Pro is an Android QR-code and barcode utility developed by RIDER. It can scan codes with the device camera or from an image, generate QR codes for common information, keep a local scan history, and share or save generated QR images.

The app is built with React, TypeScript, Vite and Capacitor. The Android wrapper provides access to native Android features.

## 2. Main features

### Scan
- Scan QR codes and supported barcodes using the camera.
- Select an image from the device and attempt to decode its QR code or barcode.
- Display decoded content in a result view.
- Recognize common content types such as web links, phone numbers, email addresses, SMS, contacts (vCard), UPI payment details and Wi-Fi configuration.
- Treat untrusted links cautiously; the app presents a confirmation step before opening an external URL.

### Generate
- Generate QR codes for URLs, text, Wi-Fi networks, phone numbers and email addresses.
- Customize the QR appearance using the generator controls.
- Save a generated QR image to the device gallery on supported native Android devices.
- Share a generated QR image using the system share sheet.

### History and settings
- Keep scan history and app preferences locally on the device.
- Review and manage saved scan history.
- Export/backup history where supported by the app.
- Choose the app's appearance, including Day Mode.

### Android Quick Settings tile
- Android builds include a Q-R Pro Quick Settings tile labelled “Q-R Pro” with the subtitle “Scan QR” on Android versions that support tile subtitles.
- Add the tile manually from the Android Quick Settings edit screen.
- Tapping the tile launches Q-R Pro and routes to the Scanner screen.
- Availability and tile-edit steps can vary by Android manufacturer and system version.

## 3. Privacy and permissions

- Camera permission is used for live QR/barcode scanning.
- Scanned content, history and settings are designed to remain on-device in local storage.
- No account or login is required for the core app.
- The app does not automatically initiate UPI payments. Review payment details in your trusted payment app before proceeding.
- Be careful when opening unknown links or acting on decoded content.

Android may display permission prompts when a feature first needs access. Camera permission can also be changed later in Android Settings.

## 4. Sharing behavior

On native Android, scan-result sharing uses the Android share sheet through Capacitor Share. On the web, the app uses the browser's Web Share API when available. If sharing is unavailable or the share attempt is cancelled, the current implementation falls back to copying the scanned text to the clipboard. This is intentional fallback behavior; users can clear the clipboard by copying something else.

Generated QR images use the native save/share helpers on Android and browser download/share behavior on the web.

## 5. Technology

- React + TypeScript for the interface and application logic.
- Vite for development and web production builds.
- Capacitor for Android integration.
- QR/barcode decoding and QR generation utilities included in the project dependencies.
- GitHub Actions workflow at `.github/workflows/android.yml` for automated Android debug APK builds.

## 6. Requirements for development

- Node.js 22
- JDK 21
- Android SDK 36, including Android build-tools 36.0.0
- Android Studio for the Android Studio build route

## 7. Run locally

From the repository root:

```bash
npm install
npm run dev
```

Create and run the web production build:

```bash
npm run test
npx tsc --noEmit
npm run build
```

The production web output is written to `dist/`.

## 8. Build Android

For a fresh Capacitor Android project:

```bash
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

If the `android/` directory already exists, do not run `npx cap add android` again. Run `npx cap sync android` and open the existing Android project.

In Android Studio, allow Gradle sync to complete, then select **Build > Build Bundle(s) / APK(s) > Build APK(s)**. The debug APK is normally generated at:

`android/app/build/outputs/apk/debug/app-debug.apk`

## 9. GitHub Actions APK

1. Open the repository's **Actions** tab.
2. Select **Build Android APK**.
3. Open a successful run (or use **Run workflow** if available).
4. Download the **Q-R-Pro-debug-apk** artifact.
5. Extract the downloaded ZIP.
6. Install the extracted `app-debug.apk` on an Android device.

Do not try to install the ZIP itself. Android's “Parsing failed” message can occur if the ZIP was not extracted or the APK is incomplete.

The automated workflow builds a debug APK. A store/distribution release requires a separately configured signing key and a signed release build. Never commit signing keys, passwords or keystore files to the public repository.

## 10. App identity and launcher icon

The visible app name, developer name and generated file prefix are configured in `src/config.ts`:

```ts
export const appName = 'Q-R Pro';
export const developerName = 'RIDER';
export const filePrefix = 'qr-pro';
```

The Android application ID is configured in `capacitor.config.json`. Changing it after generating the Android project also requires updating the generated Android namespace/application ID before rebuilding.

To replace the launcher icon, replace this exact image while keeping its filename:

`public/assets/aistudio/qr-pro-icon-fullbleed__1__0a8608bc.png`

The image must be a square PNG and at least 512 × 512 pixels. The Android workflow converts it into launcher icon resources.

## 11. Repository structure

- `src/App.tsx` — app shell, navigation state and top-level screen coordination.
- `src/components/ScannerScreen.tsx` — camera and image-based scanning.
- `src/components/CreateScreen.tsx` — QR generation, save and share controls.
- `src/components/ScanResultModal.tsx` — decoded result presentation and sharing.
- `src/components/ExternalLinkModal.tsx` — external-link confirmation.
- `src/components/HistoryScreen.tsx` — scan history.
- `src/components/SettingsScreen.tsx` — user preferences.
- `src/utils/qrParser.ts` — QR payload parsing and helper functions.
- `src/utils/native.ts` — native/web save, share and URL helpers.
- `src/utils/storage.ts` — local persistence helpers.
- `src/tests/qrTests.ts` and `src/tests/run.ts` — QR utility tests.
- `.github/workflows/android.yml` — Android debug build automation.

## 12. Troubleshooting

**Camera does not start**
- Confirm camera permission is granted in Android Settings.
- Close and reopen the scanner, then try again.
- Check that another app is not currently using the camera.

**An image does not decode**
- Try a clearer, higher-resolution image with the complete code visible.
- Avoid glare, blur, extreme cropping or very low contrast.
- Try another image if the code itself is damaged.

**Gallery save does not appear**
- Confirm the app is installed as an Android build with the required media capability.
- Check the device's Photos/Gallery app and its albums.
- Web builds download the image rather than writing to a native gallery.

**Share sheet is cancelled**
- The current scan-result flow falls back to copying the scanned text when sharing is cancelled or unavailable.

**Quick Settings tile is missing**
- Open Android Quick Settings, choose Edit, find Q-R Pro and add it.
- Some Android versions or manufacturers may arrange third-party tiles differently.
- Install a build that includes the Quick Settings tile service.

**APK installation fails**
- Extract the artifact ZIP first.
- Install the APK, not the ZIP.
- Ensure the APK download completed successfully.

## 13. Pre-release device verification

Before publishing, test on a physical Android device:
- Live camera scanning.
- Image/gallery scanning.
- Saving a generated QR image to Gallery/Photos.
- Sharing a scan result and a generated QR image.
- Adding the Q-R Pro Quick Settings tile and tapping it.
- Testing the intended signed release APK, not only the debug APK.
- Checking the app name and listing availability on intended distribution platforms.

## 14. License and third-party assets

Review the licences of all third-party packages, fonts, icons and other assets before commercial distribution. Add a repository licence file only after choosing the licence that accurately reflects the owner's intended permissions.
