'use strict';
// IP-019: synthetic-only decision history. The host, not the ledger, supplies trust.
const c=require('node:crypto');
const fs=require('node:fs');
const path=require('node:path');
const V='IP019-v1', ZERO='0'.repeat(64);
const roles={propose:'planner',revise:'planner',approve:'reviewer',observe:'recorder',accept:'reviewer',dispute:'reviewer',revoke:'reviewer'};
const requireThat=(ok,msg)=>{if(!ok)throw Error(msg)};
const shape=(x,ks)=>requireThat(x&&Object.getPrototypeOf(x)===Object.prototype&&Object.keys(x).length===ks.length&&ks.every(k=>Object.hasOwn(x,k)),'shape');
const id=x=>requireThat(typeof x==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(x),'id');
const hex=x=>requireThat(typeof x==='string'&&/^[0-9a-f]{64}$/.test(x),'digest');
function canonical(x,depth=0){
 requireThat(depth<=24,'depth');
 if(x===null||typeof x==='boolean'||typeof x==='string')return JSON.stringify(x);
 if(typeof x==='number'){requireThat(Number.isSafeInteger(x),'integer');return JSON.stringify(x)}
 if(Array.isArray(x)){requireThat(x.length<=256&&Object.keys(x).length===x.length&&Object.keys(x).every((k,i)=>k===String(i)),'array');return '['+x.map(v=>canonical(v,depth+1)).join(',')+']'}
 requireThat(x&&Object.getPrototypeOf(x)===Object.prototype,'object');
 return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k],depth+1)).join(',')+'}';
}
const digest=x=>c.createHash('sha256').update(canonical(x)).digest('hex');
const equal=(a,b)=>digest(a)===digest(b);
const clone=x=>JSON.parse(canonical(x));
function sign(fields,key){const payload=clone(fields);return {...payload,signature:c.sign(null,Buffer.from(canonical(payload)),key).toString('hex')}}
function verify(policy,events,checkpoint,adapter){
 try{
  shape(policy,['mode','decisionId','scope','window','domain','keys']);requireThat(policy.mode==='SYNTHETIC'&&policy.domain===adapter.domain,'mode_or_domain');
  for(const k of ['decisionId','scope','window','domain'])id(policy[k]);shape(policy.keys,['planner','reviewer','recorder']);
  const keys=Object.fromEntries(Object.entries(policy.keys).map(([r,p])=>[r,c.createPublicKey(p)]));
  const fingerprints=Object.values(keys).map(k=>{requireThat(k.asymmetricKeyType==='ed25519','key_type');return k.export({type:'spki',format:'der'}).toString('hex')});
  requireThat(new Set(fingerprints).size===3,'role_key_reuse');
  shape(checkpoint,['count','head']);hex(checkpoint.head);requireThat(Array.isArray(events)&&events.length>0&&events.length<=64&&checkpoint.count===events.length,'checkpoint_count');
  let head=ZERO,state='EMPTY',proposal,proposalId,approvalId,observation,observationId,baseline,everObserved=false;
  for(const [i,raw] of events.entries()){
   const e=clone(raw);requireThat(Buffer.byteLength(canonical(e))<=256000,'event_size');
   shape(e,['version','decisionId','scope','window','domain','seq','prev','kind','body','signature']);
   const {signature,...unsigned}=e;
   requireThat(e.version===V&&['decisionId','scope','window','domain'].every(k=>e[k]===policy[k]),'scope');
   requireThat(e.seq===i+1&&e.prev===head,'chain');requireThat(Object.hasOwn(roles,e.kind),'kind');
   requireThat(typeof signature==='string'&&/^[0-9a-f]{128}$/.test(signature)&&c.verify(null,Buffer.from(canonical(unsigned)),keys[roles[e.kind]],Buffer.from(signature,'hex')),'signature');
   const next=digest(e),b=e.body;
   if(e.kind==='propose'||e.kind==='revise'){
    shape(b,['supersedes','proposal']);requireThat(e.kind==='propose'?state==='EMPTY'&&b.supersedes===null:!everObserved&&['PROPOSED','APPROVED'].includes(state)&&b.supersedes===proposalId,'proposal_transition');
    const frozen=adapter.baseline(b.proposal,policy);if(baseline!==undefined)requireThat(equal(frozen,baseline),'baseline_changed');else baseline=clone(frozen);
    proposal=clone(b.proposal);proposalId=next;approvalId=undefined;state='PROPOSED';
   }else if(e.kind==='approve'){
    shape(b,['proposal']);requireThat(state==='PROPOSED'&&b.proposal===proposalId,'approval_transition');approvalId=next;state='APPROVED';
   }else if(e.kind==='observe'){
    shape(b,['proposal','approval','supersedes','outcome']);requireThat(['APPROVED','DISPUTED'].includes(state)&&b.proposal===proposalId&&b.approval===approvalId&&b.supersedes===(state==='DISPUTED'?observationId:null),'observation_transition');
    observation=clone(b.outcome);observationId=next;everObserved=true;state='OBSERVED';
   }else if(e.kind==='accept'||e.kind==='dispute'){
    shape(b,e.kind==='accept'?['observation']:['observation','reason']);requireThat(b.observation===observationId&&(e.kind==='accept'?state==='OBSERVED':['OBSERVED','ACCEPTED'].includes(state)),'review_transition');
    if(e.kind==='dispute')requireThat(typeof b.reason==='string'&&b.reason.trim().length>0&&b.reason.length<=500,'reason');
    state=e.kind==='accept'?'ACCEPTED':'DISPUTED';
   }else{
    shape(b,['proposal','reason']);requireThat(state!=='EMPTY'&&state!=='REVOKED'&&b.proposal===proposalId&&typeof b.reason==='string'&&b.reason.trim().length>0&&b.reason.length<=500,'revocation_transition');state='REVOKED';
   }
   head=next;
  }
  requireThat(head===checkpoint.head,'checkpoint_head');
  const result=state==='ACCEPTED'?adapter.evaluate(clone(proposal),clone(observation),policy):null;
  return {status:'VERIFIED_SYNTHETIC_HISTORY',state,head,count:events.length,result,realBenefitStatus:'NOT_ESTABLISHED'};
 }catch(e){return {status:'REJECTED',reason:String(e.message),result:null,realBenefitStatus:'NOT_ESTABLISHED'}}
}
const blob=bytes=>c.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
function loadPinned(domain){
 const pins={access:['IP-012','c1c52887a0170ff02916caae2be42c5a06d2633d'],procurement:['IP-006','22d0963ed18c04cde22cd8b3ada4a9f8829f64e6']};
 requireThat(Object.hasOwn(pins,domain),'domain');const [dir,pin]=pins[domain],file=path.join(__dirname,'..',dir,'engine.cjs');
 requireThat(blob(fs.readFileSync(file))===pin,'engine_blob_mismatch');return require(file);
}
function access(engine){return {domain:'access',baseline(p,policy){
 shape(p,['mode','scope','window','unit','required','baseline','evidence','action']);requireThat(p.mode==='SYNTHETIC'&&p.scope===policy.scope&&p.window===policy.window,'access_scope');
 requireThat(Array.isArray(p.evidence)&&p.evidence.every(e=>e.side==='baseline'),'baseline_evidence');
 shape(p.action,['description','maxUserCashPaise']);requireThat(typeof p.action.description==='string'&&p.action.description.trim().length>0&&p.action.description.length<=500&&Number.isSafeInteger(p.action.maxUserCashPaise)&&p.action.maxUserCashPaise>=0,'action');
 const {action,...frozen}=p;return frozen;
 },evaluate(p,o){shape(o,['actual','evidence']);requireThat(Array.isArray(o.evidence)&&o.evidence.every(e=>e.side==='actual'),'actual_evidence');const {action,...input}=p;const assessment=engine.assess({...input,actual:o.actual,evidence:[...p.evidence,...o.evidence]});const cash=assessment.actual?.userCash;return {assessment,authorizedAction:action,authorizedCashCapExceeded:Number.isSafeInteger(cash)?cash>action.maxUserCashPaise:null}}}}
function procurement(engine){return {domain:'procurement',baseline(p,policy){
 shape(p,['input','plan']);requireThat(p.input.mode==='SYNTHETIC'&&p.input.cycleId===policy.scope&&p.input.terms.deliveryDay.replaceAll('-','')===policy.window,'procurement_scope');
 const plan=engine.plan(p.input);requireThat(plan.status==='PROPOSAL_ONLY'&&equal(plan,p.plan),'plan_mismatch');
 const {groupQuotes,...baseline}=p.input;return baseline;
 },evaluate(p,o){return engine.reconcile(p.input,o)}}}
module.exports={V,ZERO,digest,sign,verify,access,procurement,loadPinned};
