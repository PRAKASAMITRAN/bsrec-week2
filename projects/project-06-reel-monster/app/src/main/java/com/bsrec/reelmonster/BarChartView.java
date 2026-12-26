package com.bsrec.reelmonster;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RectF;
import android.util.AttributeSet;
import android.view.View;

public class BarChartView extends View {
    private final Paint barPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint todayPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint labelPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private int[] values = new int[7];

    public BarChartView(Context context, AttributeSet attrs) {
        super(context, attrs);
        barPaint.setColor(Color.parseColor("#F472B6"));
        todayPaint.setColor(Color.parseColor("#DB2777"));
        labelPaint.setColor(Color.parseColor("#6B7280"));
        labelPaint.setTextAlign(Paint.Align.CENTER);
        labelPaint.setTextSize(28f);
    }

    public void setValues(int[] last7Days) {
        if (last7Days != null && last7Days.length == 7) {
            this.values = last7Days;
            invalidate();
        }
    }

    @Override
    protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);
        float w = getWidth();
        float h = getHeight();
        int max = 1;
        for (int v : values) {
            if (v > max) max = v;
        }

        float slotW = w / 7f;
        float barW = slotW * 0.56f;
        float bottomY = h - 36f;
        float maxBarH = Math.max(20f, bottomY - 20f);

        for (int i = 0; i < 7; i++) {
            float cx = slotW * i + slotW / 2f;
            float barH = Math.max(6f, (values[i] / (float) max) * maxBarH);
            RectF rect = new RectF(cx - barW / 2f, bottomY - barH, cx + barW / 2f, bottomY);
            canvas.drawRoundRect(rect, 12f, 12f, i == 6 ? todayPaint : barPaint);
            canvas.drawText(String.valueOf(values[i]), cx, h - 8f, labelPaint);
        }
    }
}
