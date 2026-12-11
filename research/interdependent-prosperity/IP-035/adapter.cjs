'use strict';
// Integration adapter: load exact IP-034 / IP-033 source or fail closed.
const fs=require('node:fs'),path=require('node:path'),c=require('node:crypto');
const pins={'IP-034/accounting.cjs':'42395b5fba64e777d65185adec9fe79db7753b87','IP-033/workflow.cjs':'b733ae572ee28c48ad57d7d3c8235f306acdfeb0','IP-019/decision.cjs':'6a5d2ec4bec0800662736ab51640a29bd59927d5'};
for(const [p,h] of Object.entries(pins)){const b=fs.readFileSync(path.join(__dirname,'..',p));if(c.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')!==h)throw Error('source_pin:'+p);}
const w=require('../IP-033/workflow.cjs'),a=require('../IP-034/accounting.cjs'),d=require('../IP-019/decision.cjs');
const fp=p=>c.createPublicKey(p).export({type:'spki',format:'der'}).toString('hex');
const identity=pin=>d.digest({trust:pin.workflow.trust,participantPublic:pin.workflow.participantPublic});
function upstream(packet,pin,t){if(identity(pin)!==t.upstreamIdentity)throw Error('upstream_identity');const known=[...Object.values(pin.workflow.participantPublic),...pin.workflow.trust.policies.flatMap(p=>Object.values(p.keys)),...Object.values(pin.workflow.trust.sources).map(s=>s.publicKey)].map(fp);if(known.includes(fp(t.journalKey))||known.includes(fp(t.accountKey)))throw Error('upstream_role_overlap');const v=w.verifyPacket(packet,pin),p=packet.workflow;let state='EMPTY';if(v.status==='VERIFIED_SYNTHETIC_PACKET'){const results=Object.values(v.ledger.results);if(results.length!==1)throw Error('single_decision_required');state=packet.qualification.status==='BLOCKED'?'QUALIFICATION_BLOCKED':results[0].state;}else if(v.status!=='EMPTY_HISTORY_ONLY')throw Error('upstream_status');
 return {identity:identity(pin),rows:p.snapshot.rows.map(d.digest),choices:Object.fromEntries(Object.entries(p.choices).map(([k,r])=>[k,d.digest(r)])),supplier:p.supplier?d.digest(p.supplier):null,actions:p.actions.map(d.digest),qualification:packet.qualification?d.digest(packet.qualification):null,state};}
function accounting(packet,pin,receipt,t){return a.verify(packet,pin,receipt,{version:a.V,publicKey:t.accountKey,receiptDigest:d.digest(receipt)});}
module.exports={identity,upstream,accounting};
