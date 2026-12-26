package com.bsrec.reelmonster;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RectF;
import android.view.View;

/**
 * Cute floating monster bubble that grows as the daily reel count rises.
 */
public class MonsterBubbleView extends View {
    private final Paint bodyPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint eyeWhitePaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint pupilPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint mouthPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint badgeBgPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint badgeTextPaint = new Paint(Paint.ANTI_ALIAS_FLAG);

    private int count = 0;
    private int level = 1;

    public MonsterBubbleView(Context context) {
        super(context);
        bodyPaint.setColor(Color.parseColor("#DB2777"));
        eyeWhitePaint.setColor(Color.WHITE);
        pupilPaint.setColor(Color.parseColor("#111827"));
        mouthPaint.setColor(Color.parseColor("#111827"));
        badgeBgPaint.setColor(Color.parseColor("#FACC15"));
        badgeTextPaint.setColor(Color.parseColor("#111827"));
        badgeTextPaint.setTextAlign(Paint.Align.CENTER);
        badgeTextPaint.setFakeBoldText(true);
    }

    public void updateState(int count, int level) {
        this.count = count;
        this.level = level;
        float scale = MonsterMood.scaleForCount(count);
        setScaleX(scale);
        setScaleY(scale);
        invalidate();
    }

    @Override
    protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);
        float w = getWidth();
        float h = getHeight();
        float cx = w * 0.45f;
        float cy = h * 0.52f;
        float r = Math.min(w, h) * 0.34f;

        // Monster body
        canvas.drawCircle(cx, cy, r, bodyPaint);

        // Eyes
        float eyeR = r * 0.24f;
        canvas.drawCircle(cx - r * 0.34f, cy - r * 0.16f, eyeR, eyeWhitePaint);
        canvas.drawCircle(cx + r * 0.34f, cy - r * 0.16f, eyeR, eyeWhitePaint);
        canvas.drawCircle(cx - r * 0.30f, cy - r * 0.14f, eyeR * 0.52f, pupilPaint);
        canvas.drawCircle(cx + r * 0.30f, cy - r * 0.14f, eyeR * 0.52f, pupilPaint);

        // Smile
        RectF mouthRect = new RectF(cx - r * 0.36f, cy + r * 0.06f, cx + r * 0.36f, cy + r * 0.52f);
        canvas.drawArc(mouthRect, 0, 180, true, mouthPaint);

        // Counter badge
        float bx = w * 0.76f;
        float by = h * 0.26f;
        float br = r * 0.48f;
        canvas.drawCircle(bx, by, br, badgeBgPaint);
        badgeTextPaint.setTextSize(br * 0.95f);
        String label = String.valueOf(count);
        canvas.drawText(label, bx, by + br * 0.34f, badgeTextPaint);

        // Small level hint at bottom
        badgeTextPaint.setTextSize(r * 0.26f);
        badgeTextPaint.setColor(Color.WHITE);
        canvas.drawText(level == 1 ? "+1 TAP" : "AUTO", cx, h * 0.96f, badgeTextPaint);
        badgeTextPaint.setColor(Color.parseColor("#111827"));
    }
}
