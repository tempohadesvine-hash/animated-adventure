package com.mooretech.hushfield;

import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;

/** Shows the bundled page. Files are served from assets on an https address so the mic is allowed. */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net"; // reserved by Google for this
    private static final int MIC = 1;
    private WebView web;
    private PermissionRequest pending;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.bg));
        web.setKeepScreenOn(true);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return serve(r); }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOST.equals(r.getUrl().getHost()); }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(PermissionRequest r) { askMic(r); }
        });

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(getColor(R.color.bg));
        root.addView(web);
        root.setOnApplyWindowInsetsListener((v, in) -> { pad(v, in); return in; });
        setContentView(root);
        web.loadUrl("https://" + HOST + "/index.html" + (BuildConfig.DEBUG ? "#owner" : ""));
    }

    private static void pad(View v, WindowInsets in) {
        if (Build.VERSION.SDK_INT >= 30) {
            Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            v.setPadding(i.left, i.top, i.right, i.bottom);
        } else {
            v.setPadding(in.getSystemWindowInsetLeft(), in.getSystemWindowInsetTop(), in.getSystemWindowInsetRight(), in.getSystemWindowInsetBottom());
        }
    }

    private WebResourceResponse serve(WebResourceRequest r) {
        String path = r.getUrl().getPath();
        if (HOST.equals(r.getUrl().getHost()) && path != null && !path.contains("..")) {
            try {
                String type = path.endsWith(".html") ? "text/html" : path.endsWith(".woff2") ? "font/woff2" : "application/octet-stream";
                return new WebResourceResponse(type, path.endsWith(".html") ? "utf-8" : null, getAssets().open(path.substring(1)));
            } catch (IOException ignored) { }
        }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }

    private void askMic(PermissionRequest r) {
        boolean audio = false;
        for (String x : r.getResources()) audio |= PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(x);
        if (!audio || !HOST.equals(r.getOrigin().getHost())) { r.deny(); return; }
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) { grant(r); return; }
        pending = r;
        requestPermissions(new String[] { Manifest.permission.RECORD_AUDIO }, MIC);
    }

    private static void grant(PermissionRequest r) { r.grant(new String[] { PermissionRequest.RESOURCE_AUDIO_CAPTURE }); }

    @Override public void onRequestPermissionsResult(int code, String[] names, int[] results) {
        super.onRequestPermissionsResult(code, names, results);
        if (code != MIC || pending == null) return;
        if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED) grant(pending); else pending.deny();
        pending = null;
    }

    /** Never keep the mic open once the app is off screen. */
    @Override protected void onStop() {
        web.evaluateJavascript("if(running)stop()", null);
        super.onStop();
    }

    @Override protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}
