@file:JvmName("NotificationRingtone")

package com.hirotakaio.notificationringtone

import android.content.Intent
import android.provider.Settings
import app.valenced.plugins.plugin
import app.valenced.xposed.api.registerNativeMethod

@Suppress("UNUSED")
val notificationRingtone = plugin {
    start {
        val appPackage = appInfo.packageName

        registerNativeMethod("${manifest.id}.openAppSettings") {
            withAppActivity { activity ->
                val intent = Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).apply {
                    putExtra(Settings.EXTRA_APP_PACKAGE, appPackage)
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                activity.startActivity(intent)
            }
            Unit
        }

        registerNativeMethod("${manifest.id}.openChannelSettings") {
            withAppActivity { activity ->
                val intent = Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).apply {
                    putExtra(Settings.EXTRA_APP_PACKAGE, appPackage)
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                activity.startActivity(intent)
            }
            Unit
        }

        log.i("Notification Ringtone native bridge ready for $appPackage")
    }
}
