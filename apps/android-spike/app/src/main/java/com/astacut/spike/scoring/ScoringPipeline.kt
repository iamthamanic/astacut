package com.astacut.spike.scoring

import com.astacut.spike.extract.VisiblePost
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch

/**
 * Runs the fast stub scorer immediately, then optionally refreshes via `/check-text`.
 *
 * Location: apps/android-spike — keeps accessibility thread free of network I/O.
 */
class ScoringPipeline(
    private val stub: ContentScorer,
    private val api: ContentScorer?,
    private val scope: CoroutineScope,
    private val onResult: (ScoreResult) -> Unit,
) {
    private var apiJob: Job? = null
    @Volatile private var lastFingerprint: String? = null

    suspend fun scorePost(post: VisiblePost) {
        if (!post.hasReadableText) return
        if (post.fingerprint == lastFingerprint) return
        lastFingerprint = post.fingerprint

        val stubResult = stub.score(post)
        onResult(stubResult)

        val apiScorer = api ?: return
        apiJob?.cancel()
        apiJob = scope.launch {
            runCatching { apiScorer.score(post) }
                .onSuccess { onResult(it) }
        }
    }

    fun clear() {
        apiJob?.cancel()
        apiJob = null
        lastFingerprint = null
    }
}
