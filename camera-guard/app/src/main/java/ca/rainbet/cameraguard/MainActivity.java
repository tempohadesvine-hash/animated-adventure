package ca.rainbet.cameraguard;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Typeface;
import android.hardware.camera2.CameraManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.text.InputType;
import android.view.Gravity;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.Switch;
import android.widget.TextView;

import org.json.JSONArray;

import java.util.Set;
import java.util.TreeSet;

/** Status screen: shows every camera and whether it's in use, starts or stops the guard, and holds the idea queue. */
public class MainActivity extends Activity {
    private final Set<String> seen = new TreeSet<>();
    private final Set<String> busy = new TreeSet<>();
    private final Handler handler = new Handler(Looper.getMainLooper());
    private CameraManager cameras;
    private TextView status;
    private TextView detail;
    private Button toggle;
    private LinearLayout ideaList;
    private EditText ideaIn;

    private final CameraManager.AvailabilityCallback watcher = new CameraManager.AvailabilityCallback() {
        @Override
        public void onCameraAvailable(String cameraId) {
            seen.add(cameraId);
            busy.remove(cameraId);
            refresh();
        }

        @Override
        public void onCameraUnavailable(String cameraId) {
            seen.add(cameraId);
            busy.add(cameraId);
            refresh();
        }
    };

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }

    private SharedPreferences prefs() {
        return getSharedPreferences("guard", MODE_PRIVATE);
    }

    private TextView text(String s, int sp, boolean bold) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(sp);
        if (bold) t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }

    private LinearLayout.LayoutParams below(int topDp) {
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        p.topMargin = dp(topDp);
        return p;
    }

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        cameras = getSystemService(CameraManager.class);

        ScrollView scroll = new ScrollView(this);
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setPadding(dp(20), dp(28), dp(20), dp(28));
        scroll.addView(col);

        col.addView(text("Camera Guard", 30, true));
        col.addView(text("Watches every camera on this phone and keeps alerting until they're all off.", 16, false), below(4));

        status = text("Checking cameras", 26, true);
        status.setGravity(Gravity.CENTER);
        status.setTextColor(Color.WHITE);
        status.setPadding(dp(16), dp(28), dp(16), dp(28));
        status.setBackgroundColor(Color.DKGRAY);
        col.addView(status, below(18));

        detail = text("", 15, false);
        col.addView(detail, below(8));

        toggle = new Button(this);
        toggle.setOnClickListener(v -> toggleGuard());
        col.addView(toggle, below(16));

        Switch sound = new Switch(this);
        sound.setText("Alarm sound while a camera is on");
        sound.setChecked(prefs().getBoolean("sound", true));
        sound.setOnCheckedChangeListener((view, on) -> prefs().edit().putBoolean("sound", on).apply());
        col.addView(sound, below(8));

        Button settings = new Button(this);
        settings.setText("Open camera access settings");
        settings.setOnClickListener(v -> openPrivacy());
        col.addView(settings, below(8));

        col.addView(text("Android 12 and later also has a Camera access switch in Quick Settings that turns the camera off for every app. "
                + "Camera Guard listens to Android's camera availability signal, which changes whenever any app opens or closes a camera.", 14, false), below(10));

        col.addView(text("Idea queue", 20, true), below(24));
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        ideaIn = new EditText(this);
        ideaIn.setHint("New idea");
        ideaIn.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES);
        row.addView(ideaIn, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        Button add = new Button(this);
        add.setText("Add");
        add.setOnClickListener(v -> addIdea());
        row.addView(add);
        col.addView(row, below(6));
        ideaList = new LinearLayout(this);
        ideaList.setOrientation(LinearLayout.VERTICAL);
        col.addView(ideaList, below(4));

        setContentView(scroll);

        if (Build.VERSION.SDK_INT >= 33
                && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);
        }
        if (prefs().getBoolean("enabled", true) && !GuardService.running) startGuard();
        renderIdeas();
    }

    @Override
    protected void onResume() {
        super.onResume();
        cameras.registerAvailabilityCallback(watcher, handler);
        refresh();
    }

    @Override
    protected void onPause() {
        cameras.unregisterAvailabilityCallback(watcher);
        super.onPause();
    }

    private void refresh() {
        boolean on = !busy.isEmpty();
        status.setText(on ? "CAMERA ON" : "ALL CAMERAS OFF");
        status.setBackgroundColor(on ? Color.rgb(196, 30, 58) : Color.rgb(13, 120, 70));
        StringBuilder sb = new StringBuilder();
        for (String id : seen) {
            sb.append(CamState.label(this, id)).append(busy.contains(id) ? ": IN USE" : ": off").append('\n');
        }
        if (on) sb.append("\nClose the app that's using it, or switch Camera access off in Quick Settings.");
        detail.setText(sb.toString().trim());
        toggle.setText(GuardService.running ? "Stop guard" : "Start guard");
    }

    private void startGuard() {
        prefs().edit().putBoolean("enabled", true).apply();
        startForegroundService(new Intent(this, GuardService.class));
        handler.postDelayed(this::refresh, 400);
    }

    private void toggleGuard() {
        if (GuardService.running) {
            prefs().edit().putBoolean("enabled", false).apply();
            stopService(new Intent(this, GuardService.class));
            handler.postDelayed(this::refresh, 400);
        } else {
            startGuard();
        }
    }

    private void openPrivacy() {
        try {
            startActivity(new Intent(Settings.ACTION_PRIVACY_SETTINGS));
        } catch (Exception e) {
            startActivity(new Intent(Settings.ACTION_SETTINGS));
        }
    }

    private JSONArray ideas() {
        try {
            return new JSONArray(prefs().getString("ideas", "[]"));
        } catch (Exception e) {
            return new JSONArray();
        }
    }

    private void addIdea() {
        String t = ideaIn.getText().toString().trim();
        if (t.isEmpty()) return;
        JSONArray a = ideas();
        a.put(t);
        prefs().edit().putString("ideas", a.toString()).apply();
        ideaIn.setText("");
        renderIdeas();
    }

    private void renderIdeas() {
        ideaList.removeAllViews();
        JSONArray a = ideas();
        for (int i = 0; i < a.length(); i++) {
            final int index = i;
            LinearLayout r = new LinearLayout(this);
            r.setOrientation(LinearLayout.HORIZONTAL);
            r.setGravity(Gravity.CENTER_VERTICAL);
            r.addView(text(a.optString(i), 16, false), new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
            Button done = new Button(this);
            done.setText("Done");
            done.setOnClickListener(v -> {
                JSONArray b = ideas();
                b.remove(index);
                prefs().edit().putString("ideas", b.toString()).apply();
                renderIdeas();
            });
            r.addView(done);
            ideaList.addView(r);
        }
        if (a.length() == 0) ideaList.addView(text("No ideas yet.", 15, false));
    }
}
