'use strict';
const a=require('node:assert/strict'),c=require('node:crypto'),d=require('./decision.cjs');
const accessEngine=d.loadPinned('access'),procEngine=d.loadPinned('procurement');
const roles=['planner','reviewer','recorder'];const keys=Object.fromEntries(roles.map(r=>[r,c.generateKeyPairSync('ed25519')]));
const pub=Object.fromEntries(roles.map(r=>[r,keys[r].publicKey.export({type:'spki',format:'pem'})]));
const cp=es=>({count:es.length,head:d.digest(es.at(-1))}),copy=x=>JSON.parse(JSON.stringify(x));
const tests=[];function check(name,fn){fn();tests.push(name)}
function setup(domain){
 let proposal,outcome,policy;const adapter=domain==='access'?d.access(accessEngine):d.procurement(procEngine);
 if(domain==='access'){
  const {actual,evidence,...p}=accessEngine.fixture();proposal={...p,evidence:evidence.filter(e=>e.side==='baseline'),action:{description:'Fictional shared service',maxUserCashPaise:5000000}};outcome={actual,evidence:evidence.filter(e=>e.side==='actual')};
  policy={mode:'SYNTHETIC',decisionId:'access-1',scope:p.scope,window:p.window,domain,keys:pub};
 }else{
  const {input,record}=require('../IP-006/fixture.cjs')();proposal={input,plan:procEngine.plan(input)};outcome=record;
  policy={mode:'SYNTHETIC',decisionId:'proc-1',scope:input.cycleId,window:input.terms.deliveryDay.replaceAll('-',''),domain,keys:pub};
 }
 const events=[];const add=(kind,body,role)=>{const {decisionId,scope,window,domain}=policy;events.push(d.sign({version:d.V,decisionId,scope,window,domain,seq:events.length+1,prev:events.length?d.digest(events.at(-1)):d.ZERO,kind,body},keys[role].privateKey));return d.digest(events.at(-1))};
 const start=(p=proposal)=>add('propose',{supersedes:null,proposal:p},'planner');
 const approve=p=>add('approve',{proposal:p},'reviewer');
 const observe=(p,ap,o=outcome,supersedes=null)=>add('observe',{proposal:p,approval:ap,supersedes,outcome:o},'recorder');
 const accept=o=>add('accept',{observation:o},'reviewer');
 const full=(o=outcome)=>{const p=start(),ap=approve(p),ob=observe(p,ap,o);accept(ob);return {p,ap,ob}};
 const run=(es=events,anchor=cp(es),pol=policy)=>d.verify(pol,es,anchor,adapter);
 return {proposal,outcome,policy,events,add,start,approve,observe,accept,full,run};
}
const reject=(r,reason)=>{a.equal(r.status,'REJECTED');a.equal(r.reason,reason);a.equal(r.result,null)};
const verified=(r,state)=>{a.equal(r.status,'VERIFIED_SYNTHETIC_HISTORY');a.equal(r.state,state);a.equal(r.realBenefitStatus,'NOT_ESTABLISHED');return r.result};
let baselineProc,mutatedProc,accessReport,correctedCash;
check('native procurement reference and original mutation',()=>{const s=setup('procurement');baselineProc=procEngine.reconcile(s.proposal.input,s.outcome).observedVsBaselinePaise;const bad=copy(s.proposal.input);bad.requests[0].baseline.unitPaise+=1000;mutatedProc=procEngine.reconcile(bad,s.outcome).observedVsBaselinePaise;a.equal(baselineProc,180000);a.equal(mutatedProc,280000)});
check('signed procurement matches unchanged reference',()=>{const s=setup('procurement');s.full();const r=verified(s.run(),'ACCEPTED');a.deepEqual(r,procEngine.reconcile(s.proposal.input,s.outcome));a.equal(r.allMarkedPaid,false)});
check('signed access matches unchanged reference and preserves harm',()=>{const s=setup('access');s.full();const r=verified(s.run(),'ACCEPTED');accessReport=r.assessment;a.deepEqual(r.assessment,accessEngine.assess(accessEngine.fixture()));a.equal(r.assessment.cashDifferencePaise,5000000);a.equal(r.assessment.providerCostDifferencePaise,2000000);a.equal(r.assessment.unpaidMinutesChange,300);a.equal(r.authorizedCashCapExceeded,false)});
check('unsigned baseline mutation rejected',()=>{const s=setup('procurement');s.full();const es=copy(s.events);es[0].body.proposal.input.requests[0].baseline.unitPaise+=1000;reject(s.run(es,cp(s.events)),'signature')});
check('signed changed procurement baseline rejected',()=>{const s=setup('procurement');const p=s.start();s.approve(p);const bad=copy(s.proposal);bad.input.requests[0].baseline.unitPaise+=1000;bad.plan=procEngine.plan(bad.input);s.add('revise',{supersedes:p,proposal:bad},'planner');reject(s.run(),'baseline_changed')});
check('signed changed access baseline rejected',()=>{const s=setup('access');const p=s.start();const bad=copy(s.proposal);bad.baseline.userCash+=100;s.add('revise',{supersedes:p,proposal:bad},'planner');reject(s.run(),'baseline_changed')});
check('inconsistent signed procurement plan rejected',()=>{const s=setup('procurement');const bad=copy(s.proposal);bad.plan.proposal.savingsPaise+=100;s.start(bad);reject(s.run(),'plan_mismatch')});
check('unapproved history has no result',()=>{const s=setup('access');s.start();a.equal(verified(s.run(),'PROPOSED'),null)});
check('unaccepted observation has no result',()=>{const s=setup('access');const p=s.start();s.observe(p,s.approve(p));a.equal(verified(s.run(),'OBSERVED'),null)});
check('wrong approval key rejected',()=>{const s=setup('access');const p=s.start();s.add('approve',{proposal:p},'planner');reject(s.run(),'signature')});
check('same authority key rejected',()=>{const s=setup('access');s.full();reject(s.run(s.events,cp(s.events),{...s.policy,keys:{...pub,reviewer:pub.planner}}),'role_key_reuse')});
check('wrong decision scope rejected',()=>{const s=setup('access');s.full();reject(s.run(s.events,cp(s.events),{...s.policy,decisionId:'different'}),'scope')});
check('wrong window rejected',()=>{const s=setup('access');s.full();reject(s.run(s.events,cp(s.events),{...s.policy,window:'different'}),'scope')});
check('real mode rejected',()=>{const s=setup('access');s.full();reject(s.run(s.events,cp(s.events),{...s.policy,mode:'REAL'}),'mode_or_domain')});
check('truncated history rejected against host checkpoint',()=>{const s=setup('access');s.full();reject(s.run(s.events.slice(0,-1),cp(s.events)),'checkpoint_count')});
check('wrong checkpoint digest rejected',()=>{const s=setup('access');s.full();reject(s.run(s.events,{count:4,head:d.ZERO}),'checkpoint_head')});
check('reordered history rejected',()=>{const s=setup('access');s.full();const es=copy(s.events);[es[1],es[2]]=[es[2],es[1]];reject(s.run(es,cp(s.events)),'chain')});
check('unsigned outcome amount mutation rejected',()=>{const s=setup('access');s.full();const es=copy(s.events);es[2].body.outcome.actual.userCash=1;reject(s.run(es,cp(s.events)),'signature')});
check('revised proposal requires new approval',()=>{const s=setup('access');const p=s.start(),ap=s.approve(p),r=copy(s.proposal);r.action.maxUserCashPaise=5100000;const p2=s.add('revise',{supersedes:p,proposal:r},'planner');s.observe(p2,ap);reject(s.run(),'observation_transition')});
check('legitimate revision and fresh approval',()=>{const s=setup('access');const p=s.start();s.approve(p);const r=copy(s.proposal);r.action.maxUserCashPaise=5100000;const p2=s.add('revise',{supersedes:p,proposal:r},'planner');const ob=s.observe(p2,s.approve(p2));s.accept(ob);a.equal(verified(s.run(),'ACCEPTED').authorizedAction.maxUserCashPaise,5100000)});
check('dispute withdraws current comparison',()=>{const s=setup('access');const {ob}=s.full();s.add('dispute',{observation:ob,reason:'Fictional receipt error'},'reviewer');a.equal(verified(s.run(),'DISPUTED'),null)});
check('corrected outcome retains old signed history',()=>{const s=setup('access');const {p,ap,ob}=s.full(),old=cp(s.events);s.add('dispute',{observation:ob,reason:'Fictional receipt error'},'reviewer');const o=copy(s.outcome);o.actual.userCash+=100000;o.actual.feeReceipts+=100000;const ob2=s.observe(p,ap,o,ob);s.accept(ob2);const r=verified(s.run(),'ACCEPTED');correctedCash=r.assessment.cashDifferencePaise;a.equal(correctedCash,4900000);a.equal(r.authorizedCashCapExceeded,true);a.deepEqual(cp(s.events.slice(0,4)),old);reject(s.run(s.events.slice(0,4),cp(s.events)),'checkpoint_count')});
check('unreviewed correction has no result',()=>{const s=setup('access');const {p,ap,ob}=s.full();s.add('dispute',{observation:ob,reason:'Fictional correction'},'reviewer');s.observe(p,ap,s.outcome,ob);a.equal(verified(s.run(),'OBSERVED'),null)});
check('duplicate observation rejected',()=>{const s=setup('access');const {p,ap}=s.full();s.observe(p,ap);reject(s.run(),'observation_transition')});
check('post-observation proposal revision rejected',()=>{const s=setup('access');const {p}=s.full();s.add('revise',{supersedes:p,proposal:s.proposal},'planner');reject(s.run(),'proposal_transition')});
check('revocation suppresses comparison',()=>{const s=setup('access');const {p}=s.full();s.add('revoke',{proposal:p,reason:'Fictional withdrawal'},'reviewer');a.equal(verified(s.run(),'REVOKED'),null)});
check('missing evidence retains abstention',()=>{const s=setup('access');s.outcome.evidence.find(e=>e.kind==='cash').status='missing';s.full();const r=verified(s.run(),'ACCEPTED').assessment;a.equal(r.status,'ABSTAIN_CASH_EVIDENCE');a.equal(r.cashDifferencePaise,null)});
check('duplicate evidence retains invalid input',()=>{const s=setup('access');s.outcome.evidence[0].id=s.proposal.evidence[0].id;s.full();a.equal(verified(s.run(),'ACCEPTED').assessment.status,'INVALID_INPUT')});
check('consent missing retains abstention',()=>{const s=setup('access');s.outcome.actual.consent=false;s.full();a.equal(verified(s.run(),'ACCEPTED').assessment.status,'ABSTAIN_CONSENT')});
check('duplicate invoice retains abstention',()=>{const s=setup('procurement');s.outcome.outcomes[1].invoiceId=s.outcome.outcomes[0].invoiceId;s.full();a.equal(verified(s.run(),'ACCEPTED').status,'ABSTAIN')});
check('explicit limit: signed fictional references are not authentic evidence',()=>{const s=setup('procurement');s.outcome.supplierAcceptanceRef='unverified';s.outcome.outcomes[0].buyerApprovalRef='unverified';s.full();const r=verified(s.run(),'ACCEPTED');a.equal(r.status,'COMPARABLE_RECORDED_COSTS');a.equal(r.synthetic,true)});
console.log(JSON.stringify({node:process.version,passed:tests.length,tests,procurement:{originalPaise:baselineProc,legacyMutatedPaise:mutatedProc,boundPaise:baselineProc,allMarkedPaid:false},access:{cashDifferencePaise:accessReport.cashDifferencePaise,providerCostDifferencePaise:accessReport.providerCostDifferencePaise,unpaidMinutesChange:accessReport.unpaidMinutesChange,adverse:accessReport.adverse,correctedCashDifferencePaise:correctedCash},realBenefitStatus:'NOT_ESTABLISHED'},null,2));
