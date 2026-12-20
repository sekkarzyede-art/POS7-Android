package com.sokkarzeyedeh.pos7.watchrelay;

import android.app.job.JobParameters;
import android.app.job.JobService;
import android.content.SharedPreferences;
import java.net.URL;
import javax.net.ssl.HttpsURLConnection;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;
import java.io.OutputStream;
import java.util.concurrent.atomic.AtomicBoolean;

/** Only fixed HTTPS POST; no redirects, no arbitrary URL, no accounting state or reads. */
public final class PublishJob extends JobService {
    private static final class Task {final AtomicBoolean stopped=new AtomicBoolean();volatile HttpsURLConnection conn;}
    private volatile Task active;
    @Override public boolean onStartJob(JobParameters params){
        Task task=new Task();active=task;
        new Thread(()->send(params,task),"watch-profit-upload").start();
        return true;
    }
    @Override public boolean onStopJob(JobParameters params){
        Task task=active;if(task!=null){task.stopped.set(true);if(task.conn!=null)task.conn.disconnect();}
        return true;
    }
    private void send(JobParameters params,Task task){
        boolean retry=false; HttpsURLConnection con=null;
        try {
            SharedPreferences p=Relay.prefs(this);
            java.util.Map<String,?> sample=p.getAll();
            String token=(String)sample.get("token"),date=(String)sample.get("date");
            long cents=sample.get("net_cents") instanceof Long?(Long)sample.get("net_cents"):Long.MIN_VALUE;
            long at=sample.get("observed_at") instanceof Long?(Long)sample.get("observed_at"):0L;
            Long month=sample.get("month_net_cents") instanceof Long?(Long)sample.get("month_net_cents"):null;
            org.json.JSONObject dashboard=sample.get("dashboard") instanceof String?Dashboard.parse((String)sample.get("dashboard")):null;
            if(dashboard!=null&&dashboard.has("finance_observed_at")){
                long financeAt=dashboard.optLong("finance_observed_at",0);
                if(financeAt>at||financeAt<System.currentTimeMillis()-Relay.MAX_AGE||!Relay.day(financeAt).equals(date)){
                    for(String k:new String[]{"stock_sale_cents","customer_due_cents","supplier_due_cents","capital_net_cents","purchases_month_cents","expenses_month_cents","finance_observed_at"})dashboard.remove(k);
                }
            }
            if(token==null)return;
            if(!token.matches("[0-9a-f]{64}")||!Relay.valid(date,cents,at,System.currentTimeMillis()))return;
            if(task.stopped.get())return;
            JSONObject body=new JSONObject();body.put("date",date);body.put("net_cents",cents);body.put("observed_at",at);
            if(month!=null&&month>=-Relay.MAX_CENTS&&month<=Relay.MAX_CENTS)body.put("month_net_cents",month);
            if(dashboard!=null)body.put("dashboard",dashboard);
            byte[] bytes=body.toString().getBytes(StandardCharsets.UTF_8);
            con=(HttpsURLConnection)new URL(Relay.URL).openConnection();task.conn=con;
            con.setInstanceFollowRedirects(false);con.setConnectTimeout(7000);con.setReadTimeout(7000);
            con.setRequestMethod("POST");con.setDoOutput(true);
            con.setRequestProperty("Content-Type","application/json");
            con.setRequestProperty("X-POS7-Watch-Write-Token",token);
            con.setFixedLengthStreamingMode(bytes.length);
            try(OutputStream out=con.getOutputStream()){out.write(bytes);}
            int status=con.getResponseCode();
            if(status>=200&&status<300){
                p.edit().putLong("sent_at",System.currentTimeMillis()).putString("status",dashboard!=null?"تم إرسال مؤشرات الساعة":(month==null?"تم إرسال ربح اليوم للساعة":"تم إرسال ربح اليوم والشهر للساعة")).apply();
            }else if(status==401||status==403){Relay.status(this,"مفتاح الإرسال غير صحيح");}
            else if(status==400||status==409){Relay.status(this,"القيمة قديمة؛ انتظر تحديث Tab2");}
            else {Relay.status(this,"تعذر الاتصال؛ ستعاد المحاولة");retry=true;}
        }catch(Exception ignored){Relay.status(this,"تعذر الاتصال؛ ستعاد المحاولة");retry=true;}
        finally{
            if(con!=null)con.disconnect();
            if(!task.stopped.get())jobFinished(params,retry);
            if(active==task)active=null;
        }
    }
}
