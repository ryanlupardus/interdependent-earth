'use strict';
function makeEngine(){
"use strict";
const LIMIT=1000000000, C=["tax","freight","handling","storage","coordination","time","replacement","credits"], T=["item","grade","unit","deliveryPoint","deliveryDay","paymentTerms","returnTerms"];
const sum=a=>a.reduce((s,v)=>s+v,0), cmp=(a,b)=>a<b?-1:a>b?1:0;
function fail(s){throw Error(s)}
function shape(x,keys){if(!x||typeof x!=="object"||Array.isArray(x)||Object.keys(x).length!==keys.length||keys.some(k=>!Object.prototype.hasOwnProperty.call(x,k)))fail("missing_or_unknown_fields");}
function str(x){if(typeof x!=="string"||!x.trim()||x.length>160)fail("missing_or_invalid_text");return x}
function id(x){if(typeof x!=="string"||!/^[A-Za-z0-9_-]{1,60}$/.test(x))fail("invalid_id");return x}
function num(x,min=0,max=LIMIT){if(!Number.isSafeInteger(x)||x<min||x>max)fail("invalid_integer");return x}
function iso(x){if(typeof x!=="string"||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(x))fail("invalid_utc_timestamp");const n=Date.parse(x);if(!Number.isFinite(n)||new Date(n).toISOString()!==x.replace("Z",".000Z"))fail("invalid_utc_timestamp");return n}
function day(x){if(typeof x!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(x))fail("invalid_delivery_day");iso(x+"T00:00:00Z");return x}
function terms(x){shape(x,T);T.forEach(k=>str(x[k]));if(x.unit!=="kg")fail("unsupported_unit");day(x.deliveryDay);return x}
function equal(a,b){return T.every(k=>a[k]===b[k])}
function costs(x,actual=false){shape(x,actual?["item",...C]:C);for(const v of Object.values(x))num(v);const total=sum(Object.entries(x).map(([k,v])=>k==="credits"?-v:v));if(total<0)fail("negative_net_cost");return total}
function distinct(a){if(new Set(a).size!==a.length)fail("duplicate_id")}
function attempt(f){try{return {value:f()}}catch(e){return {reason:String(e.message)}}}
function quote(q,asOf,t,scope,buyer=null){
shape(q,["id","supplierId","scope","buyerId","terms","issuedAt","validUntil","firm","evidenceRef","minKg","maxKg","unitPaise","extra"]);
id(q.id);id(q.supplierId);if(q.scope!==scope||q.buyerId!==buyer)fail("quote_scope_mismatch");
if(!equal(terms(q.terms),t))fail("terms_mismatch");
if(q.firm!==true)fail("not_firm_quote");str(q.evidenceRef);const i=iso(q.issuedAt),e=iso(q.validUntil);
if(i>asOf)fail("future_quote");if(e<i||e<asOf)fail("expired_quote");
num(q.minKg,1,100000);num(q.maxKg,q.minKg,100000);num(q.unitPaise,1,1000000);const extra=costs(q.extra);
return {q,extra};
}
function allocate(total,qty,ids){
num(total,0,12*LIMIT);qty.forEach(v=>num(v,1,100000));if(qty.length!==ids.length||!qty.length)fail("allocation_shape");distinct(ids);const all=sum(qty);const exact=qty.map(q=>BigInt(total)*BigInt(q));const base=exact.map(v=>Number(v/BigInt(all))),r=total-sum(base);
const order=ids.map((id,i)=>({id,i,rem:exact[i]%BigInt(all)})).sort((a,b)=>a.rem===b.rem?cmp(a.id,b.id):a.rem>b.rem?-1:1);for(let i=0;i<r;i++)base[order[i].i]++;if(sum(base)!==total)fail("allocation_conservation");return base;
}
function plan(input){
const errors=[],excluded=[],warnings=["Synthetic records only; evidence references are not independently verified.","Advisory single group proposal; no order, payment or capacity reservation.","Buyer cost comparison only; supplier welfare, ecological effects and causal savings unknown."];
const stop=(reason)=>({status:"INVALID_INPUT",reason,warnings});
try{
shape(input,["mode","cycleId","asOf","terms","requests","groupQuotes"]);if(input.mode!=="SYNTHETIC")fail("unsupported_mode");id(input.cycleId);const at=iso(input.asOf),t=terms(input.terms);if(t.deliveryDay<input.asOf.slice(0,10))fail("past_delivery");
if(!Array.isArray(input.requests)||input.requests.length>8||!input.requests.length||!Array.isArray(input.groupQuotes)||input.groupQuotes.length>16)fail("bounded_input_required");
const ids=[],buyers=[],qids=[];for(const r of input.requests){if(!r||typeof r!=="object")fail("invalid_request");ids.push(id(r.id));buyers.push(id(r.buyerId));if(r.baseline&&typeof r.baseline.id==="string")qids.push(id(r.baseline.id));}for(const q of input.groupQuotes){if(!q||typeof q!=="object")fail("invalid_quote");qids.push(id(q.id))}
distinct(ids);distinct(buyers);distinct(qids);
const eligible=[];
for(const r of input.requests){const v=attempt(()=>{shape(r,["id","buyerId","kg","optIn","groupExtraPaise","evidenceRef","baseline"]);num(r.kg,1,100000);if(r.optIn!==true)fail("no_opt_in");str(r.evidenceRef);num(r.groupExtraPaise);const b=quote(r.baseline,at,t,"individual",r.buyerId);if(r.kg<b.q.minKg||r.kg>b.q.maxKg)fail("baseline_capacity");return {...r,baselinePaise:r.kg*b.q.unitPaise+b.extra};});if(v.reason)excluded.push({requestId:r.id,reason:v.reason});else eligible.push(v.value)}
eligible.sort((a,b)=>cmp(a.id,b.id));const valid=[];for(const q of input.groupQuotes){const v=attempt(()=>quote(q,at,t,"group"));if(v.reason)excluded.push({quoteId:q.id,reason:v.reason});else valid.push(v.value)}
valid.sort((a,b)=>cmp(a.q.id,b.q.id));let best=null;const counts={considered:0,capacity:0,buyerLoss:0,noPositiveGain:0,qualified:0};
for(const {q,extra} of valid)for(let mask=1;mask<(1<<eligible.length);mask++){const r=eligible.filter((_,i)=>mask&(1<<i));if(r.length<2)continue;counts.considered++;const kg=sum(r.map(x=>x.kg));if(kg<q.minKg||kg>q.maxKg){counts.capacity++;continue}
const shared=allocate(extra,r.map(x=>x.kg),r.map(x=>x.id));const lines=r.map((x,i)=>{const groupPaise=x.kg*q.unitPaise+shared[i]+x.groupExtraPaise;return {requestId:x.id,buyerId:x.buyerId,kg:x.kg,baselinePaise:x.baselinePaise,groupPaise,sharedPaise:shared[i],individualExtraPaise:x.groupExtraPaise,savingsPaise:x.baselinePaise-groupPaise,baselineQuoteId:x.baseline.id,baselineEvidenceRef:x.baseline.evidenceRef,requestEvidenceRef:x.evidenceRef};});
const saving=sum(lines.map(l=>l.savingsPaise));if(lines.some(l=>l.savingsPaise<0)){counts.buyerLoss++;continue}if(saving<=0){counts.noPositiveGain++;continue}counts.qualified++;
const p={cycleId:input.cycleId,quoteId:q.id,supplierId:q.supplierId,quoteEvidenceRef:q.evidenceRef,terms:{...t},requestIds:r.map(x=>x.id),kg,unitPaise:q.unitPaise,commonExpensePaise:extra,baselinePaise:sum(lines.map(l=>l.baselinePaise)),groupPaise:sum(lines.map(l=>l.groupPaise)),savingsPaise:saving,lines};if(p.groupPaise!==kg*q.unitPaise+extra+sum(r.map(x=>x.groupExtraPaise)))fail("cost_conservation");
if(!best||p.savingsPaise>best.savingsPaise||(p.savingsPaise===best.savingsPaise&&(p.lines.length>best.lines.length||(p.lines.length===best.lines.length&&(cmp(p.quoteId,best.quoteId)<0||(p.quoteId===best.quoteId&&cmp(p.requestIds.join(","),best.requestIds.join(","))<0))))))best=p;
}
return {status:best?"PROPOSAL_ONLY":"ABSTAIN",reason:best?null:eligible.length<2?"fewer_than_two_eligible_buyers":!valid.length?"no_valid_group_quote":"no_positive_nonloss_group",excluded,counts,proposal:best,warnings};
}catch(e){return stop(String(e.message))}
}
function reconcile(input,record){
const p=plan(input);const stop=reason=>({status:"ABSTAIN",reason,limitations:["No comparable realized cost established. Retain original records and investigate."]});
if(p.status!=="PROPOSAL_ONLY")return stop("no_reproducible_proposal");const z=p.proposal;
try{
shape(record,["cycleId","quoteId","requestIds","supplierAcceptanceRef","outcomes"]);if(record.cycleId!==z.cycleId||record.quoteId!==z.quoteId||!Array.isArray(record.requestIds)||JSON.stringify(record.requestIds)!==JSON.stringify(z.requestIds))fail("proposal_mismatch");
str(record.supplierAcceptanceRef);if(!Array.isArray(record.outcomes)||record.outcomes.length!==z.lines.length)fail("missing_or_extra_outcomes");
distinct(record.outcomes.map(o=>id(o.requestId)));distinct(record.outcomes.map(o=>id(o.invoiceId)));const results=[];
for(const l of z.lines){const o=record.outcomes.find(x=>x.requestId===l.requestId);shape(o,["requestId","buyerApprovalRef","invoiceId","invoiceEvidenceRef","deliveryEvidenceRef","terms","fulfilledKg","qualityConfirmed","costs","paymentStatus","paymentEvidenceRef"]);
str(o.buyerApprovalRef);str(o.invoiceEvidenceRef);str(o.deliveryEvidenceRef);if(!equal(terms(o.terms),z.terms))fail("actual_terms_mismatch");if(o.qualityConfirmed!==true)fail("quality_not_confirmed");if(o.fulfilledKg!==l.kg)fail("noncomparable_fulfillment");
const actual=costs(o.costs,true);if(o.paymentStatus==="paid")str(o.paymentEvidenceRef);else if(o.paymentStatus!=="unpaid"||o.paymentEvidenceRef!==null)fail("invalid_payment_evidence");
results.push({requestId:l.requestId,baselinePaise:l.baselinePaise,plannedPaise:l.groupPaise,actualPaise:actual,observedVsBaselinePaise:l.baselinePaise-actual,planVariancePaise:actual-l.groupPaise,invoiceId:o.invoiceId,invoiceEvidenceRef:o.invoiceEvidenceRef,deliveryEvidenceRef:o.deliveryEvidenceRef,buyerApprovalRef:o.buyerApprovalRef,paymentStatus:o.paymentStatus,paymentEvidenceRef:o.paymentEvidenceRef});
}
return {status:"COMPARABLE_RECORDED_COSTS",synthetic:true,quoteId:z.quoteId,supplierAcceptanceRef:record.supplierAcceptanceRef,baselinePaise:z.baselinePaise,plannedPaise:z.groupPaise,actualPaise:sum(results.map(r=>r.actualPaise)),observedVsBaselinePaise:sum(results.map(r=>r.observedVsBaselinePaise)),planVariancePaise:sum(results.map(r=>r.planVariancePaise)),allMarkedPaid:results.every(r=>r.paymentStatus==="paid"),lines:results,limitations:["Recorded invoice and other incurred costs, not a cash flow statement.","Evidence and consent references not independently verified; original cycle must be preserved externally.","Comparison to quoted counterfactual, not causal savings or supplier/community welfare."]};
}catch(e){return stop(String(e.message))}
}
return {plan,reconcile,allocate};
}
module.exports=makeEngine();
