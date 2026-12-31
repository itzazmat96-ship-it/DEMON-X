package com.azmat.remotecontrol;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.projection.MediaProjection;
import android.media.projection.MediaProjectionManager;
import android.os.Build;
import android.os.IBinder;

public class ScreenShareService extends Service {

    public static final String ACTION_STOP =
        "com.azmat.remotecontrol.STOP";
    public static final String CHANNEL_ID = "demon_x_screen_share";

    private MediaProjection projection;

    @Override
    public void onCreate() {
        super.onCreate();

        NotificationChannel channel = new NotificationChannel(
            CHANNEL_ID,
            "DEMON X Screen Sharing",
            NotificationManager.IMPORTANCE_LOW
        );

        getSystemService(NotificationManager.class)
            .createNotificationChannel(channel);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {

        if (intent == null || ACTION_STOP.equals(intent.getAction())) {
            stopForeground(STOP_FOREGROUND_REMOVE);
            stopSelf();
            return START_NOT_STICKY;
        }

        Intent stopIntent = new Intent(this, ScreenShareService.class);
        stopIntent.setAction(ACTION_STOP);

        PendingIntent stopPendingIntent = PendingIntent.getService(
            this, 701, stopIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Notification.Action stopAction = new Notification.Action.Builder(
            android.R.drawable.ic_media_pause,
            "STOP SHARING",
            stopPendingIntent
        ).build();

        Notification notification = new Notification.Builder(this, CHANNEL_ID)
            .setContentTitle("DEMON X Screen Sharing")
            .setContentText("স্ক্রিন শেয়ারিং সেশন চালু আছে")
            .setSmallIcon(R.mipmap.ic_launcher)
            .setOngoing(true)
            .addAction(stopAction)
            .build();

        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(
                701,
                notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION
            );
        } else {
            startForeground(701, notification);
        }

        int resultCode = intent.getIntExtra("resultCode", 0);
        Intent resultData = intent.getParcelableExtra("resultData");

        if (resultData == null) {
            stopSelf();
            return START_NOT_STICKY;
        }

        MediaProjectionManager manager =
            (MediaProjectionManager) getSystemService(MEDIA_PROJECTION_SERVICE);

        projection = manager.getMediaProjection(resultCode, resultData);

        if (projection == null) {
            stopSelf();
            return START_NOT_STICKY;
        }

        projection.registerCallback(new MediaProjection.Callback() {
            @Override
            public void onStop() {
                stopForeground(STOP_FOREGROUND_REMOVE);
                stopSelf();
            }
        }, null);

        return START_NOT_STICKY;
    }

    @Override
    public void onDestroy() {
        if (projection != null) {
            MediaProjection current = projection;
            projection = null;
            current.stop();
        }
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
