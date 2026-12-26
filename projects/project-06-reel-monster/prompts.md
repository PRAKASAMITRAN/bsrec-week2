# Prompts Log — Project 6: Reel Monster (Android)

1. **Plan & Clarify**
   > "Build Project 6 (Reel Monster) from Section B as an Android-only native app with zero internet permission and no login. Include a floating monster bubble (`SYSTEM_ALERT_WINDOW`), Level 1 manual tap `+1` and Level 2 automatic counting via `AccessibilityService` for Instagram Reels and YouTube Shorts, funny quotes and monster growth, and a dashboard with today's count, time lost, and last 7 days."

2. **Create Android Manifest, Services & Persistence**
   > "Create `AndroidManifest.xml`, `ReelStatsStore.java` (SharedPreferences persistence surviving phone restarts), `MonsterOverlayService.java` (foreground `WindowManager` overlay), `ReelAccessibilityService.java` (debounced Instagram/YouTube scroll detector), and `BootReceiver.java`."

3. **Build Monster Bubble, 7-Day Chart & MainActivity**
   > "Create `MonsterMood.java`, `MonsterBubbleView.java`, `BarChartView.java`, `activity_main.xml`, and `MainActivity.java` so the monster grows as the count rises and the dashboard updates live."

4. **Verify Pure-Java Logic & XML**
   > "Compile and test `MonsterMood.java` using JDK `javac` / `java` and verify all XML files are well-formed."
