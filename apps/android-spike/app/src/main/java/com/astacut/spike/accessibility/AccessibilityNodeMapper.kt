package com.astacut.spike.accessibility

import android.view.accessibility.AccessibilityNodeInfo
import com.astacut.spike.classifier.AccessNode

/**
 * Maps Android AccessibilityNodeInfo trees into framework-free [AccessNode] snapshots.
 * Caps depth/breadth so feed classification stays cheap on the accessibility thread.
 */
object AccessibilityNodeMapper {
    private const val MAX_DEPTH = 12
    private const val MAX_CHILDREN_PER_NODE = 40
    private const val MAX_NODES = 250

    fun fromRoot(root: AccessibilityNodeInfo?): AccessNode? {
        if (root == null) return null
        var visited = 0
        return mapNode(root, depth = 0, visited = { visited++ })
    }

    private fun mapNode(
        node: AccessibilityNodeInfo,
        depth: Int,
        visited: () -> Int,
    ): AccessNode? {
        if (visited() > MAX_NODES || depth > MAX_DEPTH) return null

        val childCount = node.childCount.coerceAtMost(MAX_CHILDREN_PER_NODE)
        val children = ArrayList<AccessNode>(childCount)
        for (i in 0 until childCount) {
            val child = node.getChild(i) ?: continue
            try {
                mapNode(child, depth + 1, visited)?.let { children += it }
            } finally {
                child.recycle()
            }
        }

        return AccessNode(
            className = node.className?.toString(),
            viewId = node.viewIdResourceName,
            text = node.text?.toString(),
            contentDescription = node.contentDescription?.toString(),
            isClickable = node.isClickable,
            isEditable = node.isEditable,
            isFocused = node.isFocused,
            isPassword = node.isPassword,
            isSelected = node.isSelected,
            children = children,
        )
    }
}
