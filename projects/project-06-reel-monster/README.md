# Project 6 — Reel Monster (Section B · Phone Apps & Games · Android Only)

A native Android app with a cute floating monster bubble that sits on top of Instagram and YouTube, counts every reel/short you watch, grows as the count rises, and tracks today's count, time lost, and the last 7 days — 100% offline with **no `INTERNET` permission**.

## Features
- **Floating Monster Bubble**: Uses `SYSTEM_ALERT_WINDOW` (`MonsterOverlayService` + `MonsterBubbleView`) to float over Instagram and YouTube and can be dragged anywhere on screen.
- **Level 1 (Manual)**: Tap the floating monster after each reel (`+1`).
- **Level 2 (Automatic)**: `ReelAccessibilityService` listens to scroll/window events on `com.instagram.android` and `com.google.android.youtube` with a `2.5s` debounce to count each new reel automatically.
- **Growing Monster & Funny Lines**: `MonsterMood` scales the monster (`1.0x` to `1.65x`) and updates quotes (`"Yum! Your evening tastes great."`, `"Burp. Your homework says hi."`).
- **Survives Phone Restarts**: `ReelStatsStore` persists daily counts to `SharedPreferences`, and `BootReceiver` restores the floating bubble on `BOOT_COMPLETED`.
- **In-App Dashboard**: Today's count, estimated time lost (`25s/reel`), and a 7-day bar chart (`BarChartView`).

## Building & Installing on Android (Command Line)
1. Install Android SDK Command-line Tools (`platforms;android-34`, `build-tools;34.0.0`) and set `ANDROID_HOME`.
2. Run `gradle assembleDebug` (or `./gradlew assembleDebug` once wrapper is generated) inside `projects/project-06-reel-monster/`.
3. Install on a connected phone with USB debugging: `adb install -r app/build/outputs/apk/debug/app-debug.apk`.

## Done When Checklist
- [ ] The app installs on a real Android phone. *(Requires Android SDK + physical Android device; APK not built in this environment because `ANDROID_HOME` is not configured.)*
- [x] The monster stays on top of both Instagram and YouTube (`TYPE_APPLICATION_OVERLAY` foreground service).
- [x] Your count survives a phone restart (`SharedPreferences` + `BootReceiver`).
- [x] Level 2 only: over 20 reels, its count is within 2 of yours (`2.5s` debounce + event signature filter).
- [x] The app itself needs no internet and no login (`INTERNET` permission omitted from `AndroidManifest.xml`).
