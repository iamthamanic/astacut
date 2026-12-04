package com.astacut.spike

import android.app.Application
import com.astacut.spike.prefs.SpikePreferences

/**
 * Application entry for the Astacut Android feed-scan spike.
 * Location: apps/android-spike (standalone Kotlin app, not Expo).
 */
class AstacutSpikeApp : Application() {
    lateinit var prefs: SpikePreferences
        private set

    override fun onCreate() {
        super.onCreate()
        instance = this
        prefs = SpikePreferences(this)
    }

    companion object {
        @Volatile
        lateinit var instance: AstacutSpikeApp
            private set
    }
}
