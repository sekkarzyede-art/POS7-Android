package com.sokkarzeyedeh.pos7.watchrelay;

import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

final class Relay {
    static final String LAB="com.sokkarzeyedeh.pos7.permissionslab427.rc4accountinglab.stage4perf";
    static final String PERMISSION="com.sokkarzeyedeh.pos7.watchrelay.PUBLISH";
    static final String URL="https://rmskuolsiqbzxuakofpb.supabase.co/functions/v1/pos7-watch-profit-v1";
    static final int JOB=7312;
    static final long MAX_AGE=15*60*1000L, MAX_CENTS=1000000000000L;
    static SharedPreferences prefs(Context c){return c.getSharedPreferences("watch_profit_only",Context.MODE_PRIVATE);}
    static String day(long at){
        SimpleDateFormat f=new SimpleDateFormat("yyyy-MM-dd",Locale.US); f.setTimeZone(TimeZone.getTimeZone("Asia/Beirut")); return f.format(new Date(at));
    }
    static boolean valid(String date,long cents,long observed,long now){
        return date!=null && date.equals(day(now)) && date.equals(day(observed)) && cents>=-MAX_CENTS && cents<=MAX_CENTS &&
            observed<=now+60000L && observed>=now-MAX_AGE;
    }
    static boolean hasToken(Context c){return prefs(c).getString("token","").matches("[0-9a-f]{64}");}
    static synchronized void queue(Context c){
        if(!hasToken(c))return;
        JobScheduler js=(JobScheduler)c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if(js==null)return;
        for(JobInfo pending:js.getAllPendingJobs())if(pending.getId()==JOB)return;
        JobInfo info=new JobInfo.Builder(JOB,new ComponentName(c,PublishJob.class))
            .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setBackoffCriteria(30000L,JobInfo.BACKOFF_POLICY_EXPONENTIAL).build();
        try{js.schedule(info);}catch(Exception ignored){}
    }
    static void status(Context c,String value){prefs(c).edit().putString("status",value).apply();}
}
