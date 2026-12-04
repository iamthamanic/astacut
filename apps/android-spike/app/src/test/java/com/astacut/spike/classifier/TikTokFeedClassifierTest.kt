package com.astacut.spike.classifier

import com.google.common.truth.Truth.assertThat
import org.junit.Test

class TikTokFeedClassifierTest {

    private val classifier = TikTokFeedClassifier()

    @Test
    fun forYouFeed_isActive() {
        val result = classifier.classify(
            WindowSnapshot(FixtureTrees.TIKTOK_PKG, FixtureTrees.forYouFeed()),
        )
        assertThat(result.isFeedActive).isTrue()
        assertThat(result.matchedSignals).containsAtLeast("for_you_tab", "like_action")
    }

    @Test
    fun followingFeed_isActive() {
        val result = classifier.classify(
            WindowSnapshot(FixtureTrees.TIKTOK_PKG, FixtureTrees.followingFeed()),
        )
        assertThat(result.isFeedActive).isTrue()
        assertThat(result.matchedSignals).contains("following_tab")
    }

    @Test
    fun inbox_isOff() {
        val result = classifier.classify(
            WindowSnapshot(FixtureTrees.TIKTOK_PKG, FixtureTrees.inboxOpen()),
        )
        assertThat(result.isFeedActive).isFalse()
        assertThat(result.blockedSignals).contains("inbox_or_dm")
    }

    @Test
    fun commentsSheet_isOff() {
        val result = classifier.classify(
            WindowSnapshot(FixtureTrees.TIKTOK_PKG, FixtureTrees.commentsSheetOpen()),
        )
        assertThat(result.isFeedActive).isFalse()
        assertThat(result.blockedSignals).containsAtLeast("comments_sheet", "editable_field")
    }

    @Test
    fun search_isOff() {
        val result = classifier.classify(
            WindowSnapshot(FixtureTrees.TIKTOK_PKG, FixtureTrees.searchScreen()),
        )
        assertThat(result.isFeedActive).isFalse()
        assertThat(result.blockedSignals).contains("search")
    }

    @Test
    fun profile_isOff() {
        val result = classifier.classify(
            WindowSnapshot(FixtureTrees.TIKTOK_PKG, FixtureTrees.profileScreen()),
        )
        assertThat(result.isFeedActive).isFalse()
        assertThat(result.blockedSignals).contains("profile")
    }

    @Test
    fun keyboardVisible_isOffEvenOnFeedTree() {
        val result = classifier.classify(
            WindowSnapshot(
                packageName = FixtureTrees.TIKTOK_PKG,
                root = FixtureTrees.forYouFeed(),
                isKeyboardVisible = true,
            ),
        )
        assertThat(result.isFeedActive).isFalse()
        assertThat(result.reason).isEqualTo("keyboard_visible")
    }

    @Test
    fun otherApp_isOff() {
        val result = classifier.classify(
            WindowSnapshot("com.instagram.android", FixtureTrees.forYouFeed()),
        )
        assertThat(result.isFeedActive).isFalse()
        assertThat(result.reason).startsWith("non_tiktok_package")
    }

    @Test
    fun ambiguous_failClosed() {
        val result = classifier.classify(
            WindowSnapshot(FixtureTrees.TIKTOK_PKG, FixtureTrees.ambiguousTikTok()),
        )
        assertThat(result.isFeedActive).isFalse()
        assertThat(result.reason).startsWith("uncertain_feed_signals")
    }

    @Test
    fun missingRoot_failClosed() {
        val result = classifier.classify(WindowSnapshot(FixtureTrees.TIKTOK_PKG, root = null))
        assertThat(result.isFeedActive).isFalse()
        assertThat(result.reason).isEqualTo("missing_root")
    }
}
