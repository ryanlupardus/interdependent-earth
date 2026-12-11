'use strict';
const a=require('node:assert/strict'),c=require('node:crypto'),m=require('./accounting.cjs'),w=require('../IP-033/workflow.cjs'),d=require('../IP-019/decision.cjs'),g=require('../IP-023/gate.cjs');
const checks=[],copy=x=>JSON.parse(JSON.stringify(x)),q=[5,10,15,20],bad={extraActor:'H1',extraPaise:3000,unpaidActor:'H4',shortActor:'none'},good={extraActor:'none',extraPaise:0,unpaidActor:'none',shortActor:'none'};
const check=(n,fn)=>{fn();checks.push(n)};
const key=c.generateKeyPairSync('ed25519'),pub=key.publicKey.export({type:'spki',format:'pem'}),pin=r=>({version:m.V,publicKey:pub,receiptDigest:d.digest(r)});
function fixture(anchor){return {version:m.V,mode:'SYNTHETIC',scope:anchor.scope,nonoverlap:true,parents:[{issuer:'demo-freight',invoiceId:'parent1',evidence:'parent-evidence',amountPaise:10000,scope:anchor.scope.observation}],lines:anchor.reconciled.lines.map((r,i)=>({id:r.requestId,invoicePaidPaise:r.paymentStatus==='paid'?r.actualPaise:r.actualPaise/2,invoicePaymentEvidence:'invoice-payment-'+i,paidMinutes:i===1?10:0,wageIncurredPaise:i===1?2000:0,wagePaidPaise:i===1?1000:0,laborEvidence:'labor-'+i,wagePaymentEvidence:'wage-payment-'+i,unpaidMinutes:[10,15,5,0][i],unpaidEvidence:'unpaid-'+i,capPaise:[0,0,2000,3000][i],capEvidence:'cap-'+i}))};}
function ready(s){const v=s.start(q);for(const l of v.plan.proposal.lines)s.choose(l.buyerId,'approve');s.supplierAccept();s.authorize()}
let result,corrected;
const s=w.makeSession();try{ready(s);s.observe(bad);check('unreviewed record blocks accounting',()=>a.throws(()=>m.anchor(s.packet(),s.independentTrust()),/review_required/));s.accept();const p=s.packet(),p0=s.independentTrust(),an=m.anchor(p,p0),x=fixture(an),r=m.seal(p,p0,x,key.privateKey),z=m.verify(p,p0,r,pin(r));
 result={totals:z.totals,lines:z.lines,remedy:z.remedy,status:z.status};
 check('exact legacy costs and frozen baseline retained',()=>{a.equal(z.totals.legacyIncurredPaise,288800);a.equal(z.totals.baselineQuotedPaise,304000)});
 check('parent invoice allocated once and matched to signed children',()=>a.deepEqual(Object.values(z.allocations[0].split),[1000,2000,3000,4000]));
 check('incurred paid outstanding and valued time conserve',()=>{a.equal(z.totals.incurredPaise,290800);a.equal(z.totals.cashPaidPaise,232700);a.equal(z.totals.outstandingPaise,58100);a.equal(z.totals.unpaidValuePaise,6000);a.equal(z.totals.fullModeledPaise,296800);a.equal(z.totals.differencePaise,7200)});
 check('individual full-cost losses not concealed',()=>{a.equal(z.status,'ADVERSE_INDIVIDUAL_COST');a.deepEqual(z.lines.map(l=>l.differencePaise),[-2700,-1200,4300,6800])});
 check('voluntary capped remedy is conditional only',()=>{a.equal(z.remedy.needPaise,3900);a.equal(z.remedy.availablePaise,5000);a.equal(z.remedy.settledPaise,0);a.deepEqual(z.remedy.transfers.map(t=>t.transferPaise),[2700,1200,-1560,-2340]);a.equal(z.totals.outstandingPaise,58100)});
 const edit=(fn)=>{const y=copy(x);fn(y);return m.compute(an,y)};
 check('no caps means unfunded not settled',()=>a.equal(edit(y=>y.lines.forEach(l=>l.capPaise=0)).remedy.status,'UNFUNDED'));
 check('duplicate parent rejected even with new evidence',()=>a.throws(()=>edit(y=>y.parents.push({...y.parents[0],evidence:'second'})),/duplicate_parent/));
 check('incorrect invoice amount rejected',()=>a.throws(()=>edit(y=>y.parents[0].amountPaise++),/shared_invoice_mismatch/));
 check('wrong observation scope rejected',()=>a.throws(()=>edit(y=>y.parents[0].scope='wrong'),/invoice_scope/));
 check('missing time cannot become zero',()=>a.throws(()=>edit(y=>y.lines[0].unpaidMinutes=null),/unknown_or_invalid_amount/));
 check('missing expense overlap assertion blocks',()=>a.throws(()=>edit(y=>y.nonoverlap=false),/cost_overlap_unresolved/));
 check('reused payment evidence rejected',()=>a.throws(()=>edit(y=>y.lines[1].wagePaymentEvidence=y.lines[0].invoicePaymentEvidence),/reused_evidence/));
 check('paid legacy invoice cannot be partially paid',()=>a.throws(()=>edit(y=>y.lines[0].invoicePaidPaise--),/invoice_status_mismatch/));
 check('payment exceeds liability rejected',()=>a.throws(()=>edit(y=>y.lines[1].wagePaidPaise=2001),/unknown_or_invalid_amount/));
 check('caps cannot exceed gain',()=>a.throws(()=>edit(y=>y.lines[2].capPaise=4301),/unknown_or_invalid_amount/));
 check('duplicate or missing participants rejected',()=>a.throws(()=>edit(y=>y.lines[1].id=y.lines[0].id),/line_membership/));
 check('real mode rejected',()=>a.throws(()=>edit(y=>y.mode='REAL'),/scope/));
 check('changed signed receipt rejected with old and refreshed checkpoint',()=>{const v=copy(r);v.body.report.totals.cashPaidPaise++;a.throws(()=>m.verify(p,p0,v,pin(r)),/account_checkpoint/);a.throws(()=>m.verify(p,p0,v,pin(v)),/account_signature/)});
 check('valid signature with false calculated report still rejected',()=>{const v=copy(r);v.body.report.totals.differencePaise++;v.signature=c.sign(null,Buffer.from(d.digest(v.body),'hex'),key.privateKey).toString('hex');a.throws(()=>m.verify(p,p0,v,pin(v)),/account_recompute/)});
 check('false first labor assertion remains a boundary',()=>{const y=copy(x);y.lines[0].unpaidMinutes=0;const v=m.seal(p,p0,y,key.privateKey);a.equal(m.verify(p,p0,v,pin(v)).totals.differencePaise,9200)});
 s.dispute('H1');check('dispute suppresses accounting and old packet stale',()=>{a.throws(()=>m.verify(p,s.independentTrust(),r,pin(r)));a.throws(()=>m.anchor(s.packet(),s.independentTrust()),/review_required/)});
 s.observe(good,true);s.accept();const np=s.packet(),npin=s.independentTrust(),na=m.anchor(np,npin);
 check('old sidecar cannot attach to corrected observation',()=>a.throws(()=>m.verify(np,npin,r,pin(r)),/scope/));
 const nx=fixture(na);nx.lines.forEach(l=>{l.paidMinutes=0;l.wageIncurredPaise=0;l.wagePaidPaise=0;l.unpaidMinutes=0;l.capPaise=0});const nr=m.seal(np,npin,nx,key.privateKey),nz=m.verify(np,npin,nr,pin(nr));corrected={status:nz.status,totals:nz.totals,events:np.workflow.snapshot.rows.length};check('corrected record requires separate accounting review',()=>{a.equal(nz.totals.differencePaise,18200);a.equal(nz.totals.outstandingPaise,0);a.equal(corrected.events,7)});
}finally{s.close()}
const t=w.makeSession();try{ready(t);t.observe({...good,shortActor:'H1'});t.accept();check('short delivery cannot qualify accounting',()=>a.throws(()=>m.anchor(t.packet(),t.independentTrust()),/noncomparable/))}finally{t.close()}
check('1001 paise splits conserve and are permutation invariant',()=>{const bs=q.map((kg,i)=>({id:'R'+(i+1),kg}));for(let n=0;n<=1000;n++){const v=g.split(n,bs);a.equal(Object.values(v).reduce((s,x)=>s+x,0),n);a.deepEqual(v,g.split(n,[...bs].reverse()))}a.deepEqual(g.split(10001,bs),{R4:4001,R3:3000,R2:2000,R1:1000})});
console.log(JSON.stringify({mode:'SYNTHETIC_ONLY',checks,passed:checks.length,result,corrected,realBenefitStatus:'NOT_ESTABLISHED'},null,2));
