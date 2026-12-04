package com.astacut.spike.overlay

import android.animation.ValueAnimator
import android.content.Context
import android.graphics.Canvas
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Shader
import android.util.AttributeSet
import android.view.View
import android.view.animation.LinearInterpolator
import androidx.core.content.ContextCompat
import com.astacut.spike.R

/**
 * Thin animated scan line drawn along the screen edge.
 * Visible only while the feed classifier reports an active TikTok feed.
 */
class ScanLineView @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
) : View(context, attrs) {

    private val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        strokeWidth = 8f
        style = Paint.Style.STROKE
    }

    private var progress = 0f
    private var animator: ValueAnimator? = null

    fun setActive(active: Boolean) {
        if (active) start() else stop()
        visibility = if (active) VISIBLE else INVISIBLE
    }

    private fun start() {
        if (animator?.isRunning == true) return
        animator = ValueAnimator.ofFloat(0f, 1f).apply {
            duration = 1400L
            repeatCount = ValueAnimator.INFINITE
            interpolator = LinearInterpolator()
            addUpdateListener {
                progress = it.animatedValue as Float
                invalidate()
            }
            start()
        }
    }

    private fun stop() {
        animator?.cancel()
        animator = null
        progress = 0f
        invalidate()
    }

    override fun onDetachedFromWindow() {
        stop()
        super.onDetachedFromWindow()
    }

    override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) {
        super.onSizeChanged(w, h, oldw, oldh)
        val color = ContextCompat.getColor(context, R.color.scan_line)
        paint.shader = LinearGradient(
            0f,
            0f,
            0f,
            h.toFloat(),
            intArrayOf(0x003DDC97, color, 0x003DDC97),
            floatArrayOf(0f, 0.5f, 1f),
            Shader.TileMode.CLAMP,
        )
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        if (visibility != VISIBLE || height == 0) return
        val y = progress * height
        val x = width - paint.strokeWidth
        canvas.drawLine(x, (y - height * 0.25f).coerceAtLeast(0f), x, (y + height * 0.25f).coerceAtMost(height.toFloat()), paint)
    }
}
