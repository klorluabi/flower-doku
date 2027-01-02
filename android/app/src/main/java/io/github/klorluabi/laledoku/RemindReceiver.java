package io.github.klorluabi.laledoku;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Wakes up for a reminder; after a restart or an update of the app it only sets the alarm again. */
public class RemindReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        if (Remind.FIRE.equals(i.getAction())) Remind.fire(c); else Remind.schedule(c);
    }
}
