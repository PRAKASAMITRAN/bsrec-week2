package com.bsrec.reelmonster;

/**
 * Pure-Java logic for monster growth, funny quotes, and time-lost estimates.
 */
public final class MonsterMood {
    public static final int AVG_SECONDS_PER_REEL = 25;

    private MonsterMood() {}

    public static float scaleForCount(int count) {
        if (count <= 0) return 1.0f;
        float extra = Math.min(0.65f, count * 0.006f);
        return 1.0f + extra;
    }

    public static String funnyLine(int count) {
        if (count == 0) return "I'm hungry. Feed me zero reels today!";
        if (count <= 10) return "Just a light snack. Stop while you're ahead!";
        if (count <= 30) return "Mmm, crispy dopamine!";
        if (count <= 60) return "Yum! Your evening tastes great.";
        if (count <= 100) return "Getting chonky! Blink twice if you're stuck.";
        return "Burp. Your homework says hi.";
    }

    public static String formatTimeLost(int count) {
        int totalSeconds = Math.max(0, count) * AVG_SECONDS_PER_REEL;
        int minutes = totalSeconds / 60;
        if (minutes < 60) {
            return count + " reels · " + minutes + "m lost";
        }
        int hrs = minutes / 60;
        int remMins = minutes % 60;
        return count + " reels · " + hrs + "h " + remMins + "m lost";
    }
}
