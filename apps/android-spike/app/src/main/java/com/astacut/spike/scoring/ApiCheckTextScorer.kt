package com.astacut.spike.scoring

import com.astacut.spike.extract.VisiblePost
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import java.util.concurrent.TimeUnit
import kotlin.system.measureTimeMillis

/**
 * Optional async scorer that POSTs to Astacut `/check-text`.
 *
 * Never call from the accessibility main path — always launch on a background scope.
 * Response shape mirrors packages/shared CheckTextResponse:
 * { claimId, score, status, explanation, sources, similarClaims }
 *
 * Uses lightweight string JSON helpers so JVM unit tests do not need Android's org.json.
 */
class ApiCheckTextScorer(
    private val baseUrl: String,
    private val client: OkHttpClient = defaultClient(),
) : ContentScorer {

    override val name: String = "api-check-text"

    override suspend fun score(post: VisiblePost): ScoreResult = withContext(Dispatchers.IO) {
        val payload = """{"text":${jsonString(post.combinedText())}}"""
        val request = Request.Builder()
            .url(baseUrl.trimEnd('/') + "/check-text")
            .post(payload.toRequestBody(JSON))
            .header("Content-Type", "application/json")
            .build()

        lateinit var result: ScoreResult
        val latency = measureTimeMillis {
            client.newCall(request).execute().use { response ->
                val body = response.body?.string().orEmpty()
                if (!response.isSuccessful) {
                    result = ScoreResult(
                        score = 50,
                        status = "unknown",
                        explanation = "API error HTTP ${response.code}",
                        latencyMs = 0,
                        source = name,
                    )
                    return@use
                }
                result = ScoreResult(
                    score = readIntField(body, "score")?.coerceIn(0, 100) ?: 50,
                    status = readStringField(body, "status") ?: "unknown",
                    explanation = readStringField(body, "explanation") ?: "API response",
                    latencyMs = 0,
                    source = name,
                )
            }
        }
        result.copy(latencyMs = latency)
    }

    companion object {
        private val JSON = "application/json; charset=utf-8".toMediaType()

        fun defaultClient(): OkHttpClient =
            OkHttpClient.Builder()
                .connectTimeout(3, TimeUnit.SECONDS)
                .readTimeout(5, TimeUnit.SECONDS)
                .writeTimeout(3, TimeUnit.SECONDS)
                .build()

        internal fun jsonString(value: String): String =
            buildString {
                append('"')
                value.forEach { ch ->
                    when (ch) {
                        '\\' -> append("\\\\")
                        '"' -> append("\\\"")
                        '\n' -> append("\\n")
                        '\r' -> append("\\r")
                        '\t' -> append("\\t")
                        else -> append(ch)
                    }
                }
                append('"')
            }

        internal fun readIntField(json: String, field: String): Int? {
            val regex = Regex("\"$field\"\\s*:\\s*(-?\\d+)")
            return regex.find(json)?.groupValues?.get(1)?.toIntOrNull()
        }

        internal fun readStringField(json: String, field: String): String? {
            val regex = Regex("\"$field\"\\s*:\\s*\"((?:\\\\.|[^\"\\\\])*)\"")
            return regex.find(json)?.groupValues?.get(1)
                ?.replace("\\\"", "\"")
                ?.replace("\\\\", "\\")
        }
    }
}
