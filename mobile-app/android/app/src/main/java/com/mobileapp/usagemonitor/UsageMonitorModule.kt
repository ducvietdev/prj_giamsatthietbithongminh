package com.mobileapp.usagemonitor

import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableMap

class UsageMonitorModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "UsageMonitor"

    @ReactMethod
    fun saveConfig(baseUrl: String, deviceUid: String, apiKey: String, promise: Promise) {
        Prefs.saveConfig(reactApplicationContext, baseUrl, deviceUid, apiKey)
        promise.resolve(null)
    }

    @ReactMethod
    fun getConfig(promise: Promise) {
        val context = reactApplicationContext
        if (!Prefs.hasConfig(context)) {
            promise.resolve(null)
            return
        }
        val map: WritableMap = Arguments.createMap()
        map.putString("baseUrl", Prefs.getBaseUrl(context))
        map.putString("deviceUid", Prefs.getDeviceUid(context))
        map.putString("apiKey", Prefs.getApiKey(context))
        promise.resolve(map)
    }

    @ReactMethod
    fun hasUsageAccessPermission(promise: Promise) {
        promise.resolve(UsageSessionBuilder.hasUsageAccess(reactApplicationContext))
    }

    @ReactMethod
    fun openUsageAccessSettings() {
        val intent = Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS)
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        reactApplicationContext.startActivity(intent)
    }

    @ReactMethod
    fun hasNotificationPermission(promise: Promise) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            promise.resolve(true)
            return
        }
        val granted = ContextCompat.checkSelfPermission(
            reactApplicationContext,
            android.Manifest.permission.POST_NOTIFICATIONS,
        ) == android.content.pm.PackageManager.PERMISSION_GRANTED
        promise.resolve(granted)
    }

    @ReactMethod
    fun requestNotificationPermission() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return
        val activity = currentActivity ?: return
        ActivityCompat.requestPermissions(
            activity,
            arrayOf(android.Manifest.permission.POST_NOTIFICATIONS),
            9001,
        )
    }

    @ReactMethod
    fun openAppSettings() {
        val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS)
        intent.data = Uri.parse("package:" + reactApplicationContext.packageName)
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        reactApplicationContext.startActivity(intent)
    }

    @ReactMethod
    fun startMonitoring(promise: Promise) {
        val context = reactApplicationContext
        if (!Prefs.hasConfig(context)) {
            promise.reject("NO_CONFIG", "Device is not paired yet")
            return
        }
        Prefs.setMonitoringEnabled(context, true)
        val intent = Intent(context, UsageMonitorService::class.java)
        ContextCompat.startForegroundService(context, intent)
        promise.resolve(null)
    }

    @ReactMethod
    fun stopMonitoring(promise: Promise) {
        val context = reactApplicationContext
        Prefs.setMonitoringEnabled(context, false)
        context.stopService(Intent(context, UsageMonitorService::class.java))
        promise.resolve(null)
    }

    @ReactMethod
    fun isMonitoring(promise: Promise) {
        promise.resolve(Prefs.isMonitoringEnabled(reactApplicationContext))
    }

    @ReactMethod
    fun getStatus(promise: Promise) {
        val context = reactApplicationContext
        val map: WritableMap = Arguments.createMap()
        val lastSyncAt = Prefs.getLastSyncAt(context)
        map.putDouble("lastSyncAt", lastSyncAt.toDouble())
        map.putString("lastSyncStatus", Prefs.getLastSyncStatus(context))
        promise.resolve(map)
    }
}
