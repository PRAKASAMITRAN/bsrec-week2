package com.bsrec.reelmonster;

import android.content.Context;
import android.content.SharedPreferences;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;

/**
 * Offline SharedPreferences store so reel counts survive app closes and phone restarts.
 */
public class ReelStatsStore {
    private static final String PREFS_NAME = "reel_monster_prefs_v1";
    private static final String KEY_LEVEL = "counting_level"; // 1 = manual, 2 = auto
    private static final String KEY_DAY_PREFIX = "day_count_";
    private static final String KEY_OVERLAY_RUNNING = "overlay_should_run";

    public static final String ACTION_COUNT_UPDATED = "com.bsrec.reelmonster.COUNT_UPDATED";

    private final SharedPreferences prefs;

    public ReelStatsStore(Context context) {
        this.prefs = context.getApplicationContext()
                .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }

    public static String dayKeyOffset(int daysAgo) {
        Calendar cal = Calendar.getInstance();
        cal.add(Calendar.DAY_OF_YEAR, -daysAgo);
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(cal.getTime());
    }

    public int getTodayCount() {
        return prefs.getInt(KEY_DAY_PREFIX + dayKeyOffset(0), 0);
    }

    public int incrementToday() {
        String key = KEY_DAY_PREFIX + dayKeyOffset(0);
        int next = prefs.getInt(key, 0) + 1;
        prefs.edit().putInt(key, next).apply();
        return next;
    }

    public int[] getLast7DaysCounts() {
        int[] out = new int[7];
        // Index 0 = 6 days ago, index 6 = today
        for (int i = 0; i < 7; i++) {
            out[i] = prefs.getInt(KEY_DAY_PREFIX + dayKeyOffset(6 - i), 0);
        }
        return out;
    }

    public int getLevel() {
        return prefs.getInt(KEY_LEVEL, 1);
    }

    public void setLevel(int level) {
        prefs.edit().putInt(KEY_LEVEL, level == 2 ? 2 : 1).apply();
    }

    public boolean shouldRestoreOverlayOnBoot() {
        return prefs.getBoolean(KEY_OVERLAY_RUNNING, false);
    }

    public void setOverlayRunning(boolean running) {
        prefs.edit().putBoolean(KEY_OVERLAY_RUNNING, running).apply();
    }
}
