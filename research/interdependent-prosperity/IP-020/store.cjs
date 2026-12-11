'use strict';
// IP-020 bounded synthetic host custody. Trust configuration and checkpoint live outside the submitted log.
const fs=require('node:fs'),path=require('node:path'),c=require('node:crypto');
const {DatabaseSync}=require('node:sqlite');
const prior=path.resolve(__dirname,'../IP-019/decision.cjs');
const blob=b=>c.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
if(blob(fs.readFileSync(prior))!=='6a5d2ec4bec0800662736ab51640a29bd59927d5')throw Error('prior_blob_mismatch');
const d=require(prior),V='IP020-v1',LIMIT=256;
const ok=(v,m)=>{if(!v)throw Error(m)},copy=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>d.digest(a)===d.digest(b);
const shape=(x,ks)=>ok(x&&Object.getPrototypeOf(x)===Object.prototype&&Object.keys(x).length===ks.length&&ks.every(k=>Object.hasOwn(x,k)),'shape');
const id=x=>ok(typeof x==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(x),'id');
const ref=x=>ok(typeof x==='string'&&x.length>0&&x.length<=160&&x.trim()===x,'source_ref');
const kinds=['invoice','delivery','payment','supplier_acceptance','buyer_approval','cash','funding','labor','consent'];
const adapters={access:d.access(d.loadPinned('access')),procurement:d.procurement(d.loadPinned('procurement'))};
function publicKey(p){const k=c.createPublicKey(p);ok(k.asymmetricKeyType==='ed25519','key_type');return k;}
function trustConfig(t){
 shape(t,['mode','host','policies','sources']);ok(t.mode==='SYNTHETIC','mode');id(t.host);
 ok(Array.isArray(t.policies)&&t.policies.length>0&&t.policies.length<=16,'policies');
 const policies=new Map(),roleKeys=new Set(),scopes=new Set();
 const fp=k=>publicKey(k).export({type:'spki',format:'der'}).toString('hex');
 for(const p of t.policies){shape(p,['mode','decisionId','scope','window','domain','keys']);ok(p.mode==='SYNTHETIC'&&Object.hasOwn(adapters,p.domain),'domain');for(const k of ['decisionId','scope','window'])id(p[k]);shape(p.keys,['planner','reviewer','recorder']);const keys=Object.values(p.keys).map(fp);ok(new Set(keys).size===3,'role_key_reuse');keys.forEach(k=>roleKeys.add(k));const scope=d.digest([p.domain,p.scope,p.window]);ok(!policies.has(p.decisionId)&&!scopes.has(scope),'duplicate_policy_scope');policies.set(p.decisionId,copy(p));scopes.add(scope);}
 shape(t.sources,kinds);const sources=new Map(),sourceKeys=new Set();
 for(const kind of kinds){const s=t.sources[kind];shape(s,['issuer','publicKey']);id(s.issuer);const k=fp(s.publicKey);ok(!roleKeys.has(k),'source_role_overlap');ok(!sourceKeys.has(k),'source_key_reuse');sourceKeys.add(k);sources.set(kind,{issuer:s.issuer,key:publicKey(s.publicKey)});}
 return {policies,sources,genesis:{count:0,head:d.digest({version:V,trust:t})}};
}
// One attestation per actual source claim; no baseline authenticity implied.
function claims(policy,event){
 if(event.kind!=='observe')return [];
 const o=event.body.outcome,out=[];const add=(kind,reference,content)=>{ref(reference);out.push({kind,reference,contentDigest:d.digest(content)});};
 if(policy.domain==='procurement'){
  add('supplier_acceptance',o.supplierAcceptanceRef,{cycleId:o.cycleId,quoteId:o.quoteId,requestIds:o.requestIds});
  ok(Array.isArray(o.outcomes),'outcomes');for(const x of o.outcomes){
   add('buyer_approval',x.buyerApprovalRef,{requestId:x.requestId,terms:x.terms,fulfilledKg:x.fulfilledKg});
   add('invoice',x.invoiceId,{requestId:x.requestId,ref:x.invoiceEvidenceRef,terms:x.terms,costs:x.costs});
   add('delivery',x.deliveryEvidenceRef,{requestId:x.requestId,terms:x.terms,fulfilledKg:x.fulfilledKg,qualityConfirmed:x.qualityConfirmed});
   if(x.paymentStatus==='paid')add('payment',x.paymentEvidenceRef,{invoiceId:x.invoiceId,costs:x.costs,status:x.paymentStatus});
  }
 }else{
  const x=o.actual;for(const [kind,fields] of Object.entries({delivery:['quantity','quality','timely'],cash:['userCash'],funding:['feeReceipts','otherFunding','providerCost'],labor:['paidMinutes','unpaidMinutes'],consent:['consent']})){
   const reference=x.refs[kind];if(reference===null)continue;
   const matches=o.evidence.filter(e=>e.id===reference&&e.kind===kind&&e.side==='actual'&&e.scope===policy.scope&&e.window===policy.window);
   ok(matches.length===1,'evidence_mapping');if(matches[0].status==='recorded')add(kind,reference,{evidence:matches[0],values:Object.fromEntries(fields.map(k=>[k,x[k]]))});
  }
 }
 return out;
}
function payloads(t,policy,event){return claims(policy,event).map(x=>({version:V,host:t.host,decisionId:policy.decisionId,observation:d.digest(event),issuer:t.sources[x.kind].issuer,...x}));}
function verifyClaims(t,conf,p,event,atts,owners){
 const expected=payloads(t,p,event);ok(Array.isArray(atts)&&atts.length===expected.length,'attestation_count');
 const map=new Map();for(const att of atts){shape(att,['version','host','decisionId','observation','issuer','kind','reference','contentDigest','signature']);const {signature,...unsigned}=att;ok(Object.hasOwn(t.sources,att.kind),'attestation_kind');const key=d.digest(unsigned);ok(!map.has(key),'duplicate_attestation');map.set(key,signature);}
 const keys=new Set();for(const e of expected){const sig=map.get(d.digest(e)),s=conf.sources.get(e.kind);ok(typeof sig==='string'&&/^[0-9a-f]{128}$/.test(sig)&&c.verify(null,Buffer.from(canonical(e)),s.key,Buffer.from(sig,'hex')),'attestation_signature');
  // Identity deliberately excludes scope, revision and claimed amount. Tombstones retained on dispute/revocation.
  const k=d.digest([e.issuer,e.kind,e.reference]);ok(!keys.has(k),'duplicate_claim_in_observation');keys.add(k);ok(!owners.has(k)||owners.get(k)===p.decisionId,'cross_decision_duplicate');owners.set(k,p.decisionId);
 }
}
// IP-019 signs sorted canonical JSON. For this fixed flat payload, sorting top-level keys is equivalent.
function canonical(x){return JSON.stringify(Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])));}
function attest(p,key){return {...p,signature:c.sign(null,Buffer.from(canonical(p)),key).toString('hex')};}
function replay(t,conf,rows){
 ok(rows.length<=LIMIT,'log_limit');const histories=new Map(),owners=new Map(),results=new Map();let cp=conf.genesis;
 for(const row of rows){shape(row,['seq','prev','body','head']);ok(row.seq===cp.count+1&&row.prev===cp.head,'log_chain');const {head,...unsigned}=row;ok(d.digest(unsigned)===head,'log_digest');shape(row.body,['event','attestations']);const {event,attestations}=row.body,p=conf.policies.get(event.decisionId);ok(p,'unknown_policy');const history=[...(histories.get(p.decisionId)||[]),event];const result=d.verify(p,history,{count:history.length,head:d.digest(event)},adapters[p.domain]);ok(result.status==='VERIFIED_SYNTHETIC_HISTORY','decision:'+result.reason);
  verifyClaims(t,conf,p,event,attestations,owners);histories.set(p.decisionId,history);results.set(p.decisionId,result);cp={count:row.seq,head};
 }
 return {checkpoint:cp,results,claims:owners.size};
}
function open(file,trust){
 const t=copy(trust),conf=trustConfig(t),db=new DatabaseSync(file);db.exec('PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; CREATE TABLE IF NOT EXISTS journal(seq INTEGER PRIMARY KEY, raw TEXT NOT NULL) STRICT;');
 const read=()=>db.prepare('SELECT seq,raw FROM journal ORDER BY seq LIMIT 257').all().map(x=>{const row=JSON.parse(x.raw);ok(row.seq===x.seq,'sql_seq');return row;});
 const insert=row=>db.prepare('INSERT INTO journal(seq,raw) VALUES(?,?)').run(row.seq,JSON.stringify(row));
 const atomic=f=>{db.exec('BEGIN IMMEDIATE');try{const r=f();db.exec('COMMIT');return r;}catch(e){db.exec('ROLLBACK');throw e;}};
 const verify=(rows,witness)=>{const r=replay(t,conf,rows);ok(eq(r.checkpoint,witness),'checkpoint_mismatch');return r;};
 function append(witness,event,attestations){return atomic(()=>{const rows=read();verify(rows,witness);const unsigned={seq:witness.count+1,prev:witness.head,body:{event,attestations}};const row={...unsigned,head:d.digest(unsigned)};ok(Buffer.byteLength(JSON.stringify(row))<=512000,'row_size');const r=replay(t,conf,[...rows,row]);insert(row);return r.checkpoint;});}
 function inspect(witness){const r=verify(read(),witness);return {checkpoint:r.checkpoint,claims:r.claims,results:Object.fromEntries(r.results),realBenefitStatus:'NOT_ESTABLISHED'};}
 function recoveryCandidate(old){const rows=read();ok(Number.isSafeInteger(old.count)&&old.count>=0&&old.count<=rows.length,'recovery_prefix');verify(rows.slice(0,old.count),old);const r=replay(t,conf,rows);return {status:'REQUIRES_HOST_REVIEW',old,current:r.checkpoint,suffix:rows.slice(old.count)};}
 function exportLog(witness){const rows=read();verify(rows,witness);return {version:V,trust:copy(t),rows,checkpoint:copy(witness)};}
 function restore(snapshot,witness){return atomic(()=>{ok(read().length===0,'restore_nonempty');shape(snapshot,['version','trust','rows','checkpoint']);ok(snapshot.version===V&&eq(snapshot.trust,t)&&eq(snapshot.checkpoint,witness),'restore_metadata');verify(snapshot.rows,witness);snapshot.rows.forEach(insert);return copy(witness);});}
 return {genesis:copy(conf.genesis),append,inspect,recoveryCandidate,exportLog,restore,close:()=>db.close()};
}
module.exports={open,payloads,attest};
