package com.astacut.spike.scoring

import com.astacut.spike.extract.VisiblePost
import com.google.common.truth.Truth.assertThat
import kotlinx.coroutines.runBlocking
import okhttp3.mockwebserver.MockResponse
import okhttp3.mockwebserver.MockWebServer
import org.junit.After
import org.junit.Before
import org.junit.Test

class ApiCheckTextScorerTest {
    private lateinit var server: MockWebServer

    @Before
    fun setUp() {
        server = MockWebServer()
        server.start()
    }

    @After
    fun tearDown() {
        server.shutdown()
    }

    @Test
    fun parsesCheckTextResponse() = runBlocking {
        server.enqueue(
            MockResponse().setBody(
                """
                {
                  "claimId": "c1",
                  "score": 88,
                  "status": "verified",
                  "explanation": "Looks solid",
                  "sources": [],
                  "similarClaims": []
                }
                """.trimIndent(),
            ),
        )
        val scorer = ApiCheckTextScorer(server.url("/").toString().trimEnd('/'))
        val result = scorer.score(
            VisiblePost("Peer reviewed study shows ice melts", "desk", listOf("science"), "fp1"),
        )
        assertThat(result.score).isEqualTo(88)
        assertThat(result.status).isEqualTo("verified")
        assertThat(result.source).isEqualTo("api-check-text")
        assertThat(server.takeRequest().path).isEqualTo("/check-text")
    }
}
