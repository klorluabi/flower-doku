package io.github.klorluabi.laledoku;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import java.util.Calendar;
import java.util.Locale;

/**
 * Friendly reminders, only for players who said yes. Everything happens on the phone: no server, no personal data.
 * One reminder 1, 3 and 7 days after the last visit, in the daytime; after the third one it stays quiet until the next visit.
 */
final class Remind {
    static final String FIRE = "io.github.klorluabi.laledoku.REMIND";
    private static final int[] DAYS = {1, 3, 7};
    private static final int[] TITLES = {R.string.r1_title, R.string.r2_title, R.string.r3_title};
    private static final int[] TEXTS = {R.string.r1_text, R.string.r2_text, R.string.r3_text};
    private static final int ID = 1;
    private static final long HOUR = 3600_000L;

    private Remind() {}

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("remind", Context.MODE_PRIVATE);
    }

    static void played(Context c) {
        prefs(c).edit().putLong("last", System.currentTimeMillis()).putInt("step", 0).apply();
        c.getSystemService(NotificationManager.class).cancel(ID);
        schedule(c);
    }

    static void set(Context c, boolean on, String lang) {
        SharedPreferences.Editor e = prefs(c).edit().putBoolean("on", on);
        if (lang != null && lang.matches("[a-z]{2}")) e.putString("lang", lang);
        e.apply();
        if (on) played(c); else { c.getSystemService(AlarmManager.class).cancel(alarm(c)); c.getSystemService(NotificationManager.class).cancel(ID); }
    }

    private static PendingIntent alarm(Context c) {
        return PendingIntent.getBroadcast(c, 0, new Intent(c, RemindReceiver.class).setAction(FIRE), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Around the hour of the last visit, but never before 10 or after 19 o'clock. */
    static void schedule(Context c) {
        SharedPreferences p = prefs(c);
        int step = p.getInt("step", 0);
        if (!p.getBoolean("on", false) || step >= DAYS.length) return;
        Calendar t = Calendar.getInstance();
        t.setTimeInMillis(p.getLong("last", System.currentTimeMillis()));
        t.add(Calendar.DAY_OF_MONTH, DAYS[step]);
        int h = t.get(Calendar.HOUR_OF_DAY);
        if (h < 10 || h > 18) { t.set(Calendar.HOUR_OF_DAY, h < 10 ? 10 : 18); t.set(Calendar.MINUTE, 30); }
        while (t.getTimeInMillis() < System.currentTimeMillis()) t.add(Calendar.DAY_OF_MONTH, 1); // the phone was off
        c.getSystemService(AlarmManager.class).setWindow(AlarmManager.RTC_WAKEUP, t.getTimeInMillis(), HOUR / 2, alarm(c));
    }

    static void fire(Context c) {
        SharedPreferences p = prefs(c);
        int step = p.getInt("step", 0);
        if (!p.getBoolean("on", false) || step >= DAYS.length) return;
        if (System.currentTimeMillis() - p.getLong("last", 0) < 14 * HOUR) { schedule(c); return; }
        show(c, step);
        p.edit().putInt("step", step + 1).apply();
        schedule(c);
    }

    static Context speak(Context c) { // the language chosen in the game, not the phone's
        String lang = prefs(c).getString("lang", null);
        if (lang == null) return c;
        Configuration f = new Configuration(c.getResources().getConfiguration());
        f.setLocale(new Locale(lang));
        return c.createConfigurationContext(f);
    }

    private static void show(Context c, int step) {
        Context s = speak(c);
        NotificationManager m = c.getSystemService(NotificationManager.class);
        m.createNotificationChannel(new NotificationChannel("remind", s.getString(R.string.r_channel), NotificationManager.IMPORTANCE_DEFAULT));
        PendingIntent open = PendingIntent.getActivity(c, 0, new Intent(c, GameActivity.class).setAction(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        String text = s.getString(TEXTS[step]);
        m.notify(ID, new Notification.Builder(c, "remind").setSmallIcon(R.drawable.ic_remind).setColor(0xFFB8305F).setContentTitle(s.getString(TITLES[step])).setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text)).setContentIntent(open).setAutoCancel(true).build());
    }
}
