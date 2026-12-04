package com.astacut.spike.scoring

import com.astacut.spike.extract.VisiblePost
import kotlin.math.min
import kotlin.system.measureTimeMillis

/**
 * Ultra-fast on-device stub scorer (target well under 50 ms).
 *
 * Uses cheap keyword heuristics only — not a real fact-check model.
 * Exists so the overlay path stays snappy while an optional API scorer runs async.
 */
class StubOnDeviceScorer : ContentScorer {
    override val name: String = "stub-on-device"

    override suspend fun score(post: VisiblePost): ScoreResult {
        lateinit var result: ScoreResult
        val latency = measureTimeMillis {
            result = compute(post)
        }
        return result.copy(latencyMs = latency)
    }

    private fun compute(post: VisiblePost): ScoreResult {
        val text = post.combinedText().lowercase()
        if (text.isBlank()) {
            return ScoreResult(50, "unknown", "No text on post", 0, name)
        }

        var score = 62
        val reasons = mutableListOf<String>()

        for (token in SUSPICIOUS) {
            if (text.contains(token)) {
                score -= 18
                reasons += "flag:$token"
            }
        }
        for (token in TRUST_HINTS) {
            if (text.contains(token)) {
                score += 8
                reasons += "hint:$token"
            }
        }

        // Mild entropy / length nudge — keeps deterministic and cheap.
        score += min(6, post.hashtags.size)
        score = score.coerceIn(0, 100)

        val status = when {
            score >= 70 -> "verified"
            score <= 30 -> "false"
            else -> "unknown"
        }
        val explanation = if (reasons.isEmpty()) {
            "Stub heuristic — no strong keywords"
        } else {
            reasons.take(4).joinToString(", ")
        }

        return ScoreResult(score, status, explanation, 0, name)
    }

    companion object {
        private val SUSPICIOUS = listOf(
            "fake news",
            "shocking truth",
            "they don't want you to know",
            "100% proven",
            "miracle cure",
            "flat earth",
            "microchip",
            "deepfake",
            "ai generated",
            "completely false",
        )
        private val TRUST_HINTS = listOf(
            "according to",
            "study shows",
            "peer reviewed",
            "reuters",
            "ap news",
            "official statement",
        )
    }
}
