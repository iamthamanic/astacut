package com.astacut.spike.ui

import android.accessibilityservice.AccessibilityServiceInfo
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.provider.Settings
import android.view.accessibility.AccessibilityManager
import android.widget.Button
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import com.astacut.spike.AstacutSpikeApp
import com.astacut.spike.R
import com.astacut.spike.accessibility.FeedWatchAccessibilityService
import com.astacut.spike.overlay.OverlayService
import com.google.android.material.switchmaterial.SwitchMaterial

/**
 * Permission onboarding, kill switch, and privacy note for the Android spike.
 * Location: apps/android-spike/ui
 */
class MainActivity : AppCompatActivity() {

    private lateinit var permissionStatus: TextView
    private lateinit var statusLine: TextView
    private lateinit var switchScanning: SwitchMaterial
    private lateinit var switchApi: SwitchMaterial

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        permissionStatus = findViewById(R.id.permissionStatus)
        statusLine = findViewById(R.id.statusLine)
        switchScanning = findViewById(R.id.switchScanning)
        switchApi = findViewById(R.id.switchApi)

        val prefs = AstacutSpikeApp.instance.prefs

        findViewById<Button>(R.id.btnOverlayPermission).setOnClickListener {
            val intent = Intent(
                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:$packageName"),
            )
            startActivity(intent)
        }

        findViewById<Button>(R.id.btnAccessibilityPermission).setOnClickListener {
            FeedWatchAccessibilityService.openAccessibilitySettings { startActivity(it) }
        }

        switchScanning.isChecked = prefs.scanningEnabled
        switchApi.isChecked = prefs.apiScoringEnabled

        switchScanning.setOnCheckedChangeListener { _, checked ->
            prefs.scanningEnabled = checked
            prefs.onboardingCompleted = true
            FeedWatchAccessibilityService.notifyPreferencesChanged()
            if (checked) {
                OverlayService.ensureStarted(this)
                statusLine.text = "Scanning armed (fail-closed until TikTok feed is detected)."
            } else {
                OverlayService.updateFeedState(
                    this,
                    feedActive = false,
                    reason = "kill_switch",
                    badge = null,
                    clearBadge = true,
                )
                OverlayService.stop(this)
                statusLine.text = "Kill switch ON — overlay stopped, nothing is read."
            }
        }

        switchApi.setOnCheckedChangeListener { _, checked ->
            prefs.apiScoringEnabled = checked
            FeedWatchAccessibilityService.notifyPreferencesChanged()
            statusLine.text = if (checked) {
                "API scoring enabled (async). Stub still runs first."
            } else {
                "API scoring off — stub scorer only."
            }
        }
    }

    override fun onResume() {
        super.onResume()
        refreshPermissionStatus()
    }

    private fun refreshPermissionStatus() {
        val overlay = Settings.canDrawOverlays(this)
        val a11y = isAccessibilityEnabled()
        permissionStatus.text = buildString {
            append(if (overlay) "Overlay: granted" else "Overlay: missing")
            append(" · ")
            append(if (a11y) "Accessibility: enabled" else "Accessibility: missing")
        }
        if (!AstacutSpikeApp.instance.prefs.scanningEnabled) {
            statusLine.text = "Enable the kill-switch toggle after granting permissions."
        }
    }

    private fun isAccessibilityEnabled(): Boolean {
        val am = getSystemService(ACCESSIBILITY_SERVICE) as AccessibilityManager
        val enabled = am.getEnabledAccessibilityServiceList(AccessibilityServiceInfo.FEEDBACK_ALL_MASK)
        val expected = "$packageName/${FeedWatchAccessibilityService::class.java.name}"
        return enabled.any { it.resolveInfo?.serviceInfo?.let { si -> "${si.packageName}/${si.name}" } == expected }
    }
}
