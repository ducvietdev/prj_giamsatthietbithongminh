package com.mobileapp.usagemonitor

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Handler
import android.os.HandlerThread
import android.os.IBinder
import androidx.core.app.NotificationCompat
import com.mobileapp.MainActivity

/**
 * Foreground service that periodically reads Android's usage-stats events
 * and reports them to the monitoring backend, independent of whether the
 * RN JS context / Activity is alive. This is what lets "outside allowed
 * hours" usage keep getting recorded even if the child/employee closes
 * the app from the recent-apps switcher.
 */
class UsageMonitorService : Service() {

    companion object {
        const val CHANNEL_ID = "usage_monitor_channel"
        const val NOTIFICATION_ID = 1001
        const val SYNC_INTERVAL_MS = 5 * 60 * 1000L // 5 minutes
    }

    private lateinit var workerThread: HandlerThread
    private lateinit var workerHandler: Handler

    private val syncRunnable = object : Runnable {
        override fun run() {
            performSync()
            workerHandler.postDelayed(this, SYNC_INTERVAL_MS)
        }
    }

    override fun onCreate() {
        super.onCreate()
        createNotificationChannel()
        workerThread = HandlerThread("UsageMonitorWorker").apply { start() }
        workerHandler = Handler(workerThread.looper)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        startForeground(NOTIFICATION_ID, buildNotification(null))
        workerHandler.removeCallbacks(syncRunnable)
        workerHandler.post(syncRunnable)
        return START_STICKY
    }

    override fun onDestroy() {
        super.onDestroy()
        workerHandler.removeCallbacks(syncRunnable)
        workerThread.quitSafely()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private fun performSync() {
        val context = applicationContext
        if (!Prefs.hasConfig(context)) return

        val baseUrl = Prefs.getBaseUrl(context)!!
        val deviceUid = Prefs.getDeviceUid(context)!!
        val apiKey = Prefs.getApiKey(context)!!

        ApiClient.sendHeartbeat(baseUrl, deviceUid, apiKey)

        if (!UsageSessionBuilder.hasUsageAccess(context)) {
            Prefs.setLastSync(context, System.currentTimeMillis(), "missing_permission")
            updateNotification("Thieu quyen truy cap du lieu su dung")
            return
        }

        val since = Prefs.getCheckpoint(context)
        val until = System.currentTimeMillis()
        if (until <= since) return

        val sessions = UsageSessionBuilder.buildSessions(context, since, until)
        val ok = ApiClient.postUsageSessions(baseUrl, deviceUid, apiKey, sessions)

        if (ok) {
            Prefs.setCheckpoint(context, until)
            Prefs.setLastSync(context, until, "success")
            updateNotification(null)
        } else {
            Prefs.setLastSync(context, System.currentTimeMillis(), "error")
            updateNotification("Loi dong bo, se thu lai")
        }
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Giam sat su dung thiet bi",
                NotificationManager.IMPORTANCE_MIN,
            )
            channel.description = "Dong bo thoi gian su dung dien thoai voi may chu giam sat"
            manager.createNotificationChannel(channel)
        }
    }

    private fun buildNotification(statusText: String?): Notification {
        val openAppIntent = Intent(this, MainActivity::class.java)
        val pendingIntent = PendingIntent.getActivity(
            this,
            0,
            openAppIntent,
            PendingIntent.FLAG_IMMUTABLE,
        )

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("Dang giam sat su dung dien thoai")
            .setContentText(statusText ?: "Dang hoat dong")
            .setSmallIcon(android.R.drawable.ic_menu_info_details)
            .setOngoing(true)
            .setPriority(NotificationCompat.PRIORITY_MIN)
            .setContentIntent(pendingIntent)
            .build()
    }

    private fun updateNotification(statusText: String?) {
        val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        manager.notify(NOTIFICATION_ID, buildNotification(statusText))
    }
}
