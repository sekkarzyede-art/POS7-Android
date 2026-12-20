-- Isolated watch channel only; no sales/inventory tables or permissions changed.
alter table public.pos7_watch_profit_tab2
 add column finance jsonb check (finance is null or jsonb_typeof(finance)='object'),
 add column finance_observed_at timestamptz;

create function public.pos7_watch_profit_tab2_put_finance(
 p_business_day date,p_net_cents bigint,p_observed_at timestamptz,p_month_net_cents bigint,
 p_dashboard jsonb,p_finance jsonb,p_finance_observed_at timestamptz)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare t timestamptz := pg_catalog.clock_timestamp(); k text; v jsonb; n numeric;
begin
 if (p_finance is null) <> (p_finance_observed_at is null) then return false; end if;
 if p_finance is not null then
   if pg_catalog.jsonb_typeof(p_finance)<>'object' or pg_catalog.length(p_finance::text)>512
      or p_finance_observed_at>p_observed_at or p_finance_observed_at<t-interval '15 minutes'
      or p_finance_observed_at>t+interval '1 minute'
      or (p_finance_observed_at at time zone 'Asia/Beirut')::date<>p_business_day
      or not (p_finance ?& array['stock_sale_cents','customer_due_cents','supplier_due_cents','capital_net_cents','purchases_month_cents','expenses_month_cents'])
   then return false; end if;
   for k,v in select key,value from pg_catalog.jsonb_each(p_finance) loop
      if k not in ('stock_sale_cents','customer_due_cents','supplier_due_cents','capital_net_cents','purchases_month_cents','expenses_month_cents')
         or pg_catalog.jsonb_typeof(v)<>'number' then return false; end if;
      n:=(v::text)::numeric;
      if n<>pg_catalog.trunc(n) or n not between -1000000000000 and 1000000000000
         or (k in ('customer_due_cents','supplier_due_cents') and n<0) then return false; end if;
   end loop;
 end if;
 if not public.pos7_watch_profit_tab2_put_dashboard(p_business_day,p_net_cents,p_observed_at,p_month_net_cents,p_dashboard)
 then return false; end if;
 -- Old senders, staff sessions, retries and expired snapshots never erase or re-date the last approved finance reading.
 if p_finance is not null then
  update public.pos7_watch_profit_tab2 set finance=p_finance,finance_observed_at=p_finance_observed_at
    where channel='tab2' and (finance_observed_at is null or finance_observed_at<p_finance_observed_at)
      and observed_at>=p_finance_observed_at;
 end if;
 return true;
end; $$;
revoke all on function public.pos7_watch_profit_tab2_put_finance(date,bigint,timestamptz,bigint,jsonb,jsonb,timestamptz) from public,anon,authenticated,service_role;
grant execute on function public.pos7_watch_profit_tab2_put_finance(date,bigint,timestamptz,bigint,jsonb,jsonb,timestamptz) to service_role;
