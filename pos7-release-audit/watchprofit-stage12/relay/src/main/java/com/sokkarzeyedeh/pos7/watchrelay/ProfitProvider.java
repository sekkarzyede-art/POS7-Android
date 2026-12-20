package com.sokkarzeyedeh.pos7.watchrelay;
import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Binder;
import android.os.Bundle;
import android.os.Process;

/** Accepts only bounded day/month totals and timestamps from the exact signed offline Stage12 package. */
public final class ProfitProvider extends ContentProvider {
    @Override public boolean onCreate(){return true;}
    @Override public synchronized Bundle call(String method,String arg,Bundle extras){
        Context c=getContext();
        if(c==null || !"publish".equals(method) || extras==null)throw new SecurityException("Not allowed");
        final int uid=Binder.getCallingUid();
        if(c.checkCallingPermission(Relay.PERMISSION)!=PackageManager.PERMISSION_GRANTED ||
           !Relay.LAB.equals(getCallingPackage()) ||
           c.getPackageManager().checkSignatures(uid,Process.myUid())!=PackageManager.SIGNATURE_MATCH)
            throw new SecurityException("Not allowed");
        String date=extras.getString("date");
        long cents=extras.getLong("net_cents",Long.MIN_VALUE),at=extras.getLong("observed_at",0);
        if(!Relay.valid(date,cents,at,System.currentTimeMillis()))return Bundle.EMPTY;
        SharedPreferences p=Relay.prefs(c);
        if(at<p.getLong("observed_at",0))return Bundle.EMPTY;
        final long month=extras.getLong("month_net_cents",Long.MIN_VALUE);
        if(extras.containsKey("month_net_cents")&&(month < -Relay.MAX_CENTS || month > Relay.MAX_CENTS))return Bundle.EMPTY;
        final org.json.JSONObject dashboard=extras.containsKey("dashboard")?Dashboard.parse(extras.getString("dashboard")):null;
        if(extras.containsKey("dashboard")&&dashboard==null)return Bundle.EMPTY;
        SharedPreferences.Editor editor=p.edit().putString("date",date).putLong("net_cents",cents).putLong("observed_at",at);
        if(month!=Long.MIN_VALUE)editor.putLong("month_net_cents",month);else editor.remove("month_net_cents");
        if(dashboard!=null)editor.putString("dashboard",dashboard.toString());else editor.remove("dashboard");
        editor.apply();
        long identity=Binder.clearCallingIdentity();
        try{Relay.queue(c);}finally{Binder.restoreCallingIdentity(identity);}
        Bundle ok=new Bundle();ok.putBoolean("accepted",true);return ok;
    }
    @Override public Cursor query(Uri u,String[] p,String s,String[] a,String o){throw new UnsupportedOperationException();}
    @Override public String getType(Uri u){throw new UnsupportedOperationException();}
    @Override public Uri insert(Uri u,ContentValues v){throw new UnsupportedOperationException();}
    @Override public int delete(Uri u,String s,String[] a){throw new UnsupportedOperationException();}
    @Override public int update(Uri u,ContentValues v,String s,String[] a){throw new UnsupportedOperationException();}
}
