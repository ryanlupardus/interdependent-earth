'use strict';
// IP-022: synthetic decision arithmetic, integer paise. No real trades or market forecasts.
const assert=require('node:assert/strict');
const sum=a=>a.reduce((s,v)=>s+v,0);
const int=(n,lo=0,hi=1e8)=>{assert(Number.isSafeInteger(n)&&n>=lo&&n<=hi,'invalid integer');return n};
const id=s=>{assert(typeof s==='string'&&/^[A-Za-z0-9_-]{1,60}$/.test(s),'invalid id');return s};
const labor=(minutes,rate)=>Math.ceil(int(minutes)*int(rate)/60);
function economics(n,kg,spread,p){
 int(n,2,1000);int(kg,1,1000);int(spread,-100000,100000);const quantity=n*kg;
 const gross=quantity*spread, cash=int(p.transport)+quantity*int(p.variable), time=labor(int(p.fixedMinutes)+n*int(p.perBuyerMinutes),p.rate);
 return {n,kg,spread,quantity,gross,cash,time,net:gross-cash-time};
}
function minimum(kg,spread,p,capacity){int(capacity,2,1000000);for(let n=2;n<=1000&&n*kg<=capacity;n++)if(economics(n,kg,spread,p).net>0)return n;return null;}
// Allocate integer invoice amounts once, with explicit scope and deterministic largest remainder.
function allocate(amount,lines){int(amount,0,1e11);assert(Array.isArray(lines)&&lines.length>0&&lines.length<=1000,'lines');const seen=new Set();for(const l of lines){id(l.id);int(l.kg,1,1e8);assert(!seen.has(l.id),'duplicate line');seen.add(l.id)}const q=BigInt(sum(lines.map(l=>l.kg)));
 const v=lines.map(l=>{const x=BigInt(amount)*BigInt(l.kg);return {id:l.id,paise:Number(x/q),r:x%q}}).sort((a,b)=>a.r===b.r?(a.id<b.id?-1:1):a.r>b.r?-1:1);
 const left=amount-sum(v.map(l=>l.paise));for(let i=0;i<left;i++)v[i].paise++;return v.sort((a,b)=>a.id<b.id?-1:1).map(({id,paise})=>({id,paise}));}
function invoiceBatch(invoices,expectedScope){id(expectedScope);assert(Array.isArray(invoices)&&invoices.length<=1000,'invoices');const seen=new Set();return invoices.map(i=>{id(i.issuer);id(i.invoiceId);assert.equal(i.scope,expectedScope,'scope mismatch');const key=JSON.stringify([i.issuer,i.invoiceId]);assert(!seen.has(key),'duplicate parent invoice');seen.add(key);return {issuer:i.issuer,invoiceId:i.invoiceId,amount:i.amount,allocations:allocate(i.amount,i.lines)}})}
// Remedy is a conditional proposal, never a payment or a welfare claim. All caps are explicit.
function remedy(lines){assert(Array.isArray(lines)&&lines.length>0&&lines.length<=1000);const seen=new Set();for(const l of lines){id(l.id);assert(!seen.has(l.id),'duplicate beneficiary');seen.add(l.id);int(l.gain,-1e8,1e8);int(l.cap,0,Math.max(0,l.gain));}
 const need=sum(lines.map(l=>Math.max(0,-l.gain))),available=sum(lines.map(l=>l.cap)),net=sum(lines.map(l=>l.gain));if(need>available)return {status:'UNFUNDED',need,available,net,transfers:[]};
 const pay=need?new Map(allocate(need,lines.filter(l=>l.cap>0).map(l=>({id:l.id,kg:l.cap}))).map(l=>[l.id,l.paise])):new Map();
 const transfers=lines.map(l=>({id:l.id,before:l.gain,transfer:Math.max(0,-l.gain)-(pay.get(l.id)||0),after:Math.max(0,l.gain)-(pay.get(l.id)||0)}));assert.equal(sum(transfers.map(t=>t.transfer)),0);assert(transfers.every(t=>t.after>=0));return {status:'FEASIBLE_IF_AUTHORIZED_AND_PAID',need,available,net,transfers};}
const base={transport:15000,variable:100,fixedMinutes:60,perBuyerMinutes:3,rate:12000};
const spreads=[200,400,600,800],capacity=500,rows=[];
for(const kg of [5,10,20,100])for(const spread of spreads)for(const variant of ['lean','base','stress']){const p=variant==='base'?base:variant==='lean'?{transport:7500,variable:50,fixedMinutes:30,perBuyerMinutes:1,rate:6000}:{transport:30000,variable:200,fixedMinutes:120,perBuyerMinutes:6,rate:18000};const n=minimum(kg,spread,p,capacity);rows.push({kg,spread,variant,minBuyers:n,quantity:n===null?null:n*kg,net:n===null?null:economics(n,kg,spread,p).net});}
const checks=[];function test(name,fn){fn();checks.push(name)}
test('base 10kg minimum at four rupees',()=>assert.equal(minimum(10,400,base,capacity),12));
test('capacity blocks two rupee margin',()=>assert.equal(minimum(10,200,base,capacity),null));
test('strict positive threshold',()=>{assert.equal(economics(12,10,400,base).net,1800);assert.equal(economics(11,10,400,base).net,-600)});
test('existing bulk buyer comparator matters',()=>assert.equal(economics(2,100,200,base).net,-8200));
test('negative spread cannot pass',()=>assert.equal(minimum(10,-100,base,capacity),null));
test('zero margin cannot pass',()=>assert.equal(minimum(10,100,base,capacity),null));
test('invalid negative costs reject',()=>assert.throws(()=>economics(5,10,400,{...base,transport:-1})));
test('all 48 minima checked against exhaustive search',()=>{for(const r of rows){const p=r.variant==='base'?base:r.variant==='lean'?{transport:7500,variable:50,fixedMinutes:30,perBuyerMinutes:1,rate:6000}:{transport:30000,variable:200,fixedMinutes:120,perBuyerMinutes:6,rate:18000};const valid=[];for(let n=2;n*r.kg<=capacity;n++)if(economics(n,r.kg,r.spread,p).net>0)valid.push(n);assert.equal(r.minBuyers,valid[0]??null)}});
const invoice={issuer:'S1',invoiceId:'I1',scope:'C1',amount:10001,lines:[{id:'H1',kg:5},{id:'H2',kg:10},{id:'H3',kg:15},{id:'H4',kg:20}]};
const allocations=invoiceBatch([invoice],'C1');
test('invoice conservation and exact rounding',()=>assert.deepEqual(allocations[0].allocations.map(l=>l.paise),[1000,2000,3000,4001]));
test('permutation independent rounding',()=>assert.deepEqual(allocate(invoice.amount,[...invoice.lines].reverse()),allocations[0].allocations));
test('duplicate parent rejects even altered lines',()=>assert.throws(()=>invoiceBatch([invoice,{...invoice,lines:[{id:'H5',kg:2}]}],'C1')));
test('wrong scope rejects',()=>assert.throws(()=>invoiceBatch([invoice],'C2')));
test('duplicate child rejects',()=>assert.throws(()=>allocate(10,[{id:'H1',kg:1},{id:'H1',kg:2}])));
test('rounding conservation on 1000 cases',()=>{for(let i=0;i<1000;i++){const a=allocate(i,invoice.lines);assert.equal(sum(a.map(l=>l.paise)),i)}});
const loss=[{id:'H1',gain:-700,cap:0},{id:'H2',gain:3800,cap:380},{id:'H3',gain:5300,cap:530},{id:'H4',gain:6800,cap:680}];
const funded=remedy(loss),unfunded=remedy(loss.map(l=>({...l,cap:0})));
test('conditional remedy conserves group difference',()=>{assert.equal(funded.net,15200);assert.equal(funded.need,700);assert.equal(sum(funded.transfers.map(t=>t.after)),15200);assert.equal(funded.transfers[0].after,0)});
test('no consent caps means no redistribution',()=>assert.equal(unfunded.status,'UNFUNDED'));
test('caps cannot exceed positive gains',()=>assert.throws(()=>remedy([{id:'H1',gain:1,cap:2}])));
test('large valid caps supported',()=>assert.equal(remedy([{id:'H1',gain:-200000,cap:0},{id:'H2',gain:300000,cap:250000}]).transfers[0].after,0));
test('negative group gain cannot be remedied internally',()=>assert.equal(remedy([{id:'H1',gain:-100,cap:0},{id:'H2',gain:99,cap:99}]).status,'UNFUNDED'));
console.log(JSON.stringify({mode:'SYNTHETIC_SENSITIVITY_ONLY',node:process.version,capacity,base,checks,rows,allocations,funded,unfunded,realBenefitStatus:'NOT_ESTABLISHED'},null,2));
