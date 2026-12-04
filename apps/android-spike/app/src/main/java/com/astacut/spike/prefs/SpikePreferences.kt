package com.astacut.spike.prefs

import android.content.Context
import android.content.SharedPreferences

/**
 * Kill switch + optional API scoring prefs for the spike.
 * Fail-closed: when disabled, overlay and text extraction stay off.
 */
class SpikePreferences(context: Context) {
    private val prefs: SharedPreferences =
        context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    var scanningEnabled: Boolean
        get() = prefs.getBoolean(KEY_ENABLED, false)
        set(value) = prefs.edit().putBoolean(KEY_ENABLED, value).apply()

    var apiScoringEnabled: Boolean
        get() = prefs.getBoolean(KEY_API, false)
        set(value) = prefs.edit().putBoolean(KEY_API, value).apply()

    var onboardingCompleted: Boolean
        get() = prefs.getBoolean(KEY_ONBOARDING, false)
        set(value) = prefs.edit().putBoolean(KEY_ONBOARDING, value).apply()

    companion object {
        private const val PREFS = "astacut_spike"
        private const val KEY_ENABLED = "scanning_enabled"
        private const val KEY_API = "api_scoring_enabled"
        private const val KEY_ONBOARDING = "onboarding_completed"
    }
}
