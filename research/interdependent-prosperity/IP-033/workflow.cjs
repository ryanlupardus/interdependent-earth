'use strict';
// Synthetic only. IP-021 remains unchanged; this wrapper gates its actions.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const ok=(v,m)=>{if(!v)throw Error(m)},copy=x=>JSON.parse(JSON.stringify(x));
const pins={
 'IP-006/engine.cjs':'22d0963ed18c04cde22cd8b3ada4a9f8829f64e6',
 'IP-012/engine.cjs':'c1c52887a0170ff02916caae2be42c5a06d2633d',
 'IP-019/decision.cjs':'6a5d2ec4bec0800662736ab51640a29bd59927d5',
 'IP-020/store.cjs':'ad557369861a2e51359a0f108c28ea75157f133a',
 'IP-021/workflow.cjs':'e176435ce67f123f4dd6f550a96fdd4451457961',
 'IP-021/app.cjs':'50f25f49dbc04da2d20c1b348ec0609088b718b0',
 'IP-023/gate.cjs':'b25e8fc18fdd509b2e57331c9a4715d841d9bc8b'};
for(const [name,pin] of Object.entries(pins)){const b=fs.readFileSync(path.join(__dirname,'..',name));ok(crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')===pin,'source_pin:'+name);}
const w=require('../IP-021/workflow.cjs'),d=require('../IP-019/decision.cjs'),g=require('../IP-023/gate.cjs'),engine=d.loadPinned('procurement');
const V='IP033-v1',DAY=86400000;
const policy={mode:'SYNTHETIC',start:'2026-11-16T00:00:00Z',weeks:8,minEligible:4,paidRate:12000,unpaidRate:12000,stressFixedPaise:3000,stressPerKgPaise:50};
const policyPin=g.digest(policy);
const shift=(iso,days)=>new Date(Date.parse(iso)+days*DAY).toISOString().replace('.000Z','Z');
const extra=(platform=0)=>({cash:{transport:0,handling:0,packaging:0,storage:0,waste:0,finance:0,platform,review:0},paidMinutes:0,unpaidMinutes:0});
function translate(input,plan,week){
 ok(input.mode==='SYNTHETIC'&&plan.status==='PROPOSAL_ONLY'&&d.digest(engine.plan(input))===d.digest(plan),'plan_mismatch');
 const p=plan.proposal,days=(week-8)*7,observed=shift(input.asOf,days),t=input.terms;
 const terms={item:t.item,grade:t.grade,pack:'fictional loose kg',deliveryPoint:t.deliveryPoint,deliveryAt:shift(t.deliveryDay+'T00:00:00Z',days),payment:t.paymentTerms,returns:t.returnTerms,currency:'INR',unit:t.unit};
 // Do not silently drop opted-in households excluded by the single-cycle optimizer.
 ok(input.requests.filter(r=>r.optIn).length===p.lines.length&&input.requests.filter(r=>r.optIn).every(r=>p.lines.some(l=>l.requestId===r.id)),'partial_group');
 const excluded=[];
 function q(raw,buyer,kg){
  ok(d.digest(raw.terms)===d.digest(t),'quote_terms');
  ok(['storage','coordination','time','replacement','credits'].every(k=>raw.extra[k]===0),'unmapped_quote_cost');
  return {id:'W'+week+'-'+raw.id,evidence:'E'+week+'-'+raw.evidenceRef,supplier:raw.supplierId,scope:'W'+week,buyer,kg,minKg:raw.minKg,maxKg:raw.maxKg,issued:shift(raw.issuedAt,days),expires:shift(raw.validUntil,days),terms:copy(terms),unitPaise:raw.unitPaise,charges:{tax:raw.extra.tax,delivery:raw.extra.freight,loading:raw.extra.handling,packaging:0},firm:raw.firm,verification:'SYNTHETIC_CHECKED'};
 }
 const buyers=p.lines.map(l=>{const r=input.requests.find(x=>x.id===l.requestId);return {id:l.buyerId,kg:l.kg,ordinary:q(r.baseline,l.buyerId,l.kg),ordinaryExtra:extra(),pooledExtra:extra(r.groupExtraPaise)};});
 const offers=[];for(const raw of input.groupQuotes){if(p.kg<raw.minKg||p.kg>raw.maxKg){excluded.push({id:raw.id,reason:'quantity_outside_quote_capacity'});continue;}offers.push(q(raw,'GROUP',p.kg));}
 return {cycle:{week,state:'QUOTED',reason:null,observed,terms,buyers,offers,shared:extra(),safeguards:{entitlementsUnaffected:true,supplierViabilityChecked:true,voluntary:true,noDisputedEvidence:true}},excluded};
}
function qualification(first){
 ok(first?.kind==='propose','proposal_missing');const {input,plan}=first.body.proposal;
 const base={version:V,proposal:d.digest(first),inputDigest:d.digest(input),policyDigest:policyPin,history:'FICTIONAL_TEST_PANEL_NOT_OBSERVATIONS'};
 try{
  const cycles=[];for(let i=1;i<=7;i++){if(i<=3){const f=w.fixture();cycles.push(translate(f,engine.plan(f),i).cycle);}else cycles.push({week:i,state:'NO_OFFER',reason:'Invented no-offer test record',observed:shift(input.asOf,(i-8)*7),terms:null,buyers:[],offers:[],shared:null,safeguards:null});}
  const target=translate(input,plan,8);cycles.push(target.cycle);const panel={policy:copy(policy),cycles},pin=g.digest(panel),result=g.gate(panel,policyPin,pin),r=result.rows?.[7],p=plan.proposal;
  const same=!!r&&r.selected==='W8-'+p.quoteId&&r.kg===p.kg&&r.lines?.length===p.lines.length&&p.lines.every(l=>r.lines.some(x=>x.id===l.buyerId&&x.kg===l.kg&&x.ordinary===l.baselinePaise&&x.pooled===l.groupPaise&&x.baseDifference===l.savingsPaise));
  const pass=result.status==='SYNTHETIC_SCREEN_PASS'&&r?.status==='COMPARABLE_PASS'&&same;
  return {...base,status:pass?'QUALIFIED_SYNTHETIC':'BLOCKED',reason:pass?null:result.status!=='SYNTHETIC_SCREEN_PASS'?(r?.reason||r?.status||result.reason||result.status):'proposal_cost_or_membership_mismatch',panel,panelDigest:pin,result,excluded:target.excluded,same};
 }catch(e){return {...base,status:'BLOCKED',reason:String(e.message),panel:null,panelDigest:null,result:null,excluded:[],same:false};}
}
function outcome(v){
 if(v.state!=='REVIEWED')return {status:'NOT_REVIEWED',realBenefitStatus:'NOT_ESTABLISHED'};
 const a=v.assessment;if(a?.status!=='COMPARABLE_RECORDED_COSTS')return {status:'ABSTAIN_NONCOMPARABLE',reason:a?.reason||'unknown',realBenefitStatus:'NOT_ESTABLISHED'};
 // Actual labor was not observed, invoice statuses are not cash flow.
 return {status:v.adverse.length?'ADVERSE_INDIVIDUAL_LOSS':!a.allMarkedPaid?'UNPAID_INVOICE':a.observedVsBaselinePaise<=0?'NO_POSITIVE_RECORDED_DIFFERENCE':'POSITIVE_RECORDED_DIFFERENCE_ONLY',groupDifferencePaise:a.observedVsBaselinePaise,individualLosses:copy(v.adverse),allMarkedPaid:a.allMarkedPaid,actualFullCostQualified:false,realBenefitStatus:'NOT_ESTABLISHED'};
}
function makeSession(){const s=w.makeSession();let proof=null;
 const requirePass=()=>ok(proof?.status==='QUALIFIED_SYNTHETIC','qualification_required');
 function view(){const v=s.view();if(v.state==='OFFER'&&proof?.status!=='QUALIFIED_SYNTHETIC')v.state='QUALIFICATION_BLOCKED';return {...v,qualification:proof?copy(proof):null,outcomeGate:outcome(v),actionAuthority:'NONE_SYNTHETIC_ONLY'};}
 const action=(name,...args)=>{requirePass();s[name](...args);return view()};
 return {start(q){s.start(q);const first=s.packet().snapshot.rows[0]?.body.event;if(first)proof=qualification(first);return view();},choose:(...x)=>action('choose',...x),supplierAccept:()=>action('supplierAccept'),authorize:()=>action('authorize'),withdraw:(...x)=>action('withdraw',...x),observe:(...x)=>action('observe',...x),accept:()=>action('accept'),dispute:(...x)=>action('dispute',...x),view,packet:()=>({version:V,workflow:s.packet(),qualification:copy(proof)}),independentTrust:()=>({version:V,workflow:s.independentTrust(),qualificationDigest:d.digest(proof)}),close:()=>s.close()};
}
function verifyPacket(packet,pin){
 ok(packet.version===V&&pin.version===V,'version');ok(d.digest(packet.qualification)===pin.qualificationDigest,'qualification_checkpoint');
 const verified=w.verifyPacket(packet.workflow,pin.workflow),events=packet.workflow.snapshot.rows.map(r=>r.body.event);
 if(!events.length){ok(packet.qualification===null,'empty_qualification');return {status:'EMPTY_HISTORY_ONLY',realBenefitStatus:'NOT_ESTABLISHED'};}
 const expected=qualification(events[0]);ok(d.digest(expected)===d.digest(packet.qualification),'qualification_recompute');
 if(expected.status!=='QUALIFIED_SYNTHETIC')ok(events.length===1&&!Object.keys(packet.workflow.choices).length&&!packet.workflow.supplier&&!packet.workflow.actions.length,'blocked_actions');
 return {status:'VERIFIED_SYNTHETIC_PACKET',qualification:expected.status,ledger:verified,realBenefitStatus:'NOT_ESTABLISHED'};
}
module.exports={makeSession,verifyPacket,qualification};
