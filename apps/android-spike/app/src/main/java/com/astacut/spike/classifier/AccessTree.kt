package com.astacut.spike.classifier

/**
 * Framework-free accessibility tree snapshot used by [TikTokFeedClassifier].
 *
 * Designed so unit tests can feed recorded / mocked node trees without an emulator.
 * Field names intentionally mirror AccessibilityNodeInfo concepts.
 */
data class AccessNode(
    val className: String? = null,
    /** Fully-qualified resource id, e.g. com.zhiliaoapp.musically:id/title */
    val viewId: String? = null,
    val text: String? = null,
    val contentDescription: String? = null,
    val isClickable: Boolean = false,
    val isEditable: Boolean = false,
    val isFocused: Boolean = false,
    val isPassword: Boolean = false,
    val isSelected: Boolean = false,
    val children: List<AccessNode> = emptyList(),
) {
    fun walk(): Sequence<AccessNode> = sequence {
        yield(this@AccessNode)
        children.forEach { child -> yieldAll(child.walk()) }
    }

    fun texts(): Sequence<String> = walk().mapNotNull { node ->
        listOfNotNull(node.text, node.contentDescription)
            .map { it.trim() }
            .firstOrNull { it.isNotEmpty() }
    }
}

/**
 * One classification frame: package + optional IME/keyboard hint + root tree.
 */
data class WindowSnapshot(
    val packageName: String?,
    val root: AccessNode?,
    val isKeyboardVisible: Boolean = false,
    val eventTypeHint: String? = null,
)
