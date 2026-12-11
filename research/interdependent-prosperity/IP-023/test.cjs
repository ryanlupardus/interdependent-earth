'use strict';
const a=require('node:assert/strict'),fs=require('node:fs'),g=require('./gate.cjs'),f=require('./fixture.cjs');
const passed=[],cases=[];function check(name,fn){fn();passed.push(name)}
function run(edit=()=>{}){const x=f.fixture();edit(x);return g.gate(x,f.pin,g.digest(x))}
function blocked(name,edit,reason){check(name,()=>{const z=run(edit);a.equal(z.status,'STOP_OR_REDESIGN');a.equal(z.rows[0].status,'BLOCKED');a.equal(z.rows[0].reason,reason)})}
const base=run();
check('four comparable cycles and four no-offer weeks retained',()=>{a.equal(base.status,'SYNTHETIC_SCREEN_PASS');a.equal(base.eligible,4);a.equal(base.rows.filter(r=>r.status==='NO_OFFER').length,4);a.equal(base.rows[0].baseDifference,34000);a.equal(base.rows[0].stressDifference,21000)});
check('cash and valued time reported separately',()=>{const l=base.rows[0].lines[0];a.equal(l.cashDifference,21000);a.equal(l.ordinaryParts.paid,3000);a.equal(l.pooledParts.paid,6000);a.equal(l.pooledParts.unpaid,1000)});
check('whole input pinned against post-freeze alteration',()=>{const x=f.fixture(),pin=g.digest(x);x.cycles[0].offers[0].unitPaise--;a.equal(g.gate(x,f.pin,pin).reason,'input_pin')});
check('policy alteration rejected even with fresh input pin',()=>{const x=f.fixture();x.policy.stressFixedPaise=0;a.equal(g.gate(x,f.pin,g.digest(x)).reason,'policy_pin')});
check('omitted or reordered week rejected',()=>{a.equal(run(x=>x.cycles.splice(2,1)).reason,'calendar_incomplete');a.equal(run(x=>x.cycles.reverse()).reason,'calendar_incomplete')});
blocked('week outside calendar',x=>x.cycles[0].observed='2027-01-11T00:00:00Z','week_time');
blocked('historical or nonfirm price not admissible',x=>x.cycles[0].buyers[0].ordinary.firm=false,'unqualified_evidence');
blocked('unverified evidence rejected',x=>x.cycles[0].offers[0].verification='MISSING','unqualified_evidence');
blocked('expired offer rejected',x=>x.cycles[0].offers[0].expires='2027-01-03T00:00:00Z','quote_time');
blocked('future offer rejected',x=>x.cycles[0].offers[0].issued='2027-01-05T00:00:00Z','quote_time');
blocked('grade mismatch',x=>x.cycles[0].offers[0].terms.grade='different','incomparable_terms');
blocked('delivery mismatch',x=>x.cycles[0].offers[0].terms.deliveryPoint='different','incomparable_terms');
blocked('payment mismatch',x=>x.cycles[0].offers[0].terms.payment='prepaid','incomparable_terms');
blocked('quantity mismatch',x=>x.cycles[0].offers[0].kg=199,'scope_quantity');
blocked('capacity not sufficient',x=>x.cycles[0].offers[0].maxKg=199,'capacity');
blocked('wrong buyer scope',x=>x.cycles[0].buyers[0].ordinary.buyer='B','scope_quantity');
blocked('missing labor not zero',x=>x.cycles[0].shared.paidMinutes=null,'unknown_or_invalid_integer');
blocked('missing platform costs not zero',x=>delete x.cycles[0].shared.cash.platform,'shape');
blocked('negative cost rejected',x=>x.cycles[0].shared.cash.review=-1,'unknown_or_invalid_integer');
blocked('supplier offers not independent labels',x=>x.cycles[0].offers[1].supplier=x.cycles[0].offers[0].supplier,'duplicate_supplier');
blocked('one supplier offer insufficient',x=>x.cycles[0].offers.pop(),'competing_offers_required');
blocked('subsidized entitlement displacement',x=>x.cycles[0].safeguards.entitlementsUnaffected=false,'unresolved_safeguard');
blocked('supplier viability unknown',x=>x.cycles[0].safeguards.supplierViabilityChecked=null,'unresolved_safeguard');
blocked('disputed evidence',x=>x.cycles[0].safeguards.noDisputedEvidence=false,'unresolved_safeguard');
blocked('nonvoluntary purchase',x=>x.cycles[0].safeguards.voluntary=false,'unresolved_safeguard');
check('cross-cycle reused evidence blocked',()=>{const z=run(x=>x.cycles[1].offers[0].evidence=x.cycles[0].offers[0].evidence);a.equal(z.rows[1].reason,'reused_quote_or_evidence');a.equal(z.status,'STOP_OR_REDESIGN')});
function noOffer(x,i){const old=x.cycles[i];x.cycles[i]={...x.cycles[7],week:old.week,observed:old.observed}}
check('three eligible cycles insufficient',()=>{const z=run(x=>noOffer(x,3));a.equal(z.eligible,3);a.equal(z.status,'STOP_OR_REDESIGN')});
check('one loss hidden in group gain blocks',()=>{const z=run(x=>x.cycles[0].buyers[0].pooledExtra.cash.storage=20000);a.equal(z.rows[0].baseDifference,14000);a.equal(z.rows[0].lines[0].baseDifference,-3000);a.equal(z.status,'STOP_OR_REDESIGN')});
check('base pass but stress fails blocks',()=>{const z=run(x=>x.cycles[0].shared.cash.storage=26000);a.equal(z.rows[0].baseDifference,8000);a.equal(z.rows[0].stressDifference,-5000);a.equal(z.status,'STOP_OR_REDESIGN')});
check('cheaper existing supplier defeats pooled offer',()=>{const z=run(x=>x.cycles[0].buyers.forEach(b=>b.ordinary.unitPaise=3700));a.equal(z.rows[0].baseDifference,-26000);a.equal(z.status,'STOP_OR_REDESIGN')});
check('no-offer with hidden quotes blocked',()=>{const z=run(x=>x.cycles[7].offers=x.cycles[0].offers);a.equal(z.rows[7].reason,'no_offer_shape');a.equal(z.status,'STOP_OR_REDESIGN')});
check('real mode rejected',()=>{const x=f.fixture();x.policy.mode='REAL';a.equal(g.gate(x,g.digest(x.policy),g.digest(x)).reason,'mode')});
check('one thousand rounding conservation checks',()=>{for(let i=0;i<1000;i++){const bs=[{id:'A',kg:7},{id:'B',kg:3},{id:'C',kg:1}];const v=g.split(i,bs);a.equal(Object.values(v).reduce((s,x)=>s+x,0),i);a.deepEqual(v,g.split(i,bs.reverse()))}});
// Independent arithmetic checker receives raw inputs for varied admissible cases, including failed economics.
for(let i=0;i<32;i++){const x=f.fixture();for(const c of x.cycles.filter(c=>c.state==='QUOTED')){const n=30+i*2;c.buyers[0].kg=n;c.buyers[1].kg=200-n;for(const b of c.buyers){b.ordinary.kg=b.ordinary.minKg=b.ordinary.maxKg=b.kg;b.ordinary.unitPaise=3800+i*7;b.pooledExtra.unpaidMinutes=i%13}c.shared.cash.transport=15001+i*403;c.shared.paidMinutes=31+i;c.shared.unpaidMinutes=i%7;c.offers[0].unitPaise=3500+i*17;c.offers[1].unitPaise=3700-i*3;}
 const r=g.gate(x,f.pin,g.digest(x));a.equal(r.eligible,4);cases.push({input:x,result:r});}
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(cases));
console.log(JSON.stringify({node:process.version,checks:passed,passed:passed.length,independentCases:cases.length,baseline:base,realBenefitStatus:'NOT_ESTABLISHED'},null,2));
