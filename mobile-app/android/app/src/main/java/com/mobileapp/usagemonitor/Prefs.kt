package com.mobileapp.usagemonitor

import android.content.Context
import android.content.SharedPreferences

/**
 * Shared configuration store used by both the JS bridge (UsageMonitorModule)
 * and the background UsageMonitorService, so the service keeps working even
 * when the RN JS context is not running.
 */
object Prefs {
    private const val FILE = "usage_monitor_prefs"

    private const val KEY_BASE_URL = "base_url"
    private const val KEY_DEVICE_UID = "device_uid"
    private const val KEY_API_KEY = "api_key"
    private const val KEY_MONITORING_ENABLED = "monitoring_enabled"
    private const val KEY_LAST_SYNC_AT = "last_sync_at"
    private const val KEY_LAST_SYNC_STATUS = "last_sync_status"
    private const val KEY_CHECKPOINT_AT = "checkpoint_at"
    private const val KEY_OPEN_PACKAGE = "open_package"
    private const val KEY_OPEN_APP_NAME = "open_app_name"
    private const val KEY_OPEN_STARTED_AT = "open_started_at"

    private fun prefs(context: Context): SharedPreferences =
        context.getSharedPreferences(FILE, Context.MODE_PRIVATE)

    fun saveConfig(context: Context, baseUrl: String, deviceUid: String, apiKey: String) {
        prefs(context).edit()
            .putString(KEY_BASE_URL, baseUrl)
            .putString(KEY_DEVICE_UID, deviceUid)
            .putString(KEY_API_KEY, apiKey)
            .apply()
    }

    fun hasConfig(context: Context): Boolean =
        !getBaseUrl(context).isNullOrBlank() &&
            !getDeviceUid(context).isNullOrBlank() &&
            !getApiKey(context).isNullOrBlank()

    fun getBaseUrl(context: Context): String? = prefs(context).getString(KEY_BASE_URL, null)
    fun getDeviceUid(context: Context): String? = prefs(context).getString(KEY_DEVICE_UID, null)
    fun getApiKey(context: Context): String? = prefs(context).getString(KEY_API_KEY, null)

    fun setMonitoringEnabled(context: Context, enabled: Boolean) {
        prefs(context).edit().putBoolean(KEY_MONITORING_ENABLED, enabled).apply()
    }

    fun isMonitoringEnabled(context: Context): Boolean =
        prefs(context).getBoolean(KEY_MONITORING_ENABLED, false)

    fun setLastSync(context: Context, atMillis: Long, status: String) {
        prefs(context).edit()
            .putLong(KEY_LAST_SYNC_AT, atMillis)
            .putString(KEY_LAST_SYNC_STATUS, status)
            .apply()
    }

    fun getLastSyncAt(context: Context): Long = prefs(context).getLong(KEY_LAST_SYNC_AT, 0L)
    fun getLastSyncStatus(context: Context): String? = prefs(context).getString(KEY_LAST_SYNC_STATUS, null)

    fun setCheckpoint(context: Context, atMillis: Long) {
        prefs(context).edit().putLong(KEY_CHECKPOINT_AT, atMillis).apply()
    }

    /** Defaults to 24h ago on first run so we don't try to backfill forever. */
    fun getCheckpoint(context: Context): Long {
        val saved = prefs(context).getLong(KEY_CHECKPOINT_AT, 0L)
        if (saved > 0L) return saved
        return System.currentTimeMillis() - 24L * 60 * 60 * 1000
    }

    fun setOpenSession(context: Context, packageName: String?, appName: String?, startedAt: Long?) {
        val editor = prefs(context).edit()
        if (packageName == null || startedAt == null) {
            editor.remove(KEY_OPEN_PACKAGE).remove(KEY_OPEN_APP_NAME).remove(KEY_OPEN_STARTED_AT)
        } else {
            editor.putString(KEY_OPEN_PACKAGE, packageName)
                .putString(KEY_OPEN_APP_NAME, appName)
                .putLong(KEY_OPEN_STARTED_AT, startedAt)
        }
        editor.apply()
    }

    fun getOpenPackage(context: Context): String? = prefs(context).getString(KEY_OPEN_PACKAGE, null)
    fun getOpenAppName(context: Context): String? = prefs(context).getString(KEY_OPEN_APP_NAME, null)
    fun getOpenStartedAt(context: Context): Long? {
        val v = prefs(context).getLong(KEY_OPEN_STARTED_AT, -1L)
        return if (v < 0) null else v
    }
}
