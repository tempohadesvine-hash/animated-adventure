package ca.rainbet.cameraguard;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Restarts the guard after the phone reboots, unless the user switched it off. */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (!Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())) return;
        if (!context.getSharedPreferences("guard", Context.MODE_PRIVATE).getBoolean("enabled", true)) return;
        try {
            context.startForegroundService(new Intent(context, GuardService.class));
        } catch (Exception ignored) {
        }
    }
}
