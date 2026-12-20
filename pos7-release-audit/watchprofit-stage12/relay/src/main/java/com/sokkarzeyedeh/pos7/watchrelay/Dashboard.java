package com.sokkarzeyedeh.pos7.watchrelay;
import org.json.JSONObject;
import java.util.Iterator;
/** Strict allowlist: only the requested aggregates may leave the relay. */
final class Dashboard {
    static JSONObject parse(String raw) {
        if(raw==null||raw.length()>1024)return null;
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
                    case "stock_sale_cents":case "capital_net_cents":case "purchases_month_cents":case "expenses_month_cents":
                        if(n < -Relay.MAX_CENTS || n > Relay.MAX_CENTS)return null;break;
                    case "customer_due_cents":case "supplier_due_cents":
                        if(n<0||n>Relay.MAX_CENTS)return null;break;
                    case "finance_observed_at":if(n<1000000000000L||n>9999999999999L)return null;break;
                    default:return null;
                }
                out.put(k,n);
            }
            int count=0;
            for(String k:new String[]{"stock_sale_cents","customer_due_cents","supplier_due_cents","capital_net_cents","purchases_month_cents","expenses_month_cents","finance_observed_at"})
                if(out.has(k))count++;
            return count==0||count==7?out:null;
        }catch(Exception ignored){return null;}
    }
}
