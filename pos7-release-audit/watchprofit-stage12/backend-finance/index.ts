import {makeHandler,splitDashboard} from './handler.mjs';
// Token hashes, supplied at deployment, are not bearer tokens and are never returned.
const readHash = Deno.env.get("POS7_WATCH_TOKEN_SHA256") || "__READ_HASH__";
const writeHash = Deno.env.get("POS7_WATCH_WRITE_SHA256") || "__WRITE_HASH__";
const baseUrl = Deno.env.get("SUPABASE_URL");
let keys: Record<string,string> = {};
try { keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}"); } catch {}
const key=keys.default||Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
function dbHeaders():Record<string,string>{
 if(!key)throw Error('unconfigured');
 const h:Record<string,string>={apikey:key,Accept:"application/json"};
 if(!key.startsWith("sb_secret_"))h.Authorization="Bearer "+key;
 return h;
}
async function load(){
 if(!baseUrl)throw Error('unconfigured');
 const u=new URL('/rest/v1/pos7_watch_profit_tab2',baseUrl);
 u.searchParams.set('channel','eq.tab2');
 u.searchParams.set('select','business_day,net_cents,observed_at,month_net_cents,month_observed_at,dashboard,dashboard_observed_at,finance,finance_observed_at');
 u.searchParams.set('limit','2');
 const r=await fetch(u,{method:'GET',headers:dbHeaders(),signal:AbortSignal.timeout(5000)});
 if(!r.ok)throw Error('read_error');
 const data=await r.json();return Array.isArray(data)&&data.length===1?data[0]:null;
}
async function put(sample:{date:string,net_cents:number,observed_at:number,month_net_cents?:number,dashboard?:Record<string,number>}){
 if(!baseUrl)throw Error('unconfigured');
 const u=new URL('/rest/v1/rpc/pos7_watch_profit_tab2_put_finance',baseUrl);
 const headers={...dbHeaders(),'Content-Type':'application/json'};
 const parsed=sample.dashboard?splitDashboard(sample.dashboard):null;
 if(sample.dashboard&&!parsed)return false;
 const body={p_business_day:sample.date,p_net_cents:sample.net_cents,p_month_net_cents:sample.month_net_cents??null,p_dashboard:parsed?.dashboard??null,p_finance:parsed?.finance??null,p_finance_observed_at:parsed?.financeAt?new Date(parsed.financeAt).toISOString():null,p_observed_at:new Date(sample.observed_at).toISOString()};
 const r=await fetch(u,{method:'POST',headers,body:JSON.stringify(body),signal:AbortSignal.timeout(5000)});
 if(!r.ok)throw Error('write_error');
 return await r.json()===true;
}
Deno.serve(makeHandler({readHash,writeHash,load,put}));
