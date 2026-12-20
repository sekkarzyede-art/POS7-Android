package com.sokkarzeyedeh.pos7.watchrelay;

import android.app.Activity;
import android.app.AlertDialog;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.graphics.Color;
import android.text.InputType;
import android.view.Gravity;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import java.text.DateFormat;
import java.util.Date;

public final class SetupActivity extends Activity {
    private TextView status;
    private Handler h=new Handler(Looper.getMainLooper());
    private Runnable refresh=new Runnable(){public void run(){update();h.postDelayed(this,4000);}};
    private void update(){
        if(status==null)return;
        android.content.SharedPreferences p=Relay.prefs(this);
        String text=Relay.hasToken(this)?"مفتاح الربط محفوظ":"لم يُضبط مفتاح الإرسال";
        long at=p.getLong("sent_at",0),received=p.getLong("observed_at",0);
        text+="\n"+(received>0?"استلمنا قيمة من Tab2":"في انتظار تشغيل Tab2");
        if(p.contains("month_net_cents"))text+="\nاستلمنا ربح الشهر";
        if(p.contains("dashboard"))text+="\nاستلمنا بيانات المبيعات والنقدي";
        if(received>0)text+="\nآخر قراءة: "+DateFormat.getTimeInstance(DateFormat.SHORT).format(new Date(received));
        if(at>0)text+="\nآخر إرسال: "+DateFormat.getTimeInstance(DateFormat.SHORT).format(new Date(at));
        text+="\n"+p.getString("status","");
        status.setText(text);
    }
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        LinearLayout box=new LinearLayout(this);box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(32,50,32,32);box.setLayoutDirection(android.view.View.LAYOUT_DIRECTION_RTL);box.setBackgroundColor(Color.WHITE);
        TextView title=new TextView(this);title.setText("مؤشرات الساعة — Tab2");title.setTextSize(25);title.setTextColor(0xff163252);box.addView(title);
        TextView about=new TextView(this);about.setText("اتصال الساعة فقط. لا تتم مزامنة الفواتير أو المخزون أو الصناديق.");about.setTextSize(17);about.setPadding(0,20,0,20);box.addView(about);
        status=new TextView(this);status.setTextSize(18);status.setPadding(0,15,0,25);box.addView(status);
        EditText input=new EditText(this);input.setHint("مفتاح الإرسال الخاص بـ Tab2");input.setSingleLine(true);input.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_PASSWORD);input.setTextDirection(android.view.View.TEXT_DIRECTION_LTR);box.addView(input);
        Button save=new Button(this);save.setText("حفظ مفتاح الاتصال");box.addView(save);
        save.setOnClickListener(v->{String token=input.getText().toString().trim();if(!token.matches("[0-9a-f]{64}")){input.setError("مفتاح غير صالح");return;}Relay.prefs(this).edit().putString("token",token).putString("status","في انتظار إرسال القيمة").apply();input.setText("");Relay.queue(this);update();});
        Button retry=new Button(this);retry.setText("إعادة محاولة الإرسال");box.addView(retry);retry.setOnClickListener(v->{Relay.queue(this);update();});
        Button clear=new Button(this);clear.setText("إيقاف ربط الساعة");box.addView(clear);clear.setOnClickListener(v->new AlertDialog.Builder(this).setMessage("إيقاف إرسال الربح إلى الساعة؟").setNegativeButton("إلغاء",null).setPositiveButton("إيقاف",(a,b)->{Relay.prefs(this).edit().remove("token").remove("net_cents").remove("month_net_cents").remove("dashboard").remove("date").remove("observed_at").remove("sent_at").putString("status","الربط متوقف").apply();android.app.job.JobScheduler js=(android.app.job.JobScheduler)getSystemService(JOB_SCHEDULER_SERVICE);if(js!=null)js.cancel(Relay.JOB);update();}).show());
        setContentView(box);update();
    }
    @Override public void onResume(){super.onResume();h.post(refresh);}
    @Override public void onPause(){h.removeCallbacks(refresh);super.onPause();}
}
