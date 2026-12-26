package com.bsrec.reelmonster;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.widget.Button;
import android.widget.RadioButton;
import android.widget.RadioGroup;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

public class MainActivity extends AppCompatActivity {
    private ReelStatsStore store;
    private TextView tvTodayCount;
    private TextView tvTimeLost;
    private TextView tvMonsterLine;
    private BarChartView barChart7Days;
    private RadioButton rbLevel1;
    private RadioButton rbLevel2;

    private final BroadcastReceiver uiReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            refreshDashboard();
        }
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);
        store = new ReelStatsStore(this);

        tvTodayCount = findViewById(R.id.tvTodayCount);
        tvTimeLost = findViewById(R.id.tvTimeLost);
        tvMonsterLine = findViewById(R.id.tvMonsterLine);
        barChart7Days = findViewById(R.id.barChart7Days);
        RadioGroup rgLevel = findViewById(R.id.rgLevel);
        rbLevel1 = findViewById(R.id.rbLevel1);
        rbLevel2 = findViewById(R.id.rbLevel2);

        Button btnOverlayPerm = findViewById(R.id.btnOverlayPerm);
        Button btnAccessibility = findViewById(R.id.btnAccessibility);
        Button btnToggleMonster = findViewById(R.id.btnToggleMonster);

        if (store.getLevel() == 2) rbLevel2.setChecked(true);
        else rbLevel1.setChecked(true);

        rgLevel.setOnCheckedChangeListener((group, checkedId) -> {
            store.setLevel(checkedId == R.id.rbLevel2 ? 2 : 1);
            sendBroadcast(new Intent(ReelStatsStore.ACTION_COUNT_UPDATED));
        });

        btnOverlayPerm.setOnClickListener(v -> {
            Intent intent = new Intent(
                    Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:" + getPackageName())
            );
            startActivity(intent);
        });

        btnAccessibility.setOnClickListener(v -> {
            startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS));
        });

        btnToggleMonster.setOnClickListener(v -> {
            if (!Settings.canDrawOverlays(this)) {
                Toast.makeText(this, "Grant 'Display over other apps' first.", Toast.LENGTH_SHORT).show();
                return;
            }
            Intent svc = new Intent(this, MonsterOverlayService.class);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                startForegroundService(svc);
            } else {
                startService(svc);
            }
            Toast.makeText(this, "Monster launched! Open Instagram or YouTube.", Toast.LENGTH_SHORT).show();
        });

        refreshDashboard();
    }

    @Override
    protected void onResume() {
        super.onResume();
        refreshDashboard();
        IntentFilter filter = new IntentFilter(ReelStatsStore.ACTION_COUNT_UPDATED);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            registerReceiver(uiReceiver, filter, RECEIVER_NOT_EXPORTED);
        } else {
            registerReceiver(uiReceiver, filter);
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        try {
            unregisterReceiver(uiReceiver);
        } catch (IllegalArgumentException ignored) {}
    }

    private void refreshDashboard() {
        int count = store.getTodayCount();
        tvTodayCount.setText(String.valueOf(count));
        tvTimeLost.setText(MonsterMood.formatTimeLost(count));
        tvMonsterLine.setText(MonsterMood.funnyLine(count));
        barChart7Days.setValues(store.getLast7DaysCounts());
    }
}
