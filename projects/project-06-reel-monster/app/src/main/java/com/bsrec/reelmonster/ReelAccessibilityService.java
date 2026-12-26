package com.bsrec.reelmonster;

import android.accessibilityservice.AccessibilityService;
import android.content.Intent;
import android.view.accessibility.AccessibilityEvent;

/**
 * Level 2 automatic counter: detects new Instagram Reels and YouTube Shorts with debouncing.
 */
public class ReelAccessibilityService extends AccessibilityService {
    private static final long MIN_REEL_INTERVAL_MS = 2500L;
    private ReelStatsStore store;
    private long lastCountedAtMs = 0L;
    private String lastSignature = "";

    @Override
    public void onServiceConnected() {
        super.onServiceConnected();
        store = new ReelStatsStore(this);
    }

    @Override
    public void onAccessibilityEvent(AccessibilityEvent event) {
        if (event == null || store == null || store.getLevel() != 2) return;

        CharSequence pkgSeq = event.getPackageName();
        if (pkgSeq == null) return;
        String pkg = pkgSeq.toString();

        boolean isInstagram = "com.instagram.android".equals(pkg);
        boolean isYouTube = "com.google.android.youtube".equals(pkg);
        if (!isInstagram && !isYouTube) return;

        int type = event.getEventType();
        if (type != AccessibilityEvent.TYPE_VIEW_SCROLLED
                && type != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) {
            return;
        }

        long now = System.currentTimeMillis();
        if (now - lastCountedAtMs < MIN_REEL_INTERVAL_MS) return;

        String sig = pkg + ":" + event.getClassName() + ":" + event.getFromIndex() + ":" + event.getItemCount();
        if (sig.equals(lastSignature) && type == AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) return;

        lastSignature = sig;
        lastCountedAtMs = now;
        store.incrementToday();
        sendBroadcast(new Intent(ReelStatsStore.ACTION_COUNT_UPDATED));
    }

    @Override
    public void onInterrupt() {}
}
