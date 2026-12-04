package com.astacut.spike.scoring

import com.astacut.spike.extract.VisiblePost
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch

/**
 * Runs the fast stub scorer immediately, then optionally refreshes via `/check-text`.
 *
 * [onResult] receives the scored post fingerprint so callers can reject stale frames.
 * Location: apps/android-spike — keeps accessibility thread free of network I/O.
 */
class ScoringPipeline(
    private val stub: ContentScorer,
    private val api: ContentScorer?,
    private val scope: CoroutineScope,
    private val onResult: (fingerprint: String, result: ScoreResult) -> Unit,
) {
    private var apiJob: Job? = null
    @Volatile private var lastFingerprint: String? = null
    @Volatile private var cleared = false

    suspend fun scorePost(post: VisiblePost) {
        if (cleared) return
        if (!post.hasReadableText) return
        if (post.fingerprint == lastFingerprint) return
        lastFingerprint = post.fingerprint

        val stubResult = stub.score(post)
        if (!cleared && lastFingerprint == post.fingerprint) {
            onResult(post.fingerprint, stubResult)
        }

        val apiScorer = api ?: return
        apiJob?.cancel()
        apiJob = scope.launch {
            runCatching { apiScorer.score(post) }
                .onSuccess { result ->
                    if (!cleared && lastFingerprint == post.fingerprint) {
                        onResult(post.fingerprint, result)
                    }
                }
        }
    }

    fun clear() {
        cleared = true
        apiJob?.cancel()
        apiJob = null
        lastFingerprint = null
    }
}
