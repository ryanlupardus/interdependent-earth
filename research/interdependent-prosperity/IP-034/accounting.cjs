'use strict';
// Synthetic-only accounting sidecar. Does not alter or authorize the original journal.
const fs=require('node:fs'),path=require('node:path'),c=require('node:crypto');
const ok=(v,m)=>{if(!v)throw Error(m)},copy=x=>JSON.parse(JSON.stringify(x));
for(const [n,p] of Object.entries({'IP-033/workflow.cjs':'b733ae572ee28c48ad57d7d3c8235f306acdfeb0','IP-023/gate.cjs':'b25e8fc18fdd509b2e57331c9a4715d841d9bc8b'})){
 const b=fs.readFileSync(path.join(__dirname,'..',n));ok(c.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')===p,'source_pin');}
const w=require('../IP-033/workflow.cjs'),d=require('../IP-019/decision.cjs'),g=require('../IP-023/gate.cjs'),engine=d.loadPinned('procurement');
const V='IP034-v1',sum=xs=>xs.reduce((a,b)=>a+b,0),digest=d.digest;
const shape=(x,keys)=>ok(x&&Object.getPrototypeOf(x)===Object.prototype&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k)),'shape');
const int=(x,max=100000000)=>{ok(Number.isSafeInteger(x)&&x>=0&&x<=max,'unknown_or_invalid_amount');return x};
const id=x=>ok(typeof x==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(x),'id');
function anchor(packet,pin){
 const z=w.verifyPacket(packet,pin);ok(z.qualification==='QUALIFIED_SYNTHETIC','qualification');
 const es=packet.workflow.snapshot.rows.map(r=>r.body.event),first=es[0],last=es.at(-1);
 ok(last.kind==='accept','review_required');const obs=es.find(e=>e.kind==='observe'&&digest(e)===last.body.observation);ok(obs,'observation');
 const {input,plan}=first.body.proposal,record=obs.body.outcome,r=engine.reconcile(input,record);ok(r.status==='COMPARABLE_RECORDED_COSTS','noncomparable');
 const gate=packet.qualification.result.rows[7];ok(gate.status==='COMPARABLE_PASS','gate');
 return {scope:{proposal:digest(first),observation:digest(obs),acceptance:digest(last)},plan:plan.proposal,record,reconciled:r,gate,unpaidRate:packet.qualification.panel.policy.unpaidRate};
}
function compute(a,x){
 shape(x,['version','mode','scope','nonoverlap','parents','lines']);ok(x.version===V&&x.mode==='SYNTHETIC'&&digest(x.scope)===digest(a.scope),'scope');ok(x.nonoverlap===true,'cost_overlap_unresolved');
 const bs=a.plan.lines.map(l=>({id:l.requestId,kg:l.kg})),refs=new Set(),parents=new Set(),freight=Object.fromEntries(bs.map(b=>[b.id,0]));
 const unique=x=>{id(x);ok(!refs.has(x),'reused_evidence');refs.add(x)};
 ok(Array.isArray(x.parents)&&x.parents.length<=16,'parents');
 const allocations=x.parents.map(p=>{shape(p,['issuer','invoiceId','evidence','amountPaise','scope']);id(p.issuer);id(p.invoiceId);unique(p.evidence);ok(p.scope===a.scope.observation,'invoice_scope');const key=JSON.stringify([p.issuer,p.invoiceId]);ok(!parents.has(key),'duplicate_parent');parents.add(key);int(p.amountPaise);const split=g.split(p.amountPaise,bs);ok(sum(Object.values(split))===p.amountPaise,'invoice_conservation');for(const b of bs)freight[b.id]+=split[b.id];return {issuer:p.issuer,invoiceId:p.invoiceId,amountPaise:p.amountPaise,split};});
 ok(Array.isArray(x.lines)&&x.lines.length===bs.length&&new Set(x.lines.map(l=>l.id)).size===bs.length,'line_membership');
 const lines=bs.map(b=>{const l=x.lines.find(y=>y.id===b.id),o=a.record.outcomes.find(y=>y.requestId===b.id),r=a.reconciled.lines.find(y=>y.requestId===b.id),q=a.gate.lines.find(y=>y.id===a.plan.lines.find(z=>z.requestId===b.id).buyerId);
  shape(l,['id','invoicePaidPaise','invoicePaymentEvidence','paidMinutes','wageIncurredPaise','wagePaidPaise','laborEvidence','wagePaymentEvidence','unpaidMinutes','unpaidEvidence','capPaise','capEvidence']);
  ok(o.costs.time===0&&o.costs.credits===0,'unsupported_time_or_credit');ok(freight[b.id]===o.costs.freight,'shared_invoice_mismatch');
  ok(q.ordinaryParts.paid===0&&q.ordinaryParts.unpaid===0&&q.ordinaryParts.cash===r.baselinePaise,'baseline_mapping');
  const invoicePaid=int(l.invoicePaidPaise,r.actualPaise),wages=int(l.wageIncurredPaise),wagePaid=int(l.wagePaidPaise,wages),paidMinutes=int(l.paidMinutes,100000),unpaidMinutes=int(l.unpaidMinutes,100000);
  ok((o.paymentStatus==='paid')===(invoicePaid===r.actualPaise),'invoice_status_mismatch');
  ok((paidMinutes===0)===(wages===0),'wage_minutes_mismatch');
  for(const ref of [l.invoicePaymentEvidence,l.laborEvidence,l.wagePaymentEvidence,l.unpaidEvidence,l.capEvidence])unique(ref);
  const unpaidValue=Math.ceil(unpaidMinutes*a.unpaidRate/60),incurred=r.actualPaise+wages,paid=invoicePaid+wagePaid,full=incurred+unpaidValue,gain=r.baselinePaise-full,cap=int(l.capPaise,Math.max(0,gain));
  return {id:b.id,kg:b.kg,baselineQuotedPaise:r.baselinePaise,legacyIncurredPaise:r.actualPaise,sharedFreightPaise:freight[b.id],paidMinutes,wageIncurredPaise:wages,wagePaidPaise:wagePaid,unpaidMinutes,unpaidValuePaise:unpaidValue,incurredPaise:incurred,cashPaidPaise:paid,outstandingPaise:incurred-paid,fullModeledPaise:full,differencePaise:gain,capPaise:cap};});
 const keys=['baselineQuotedPaise','legacyIncurredPaise','sharedFreightPaise','paidMinutes','wageIncurredPaise','wagePaidPaise','unpaidMinutes','unpaidValuePaise','incurredPaise','cashPaidPaise','outstandingPaise','fullModeledPaise','differencePaise'];
 const totals=Object.fromEntries(keys.map(k=>[k,sum(lines.map(l=>l[k]))]));
 ok(totals.legacyIncurredPaise===a.reconciled.actualPaise&&totals.incurredPaise===totals.cashPaidPaise+totals.outstandingPaise&&totals.fullModeledPaise===totals.incurredPaise+totals.unpaidValuePaise&&totals.differencePaise===totals.baselineQuotedPaise-totals.fullModeledPaise,'cost_conservation');
 const need=sum(lines.map(l=>Math.max(0,-l.differencePaise))),available=sum(lines.map(l=>l.capPaise));let remedy={status:need?'UNFUNDED':'NO_LOSS',needPaise:need,availablePaise:available,transfers:[],settledPaise:0};
 if(need&&available>=need){const caps=lines.filter(l=>l.capPaise).map(l=>({id:l.id,kg:l.capPaise})),pay=g.split(need,caps);const transfers=lines.map(l=>{const transfer=Math.max(0,-l.differencePaise)-(pay[l.id]||0);return {id:l.id,originalPaise:l.differencePaise,transferPaise:transfer,conditionalAfterPaise:l.differencePaise+transfer};});ok(sum(transfers.map(t=>t.transferPaise))===0&&transfers.every(t=>t.conditionalAfterPaise>=0),'remedy_conservation');remedy={...remedy,status:'CONDITIONAL_NOT_AUTHORIZED_OR_PAID',transfers};}
 return {mode:'SYNTHETIC_ONLY',status:lines.some(l=>l.differencePaise<0)?'ADVERSE_INDIVIDUAL_COST':totals.outstandingPaise?'OUTSTANDING_OBLIGATIONS':totals.differencePaise<=0?'NO_POSITIVE_DIFFERENCE':'MODELED_DIFFERENCE_ONLY',scope:a.scope,allocations,lines,totals,remedy,realBenefitStatus:'NOT_ESTABLISHED',actionAuthority:'NONE'};
}
function seal(packet,pin,input,key){const a=anchor(packet,pin),report=compute(a,input),body={version:V,input:copy(input),report};return {body,signature:c.sign(null,Buffer.from(digest(body),'hex'),key).toString('hex')};}
function verify(packet,pin,receipt,accountPin){shape(receipt,['body','signature']);shape(accountPin,['version','publicKey','receiptDigest']);ok(accountPin.version===V&&digest(receipt)===accountPin.receiptDigest,'account_checkpoint');const {body,signature}=receipt;shape(body,['version','input','report']);ok(body.version===V&&typeof signature==='string'&&/^[a-f0-9]{128}$/.test(signature)&&c.verify(null,Buffer.from(digest(body),'hex'),accountPin.publicKey,Buffer.from(signature,'hex')),'account_signature');const expected=compute(anchor(packet,pin),body.input);ok(digest(expected)===digest(body.report),'account_recompute');return expected;}
module.exports={anchor,compute,seal,verify,V};
