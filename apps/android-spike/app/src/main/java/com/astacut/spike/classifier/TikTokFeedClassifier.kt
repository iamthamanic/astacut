package com.astacut.spike.classifier

/**
 * Fail-closed TikTok feed vs non-feed classifier.
 *
 * Heuristics are intentionally isolated and documented so they can be tuned when
 * TikTok's accessibility tree changes. This spike cannot rely on a live TikTok install.
 *
 * Decision order:
 * 1. Kill / missing tree / wrong package → OFF
 * 2. Strong non-feed signals (DM, comments, search, profile, keyboard, …) → OFF
 * 3. Enough positive feed signals → ON
 * 4. Otherwise → OFF (fail closed)
 *
 * Location: apps/android-spike — pure Kotlin, unit-tested without Android framework.
 */
class TikTokFeedClassifier(
    private val config: Config = Config(),
) {

    data class Config(
        val tikTokPackages: Set<String> = setOf(
            "com.zhiliaoapp.musically",
            "com.ss.android.ugc.aweme",
        ),
        /** Minimum distinct positive feed signals required to turn scanning on. */
        val minFeedSignals: Int = 2,
    )

    fun classify(snapshot: WindowSnapshot): FeedClassification {
        val pkg = snapshot.packageName?.trim().orEmpty()
        if (pkg.isEmpty()) {
            return FeedClassification.off("missing_package")
        }
        if (pkg !in config.tikTokPackages) {
            return FeedClassification.off("non_tiktok_package:$pkg")
        }

        val root = snapshot.root
            ?: return FeedClassification.off("missing_root")

        if (snapshot.isKeyboardVisible) {
            return FeedClassification.off("keyboard_visible", listOf("keyboard_visible"))
        }

        val nodes = root.walk().toList()
        val blocked = detectBlockedSignals(nodes)
        if (blocked.isNotEmpty()) {
            return FeedClassification.off(
                reason = "non_feed:${blocked.first()}",
                blocked = blocked,
            )
        }

        val matched = detectFeedSignals(nodes)
        return if (matched.size >= config.minFeedSignals) {
            FeedClassification.on(
                reason = "feed:${matched.take(3).joinToString("+")}",
                matched = matched,
            )
        } else {
            FeedClassification.off(
                reason = "uncertain_feed_signals:${matched.size}<${config.minFeedSignals}",
                blocked = matched.map { "weak:$it" },
            )
        }
    }

    /**
     * Strong negative signals. Any match forces OFF.
     * Patterns use contentDescription / text / viewId substrings observed in TikTok UIs
     * and documented fixtures — adjust here when TikTok changes.
     */
    private fun detectBlockedSignals(nodes: List<AccessNode>): List<String> {
        val hits = linkedSetOf<String>()

        // Bottom-nav labels like "Inbox" appear on the feed too — only treat as
        // non-feed when the Inbox tab is selected or stronger DM chrome is present.
        val inboxTabSelected = nodes.any { node ->
            node.isSelected && matchesAny(nodeBlob(node), listOf("inbox", "messages"))
        }
        if (inboxTabSelected) {
            hits += "inbox_or_dm"
        }

        for (node in nodes) {
            val blob = nodeBlob(node)

            if (node.isEditable || node.isPassword) {
                hits += "editable_field"
            }
            if (node.isFocused && node.isEditable) {
                hits += "editable_focused"
            }

            when {
                matchesAny(blob, INBOX_PATTERNS) -> hits += "inbox_or_dm"
                matchesAny(blob, COMMENTS_PATTERNS) -> hits += "comments_sheet"
                matchesAny(blob, SEARCH_PATTERNS) -> hits += "search"
                matchesAny(blob, PROFILE_PATTERNS) -> hits += "profile"
                matchesAny(blob, LIVE_PATTERNS) -> hits += "live_or_shop"
                matchesAny(blob, CREATE_PATTERNS) -> hits += "create_or_camera"
            }
        }

        return hits.toList()
    }

    /**
     * Positive feed signals. Need [Config.minFeedSignals] distinct hits.
     */
    private fun detectFeedSignals(nodes: List<AccessNode>): List<String> {
        val hits = linkedSetOf<String>()

        for (node in nodes) {
            val blob = nodeBlob(node)
            when {
                matchesAny(blob, FOR_YOU_PATTERNS) -> hits += "for_you_tab"
                matchesAny(blob, FOLLOWING_PATTERNS) -> hits += "following_tab"
                matchesAny(blob, HOME_TAB_PATTERNS) -> hits += "home_tab"
                matchesAny(blob, LIKE_PATTERNS) -> hits += "like_action"
                matchesAny(blob, COMMENT_ACTION_PATTERNS) -> hits += "comment_action"
                matchesAny(blob, SHARE_PATTERNS) -> hits += "share_action"
                matchesAny(blob, VIDEO_PLAYER_PATTERNS) -> hits += "video_surface"
            }
        }

        // Bottom navigation "Home" selected is a stronger feed hint when paired with actions.
        val homeSelected = nodes.any { node ->
            node.isSelected && matchesAny(nodeBlob(node), HOME_TAB_PATTERNS + FOR_YOU_PATTERNS)
        }
        if (homeSelected) {
            hits += "home_selected"
        }

        return hits.toList()
    }

    private fun nodeBlob(node: AccessNode): String =
        listOfNotNull(node.viewId, node.text, node.contentDescription, node.className)
            .joinToString(" ")
            .lowercase()

    private fun matchesAny(blob: String, patterns: List<String>): Boolean =
        patterns.any { pattern -> blob.contains(pattern) }

    companion object {
        // --- Negative patterns (fail closed) ---
        // Strong inbox/DM chrome only — bare "Inbox" tab label is handled via isSelected.
        val INBOX_PATTERNS = listOf(
            "direct message",
            "directmessage",
            "message list",
            "chat list",
            "dm_",
            ":id/inbox_list",
            ":id/chat",
            "activity notifications",
            "inbox message list",
        )
        val COMMENTS_PATTERNS = listOf(
            "add comment",
            "leave a comment",
            "comments sheet",
            "comment panel",
            ":id/comment_container",
            ":id/comment_layout",
            "reply to",
            "view replies",
        )
        val SEARCH_PATTERNS = listOf(
            "search tiktok",
            "search users",
            ":id/search_input",
            ":id/searchbar",
            "discover search",
        )
        val PROFILE_PATTERNS = listOf(
            "edit profile",
            "followers",
            "following list",
            ":id/profile_header",
            "user profile page",
        )
        val LIVE_PATTERNS = listOf(
            "live now",
            "go live",
            "shopping bag",
            "tiktok shop",
        )
        val CREATE_PATTERNS = listOf(
            "create video",
            "record video",
            "upload video",
            ":id/recording",
            "camera preview",
        )

        // --- Positive feed patterns ---
        val FOR_YOU_PATTERNS = listOf("for you", "foryou", ":id/for_you")
        val FOLLOWING_PATTERNS = listOf("following", ":id/following")
        val HOME_TAB_PATTERNS = listOf("home", ":id/home", "bottom nav home")
        val LIKE_PATTERNS = listOf("like", ":id/like", "liked")
        // Comment *action button* on the right rail — not the comments sheet.
        val COMMENT_ACTION_PATTERNS = listOf("comment", ":id/comment")
        val SHARE_PATTERNS = listOf("share", ":id/share", "repost")
        val VIDEO_PLAYER_PATTERNS = listOf(
            "video player",
            "exoplayer",
            "surfaceview",
            "textureview",
            ":id/video",
            "feed video",
        )
    }
}
