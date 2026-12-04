package com.astacut.spike.scoring

import com.astacut.spike.extract.VisiblePost

/**
 * Pluggable scorer interface for feed post text.
 *
 * Implementations must be fast on the hot path (stub target ≪ 50 ms).
 * Optional network scorers should be async and never block the accessibility thread.
 */
interface ContentScorer {
    val name: String
    suspend fun score(post: VisiblePost): ScoreResult
}

data class ScoreResult(
    val score: Int,
    val status: String,
    val explanation: String,
    val latencyMs: Long,
    val source: String,
) {
    init {
        require(score in 0..100) { "score must be 0..100" }
    }
}
