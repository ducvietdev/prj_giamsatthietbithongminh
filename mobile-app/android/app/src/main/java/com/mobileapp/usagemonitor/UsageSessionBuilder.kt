package com.mobileapp.usagemonitor

import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.pm.PackageManager

data class UsageSession(
    val packageName: String,
    val appName: String?,
    val startedAtMillis: Long,
    val endedAtMillis: Long,
) {
    val durationSeconds: Long
        get() = (endedAtMillis - startedAtMillis) / 1000
}

/**
 * Reconstructs per-app foreground sessions from Android's UsageStatsManager
 * event stream (MOVE_TO_FOREGROUND / MOVE_TO_BACKGROUND). A session that is
 * still open when [until] is reached is persisted via [Prefs] and carried
 * into the next sync window instead of being emitted, so usage isn't lost
 * or double-counted across periodic syncs.
 */
object UsageSessionBuilder {
    private const val MIN_DURATION_SECONDS = 5

    fun hasUsageAccess(context: Context): Boolean {
        val appOps = context.getSystemService(Context.APP_OPS_SERVICE) as android.app.AppOpsManager
        val mode = appOps.checkOpNoThrow(
            android.app.AppOpsManager.OPSTR_GET_USAGE_STATS,
            android.os.Process.myUid(),
            context.packageName,
        )
        return mode == android.app.AppOpsManager.MODE_ALLOWED
    }

    fun buildSessions(context: Context, since: Long, until: Long): List<UsageSession> {
        val usm = context.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
        val events = usm.queryEvents(since, until)
        val sessions = mutableListOf<UsageSession>()

        var currentPackage = Prefs.getOpenPackage(context)
        var currentAppName = Prefs.getOpenAppName(context)
        var currentStart = Prefs.getOpenStartedAt(context)

        val event = UsageEvents.Event()
        while (events.hasNextEvent()) {
            events.getNextEvent(event)

            when (event.eventType) {
                UsageEvents.Event.MOVE_TO_FOREGROUND -> {
                    if (currentPackage != null && currentStart != null && currentPackage != event.packageName) {
                        addSession(sessions, currentPackage, currentAppName, currentStart, event.timeStamp)
                    }
                    currentPackage = event.packageName
                    currentAppName = resolveAppName(context, event.packageName)
                    currentStart = event.timeStamp
                }
                UsageEvents.Event.MOVE_TO_BACKGROUND -> {
                    if (currentPackage == event.packageName && currentStart != null) {
                        addSession(sessions, currentPackage, currentAppName, currentStart, event.timeStamp)
                        currentPackage = null
                        currentAppName = null
                        currentStart = null
                    }
                }
            }
        }

        if (currentPackage != null && currentStart != null) {
            Prefs.setOpenSession(context, currentPackage, currentAppName, currentStart)
        } else {
            Prefs.setOpenSession(context, null, null, null)
        }

        return sessions
    }

    private fun addSession(
        sessions: MutableList<UsageSession>,
        packageName: String,
        appName: String?,
        start: Long,
        end: Long,
    ) {
        if (end <= start) return
        val session = UsageSession(packageName, appName, start, end)
        if (session.durationSeconds >= MIN_DURATION_SECONDS) {
            sessions.add(session)
        }
    }

    private fun resolveAppName(context: Context, packageName: String): String? {
        return try {
            val pm = context.packageManager
            val info = pm.getApplicationInfo(packageName, 0)
            pm.getApplicationLabel(info).toString()
        } catch (e: PackageManager.NameNotFoundException) {
            null
        }
    }
}
