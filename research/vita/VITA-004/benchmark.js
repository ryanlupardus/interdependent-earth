"use strict";
// Run: node benchmark.js
function experiment(){
 const W=120;
 const assert=(x,m)=>{if(!x)throw new Error(m)};
 const obs=(total,block)=>({total,block});
 const row=(group,before,after)=>({group,before,after});
 const fixtures=[
 {id:"fragmentation",rows:[row("participants",obs(60,15),obs(60,60))]},
 {id:"burden_transfer",rows:[
 row("participants",obs(30,20),obs(60,45)),row("participants",obs(30,20),obs(60,45)),row("participants",obs(30,20),obs(60,45)),row("participants",obs(30,20),obs(60,45)),
 row("providers",obs(60,45),obs(30,20)),row("providers",obs(60,45),obs(50,35))]},
 {id:"missingness",rows:[
 row("participants",obs(30,20),obs(60,45)),row("participants",obs(30,20),obs(60,45)),row("participants",obs(30,20),obs(60,45)),row("participants",obs(30,20),obs(60,45)),
 row("providers",obs(60,45),obs(30,20)),row("providers",obs(60,45),obs(50,35)),
 row("participants",obs(80,40),null),row("providers",null,obs(20,15))]},
 {id:"positive_but_unverified",rows:[
 row("participants",obs(30,15),obs(60,45)),row("participants",obs(30,15),obs(60,45)),row("providers",obs(40,20),obs(50,30))]},
 {id:"known_zero_is_not_missing",rows:[row("participants",obs(0,0),obs(0,0)),row("participants",obs(0,0),null)]}
 ];
 function validate(r){
 assert(["participants","providers"].includes(r.group),"group");
 for(const z of [r.before,r.after]){
 if(z===null)continue;
 assert(Number.isInteger(z.total)&&Number.isInteger(z.block)&&z.total>=0&&z.total<=W&&z.block>=0&&z.block<=z.total,"range");
 assert((z.total===0)===(z.block===0),"zero consistency");
 // On a minute grid, separate discretionary blocks must have at least one other minute between them.
 assert(z.total===0||z.total<=z.block*(W-z.total+1),"fragmentation feasibility");
 }
 }
 function summary(rows,key){
 let lo=0,hi=0,complete=0,observedSum=0,observedNegative=0;
 for(const r of rows){
 validate(r);
 const b=r.before?.[key],a=r.after?.[key];
 lo+=(a??0)-(b??W);
 hi+=(a??W)-(b??0);
 if(a!==undefined&&b!==undefined){complete++;observedSum+=a-b;if(a<b)observedNegative++;}
 }
 const n=rows.length;
 return {n,complete,observedNegative,observedMean:complete?observedSum/complete:null,lower:n?lo/n:null,upper:n?hi/n:null,classification:!n?"EMPTY":lo>0?"POSITIVE_BOUND":hi<0?"NEGATIVE_BOUND":"SIGN_NOT_ESTABLISHED"};
 }
 const results=fixtures.map(f=>({id:f.id,all:{time:summary(f.rows,"total"),block:summary(f.rows,"block")},groups:Object.fromEntries([...new Set(f.rows.map(r=>r.group))].map(g=>{const rr=f.rows.filter(r=>r.group===g);return [g,{time:summary(rr,"total"),block:summary(rr,"block")}] }))}));
 // Exhaustive missing scalar pair completions at a smaller 6-minute window:
 // Test range bounds as a general arithmetic identity, not statistical inference.
 let boundChecks=0;
 const N=6,values=[null,...Array.from({length:N+1},(_,i)=>i)];
 for(const b of values)for(const a of values){
 const allB=b===null?values.slice(1):[b],allA=a===null?values.slice(1):[a];
 const ds=allB.flatMap(x=>allA.map(y=>y-x));
 assert(Math.min(...ds)===(a??0)-(b??N)&&Math.max(...ds)===(a??N)-(b??0),"bounds");
 boundChecks++;
 }
 let invalidRejected=0;
 for(const bad of [obs(121,1),obs(20,21),obs(-1,0),obs(10,0),obs(120,119),obs(1.5,1)]){
 try{validate(row("participants",bad,null))}catch(e){invalidRejected++}
 }
 assert(invalidRejected===6,"invalid rejection");
 const b=results.find(r=>r.id==="burden_transfer");
 assert(b.all.time.observedMean>0&&b.groups.providers.time.upper<0,"distribution masks harm");
 const m=results.find(r=>r.id==="missingness");
 assert(m.all.time.observedMean>0&&m.all.time.lower<0&&m.all.time.upper>0,"missingness masks sign");
 const f=results.find(r=>r.id==="fragmentation");
 assert(f.all.time.observedMean===0&&f.all.block.observedMean===45,"contiguity");
 return {status:"SYNTHETIC_MEASUREMENT_CHECK_ONLY",windowMinutes:W,fixtures,results,boundChecks,invalidRejected};
}
const result=experiment();
if(JSON.stringify(result)!==JSON.stringify(experiment()))throw new Error("not deterministic");
console.log(JSON.stringify(result,null,2));
