# Calc Pro — Scientific & Basic Calculator

A modern calculator web app with two modes and Android APK packaging through Capacitor.

## Features

- **Scientific mode:** trigonometry, logarithms, powers, roots, factorials, constants, parentheses, and angle selection (RAD/DEG).
- **General / Basic mode:** a clean four-column keypad for everyday arithmetic.
- Dark and light themes, keyboard input, remembered preferences, responsive layout, and offline PWA caching.
- A safe recursive-descent expression parser; the app does not use `eval()`.

## Run the web app

Requirements: Node.js 18 or newer and npm.

```bash
npm install
npm run serve
```

Open the preview URL shown in the terminal (the default is port `3000`). The server binds to `0.0.0.0`, so it also works in a hosted preview environment.

## Run the math tests

```bash
npm test
```

The tests cover arithmetic, operator precedence, scientific functions, RAD/DEG conversion, factorials, and error handling.

## Build an Android APK

### Prerequisites

- Android Studio with an Android SDK installed.
- JDK 17 (Android Studio can use its bundled JDK).
- Node.js and npm on the build machine.

### Prepare the Capacitor project

The generated `android/` native project is included. From this repository:

```bash
npm install
npm run cap:sync
npx cap open android
```

Run `npm run cap:sync` after each web change. If you are starting from a web-only copy without `android/`, run `npx cap add android` once first. `npm run android` is a shortcut for syncing and opening Android Studio.

### Build the APK

In Android Studio, choose **Build → Build Bundle(s)/APK(s) → Build APK(s)**. You can also run this in a configured Android terminal:

```bash
cd android
./gradlew assembleDebug       # Windows: gradlew.bat assembleDebug
```

The debug APK is written to:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

For a release build, configure signing in Android Studio and use `./gradlew assembleRelease`.

> The web app, Capacitor configuration, tests, and build instructions are included here. An APK binary is not included because this workspace does not have Java or the Android SDK installed.

## Project layout

```text
www/                    Web app and PWA assets
  index.html
  css/styles.css
  js/mathcore.js        DOM-free expression evaluator
  js/app.js             Calculator UI controller
scripts/build.js        Copies www/ to dist/ for Capacitor
scripts/serve.js        Local static preview server
test/mathcore.test.js   Node math tests
capacitor.config.ts     Android/WebView packaging configuration
android/                Generated Capacitor Android native project
```
