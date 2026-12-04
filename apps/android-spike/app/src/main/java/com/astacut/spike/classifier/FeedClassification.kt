package com.astacut.spike.classifier

/**
 * Result of fail-closed TikTok feed detection.
 *
 * [isFeedActive] is true only when heuristics confidently match For You / Following.
 * Anything else (including uncertain) keeps scanning OFF.
 */
data class FeedClassification(
    val isFeedActive: Boolean,
    val reason: String,
    val matchedSignals: List<String> = emptyList(),
    val blockedSignals: List<String> = emptyList(),
) {
    companion object {
        fun off(reason: String, blocked: List<String> = emptyList()) =
            FeedClassification(
                isFeedActive = false,
                reason = reason,
                blockedSignals = blocked,
            )

        fun on(reason: String, matched: List<String>) =
            FeedClassification(
                isFeedActive = true,
                reason = reason,
                matchedSignals = matched,
            )
    }
}
