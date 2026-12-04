package com.astacut.spike.overlay

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.graphics.PixelFormat
import android.os.Build
import android.os.IBinder
import android.provider.Settings
import android.util.TypedValue
import android.view.Gravity
import android.view.LayoutInflater
import android.view.WindowManager
import android.widget.TextView
import androidx.core.app.NotificationCompat
import com.astacut.spike.R
import com.astacut.spike.ui.MainActivity

/**
 * SYSTEM_ALERT_WINDOW overlay hosting the edge scan line + minimal result badge.
 * Hidden whenever feed classification is inactive (fail-closed).
 */
class OverlayService : Service() {

    data class Badge(
        val score: Int,
        val status: String,
        val explanation: String,
        val latencyMs: Long,
        val source: String,
    )

    private var windowManager: WindowManager? = null
    private var scanLine: ScanLineView? = null
    private var badgeView: TextView? = null
    private var currentBadge: Badge? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        instance = this
        startForeground(NOTIFICATION_ID, buildNotification())
        if (Settings.canDrawOverlays(this)) {
            attachOverlay()
        }
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_UPDATE -> {
                val feedActive = intent.getBooleanExtra(EXTRA_FEED_ACTIVE, false)
                val reason = intent.getStringExtra(EXTRA_REASON).orEmpty()
                val clearBadge = intent.getBooleanExtra(EXTRA_CLEAR_BADGE, false)
                val badge = if (intent.hasExtra(EXTRA_SCORE)) {
                    Badge(
                        score = intent.getIntExtra(EXTRA_SCORE, 50),
                        status = intent.getStringExtra(EXTRA_STATUS).orEmpty(),
                        explanation = intent.getStringExtra(EXTRA_EXPLANATION).orEmpty(),
                        latencyMs = intent.getLongExtra(EXTRA_LATENCY, 0L),
                        source = intent.getStringExtra(EXTRA_SOURCE).orEmpty(),
                    )
                } else {
                    null
                }
                render(feedActive, reason, badge, clearBadge)
            }
        }
        return START_STICKY
    }

    override fun onDestroy() {
        detachOverlay()
        if (instance === this) instance = null
        super.onDestroy()
    }

    private fun attachOverlay() {
        if (scanLine != null) return
        val wm = getSystemService(WINDOW_SERVICE) as WindowManager
        windowManager = wm

        val inflater = LayoutInflater.from(this)
        scanLine = ScanLineView(this).also { view ->
            val params = baseParams(
                width = dp(6),
                height = WindowManager.LayoutParams.MATCH_PARENT,
                gravity = Gravity.END or Gravity.TOP,
            )
            wm.addView(view, params)
            view.setActive(false)
        }

        badgeView = (inflater.inflate(R.layout.overlay_badge, null) as TextView).also { view ->
            val params = baseParams(
                width = WindowManager.LayoutParams.WRAP_CONTENT,
                height = WindowManager.LayoutParams.WRAP_CONTENT,
                gravity = Gravity.TOP or Gravity.END,
            ).apply {
                x = dp(14)
                y = dp(72)
            }
            view.visibility = android.view.View.GONE
            wm.addView(view, params)
        }
    }

    private fun detachOverlay() {
        runCatching {
            scanLine?.let { windowManager?.removeView(it) }
            badgeView?.let { windowManager?.removeView(it) }
        }
        scanLine = null
        badgeView = null
        windowManager = null
    }

    /**
     * @param clearBadge when true (or feed inactive), hide the badge.
     * When feed is active and [badge] is null with clearBadge=false, keep the current badge.
     */
    private fun render(feedActive: Boolean, reason: String, badge: Badge?, clearBadge: Boolean) {
        if (!Settings.canDrawOverlays(this)) return
        if (scanLine == null) attachOverlay()

        scanLine?.setActive(feedActive)
        val badgeTv = badgeView ?: return

        if (!feedActive) {
            currentBadge = null
            badgeTv.visibility = android.view.View.GONE
            badgeTv.contentDescription = reason
            return
        }

        when {
            badge != null -> {
                currentBadge = badge
                badgeTv.visibility = android.view.View.VISIBLE
                badgeTv.text = "${badge.score}% · ${badge.status} · ${badge.latencyMs}ms"
                badgeTv.contentDescription = "${badge.explanation} (${badge.source})"
            }
            clearBadge -> {
                currentBadge = null
                badgeTv.visibility = android.view.View.GONE
                badgeTv.contentDescription = reason
            }
            currentBadge != null -> {
                // Preserve existing score for the same visible post.
                val kept = currentBadge!!
                badgeTv.visibility = android.view.View.VISIBLE
                badgeTv.text = "${kept.score}% · ${kept.status} · ${kept.latencyMs}ms"
                badgeTv.contentDescription = "${kept.explanation} (${kept.source})"
            }
            else -> {
                badgeTv.visibility = android.view.View.GONE
                badgeTv.contentDescription = reason
            }
        }
    }

    private fun baseParams(width: Int, height: Int, gravity: Int): WindowManager.LayoutParams {
        val type = WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        return WindowManager.LayoutParams(
            width,
            height,
            type,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT,
        ).apply {
            this.gravity = gravity
        }
    }

    private fun buildNotification(): Notification {
        val channelId = "astacut_overlay"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                channelId,
                getString(R.string.overlay_channel_name),
                NotificationManager.IMPORTANCE_LOW,
            )
            (getSystemService(NOTIFICATION_SERVICE) as NotificationManager)
                .createNotificationChannel(channel)
        }
        val launch = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
        return NotificationCompat.Builder(this, channelId)
            .setContentTitle(getString(R.string.overlay_notification_title))
            .setContentText(getString(R.string.overlay_notification_text))
            .setSmallIcon(R.drawable.ic_launcher)
            .setContentIntent(launch)
            .setOngoing(true)
            .build()
    }

    private fun dp(value: Int): Int =
        TypedValue.applyDimension(
            TypedValue.COMPLEX_UNIT_DIP,
            value.toFloat(),
            resources.displayMetrics,
        ).toInt()

    companion object {
        private const val NOTIFICATION_ID = 42
        const val ACTION_UPDATE = "com.astacut.spike.overlay.UPDATE"
        private const val EXTRA_FEED_ACTIVE = "feed_active"
        private const val EXTRA_REASON = "reason"
        private const val EXTRA_SCORE = "score"
        private const val EXTRA_STATUS = "status"
        private const val EXTRA_EXPLANATION = "explanation"
        private const val EXTRA_LATENCY = "latency"
        private const val EXTRA_SOURCE = "source"
        private const val EXTRA_CLEAR_BADGE = "clear_badge"

        @Volatile
        private var instance: OverlayService? = null

        fun ensureStarted(context: Context) {
            val intent = Intent(context, OverlayService::class.java)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(intent)
            } else {
                context.startService(intent)
            }
        }

        fun stop(context: Context) {
            context.stopService(Intent(context, OverlayService::class.java))
        }

        fun updateFeedState(
            context: Context,
            feedActive: Boolean,
            reason: String,
            badge: Badge?,
            clearBadge: Boolean = badge == null && !feedActive,
        ) {
            val direct = instance
            if (direct != null) {
                direct.render(feedActive, reason, badge, clearBadge)
                return
            }
            val intent = Intent(context, OverlayService::class.java).apply {
                action = ACTION_UPDATE
                putExtra(EXTRA_FEED_ACTIVE, feedActive)
                putExtra(EXTRA_REASON, reason)
                putExtra(EXTRA_CLEAR_BADGE, clearBadge)
                if (badge != null) {
                    putExtra(EXTRA_SCORE, badge.score)
                    putExtra(EXTRA_STATUS, badge.status)
                    putExtra(EXTRA_EXPLANATION, badge.explanation)
                    putExtra(EXTRA_LATENCY, badge.latencyMs)
                    putExtra(EXTRA_SOURCE, badge.source)
                }
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(intent)
            } else {
                context.startService(intent)
            }
        }
    }
}
