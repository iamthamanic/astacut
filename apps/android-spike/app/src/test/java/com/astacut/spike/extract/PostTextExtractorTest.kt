package com.astacut.spike.extract

import com.astacut.spike.classifier.FixtureTrees
import com.google.common.truth.Truth.assertThat
import org.junit.Test

class PostTextExtractorTest {
    private val extractor = PostTextExtractor()

    @Test
    fun extractsCreatorCaptionAndHashtagsFromForYouFeed() {
        val post = extractor.extract(FixtureTrees.forYouFeed())
        assertThat(post).isNotNull()
        assertThat(post!!.creator).isEqualTo("factchecker")
        assertThat(post.caption).contains("Reuters")
        assertThat(post.hashtags).containsAtLeast("news", "media")
        assertThat(post.combinedText()).contains("@factchecker")
        assertThat(post.fingerprint).hasLength(16)
    }

    @Test
    fun returnsNullWhenNoReadableText() {
        val post = extractor.extract(FixtureTrees.ambiguousTikTok())
        assertThat(post).isNull()
    }
}
