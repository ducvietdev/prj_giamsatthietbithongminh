package com.mobileapp.usagemonitor

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import androidx.core.content.ContextCompat

/** Restarts monitoring after a device reboot if it was previously enabled. */
class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Intent.ACTION_BOOT_COMPLETED) return
        if (!Prefs.isMonitoringEnabled(context) || !Prefs.hasConfig(context)) return

        val serviceIntent = Intent(context, UsageMonitorService::class.java)
        ContextCompat.startForegroundService(context, serviceIntent)
    }
}
