(function(){
"use strict";
const $=(id)=>document.getElementById(id),items=$("items"),currency=$("currency");
const tg=window.Telegram&&window.Telegram.WebApp;if(tg){tg.ready();tg.expand();}\nconst serverlessStatus=$("serverless-status");\nif(serverlessStatus){\n if(tg&&tg.Serverless&&typeof tg.Serverless.call==="function"){\n  tg.Serverless.call("health",{},(error,result)=>{\n   if(error){serverlessStatus.textContent="Telegram Serverless unavailable: "+(error.message||"connection failed");return;}\n   serverlessStatus.textContent=result&&result.ok?"Connected to Telegram Serverless · authenticated Mini App session":"Serverless health check returned an unexpected response.";\n  });\n }else{serverlessStatus.textContent="Browser preview mode · open this page from the Telegram bot menu to connect Serverless.";}\n}
const today=new Date();
$("invoice-date").value=[today.getFullYear(),String(today.getMonth()+1).padStart(2,"0"),String(today.getDate()).padStart(2,"0")].join("-");
$("invoice-number").value="PRAN-"+today.getFullYear()+String(today.getMonth()+1).padStart(2,"0")+String(today.getDate()).padStart(2,"0")+"-001";
function money(value){try{return new Intl.NumberFormat(undefined,{style:"currency",currency:currency.value}).format(value);}catch(_){return currency.value+" "+Number(value).toFixed(2);}}
function addItem(description="",quantity="1",unitPrice=""){
 const row=document.createElement("div");row.className="item";
 const desc=document.createElement("input");desc.setAttribute("aria-label","Item description");desc.maxLength=120;desc.placeholder="Item or service";desc.value=description;
 const qty=document.createElement("input");qty.setAttribute("aria-label","Quantity");qty.type="number";qty.min="0";qty.step="0.01";qty.value=quantity;
 const rate=document.createElement("input");rate.setAttribute("aria-label","Unit price");rate.type="number";rate.min="0";rate.step="0.01";rate.placeholder="0.00";rate.value=unitPrice;
 const amount=document.createElement("strong");amount.textContent=money(0);
 const remove=document.createElement("button");remove.type="button";remove.className="remove";remove.textContent="×";remove.setAttribute("aria-label","Remove item");remove.addEventListener("click",()=>{row.remove();render();});
 [desc,qty,rate].forEach(input=>input.addEventListener("input",render));row.append(desc,qty,rate,amount,remove);items.appendChild(row);render();
}
function render(){
 const rows=[...items.querySelectorAll(".item")];
 const values=rows.map(row=>({description:row.children[0].value,quantity:row.children[1].value,unitPrice:row.children[2].value}));
 try{const result=window.PranInvoiceCore.calculateInvoice(values,$("tax-rate").value);
  rows.forEach((row,index)=>row.children[3].textContent=money(result.items[index].amount));
  $("subtotal").textContent=money(result.subtotal);$("tax-total").textContent=money(result.tax);$("grand-total").textContent=money(result.total);$("grand-total").removeAttribute("data-error");
 }catch(error){$("grand-total").textContent="Check quantities / rates";$("grand-total").setAttribute("data-error","true");}
}
$("add-item").addEventListener("click",()=>addItem());
$("print-invoice").addEventListener("click",()=>{render();if($("grand-total").dataset.error)return;window.print();});
$("reset-invoice").addEventListener("click",()=>{if(!window.confirm("Clear this invoice draft?"))return;$("issuer").value="";$("customer").value="";$("tax-rate").value="0";items.replaceChildren();addItem();});
[currency,$("tax-rate")].forEach(input=>input.addEventListener("input",render));addItem();
})();
