'use strict';
const a=require('node:assert/strict'),w=require('./workflow.cjs'),d=require('../IP-019/decision.cjs');
const tests=[],copy=x=>JSON.parse(JSON.stringify(x)),spec={extraActor:'H1',extraPaise:3000,unpaidActor:'H4',shortActor:'none'};
function check(name,fn){const s=w.makeSession();try{fn(s);tests.push(name);}finally{s.close();}}
function offer(s,q=[5,10,15,20]){return s.start(q)}
function ready(s){const v=offer(s);for(const l of v.plan.proposal.lines)s.choose(l.buyerId,'approve');s.supplierAccept();s.authorize();}
function reviewed(s,sp=spec){ready(s);s.observe(sp);return s.accept();}
check('default quotes and exact allocation',s=>{const p=offer(s).plan.proposal;a.equal(p.quoteId,'G1');a.equal(p.kg,50);a.equal(p.savingsPaise,18200);a.equal(p.lines.reduce((n,l)=>n+l.sharedPaise,0),10000);a.deepEqual(p.lines.map(l=>l.savingsPaise),[2300,3800,5300,6800]);});
check('zero quantity opts out before plan',s=>{const v=offer(s,[0,10,15,20]);a.ok(!v.plan.proposal.lines.some(l=>l.buyerId==='H1'));a.throws(()=>s.choose('H1','approve'),/choice/);});
check('one participant yields no offer',s=>{a.equal(offer(s,[0,0,0,20]).state,'NO_OFFER');a.throws(()=>s.authorize(),/approval_required/);});
check('quantity outside bound rejected',s=>{a.throws(()=>offer(s,[51,10,15,20]),/quantities/);a.equal(s.view().state,'DRAFT');});
check('supplier cannot accept before all buyers',s=>{offer(s);s.choose('H1','approve');a.throws(()=>s.supplierAccept(),/approval_required/);});
check('no reviewer authorization before supplier acceptance',s=>{const v=offer(s);for(const l of v.plan.proposal.lines)s.choose(l.buyerId,'approve');a.throws(()=>s.authorize(),/approval_required/);});
check('decline cancels and prevents order simulation',s=>{offer(s);s.choose('H1','approve');a.equal(s.choose('H2','decline').state,'DECLINED');a.throws(()=>s.authorize(),/approval_required/);a.throws(()=>s.observe(spec),/state/);a.equal(s.view().assessment,null);});
check('duplicate choice rejected',s=>{offer(s);s.choose('H1','approve');a.throws(()=>s.choose('H1','approve'),/choice/);});
check('withdrawal before delivery prevents outcome',s=>{ready(s);a.equal(s.withdraw('H2').state,'WITHDRAWN');a.throws(()=>s.observe(spec),/state/);a.equal(w.verifyPacket(s.packet(),s.independentTrust()).results['demo-021'].state,'REVOKED');});
check('no comparison until reviewed',s=>{ready(s);a.equal(s.observe(spec).assessment,null);a.equal(s.view().state,'OBSERVED');});
check('recorded total, individual loss, unpaid invoice and break-even',s=>{const v=reviewed(s);a.equal(v.assessment.actualPaise,288800);a.equal(v.assessment.observedVsBaselinePaise,15200);a.deepEqual(v.adverse,[{requestId:'R1',differencePaise:-700}]);a.equal(v.budget.breakEvenMinutesAt120,76);a.equal(v.budget.unpaidInvoices,1);a.equal(v.assessment.allMarkedPaid,false);a.equal(v.realBenefitStatus,'NOT_ESTABLISHED');a.equal(Object.values(v.counters).reduce((n,x)=>n+x,0),9);});
check('short delivery abstains instead of crediting savings',s=>{const v=reviewed(s,{...spec,shortActor:'H2'});a.equal(v.assessment.status,'ABSTAIN');a.equal(v.budget,null);});
check('dispute suppresses comparison',s=>{reviewed(s);const v=s.dispute('H1');a.equal(v.assessment,null);a.equal(v.state,'DISPUTED');a.equal(w.verifyPacket(s.packet(),s.independentTrust()).results['demo-021'].state,'DISPUTED');});
check('correction preserves original history and requires review',s=>{reviewed(s);const before=s.packet();s.dispute('H1');a.equal(s.observe({...spec,extraPaise:0},true).assessment,null);const v=s.accept();a.equal(v.assessment.observedVsBaselinePaise,18200);a.equal(v.adverse.length,0);a.deepEqual(s.packet().snapshot.rows.slice(0,4),before.snapshot.rows);a.equal(v.checkpointCount,7);});
check('export restores economic result and checks participant proofs',s=>{const v=reviewed(s),r=w.verifyPacket(s.packet(),s.independentTrust());a.deepEqual(r.results['demo-021'].result,v.assessment);a.equal(r.claims,16);});
check('removed partial participant approval detected',s=>{offer(s);s.choose('H1','approve');const p=s.packet();delete p.choices.H1;a.throws(()=>w.verifyPacket(p,s.independentTrust()),/participant_checkpoint/);});
check('forged participant signature detected even with refreshed packet digest',s=>{reviewed(s);const p=s.packet(),pin=s.independentTrust();p.choices.H1.signature='0'.repeat(128);pin.participantDigest=d.digest({choices:p.choices,supplier:p.supplier,actions:p.actions});a.throws(()=>w.verifyPacket(p,pin),/participant_signature/);});
check('stale export cannot restore current witness',s=>{reviewed(s);const p=s.packet();s.dispute('H1');a.throws(()=>w.verifyPacket(p,s.independentTrust()));});
check('modified stored record rejected',s=>{reviewed(s);const p=s.packet();p.snapshot.rows[2].body.event.body.outcome.outcomes[0].costs.item=1;a.throws(()=>w.verifyPacket(p,s.independentTrust()),/log_digest/);});
check('signed participant challenge cannot be removed',s=>{reviewed(s);s.dispute('H1');const p=s.packet();p.actions=[];a.throws(()=>w.verifyPacket(p,s.independentTrust()),/participant_checkpoint/);});
check('export contains no private key',s=>{reviewed(s);a.ok(!JSON.stringify(s.packet()).includes('PRIVATE KEY'));});
console.log(JSON.stringify({node:process.version,passed:tests.length,tests,anchor:{households:4,kg:50,baselinePaise:304000,quotedPaise:285800,projectedDifferencePaise:18200,recordedPaise:288800,recordedDifferencePaise:15200,householdLossPaise:-700,unpaidInvoices:1,extraMinutesAt120RupeesPerHour:76,screenActions:9,ledgerEvents:4},realBenefitStatus:'NOT_ESTABLISHED'},null,2));
