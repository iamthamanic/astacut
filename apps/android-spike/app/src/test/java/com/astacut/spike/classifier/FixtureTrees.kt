package com.astacut.spike.classifier

/**
 * Recorded/mock accessibility node trees for classifier unit tests.
 * Adjust alongside [TikTokFeedClassifier] heuristics when TikTok UI changes.
 */
object FixtureTrees {

    const val TIKTOK_PKG = "com.zhiliaoapp.musically"

    fun forYouFeed(): AccessNode = AccessNode(
        className = "android.widget.FrameLayout",
        viewId = "$TIKTOK_PKG:id/root",
        children = listOf(
            AccessNode(
                className = "android.widget.HorizontalScrollView",
                children = listOf(
                    AccessNode(text = "Following", contentDescription = "Following", isSelected = false),
                    AccessNode(text = "For You", contentDescription = "For You", isSelected = true),
                ),
            ),
            AccessNode(
                className = "android.view.TextureView",
                viewId = "$TIKTOK_PKG:id/video_player",
                contentDescription = "Feed video",
            ),
            AccessNode(
                className = "android.widget.LinearLayout",
                viewId = "$TIKTOK_PKG:id/right_rail",
                children = listOf(
                    AccessNode(contentDescription = "Like", viewId = "$TIKTOK_PKG:id/like", isClickable = true),
                    AccessNode(contentDescription = "Comment", viewId = "$TIKTOK_PKG:id/comment", isClickable = true),
                    AccessNode(contentDescription = "Share", viewId = "$TIKTOK_PKG:id/share", isClickable = true),
                ),
            ),
            AccessNode(
                text = "@factchecker",
                viewId = "$TIKTOK_PKG:id/author_name",
            ),
            AccessNode(
                text = "According to Reuters this claim is exaggerated #news #media",
                viewId = "$TIKTOK_PKG:id/desc",
            ),
            AccessNode(
                className = "android.widget.LinearLayout",
                contentDescription = "Bottom navigation",
                children = listOf(
                    AccessNode(contentDescription = "Home", isSelected = true),
                    AccessNode(contentDescription = "Friends"),
                    AccessNode(contentDescription = "Inbox"),
                    AccessNode(contentDescription = "Profile"),
                ),
            ),
        ),
    )

    /**
     * Same feed chrome but Inbox tab selected + inbox list — must be OFF.
     * Note: bottom nav still contains the word Inbox; classifier uses stronger inbox cues.
     */
    fun inboxOpen(): AccessNode = AccessNode(
        className = "android.widget.FrameLayout",
        children = listOf(
            AccessNode(
                viewId = "$TIKTOK_PKG:id/inbox_list",
                contentDescription = "Inbox message list",
                children = listOf(
                    AccessNode(text = "Direct message from alice"),
                    AccessNode(text = "Chat list"),
                ),
            ),
            AccessNode(contentDescription = "Home", isSelected = false),
            AccessNode(contentDescription = "Inbox", isSelected = true),
        ),
    )

    fun commentsSheetOpen(): AccessNode = AccessNode(
        className = "android.widget.FrameLayout",
        children = listOf(
            AccessNode(contentDescription = "For You", isSelected = true),
            AccessNode(contentDescription = "Like", viewId = "$TIKTOK_PKG:id/like"),
            AccessNode(contentDescription = "Comment", viewId = "$TIKTOK_PKG:id/comment"),
            AccessNode(contentDescription = "Share", viewId = "$TIKTOK_PKG:id/share"),
            AccessNode(
                viewId = "$TIKTOK_PKG:id/comment_container",
                contentDescription = "Comments sheet",
                children = listOf(
                    AccessNode(text = "Nice video", className = "android.widget.TextView"),
                    AccessNode(text = "Add comment…", isEditable = true, className = "android.widget.EditText"),
                ),
            ),
        ),
    )

    fun searchScreen(): AccessNode = AccessNode(
        children = listOf(
            AccessNode(
                viewId = "$TIKTOK_PKG:id/search_input",
                contentDescription = "Search TikTok",
                isEditable = true,
            ),
            AccessNode(text = "Discover search suggestions"),
        ),
    )

    fun profileScreen(): AccessNode = AccessNode(
        children = listOf(
            AccessNode(viewId = "$TIKTOK_PKG:id/profile_header", contentDescription = "User profile page"),
            AccessNode(text = "Edit profile"),
            AccessNode(text = "120 Followers"),
            AccessNode(text = "Following list"),
        ),
    )

    fun followingFeed(): AccessNode = AccessNode(
        children = listOf(
            AccessNode(text = "Following", contentDescription = "Following", isSelected = true),
            AccessNode(text = "For You", contentDescription = "For You", isSelected = false),
            AccessNode(className = "android.view.SurfaceView", contentDescription = "Video player"),
            AccessNode(contentDescription = "Like", viewId = "$TIKTOK_PKG:id/like"),
            AccessNode(contentDescription = "Share", viewId = "$TIKTOK_PKG:id/share"),
            AccessNode(contentDescription = "Home", isSelected = true),
            AccessNode(text = "@creator2", viewId = "$TIKTOK_PKG:id/nickname"),
            AccessNode(text = "Peer reviewed study shows ice melts #science", viewId = "$TIKTOK_PKG:id/title"),
        ),
    )

    /** Ambiguous tree: TikTok package but no clear feed chrome → fail closed. */
    fun ambiguousTikTok(): AccessNode = AccessNode(
        children = listOf(
            AccessNode(text = "Loading"),
            AccessNode(className = "android.widget.ProgressBar"),
        ),
    )
}
