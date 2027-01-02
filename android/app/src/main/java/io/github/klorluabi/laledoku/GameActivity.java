package io.github.klorluabi.laledoku;

import android.os.Bundle;
import androidx.browser.customtabs.CustomTabsCallback;
import com.google.androidbrowserhelper.trusted.LauncherActivity;
import com.google.androidbrowserhelper.trusted.QualityEnforcer;

/** Opens the game and notes when it was last played, so that a reminder never follows right after a visit. */
public class GameActivity extends LauncherActivity {
    @Override
    protected void onCreate(Bundle state) {
        Remind.played(this);
        super.onCreate(state);
    }

    @Override
    protected CustomTabsCallback getCustomTabsCallback() {
        final android.content.Context app = getApplicationContext();
        return new QualityEnforcer() {
            @Override
            public void onNavigationEvent(int event, Bundle extras) {
                if (event == TAB_SHOWN || event == TAB_HIDDEN) Remind.played(app);
                super.onNavigationEvent(event, extras);
            }
        };
    }
}
