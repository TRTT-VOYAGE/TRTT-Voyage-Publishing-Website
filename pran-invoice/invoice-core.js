(function(root){
"use strict";
function roundMoney(value){return Math.round((value+Number.EPSILON)*100)/100;}
function calculateInvoice(items,taxPercent){
 if(!Array.isArray(items))throw new TypeError("items must be an array");
 const rate=Number(taxPercent);
 if(!Number.isFinite(rate)||rate<0||rate>100)throw new RangeError("taxPercent must be between 0 and 100");
 const normalized=items.map((item)=>{
  const description=String(item.description||"").trim().slice(0,120);
  const quantity=Number(item.quantity),unitPrice=Number(item.unitPrice);
  if(!Number.isFinite(quantity)||quantity<0)throw new RangeError("quantity must be a non-negative number");
  if(!Number.isFinite(unitPrice)||unitPrice<0)throw new RangeError("unitPrice must be a non-negative number");
  return {description,quantity,unitPrice,amount:roundMoney(quantity*unitPrice)};
 });
 const subtotal=roundMoney(normalized.reduce((sum,item)=>sum+item.amount,0));
 const tax=roundMoney(subtotal*rate/100);
 return {items:normalized,subtotal,tax,total:roundMoney(subtotal+tax)};
}
const api={calculateInvoice,roundMoney};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.PranInvoiceCore=api;
})(typeof globalThis!=="undefined"?globalThis:this);
