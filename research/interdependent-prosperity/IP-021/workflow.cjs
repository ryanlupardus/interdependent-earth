'use strict';
// Fictional workflow only. Trusted single-process role simulation, not a real authorization service.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),c=require('node:crypto');
const prior=path.join(__dirname,'../IP-020/store.cjs');
const blob=b=>c.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
if(blob(fs.readFileSync(prior))!=='ad557369861a2e51359a0f108c28ea75157f133a')throw Error('store_pin');
const d=require('../IP-019/decision.cjs'),s=require(prior),engine=d.loadPinned('procurement');
const copy=x=>JSON.parse(JSON.stringify(x)),ok=(v,m)=>{if(!v)throw Error(m)};
const actors=['H1','H2','H3','H4'],roles=['planner','reviewer','recorder'],kinds=['invoice','delivery','payment','supplier_acceptance','buyer_approval','cash','funding','labor','consent'];
const key=()=>c.generateKeyPairSync('ed25519'),pub=k=>k.publicKey.export({type:'spki',format:'pem'});
const canonical=x=>JSON.stringify(Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])));
const money=n=>{ok(Number.isSafeInteger(n)&&n>=0&&n<=1000000,'amount');return n};
function verified(p,fields,publicKey){const {signature,...rest}=p;return d.digest(rest)===d.digest(fields)&&typeof signature==='string'&&/^[a-f0-9]{128}$/.test(signature)&&c.verify(null,Buffer.from(canonical(fields)),publicKey,Buffer.from(signature,'hex'));}
function fixture(quantities=[5,10,15,20]){
 ok(Array.isArray(quantities)&&quantities.length===4&&quantities.every(q=>Number.isInteger(q)&&q>=0&&q<=50),'quantities');
 const terms={item:'Rice',grade:'Fictional grade A',unit:'kg',deliveryPoint:'DEMO-HUB',deliveryDay:'2027-01-15',paymentTerms:'net_7_days',returnTerms:'replace_rejected'};
 const extra=freight=>({tax:0,freight,handling:0,storage:0,coordination:0,time:0,replacement:0,credits:0});
 const quote=(id,buyerId,unitPaise,freight,minKg)=>({id,buyerId,supplierId:'SUP-'+id,scope:buyerId?'individual':'group',terms:copy(terms),issuedAt:'2027-01-10T09:00:00Z',validUntil:'2027-01-11T09:00:00Z',firm:true,evidenceRef:'fictional-quote-'+id,minKg,maxKg:200,unitPaise,extra:extra(freight)});
 return {mode:'SYNTHETIC',cycleId:'demo-cycle-021',asOf:'2027-01-10T10:00:00Z',terms,requests:actors.map((id,i)=>({id:'R'+(i+1),buyerId:id,kg:quantities[i]||1,optIn:quantities[i]>0,groupExtraPaise:200,evidenceRef:'fictional-request-'+id,baseline:quote('Q'+(i+1),id,6000,1000,1)})),groupQuotes:[quote('G1',null,5500,10000,20),quote('G2',null,5700,4000,10)]};
}
function makeSession(){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ip021-')),roleKeys=Object.fromEntries(roles.map(r=>[r,key()])),sourceKeys=Object.fromEntries(kinds.map(k=>[k,key()])),participantKeys=Object.fromEntries([...actors,'supplier'].map(a=>[a,key()]));
 const policy={mode:'SYNTHETIC',decisionId:'demo-021',scope:'demo-cycle-021',window:'20270115',domain:'procurement',keys:Object.fromEntries(roles.map(r=>[r,pub(roleKeys[r])]))};
 const trust={mode:'SYNTHETIC',host:'demo-host-021',policies:[policy],sources:Object.fromEntries(kinds.map(k=>[k,{issuer:'demo-'+k,publicKey:pub(sourceKeys[k])}]))};
 const participantPublic=Object.fromEntries(Object.entries(participantKeys).map(([a,k])=>[a,pub(k)]));
 const store=s.open(path.join(dir,'journal.sqlite'),trust);let witness=store.genesis,history=[],input,plan,proposal,approval,observation,choices={},supplier=null,actions=[],state='DRAFT',scenario=null,record=null;const counters={needs:0,choices:0,supplier:0,review:0,record:0,dispute:0,correction:0};
 const signed=(actor,fields)=>({...fields,signature:c.sign(null,Buffer.from(canonical(fields)),participantKeys[actor].privateKey).toString('hex')});
 function event(kind,body,role){const {decisionId,scope,window,domain}=policy,e=d.sign({version:d.V,decisionId,scope,window,domain,seq:history.length+1,prev:history.length?d.digest(history.at(-1)):d.ZERO,kind,body},roleKeys[role].privateKey);const atts=s.payloads(trust,policy,e).map(p=>s.attest(p,sourceKeys[p.kind].privateKey));witness=store.append(witness,e,atts);history.push(e);return d.digest(e);}
 const offerFields=(actor,choice)=>({version:'IP021-v1',host:trust.host,decisionId:policy.decisionId,proposal,actor,choice});
 function start(q){ok(state==='DRAFT','state');input=fixture(q);plan=engine.plan(input);counters.needs++;if(plan.status!=='PROPOSAL_ONLY'){state='NO_OFFER';return view();}proposal=event('propose',{supersedes:null,proposal:{input,plan}},'planner');state='OFFER';return view();}
 function choose(actor,choice){ok(state==='OFFER'&&plan.proposal.lines.some(l=>l.buyerId===actor)&&!Object.hasOwn(choices,actor)&&['approve','decline'].includes(choice),'choice');choices[actor]=signed(actor,offerFields(actor,choice));counters.choices++;if(choice==='decline'){event('revoke',{proposal,reason:'Fictional participant declined'},'reviewer');state='DECLINED';}return view();}
 const allApproved=()=>Boolean(plan?.proposal)&&plan.proposal.lines.every(l=>choices[l.buyerId]&&verified(choices[l.buyerId],offerFields(l.buyerId,'approve'),participantPublic[l.buyerId]));
 function supplierAccept(){ok(state==='OFFER'&&allApproved()&&!supplier,'approval_required');supplier=signed('supplier',offerFields('supplier','approve'));counters.supplier++;return view();}
 function authorize(){ok(state==='OFFER'&&allApproved()&&supplier&&verified(supplier,offerFields('supplier','approve'),participantPublic.supplier),'approval_required');approval=event('approve',{proposal},'reviewer');state='AUTHORIZED';counters.review++;return view();}
 function action(actor,kind,target){const receipt=signed(actor,{version:'IP021-v1',host:trust.host,decisionId:policy.decisionId,actor,kind,target});actions.push(receipt);return d.digest(receipt);}
 function withdraw(actor){ok(state==='AUTHORIZED'&&choices[actor],'withdraw');event('revoke',{proposal,reason:'withdraw:'+action(actor,'withdraw',proposal)},'reviewer');state='WITHDRAWN';return view();}
 function observe(spec,correct=false){ok(correct?state==='DISPUTED':state==='AUTHORIZED','state');ok(spec&&['none',...plan.proposal.lines.map(l=>l.buyerId)].includes(spec.extraActor)&&['none',...plan.proposal.lines.map(l=>l.buyerId)].includes(spec.unpaidActor)&&['none',...plan.proposal.lines.map(l=>l.buyerId)].includes(spec.shortActor),'scenario');money(spec.extraPaise);
  const p=plan.proposal;const next={cycleId:p.cycleId,quoteId:p.quoteId,requestIds:p.requestIds,supplierAcceptanceRef:d.digest(supplier),outcomes:p.lines.map(l=>({requestId:l.requestId,buyerApprovalRef:d.digest(choices[l.buyerId]),invoiceId:'demo-invoice-'+l.requestId,invoiceEvidenceRef:'demo-cost-'+l.requestId,deliveryEvidenceRef:'demo-delivery-'+l.requestId,terms:copy(p.terms),fulfilledKg:l.kg-(spec.shortActor===l.buyerId?1:0),qualityConfirmed:true,costs:{item:l.kg*p.unitPaise,tax:0,freight:l.sharedPaise,handling:0,storage:0,coordination:l.individualExtraPaise,time:0,replacement:spec.extraActor===l.buyerId?spec.extraPaise:0,credits:0},paymentStatus:spec.unpaidActor===l.buyerId?'unpaid':'paid',paymentEvidenceRef:spec.unpaidActor===l.buyerId?null:'demo-payment-'+l.requestId}))};
  observation=event('observe',{proposal,approval,supersedes:correct?observation:null,outcome:next},'recorder');record=next;scenario=copy(spec);state='OBSERVED';counters[correct?'correction':'record']++;return view();}
 function accept(){ok(state==='OBSERVED','state');event('accept',{observation},'reviewer');state='REVIEWED';counters.review++;return view();}
 function dispute(actor){ok(['OBSERVED','REVIEWED'].includes(state)&&choices[actor],'dispute');event('dispute',{observation,reason:'dispute:'+action(actor,'dispute',observation)},'reviewer');state='DISPUTED';counters.dispute++;return view();}
 function view(){const assessment=history.length?store.inspect(witness).results[policy.decisionId].result:null;const rows=assessment?.lines||[];const compare=assessment?.status==='COMPARABLE_RECORDED_COSTS';return copy({state,plan:plan||null,choices:Object.fromEntries(Object.entries(choices).map(([a,x])=>[a,x.choice])),supplierAccepted:!!supplier,allApproved:allApproved(),assessment,record:record||null,scenario:scenario||null,adverse:rows.filter(l=>l.observedVsBaselinePaise<0).map(l=>({requestId:l.requestId,differencePaise:l.observedVsBaselinePaise})),budget:compare?{differencePaise:assessment.observedVsBaselinePaise,breakEvenMinutesAt120:Math.max(0,assessment.observedVsBaselinePaise/200),unpaidInvoices:rows.filter(l=>l.paymentStatus==='unpaid').length}:null,counters,checkpointCount:witness.count,realBenefitStatus:'NOT_ESTABLISHED'});}
 function packet(){return copy({version:'IP021-v1',snapshot:store.exportLog(witness),participantPublic,choices,supplier,actions});}
 function independentTrust(){return copy({trust,participantPublic,witness,participantDigest:d.digest({choices,supplier,actions})});}
 function close(){store.close();fs.rmSync(dir,{recursive:true,force:true});}
 return {start,choose,supplierAccept,authorize,withdraw,observe,accept,dispute,view,packet,independentTrust,close};
}
// Read-only verification requires external trust and latest witness; export is never its own authority.
function verifyPacket(packet,pin){
 ok(packet.version==='IP021-v1'&&d.digest(packet.participantPublic)===d.digest(pin.participantPublic),'participant_trust');
 ok(d.digest({choices:packet.choices,supplier:packet.supplier,actions:packet.actions})===pin.participantDigest,'participant_checkpoint');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ip021-restore-'));let store;try{store=s.open(path.join(dir,'restore.sqlite'),pin.trust);store.restore(packet.snapshot,pin.witness);const events=packet.snapshot.rows.map(r=>r.body.event),first=events[0];
  if(!first){ok(!Object.keys(packet.choices).length&&!packet.supplier&&!packet.actions.length,'empty_choices');return store.inspect(pin.witness);}
  const proposal=d.digest(first),p=first.body.proposal.plan.proposal,policy=pin.trust.policies[0],fields=(actor,choice)=>({version:'IP021-v1',host:pin.trust.host,decisionId:policy.decisionId,proposal,actor,choice});
  for(const [actor,receipt] of Object.entries(packet.choices)){ok(p.lines.some(l=>l.buyerId===actor)&&['approve','decline'].includes(receipt.choice)&&verified(receipt,fields(actor,receipt.choice),pin.participantPublic[actor]),'participant_signature');}
  if(packet.supplier)ok(verified(packet.supplier,fields('supplier','approve'),pin.participantPublic.supplier),'supplier_signature');
  if(events.some(e=>e.kind==='approve'))ok(packet.supplier&&p.lines.every(l=>packet.choices[l.buyerId]?.choice==='approve'),'participant_approval_missing');
  for(const e of events.filter(e=>e.kind==='observe')){const o=e.body.outcome;ok(o.supplierAcceptanceRef===d.digest(packet.supplier),'supplier_receipt_link');for(const l of p.lines)ok(o.outcomes.find(x=>x.requestId===l.requestId)?.buyerApprovalRef===d.digest(packet.choices[l.buyerId]),'buyer_receipt_link');}
  const linked=events.filter(e=>e.kind==='dispute'||(e.kind==='revoke'&&e.body.reason.startsWith('withdraw:')));ok(linked.length===packet.actions.length,'action_count');
  for(const [i,e] of linked.entries()){const a=packet.actions[i],kind=e.kind==='dispute'?'dispute':'withdraw',target=e.kind==='dispute'?e.body.observation:e.body.proposal;ok(packet.choices[a.actor]?.choice==='approve'&&verified(a,{version:'IP021-v1',host:pin.trust.host,decisionId:policy.decisionId,actor:a.actor,kind,target},pin.participantPublic[a.actor])&&e.body.reason===kind+':'+d.digest(a),'action_signature');}
  return store.inspect(pin.witness);
 }finally{if(store)store.close();fs.rmSync(dir,{recursive:true,force:true});}}
module.exports={makeSession,verifyPacket,fixture};
