package com.astacut.spike.extract

import com.astacut.spike.classifier.AccessNode
import java.security.MessageDigest

/**
 * Pulls caption / creator / hashtags from a feed accessibility tree.
 *
 * Only call this after the classifier confirmed feed mode. Extraction is
 * best-effort and uses the same documented heuristics as classification.
 *
 * Location: apps/android-spike — pure Kotlin.
 */
class PostTextExtractor {

    fun extract(root: AccessNode?): VisiblePost? {
        if (root == null) return null

        val nodes = root.walk().toList()
        val creator = findCreator(nodes)
        val caption = findCaption(nodes, creator)
        val hashtags = (extractHashtags(caption) + findHashtagNodes(nodes)).distinct()

        if (creator == null && caption.isNullOrBlank() && hashtags.isEmpty()) {
            return null
        }

        val fingerprint = fingerprintOf(
            listOfNotNull(creator, caption).joinToString("|") + "|" + hashtags.sorted().joinToString(","),
        )

        return VisiblePost(
            caption = caption?.take(MAX_CAPTION),
            creator = creator,
            hashtags = hashtags.take(20),
            fingerprint = fingerprint,
        )
    }

    private fun findCreator(nodes: List<AccessNode>): String? {
        for (node in nodes) {
            val text = node.text?.trim().orEmpty()
            val desc = node.contentDescription?.trim().orEmpty()
            val viewId = node.viewId?.lowercase().orEmpty()

            when {
                text.startsWith("@") && text.length in 2..40 -> return text.trimStart('@')
                viewId.contains("author") || viewId.contains("nickname") || viewId.contains("username") -> {
                    val candidate = text.ifBlank { desc }.trim().trimStart('@')
                    if (candidate.isNotBlank() && candidate.length <= 40) return candidate
                }
                desc.startsWith("@") && desc.length in 2..40 -> return desc.trimStart('@')
            }
        }
        return null
    }

    private fun findCaption(nodes: List<AccessNode>, creator: String?): String? {
        val candidates = nodes.mapNotNull { node ->
            val text = node.text?.trim().orEmpty()
            if (text.length < 8) return@mapNotNull null
            if (creator != null && text.equals("@$creator", ignoreCase = true)) return@mapNotNull null
            if (isUiChromeText(text)) return@mapNotNull null

            val viewId = node.viewId?.lowercase().orEmpty()
            val desc = node.contentDescription?.lowercase().orEmpty()
            if (CAPTION_VIEW_BLOCKLIST.any { viewId.contains(it) }) return@mapNotNull null
            if (CAPTION_DESC_BLOCKLIST.any { desc == it || desc.startsWith("$it ") }) return@mapNotNull null

            val boost = when {
                viewId.contains("desc") || viewId.contains("caption") || viewId.contains("title") -> 1000
                text.contains('#') -> 100
                else -> 0
            }
            (boost + text.length) to text
        }

        return candidates.maxByOrNull { it.first }?.second
    }

    private fun isUiChromeText(text: String): Boolean {
        val normalized = text.trim().lowercase()
        return UI_CHROME_EXACT.contains(normalized)
    }

    private fun findHashtagNodes(nodes: List<AccessNode>): List<String> =
        nodes.mapNotNull { node ->
            val text = node.text?.trim().orEmpty()
            // Require explicit '#' so labels like "Loading" are not treated as tags.
            if (text.startsWith("#") && HASHTAG_REGEX.matches(text)) text.trimStart('#') else null
        }

    private fun extractHashtags(caption: String?): List<String> {
        if (caption.isNullOrBlank()) return emptyList()
        return HASHTAG_FINDER.findAll(caption).map { it.groupValues[1] }.toList()
    }

    private fun fingerprintOf(raw: String): String {
        val digest = MessageDigest.getInstance("SHA-256").digest(raw.toByteArray())
        return digest.joinToString("") { "%02x".format(it) }.take(16)
    }

    companion object {
        private const val MAX_CAPTION = 500
        private val HASHTAG_REGEX = Regex("^#[\\w\\u00C0-\\u024F]{2,40}$")
        private val HASHTAG_FINDER = Regex("#([\\w\\u00C0-\\u024F]{2,40})")

        private val UI_CHROME_EXACT = setOf(
            "for you", "following", "friends", "inbox", "profile", "home",
            "like", "comment", "share", "repost", "follow", "sponsored",
        )

        /** Substrings matched only against viewId (package-qualified). */
        private val CAPTION_VIEW_BLOCKLIST = listOf(
            ":id/like",
            ":id/share",
            ":id/comment",
            ":id/home",
            ":id/inbox",
            ":id/search",
        )

        private val CAPTION_DESC_BLOCKLIST = listOf(
            "like", "comment", "share", "repost", "home", "inbox", "profile", "for you", "following",
        )
    }
}
