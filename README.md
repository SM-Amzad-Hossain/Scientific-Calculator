# Calc Pro — CASIO Model Calculator

A responsive calculator web app with **63 model-specific CASIO profiles**, offline PWA support, and Android APK packaging through Capacitor.

## CASIO catalogue

The all-category catalogue contains:

- **49 standard scientific models** — MS, ES PLUS, ClassWiz EX, ClassWiz CW, and VN X listings, including packaging/colour variants and the eight EX variants.
- **6 graphic models** — CG100, CG50, 7400GIII, 9750GII, 9860GIII, and 9860GII SD.
- **1 CAS-graphic model** — CP400.
- **4 programmable models** — 3650PII, 50FHII, 50F II, and 5800P.
- **3 financial models** — FC-100V, FC-100V-2, and FC-200V-2.

Use the model selector or **Browse 63** to search and filter the catalogue. Every listing has its own profile object containing:

- display style and resolution metadata;
- device colours, key shape, and key order;
- scientific/basic keypads;
- available functions and capability gates;
- model/series-specific tools where supported.

The interface includes CW/EX rounded keys, MS/ES PLUS rectangular keys, graphic and ClassPad display treatments, and financial/program layouts. It is an interactive model profile, not a claim of bit-for-bit hardware emulation; packaging and colour variants retain separate entries and appearance settings.

## Features

- **Scientific and Basic modes**, with model-specific key layouts.
- Safe recursive-descent expression parser; the app does not use `eval()`.
- Trigonometry, logarithms, roots, powers, factorials, constants, and RAD/DEG/GRAD selection.
- Model-gated statistics, equation solving, numerical calculus, base-n conversion, graphing, tables, variables, and memory.
- Programmable-model expression sandbox and financial calculations, including FC-200V-2 bond/depreciation tools.
- Searchable 63-model browser, dark/light app themes, keyboard input, remembered preferences, responsive layout, and offline PWA caching.

## Run the web app

Requirements: Node.js 18 or newer and npm.

```bash
npm install
npm run serve
```

Open the preview URL shown in the terminal (the default is port `3000`). The server binds to `0.0.0.0`, so it also works in a hosted preview environment.

## Run the tests

```bash
npm test
```

The suite covers the original arithmetic/parser tests, new statistics/variables/financial functions and profile gates, plus catalogue count, category, layout, and capability regression tests.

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

The repository also includes a GitHub Actions debug-APK workflow. Push to the active Arena branch to build, upload the artifact, and publish a GitHub Release asset. A local APK is not required for web development.

## Project layout

```text
www/                    Web app and PWA assets
  index.html
  css/styles.css
  js/mathcore.js        DOM-free safe expression evaluator
  js/casio-models.js    63-model catalogue and per-model profiles
  js/app.js             Profile-driven calculator UI controller
scripts/build.js        Copies www/ to dist/ for Capacitor
scripts/serve.js        Local static preview server
test/                   Parser, extended math, and catalogue tests
capacitor.config.ts     Android/WebView packaging configuration
android/                Generated Capacitor Android native project
```
