package com.astacut.spike.extract

/**
 * Minimal text payload extracted from the currently visible TikTok feed post.
 * Only populated while [com.astacut.spike.classifier.FeedClassification.isFeedActive] is true.
 */
data class VisiblePost(
    val caption: String?,
    val creator: String?,
    val hashtags: List<String>,
    /** Stable-ish fingerprint used to avoid re-scoring the same post. */
    val fingerprint: String,
) {
    fun combinedText(): String = buildString {
        creator?.let { append('@').append(it.trimStart('@')).append(' ') }
        caption?.let { append(it).append(' ') }
        if (hashtags.isNotEmpty()) {
            append(hashtags.joinToString(" ") { if (it.startsWith("#")) it else "#$it" })
        }
    }.trim()

    val hasReadableText: Boolean
        get() = combinedText().length >= 3
}
