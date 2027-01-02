package io.github.klorluabi.laledoku;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.widget.Toast;

/** The game's reminder switch arrives here as laledoku://remind/on?lang=tr or laledoku://remind/off. Has no screen of its own. */
public class RemindActivity extends Activity {
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        if (state != null) return; // turned while the permission window was open
        Intent i = getIntent();
        Uri u = i == null ? null : i.getData();
        boolean on = u != null && "/on".equals(u.getPath()), off = u != null && "/off".equals(u.getPath());
        if (!on && !off) { finish(); return; }
        if (on && u.getQueryParameter("quiet") != null && !Remind.prefs(this).getBoolean("on", false)) { finish(); return; }
        Remind.set(this, on, u.getQueryParameter("lang"));
        if (off || u.getQueryParameter("quiet") != null) { finish(); return; }
        if (Build.VERSION.SDK_INT >= 33 && !allowed()) requestPermissions(new String[] {Manifest.permission.POST_NOTIFICATIONS}, 1); else done();
    }

    private boolean allowed() {
        return getSystemService(NotificationManager.class).areNotificationsEnabled();
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] names, int[] results) {
        done();
    }

    private void done() {
        Toast.makeText(getApplicationContext(), Remind.speak(this).getString(allowed() ? R.string.r_on : R.string.r_blocked), Toast.LENGTH_LONG).show();
        finish();
    }
}
