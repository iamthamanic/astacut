package com.astacut.spike.scoring

import com.astacut.spike.extract.VisiblePost
import com.google.common.truth.Truth.assertThat
import kotlinx.coroutines.runBlocking
import org.junit.Test

class StubOnDeviceScorerTest {
    private val scorer = StubOnDeviceScorer()

    @Test
    fun scoresSuspiciousTextLowAndStaysUnder50ms() = runBlocking {
        val post = VisiblePost(
            caption = "Shocking truth they don't want you to know about fake news",
            creator = "anon",
            hashtags = listOf("viral"),
            fingerprint = "abc123",
        )
        val result = scorer.score(post)
        assertThat(result.score).isLessThan(50)
        assertThat(result.latencyMs).isLessThan(50)
        assertThat(result.source).isEqualTo("stub-on-device")
    }

    @Test
    fun scoresTrustedHintsHigher() = runBlocking {
        val post = VisiblePost(
            caption = "According to Reuters and a peer reviewed study",
            creator = "desk",
            hashtags = listOf("news"),
            fingerprint = "def456",
        )
        val result = scorer.score(post)
        assertThat(result.score).isAtLeast(70)
        assertThat(result.latencyMs).isLessThan(50)
    }
}
