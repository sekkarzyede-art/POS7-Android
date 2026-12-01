(function(){'use strict';
const groups=[
 ['homeCards','sale','purchase','saleReturn','purchaseReturn','allSaleInvoices','allPurchaseInvoices','editSaleInvoice','editPurchaseInvoice','monthlyInvoiceProfit'],
 ['customers','newCustomer','editCustomer','r423CustomerBalance','customerStatement','receive','monthlyCustomerProfit','customerViability','absentCustomer','customerBalancesPrint'],
 ['suppliers','newSupplier','editSupplier','supplierBalance','supplierStatement','pay','monthlySupplierProfit','supplierBalancesPrint','dueDates'],
 ['stock','newProduct','newCategory','name','price','quantity','cost','productMovementMonth','inventoryReports','productPhoto','syncProductPhotos','expiryAlerts','mostProfit','leastProfit','bestSelling','dormantProducts','moveDormantStock','monthlyProductProfit','monthlyCategoryProfit','r423Inventory','r423Dormant'],
 ['cashbox','cashMovement','cashAdjust','cashRemit','cashExchange','cashLBP','cashUSD','cashCombined','exchangeRate','dailyCash','dailyCashPrint','expensesCard','quickExpense','allExpenses'],
 ['reportsCard','profitToday','profitCurrentMonth','profitPreviousMonth','profitYear','r423SalesDay','r423SalesMonth','r423Capital','r424Pulse','performanceMonitor','calculator'],
 ['choosePrinter','printCurrency','receiptAppearance','allowCredit','belowCost','editSalePrice','showSaleDate','usersPermissions','addUser','backupCard','shareBackup']
];
const order=groups.flat();
function mount(){
 const card=document.getElementById('r407Commands');if(!card||card.dataset.r426Ready)return;
 const buttons=[...card.querySelectorAll('button[data-command]')],map=new Map(buttons.map(b=>[b.dataset.command,b]));
 if(buttons.length!==86||map.size!==86||order.length!==86||new Set(order).size!==86||order.some(id=>!map.has(id))){console.error('R426 command map mismatch',buttons.map(b=>b.dataset.command),order);return;}
 const row=card.querySelector('.r407-row');if(!row)return;
 const fragment=document.createDocumentFragment();
 for(const [i,id] of order.entries()){const b=map.get(id);const img=b.querySelector('.r407-circle>img');if(img)img.loading=i<5?'eager':'lazy';fragment.append(b);}
 row.append(fragment);card.dataset.r426Ready='1';
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
