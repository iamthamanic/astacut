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

/**
 * Watches TikTok window/view state, classifies feed vs non-feed (fail-closed),
 * and only then extracts visible post text for scoring.
 *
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

    override fun onServiceConnected() {
        super.onServiceConnected()
        Log.i(TAG, "Accessibility service connected")
        rebuildPipeline()
        OverlayService.ensureStarted(this)
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event == null) return
        val prefs = AstacutSpikeApp.instance.prefs
        if (!prefs.scanningEnabled) {
            publishIdle("kill_switch")
            return
        }

        val now = System.currentTimeMillis()
        if (now - lastClassifyAtMs < MIN_CLASSIFY_INTERVAL_MS) return
        lastClassifyAtMs = now

        val pkg = event.packageName?.toString()
            ?: rootInActiveWindow?.packageName?.toString()

        // Service is already package-filtered, but fail closed if somehow empty.
        if (pkg.isNullOrBlank()) {
            publishIdle("missing_package")
            return
        }

        val root = rootInActiveWindow
        val tree = AccessibilityNodeMapper.fromRoot(root)
        // Recycle root after mapping.
        root?.recycle()

        val snapshot = WindowSnapshot(
            packageName = pkg,
            root = tree,
            isKeyboardVisible = isKeyboardVisible(),
            eventTypeHint = AccessibilityEvent.eventTypeToString(event.eventType),
        )

        val classification = classifier.classify(snapshot)
        if (!classification.isFeedActive) {
            if (lastFeedActive) {
                pipeline?.clear()
            }
            lastFeedActive = false
            publishIdle(classification.reason)
            return
        }

        lastFeedActive = true
        OverlayService.updateFeedState(
            context = this,
            feedActive = true,
            reason = classification.reason,
            badge = null,
        )

        val post = extractor.extract(tree) ?: return
        scope.launch {
            pipeline?.scorePost(post)
        }
    }

    override fun onInterrupt() {
        publishIdle("interrupted")
    }

    override fun onDestroy() {
        scope.cancel()
        pipeline?.clear()
        super.onDestroy()
    }

    private fun rebuildPipeline() {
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
            onResult = { result -> deliverScore(result) },
        )
    }

    private fun deliverScore(result: ScoreResult) {
        mainHandler.post {
            OverlayService.updateFeedState(
                context = this,
                feedActive = true,
                reason = "scored:${result.source}",
                badge = OverlayService.Badge(
                    score = result.score,
                    status = result.status,
                    explanation = result.explanation,
                    latencyMs = result.latencyMs,
                    source = result.source,
                ),
            )
        }
    }

    private fun publishIdle(reason: String) {
        OverlayService.updateFeedState(
            context = this,
            feedActive = false,
            reason = reason,
            badge = null,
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

        fun openAccessibilitySettings(intentSink: (Intent) -> Unit) {
            intentSink(Intent(android.provider.Settings.ACTION_ACCESSIBILITY_SETTINGS))
        }
    }
}
