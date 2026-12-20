package com.sokkarzeyedeh.pos7.watchrelay;
import org.json.JSONObject;
import java.util.Iterator;
/** Strict allowlist: only the requested aggregates may leave the relay. */
final class Dashboard {
    static JSONObject parse(String raw) {
        if(raw==null||raw.length()>512)return null;
        try {
            JSONObject in=new JSONObject(raw),out=new JSONObject();
            Iterator<String> keys=in.keys();
            while(keys.hasNext()){
                String k=keys.next();Object v=in.get(k);
                if(!(v instanceof Integer||v instanceof Long))return null;
                long n=((Number)v).longValue();
                switch(k){
                    case "invoice_count":if(n<0||n>10000000L)return null;break;
                    case "sales_today_cents":case "sales_month_cents":case "margin_bps":
                    case "cashier_cents":case "main_cents":case "cash_total_cents":
                        if(n < -Relay.MAX_CENTS || n > Relay.MAX_CENTS)return null;break;
                    default:return null;
                }
                out.put(k,n);
            }
            return out;
        }catch(Exception ignored){return null;}
    }
}
