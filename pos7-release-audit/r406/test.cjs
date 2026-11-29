const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(process.argv[2],'utf8');for(const m of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))new vm.Script(m[1]);
assert(html.includes("pos7SendNativeBluetooth(bytes,'balance-report:'+report.title,true)"));
const fn=html.slice(html.indexOf('function pos7SendNativeBluetooth('),html.indexOf('\n',html.indexOf('function pos7SendNativeBluetooth(')));
for(const [job,length,expected] of [['balance-report:عملاء',1000,60000],['balance-report:موردين',2000000,25000+Math.ceil(2000000/256)*12],['SAL-001',1000,60000]]){
 let sent=0,timeout=0;
 const context={window:{Pos7Android:{getSelectedBluetoothPrinterAddress:()=> 'printer',printBluetoothBase64:()=>sent++}},nativePrintResolver:null,nativePrintTimeout:null,settings:{},N:Number,read:()=>({copies:1}),setStatus:()=>{},pos7BytesBase64:x=>x,setTimeout:(fn,ms)=>{timeout=ms;return 1},Uint8Array,Promise,Math,String};
 vm.createContext(context);vm.runInContext(fn,context);context.pos7SendNativeBluetooth(new Uint8Array(length),job,true);assert.equal(sent,1);assert.equal(timeout,expected);
}
console.log('PASS: scripts, report routing, single send, long report timeout, unchanged invoice timeout');
