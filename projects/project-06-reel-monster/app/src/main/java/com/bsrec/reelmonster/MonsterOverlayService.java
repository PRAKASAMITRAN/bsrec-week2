package com.bsrec.reelmonster;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.graphics.PixelFormat;
import android.os.Build;
import android.os.IBinder;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.Toast;

/**
 * Keeps the draggable MonsterBubbleView floating on top of Instagram and YouTube.
 */
public class MonsterOverlayService extends Service {
    private static final String CHANNEL_ID = "reel_monster_overlay";
    private WindowManager windowManager;
    private MonsterBubbleView bubbleView;
    private WindowManager.LayoutParams params;
    private ReelStatsStore store;

    private final BroadcastReceiver countReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            refreshBubble();
        }
    };

    @Override
    public void onCreate() {
        super.onCreate();
        store = new ReelStatsStore(this);
        store.setOverlayRunning(true);
        startForegroundCompat();

        windowManager = (WindowManager) getSystemService(WINDOW_SERVICE);
        bubbleView = new MonsterBubbleView(this);

        int sizePx = Math.round(86 * getResources().getDisplayMetrics().density);
        int type = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
                : WindowManager.LayoutParams.TYPE_PHONE;

        params = new WindowManager.LayoutParams(
                sizePx,
                sizePx,
                type,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
                PixelFormat.TRANSLUCENT
        );
        params.gravity = Gravity.TOP | Gravity.START;
        params.x = 40;
        params.y = 220;

        attachDragAndTapHandler();
        windowManager.addView(bubbleView, params);
        refreshBubble();

        IntentFilter filter = new IntentFilter(ReelStatsStore.ACTION_COUNT_UPDATED);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            registerReceiver(countReceiver, filter, RECEIVER_NOT_EXPORTED);
        } else {
            registerReceiver(countReceiver, filter);
        }
    }

    private void attachDragAndTapHandler() {
        bubbleView.setOnTouchListener(new View.OnTouchListener() {
            private int initialX, initialY;
            private float downX, downY;
            private boolean moved;

            @Override
            public boolean onTouch(View v, MotionEvent event) {
                switch (event.getAction()) {
                    case MotionEvent.ACTION_DOWN:
                        initialX = params.x;
                        initialY = params.y;
                        downX = event.getRawX();
                        downY = event.getRawY();
                        moved = false;
                        return true;
                    case MotionEvent.ACTION_MOVE:
                        int dx = Math.round(event.getRawX() - downX);
                        int dy = Math.round(event.getRawY() - downY);
                        if (Math.abs(dx) > 10 || Math.abs(dy) > 10) moved = true;
                        params.x = initialX + dx;
                        params.y = initialY + dy;
                        windowManager.updateViewLayout(bubbleView, params);
                        return true;
                    case MotionEvent.ACTION_UP:
                        if (!moved && store.getLevel() == 1) {
                            int next = store.incrementToday();
                            refreshBubble();
                            sendBroadcast(new Intent(ReelStatsStore.ACTION_COUNT_UPDATED));
                            if (next % 10 == 0) {
                                Toast.makeText(MonsterOverlayService.this,
                                        MonsterMood.funnyLine(next), Toast.LENGTH_SHORT).show();
                            }
                        }
                        return true;
                    default:
                        return false;
                }
            }
        });
    }

    private void refreshBubble() {
        if (bubbleView != null) {
            bubbleView.updateState(store.getTodayCount(), store.getLevel());
        }
    }

    private void startForegroundCompat() {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel ch = new NotificationChannel(
                    CHANNEL_ID, "Reel Monster Bubble", NotificationManager.IMPORTANCE_LOW);
            nm.createNotificationChannel(ch);
        }
        Notification notif = new Notification.Builder(this, CHANNEL_ID)
                .setContentTitle("Reel Monster is watching")
                .setContentText("Floating counter active (100% offline)")
                .setSmallIcon(android.R.drawable.ic_dialog_info)
                .build();
        startForeground(101, notif);
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
        store.setOverlayRunning(false);
        try {
            unregisterReceiver(countReceiver);
        } catch (IllegalArgumentException ignored) {}
        if (windowManager != null && bubbleView != null) {
            windowManager.removeView(bubbleView);
        }
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
