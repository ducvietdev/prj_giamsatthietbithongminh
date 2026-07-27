package com.mobileapp.usagemonitor

import android.util.Log
import org.json.JSONArray
import org.json.JSONObject
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

/**
 * Minimal HTTP client for the background sync path. Deliberately avoids
 * pulling in OkHttp/Retrofit to keep the native module dependency-free;
 * sync volume is low (one batched POST every few minutes).
 */
object ApiClient {
    private const val TAG = "UsageMonitorApi"
    private const val TIMEOUT_MS = 15000

    private fun isoFormat(): SimpleDateFormat {
        val fmt = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US)
        fmt.timeZone = TimeZone.getTimeZone("UTC")
        return fmt
    }

    fun postUsageSessions(baseUrl: String, deviceUid: String, apiKey: String, sessions: List<UsageSession>): Boolean {
        if (sessions.isEmpty()) return true

        val fmt = isoFormat()
        val sessionsArray = JSONArray()
        for (s in sessions) {
            val obj = JSONObject()
            obj.put("appPackage", s.packageName)
            if (s.appName != null) obj.put("appName", s.appName)
            obj.put("startedAt", fmt.format(Date(s.startedAtMillis)))
            obj.put("endedAt", fmt.format(Date(s.endedAtMillis)))
            obj.put("durationSeconds", s.durationSeconds)
            sessionsArray.put(obj)
        }
        val body = JSONObject().put("sessions", sessionsArray)

        return try {
            postJson(baseUrl.trimEnd('/') + "/device/usage-sessions", deviceUid, apiKey, body)
            true
        } catch (e: Exception) {
            Log.w(TAG, "Failed to sync usage sessions", e)
            false
        }
    }

    fun sendHeartbeat(baseUrl: String, deviceUid: String, apiKey: String): Boolean {
        return try {
            postJson(baseUrl.trimEnd('/') + "/device/heartbeat", deviceUid, apiKey, JSONObject())
            true
        } catch (e: Exception) {
            Log.w(TAG, "Heartbeat failed", e)
            false
        }
    }

    private fun postJson(urlString: String, deviceUid: String, apiKey: String, body: JSONObject) {
        val url = URL(urlString)
        val conn = url.openConnection() as HttpURLConnection
        try {
            conn.requestMethod = "POST"
            conn.doOutput = true
            conn.connectTimeout = TIMEOUT_MS
            conn.readTimeout = TIMEOUT_MS
            conn.setRequestProperty("Content-Type", "application/json")
            conn.setRequestProperty("x-device-uid", deviceUid)
            conn.setRequestProperty("x-device-key", apiKey)

            OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { it.write(body.toString()) }

            val code = conn.responseCode
            if (code !in 200..299) {
                throw RuntimeException("HTTP $code from $urlString")
            }
        } finally {
            conn.disconnect()
        }
    }
}
