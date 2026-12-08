package ca.rainbet.cameraguard;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.drawable.Icon;
import android.hardware.camera2.CameraManager;
import android.media.AudioAttributes;
import android.media.Ringtone;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.Settings;

import java.util.Collections;
import java.util.Set;
import java.util.TreeSet;

/**
 * Foreground service that listens to Android's camera availability signal.
 * When any app opens a camera, it posts an alarm notification, vibrates and
 * (optionally) sounds an alarm every few seconds until every camera is closed.
 */
public class GuardService extends Service {
    static final String CH_STATUS = "status";
    static final String CH_ALERT = "alert";
    static final int ID_STATUS = 1;
    static final int ID_ALERT = 2;
    static final Set<String> inUse = Collections.synchronizedSet(new TreeSet<>());
    static volatile boolean running = false;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private CameraManager cameras;
    private Vibrator vibrator;
    private Ringtone tone;

    private final Runnable nag = new Runnable() {
        @Override
        public void run() {
            if (!inUse.isEmpty()) {
                buzz();
                handler.postDelayed(this, 5000);
            }
        }
    };

    private final CameraManager.AvailabilityCallback watcher = new CameraManager.AvailabilityCallback() {
        @Override
        public void onCameraUnavailable(String cameraId) {
            boolean wasOff = inUse.isEmpty();
            inUse.add(cameraId);
            update(wasOff);
        }

        @Override
        public void onCameraAvailable(String cameraId) {
            inUse.remove(cameraId);
            update(false);
        }
    };

    @Override
    public void onCreate() {
        super.onCreate();
        running = true;
        NotificationManager nm = getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel(CH_STATUS, "Guard status", NotificationManager.IMPORTANCE_LOW));
        NotificationChannel alert = new NotificationChannel(CH_ALERT, "Camera is on", NotificationManager.IMPORTANCE_HIGH);
        alert.enableVibration(true);
        alert.setVibrationPattern(new long[]{0, 600, 250, 600});
        nm.createNotificationChannel(alert);
        vibrator = getSystemService(Vibrator.class);

        Notification first = statusNote();
        if (Build.VERSION.SDK_INT >= 34) {
            startForeground(ID_STATUS, first, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
        } else {
            startForeground(ID_STATUS, first);
        }
        cameras = getSystemService(CameraManager.class);
        cameras.registerAvailabilityCallback(watcher, handler);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        return START_STICKY;
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public void onDestroy() {
        running = false;
        try {
            cameras.unregisterAvailabilityCallback(watcher);
        } catch (Exception ignored) {
        }
        handler.removeCallbacks(nag);
        stopTone();
        getSystemService(NotificationManager.class).cancel(ID_ALERT);
        inUse.clear();
        super.onDestroy();
    }

    private void update(boolean wasOff) {
        NotificationManager nm = getSystemService(NotificationManager.class);
        nm.notify(ID_STATUS, statusNote());
        if (inUse.isEmpty()) {
            nm.cancel(ID_ALERT);
            handler.removeCallbacks(nag);
            stopTone();
        } else {
            nm.notify(ID_ALERT, alertNote());
            if (wasOff) {
                handler.removeCallbacks(nag);
                handler.post(nag);
            }
        }
    }

    private String names() {
        StringBuilder sb = new StringBuilder();
        synchronized (inUse) {
            for (String id : inUse) {
                if (sb.length() > 0) sb.append(", ");
                sb.append(CamState.label(this, id));
            }
        }
        return sb.length() == 0 ? "A camera" : sb.toString();
    }

    private PendingIntent openApp() {
        Intent i = new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(this, 0, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    private PendingIntent openSettings() {
        Intent i = new Intent(Settings.ACTION_PRIVACY_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(this, 1, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    private Notification statusNote() {
        boolean on = !inUse.isEmpty();
        return new Notification.Builder(this, CH_STATUS)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle(on ? "Camera is ON" : "All cameras off")
                .setContentText(on ? names() + " in use" : "Camera Guard is watching every camera.")
                .setOngoing(true)
                .setContentIntent(openApp())
                .build();
    }

    private Notification alertNote() {
        String body = names() + " is in use. Close the app using it, or switch Camera access off in Quick Settings.";
        return new Notification.Builder(this, CH_ALERT)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle("Turn the camera off")
                .setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body))
                .setCategory(Notification.CATEGORY_ALARM)
                .setColor(0xFFC41E3A)
                .setOngoing(true)
                .setContentIntent(openApp())
                .addAction(new Notification.Action.Builder((Icon) null, "Camera settings", openSettings()).build())
                .build();
    }

    private void buzz() {
        try {
            if (vibrator != null) {
                vibrator.vibrate(VibrationEffect.createWaveform(new long[]{0, 500, 200, 500}, -1));
            }
        } catch (Exception ignored) {
        }
        if (!getSharedPreferences("guard", MODE_PRIVATE).getBoolean("sound", true)) return;
        try {
            if (tone == null) {
                Uri uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
                if (uri == null) uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
                tone = RingtoneManager.getRingtone(this, uri);
                if (tone != null) {
                    tone.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build());
                }
            }
            if (tone != null && !tone.isPlaying()) tone.play();
        } catch (Exception ignored) {
        }
    }

    private void stopTone() {
        try {
            if (tone != null) tone.stop();
        } catch (Exception ignored) {
        }
    }
}
