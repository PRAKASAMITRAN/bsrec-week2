package com.bsrec.reelmonster;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.provider.Settings;

/**
 * Restores the floating monster bubble after a phone restart if it was active.
 */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null || !Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())) return;
        ReelStatsStore store = new ReelStatsStore(context);
        if (store.shouldRestoreOverlayOnBoot() && Settings.canDrawOverlays(context)) {
            Intent svc = new Intent(context, MonsterOverlayService.class);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(svc);
            } else {
                context.startService(svc);
            }
        }
    }
}
