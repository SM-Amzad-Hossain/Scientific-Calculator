#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
export ANDROID_SDK_ROOT="${ANDROID_SDK_ROOT:-$ANDROID_HOME}"
if [ -d "$HOME/.local/jdks/jdk-17" ]; then
  export JAVA_HOME="$HOME/.local/jdks/jdk-17"
  export PATH="$JAVA_HOME/bin:$PATH"
fi
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$PATH"

echo "1) Syncing web app into Capacitor Android project..."
cd "$ROOT_DIR"
npm run cap:sync

echo "2) Ensuring android/local.properties points to $ANDROID_HOME..."
printf "sdk.dir=%s\n" "$ANDROID_HOME" > "$ROOT_DIR/android/local.properties"

echo "3) Building debug APK locally..."
cd "$ROOT_DIR/android"
./gradlew assembleDebug

APK="$ROOT_DIR/android/app/build/outputs/apk/debug/app-debug.apk"
echo "Built: $APK"

DEVICE="${1:-}"
if [ -z "$DEVICE" ]; then
  DEVICE="$(adb devices | awk 'NR>1 && $2=="device" {print $1; exit}')"
fi

if [ -z "$DEVICE" ]; then
  echo "No connected Android device found. Connect your phone via USB debugging and re-run."
  exit 1
fi

echo "4) Installing APK on $DEVICE..."
if ! adb -s "$DEVICE" install -r "$APK"; then
  echo "Signature mismatch detected; replacing old app..."
  adb -s "$DEVICE" uninstall com.calcpro.app
  adb -s "$DEVICE" install "$APK"
fi

echo "5) Launching Calc Pro on $DEVICE..."
adb -s "$DEVICE" shell am force-stop com.calcpro.app
adb -s "$DEVICE" shell monkey -p com.calcpro.app -c android.intent.category.LAUNCHER 1 >/dev/null
echo "Done!"
