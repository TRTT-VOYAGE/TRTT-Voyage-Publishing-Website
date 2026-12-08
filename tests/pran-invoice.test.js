"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const {calculateInvoice}=require("../pran-invoice/invoice-core.js");
test("calculates line amounts, subtotal, tax and total",()=>{
 const result=calculateInvoice([{description:"Service",quantity:2,unitPrice:12.5},{description:"Travel",quantity:1,unitPrice:5}],10);
 assert.equal(result.subtotal,30);assert.equal(result.tax,3);assert.equal(result.total,33);assert.deepEqual(result.items.map(item=>item.amount),[25,5]);
});
test("rounds tax and line amounts to cents",()=>{
 const result=calculateInvoice([{description:"",quantity:3,unitPrice:0.335}],7.5);
 assert.equal(result.subtotal,1.01);assert.equal(result.tax,0.08);assert.equal(result.total,1.09);
});
test("rejects negative or non-finite quantities and prices",()=>{
 assert.throws(()=>calculateInvoice([{quantity:-1,unitPrice:2}],0),/quantity/);
 assert.throws(()=>calculateInvoice([{quantity:1,unitPrice:-2}],0),/unitPrice/);
 assert.throws(()=>calculateInvoice([{quantity:"NaN",unitPrice:2}],0),/quantity/);
});
test("rejects invalid tax rates and item collections",()=>{
 assert.throws(()=>calculateInvoice([],101),/taxPercent/);assert.throws(()=>calculateInvoice([],-1),/taxPercent/);assert.throws(()=>calculateInvoice({},0),/items/);
});
