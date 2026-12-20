package com.sokkarzeyedeh.pos7;
import android.content.Context;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import java.util.concurrent.Executors;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.atomic.AtomicBoolean;

/** No INTERNET permission; only sends a bounded scalar to the companion's local provider. */
public final class Pos7WatchRelayBridge {
    private static final Uri TARGET=Uri.parse("content://com.sokkarzeyedeh.pos7.watchrelay.profit");
    private final Context app;
    private final ExecutorService io=Executors.newSingleThreadExecutor();
    private final AtomicBoolean busy=new AtomicBoolean(false);
    public Pos7WatchRelayBridge(Context context){app=context.getApplicationContext();}
    @JavascriptInterface public void publish(String day,String cents,String observedAt) {
        if(day==null||!day.matches("[0-9]{4}-[0-9]{2}-[0-9]{2}")||
           cents==null||!cents.matches("-?[0-9]{1,13}")||
           observedAt==null||!observedAt.matches("[0-9]{13}"))return;
        final long c,t;
        try{c=Long.parseLong(cents);t=Long.parseLong(observedAt);}catch(NumberFormatException e){return;}
        if(c < -1000000000000L || c > 1000000000000L || !busy.compareAndSet(false,true))return;
        try{io.execute(()->{
            try{
                Bundle b=new Bundle();b.putString("date",day);b.putLong("net_cents",c);b.putLong("observed_at",t);
                app.getContentResolver().call(TARGET,"publish",null,b);
            }catch(Exception ignored){}finally{busy.set(false);}
        });}catch(Exception ignored){busy.set(false);}
    }
}
