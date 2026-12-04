package com.astacut.spike.accessibility

import android.accessibilityservice.AccessibilityService
import android.content.Intent
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.view.accessibility.AccessibilityEvent
import android.view.inputmethod.InputMethodManager
import com.astacut.spike.AstacutSpikeApp
import com.astacut.spike.BuildConfig
import com.astacut.spike.classifier.TikTokFeedClassifier
import com.astacut.spike.classifier.WindowSnapshot
import com.astacut.spike.extract.PostTextExtractor
import com.astacut.spike.overlay.OverlayService
import com.astacut.spike.scoring.ApiCheckTextScorer
import com.astacut.spike.scoring.ScoreResult
import com.astacut.spike.scoring.ScoringPipeline
import com.astacut.spike.scoring.StubOnDeviceScorer
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import java.util.concurrent.atomic.AtomicLong

/**
 * Watches window transitions + TikTok view state, classifies feed vs non-feed (fail-closed),
 * and only then extracts visible post text for scoring.
 *
 * Content trees are read **only** for TikTok packages. Other packages trigger idle only.
 * Location: apps/android-spike accessibility layer.
 */
class FeedWatchAccessibilityService : AccessibilityService() {

    private val classifier = TikTokFeedClassifier()
    private val extractor = PostTextExtractor()
    private val mainHandler = Handler(Looper.getMainLooper())
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default)

    private var pipeline: ScoringPipeline? = null
    private var lastClassifyAtMs = 0L
    private var lastFeedActive = false
    private var activeFingerprint: String? = null
    private var lastBadge: OverlayService.Badge? = null

    /** Bumped whenever feed mode ends or kill switch engages — stale scores must not revive overlay. */
    private val generation = AtomicLong(0)

    override fun onServiceConnected() {
        super.onServiceConnected()
        instance = this
        Log.i(TAG, "Accessibility service connected")
        rebuildPipeline()
        OverlayService.ensureStarted(this)
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event == null) return
        val prefs = AstacutSpikeApp.instance.prefs
        if (!prefs.scanningEnabled) {
            enterIdle("kill_switch", clearScores = true)
            return
        }

        val pkg = event.packageName?.toString()
        if (pkg.isNullOrBlank()) {
            enterIdle("missing_package", clearScores = true)
            return
        }

        // Non-TikTok foreground: idle immediately. Never read foreign content trees.
        if (pkg !in TIKTOK_PACKAGES) {
            if (event.eventType == AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED ||
                event.eventType == AccessibilityEvent.TYPE_WINDOWS_CHANGED
            ) {
                enterIdle("non_tiktok_package:$pkg", clearScores = true)
            }
            return
        }

        val now = System.currentTimeMillis()
        if (now - lastClassifyAtMs < MIN_CLASSIFY_INTERVAL_MS) return
        lastClassifyAtMs = now

        val root = rootInActiveWindow
        val tree = try {
            AccessibilityNodeMapper.fromRoot(root)
        } finally {
            root?.recycle()
        }

        val snapshot = WindowSnapshot(
            packageName = pkg,
            root = tree,
            isKeyboardVisible = isKeyboardVisible(),
            eventTypeHint = AccessibilityEvent.eventTypeToString(event.eventType),
        )

        val classification = classifier.classify(snapshot)
        if (!classification.isFeedActive) {
            enterIdle(classification.reason, clearScores = true)
            return
        }

        val post = extractor.extract(tree)
        if (post == null) {
            // Feed chrome present but no readable caption yet — keep scan line, clear badge.
            publishFeed(reason = classification.reason, badge = null, clearBadge = true, fingerprint = null)
            lastFeedActive = true
            return
        }

        if (post.fingerprint != activeFingerprint) {
            // New post: show scan line, clear previous score until this frame scores.
            activeFingerprint = post.fingerprint
            lastBadge = null
            publishFeed(reason = classification.reason, badge = null, clearBadge = true, fingerprint = post.fingerprint)
        } else if (!lastFeedActive) {
            // Same post after a brief gap: restore prior badge if we still have it.
            publishFeed(
                reason = classification.reason,
                badge = lastBadge,
                clearBadge = lastBadge == null,
                fingerprint = post.fingerprint,
            )
        }
        lastFeedActive = true
        // ScoringPipeline dedupes identical fingerprints; deliverScore rejects stale gens.
        scope.launch {
            pipeline?.scorePost(post)
        }
    }

    override fun onInterrupt() {
        enterIdle("interrupted", clearScores = true)
    }

    override fun onDestroy() {
        if (instance === this) instance = null
        scope.cancel()
        pipeline?.clear()
        super.onDestroy()
    }

    /** Called from MainActivity when kill switch or API scoring prefs change. */
    fun onPreferencesChanged() {
        val prefs = AstacutSpikeApp.instance.prefs
        if (!prefs.scanningEnabled) {
            enterIdle("kill_switch", clearScores = true)
            return
        }
        rebuildPipeline()
    }

    private fun rebuildPipeline() {
        pipeline?.clear()
        val prefs = AstacutSpikeApp.instance.prefs
        val api = if (prefs.apiScoringEnabled) {
            ApiCheckTextScorer(BuildConfig.API_BASE_URL)
        } else {
            null
        }
        pipeline = ScoringPipeline(
            stub = StubOnDeviceScorer(),
            api = api,
            scope = scope,
            onResult = { fingerprint, result -> deliverScore(fingerprint, result) },
        )
    }

    private fun deliverScore(fingerprint: String, result: ScoreResult) {
        val expectedGen = generation.get()
        mainHandler.post {
            val prefs = AstacutSpikeApp.instance.prefs
            if (!prefs.scanningEnabled) return@post
            if (!lastFeedActive) return@post
            if (generation.get() != expectedGen) return@post
            if (activeFingerprint != fingerprint) return@post

            val badge = OverlayService.Badge(
                score = result.score,
                status = result.status,
                explanation = result.explanation,
                latencyMs = result.latencyMs,
                source = result.source,
            )
            lastBadge = badge
            OverlayService.updateFeedState(
                context = this,
                feedActive = true,
                reason = "scored:${result.source}",
                badge = badge,
                clearBadge = false,
            )
        }
    }

    private fun enterIdle(reason: String, clearScores: Boolean) {
        val wasTracking = lastFeedActive || activeFingerprint != null || lastBadge != null
        lastFeedActive = false
        if (clearScores && wasTracking) {
            generation.incrementAndGet()
            pipeline?.clear()
            // Recreate a fresh pipeline so later feed frames can score again.
            if (AstacutSpikeApp.instance.prefs.scanningEnabled) {
                rebuildPipeline()
            }
            activeFingerprint = null
            lastBadge = null
        }
        OverlayService.updateFeedState(
            context = this,
            feedActive = false,
            reason = reason,
            badge = null,
            clearBadge = true,
        )
    }

    private fun publishFeed(
        reason: String,
        badge: OverlayService.Badge?,
        clearBadge: Boolean,
        fingerprint: String?,
    ) {
        if (fingerprint != null) {
            activeFingerprint = fingerprint
        }
        OverlayService.updateFeedState(
            context = this,
            feedActive = true,
            reason = reason,
            badge = badge,
            clearBadge = clearBadge,
        )
    }

    private fun isKeyboardVisible(): Boolean {
        return try {
            val imm = getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager
            imm.isAcceptingText
        } catch (_: Exception) {
            false
        }
    }

    companion object {
        private const val TAG = "AstacutFeedWatch"
        private const val MIN_CLASSIFY_INTERVAL_MS = 80L

        private val TIKTOK_PACKAGES = setOf(
            "com.zhiliaoapp.musically",
            "com.ss.android.ugc.aweme",
        )

        @Volatile
        private var instance: FeedWatchAccessibilityService? = null

        fun openAccessibilitySettings(intentSink: (Intent) -> Unit) {
            intentSink(Intent(android.provider.Settings.ACTION_ACCESSIBILITY_SETTINGS))
        }

        /** Push kill-switch / API scoring changes into the running service. */
        fun notifyPreferencesChanged() {
            instance?.onPreferencesChanged()
        }
    }
}
