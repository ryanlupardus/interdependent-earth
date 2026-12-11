'use strict';
// Full-stack replay on authorized checkout. This script is not yet natively qualified.
const assert=require('node:assert/strict'),c=require('node:crypto'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const j=require('./journal.cjs'),ad=require('./adapter.cjs'),{render}=require('./render.cjs'),w=require('../IP-033/workflow.cjs'),m=require('../IP-034/accounting.cjs');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ip035-full-')),s=w.makeSession(),key=()=>c.generateKeyPairSync('ed25519'),pub=k=>k.publicKey.export({type:'spki',format:'pem'}),jk=key(),ak=key(),checks=[];
const check=(n,f)=>{f();checks.push(n)};
const trust={version:j.V,mode:'SYNTHETIC',archive:'ip035-full',upstreamIdentity:ad.identity(s.independentTrust()),journalKey:pub(jk),accountKey:pub(ak)};
const db=path.join(dir,'review.sqlite');let store=j.open(db,trust,ad),pin=store.genesis;
const packet=()=>({packet:s.packet(),pin:s.independentTrust()});
const append=(kind,body)=>{pin=store.append(pin,j.signEvent(trust,pin,kind,body,jk.privateKey));return store.inspect(pin)};
const advance=()=>append('upstream',packet());
const account=(r)=>append('accounting',{upstream:store.inspect(pin).upstreamHead,previousAccounting:store.inspect(pin).lastAccounting,receipt:r});
function makeReceipt(corrected){const p=packet(),a=m.anchor(p.packet,p.pin),x={version:m.V,mode:'SYNTHETIC',scope:a.scope,nonoverlap:true,parents:[{issuer:'demo-freight',invoiceId:'parent1',evidence:'parent-evidence',amountPaise:10000,scope:a.scope.observation}],lines:a.reconciled.lines.map((r,i)=>({id:r.requestId,invoicePaidPaise:r.paymentStatus==='paid'?r.actualPaise:r.actualPaise/2,invoicePaymentEvidence:'invoice-payment-'+i,paidMinutes:!corrected&&i===1?10:0,wageIncurredPaise:!corrected&&i===1?2000:0,wagePaidPaise:!corrected&&i===1?1000:0,laborEvidence:'labor-'+i,wagePaymentEvidence:'wage-payment-'+i,unpaidMinutes:corrected?0:[10,15,5,0][i],unpaidEvidence:'unpaid-'+i,capPaise:corrected?0:[0,0,2000,3000][i],capEvidence:'cap-'+i}))};return m.seal(p.packet,p.pin,x,ak.privateKey);}
try{
 s.start([5,10,15,20]);check('actual qualified proposal imported',()=>assert.equal(advance().state,'PROPOSED'));
 s.choose('H1','approve');check('actual partial choice advances without new decision event',()=>assert.equal(advance().state,'PROPOSED'));
 for(const h of ['H2','H3','H4'])s.choose(h,'approve');s.supplierAccept();s.authorize();s.observe({extraActor:'H1',extraPaise:3000,unpaidActor:'H4',shortActor:'none'});s.accept();
 check('actual reviewed observation waits for accounting',()=>assert.equal(advance().state,'ACCOUNTING_REQUIRED'));
 const old=packet(),receipt=makeReceipt(false);check('actual IP-034 original accounting replay',()=>{const v=account(receipt);assert.equal(v.current.totals.differencePaise,7200);assert.equal(v.current.totals.outstandingPaise,58100);assert.deepEqual(v.current.lines.map(l=>l.differencePaise),[-2700,-1200,4300,6800]);assert.equal(v.current.remedy.settledPaise,0)});
 check('actual packet and accounting reopen',()=>{store.close();store=j.open(db,trust,ad);assert.equal(store.inspect(pin).current.totals.differencePaise,7200);assert(render(store.inspect(pin)).includes('Outstanding'))});
 s.dispute('H1');check('actual dispute hides prior accounting',()=>{const v=advance();assert.equal(v.state,'DISPUTED');assert.equal(v.current,null);assert(!render(v).includes('Modeled cost difference'));assert.throws(()=>append('upstream',old),/upstream_not_extension/)});
 s.observe({extraActor:'none',extraPaise:0,unpaidActor:'none',shortActor:'none'},true);s.accept();check('actual correction requires new receipt',()=>{assert.equal(advance().state,'ACCOUNTING_REQUIRED');assert.throws(()=>account(receipt),/duplicate_receipt/)});
 check('actual corrected accounting becomes current',()=>{const v=account(makeReceipt(true));assert.equal(v.current.totals.differencePaise,18200);assert.equal(v.current.totals.outstandingPaise,0);assert.equal(v.acceptedCount,2)});
 check('restore actual integrated snapshot',()=>{const snapshot=store.exportLog(pin),t=j.open(path.join(dir,'restored.sqlite'),trust,ad);try{t.restore(snapshot,pin);assert.deepEqual(t.inspect(pin),store.inspect(pin))}finally{t.close()}});
 const v=store.inspect(pin);console.log(JSON.stringify({mode:'SYNTHETIC_FULL_STACK',checks,passed:checks.length,events:v.checkpoint.count,accountingReceipts:v.acceptedCount,currentModeledDifferencePaise:v.current.totals.differencePaise,realBenefitStatus:'NOT_ESTABLISHED'},null,2));
}finally{store.close();s.close();fs.rmSync(dir,{recursive:true,force:true})}
