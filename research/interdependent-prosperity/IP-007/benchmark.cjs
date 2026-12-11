'use strict';
function runIP007(){
"use strict";
let state=12082029, checks=0;
const sum=a=>a.reduce((s,v)=>s+v,0), rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}, int=(a,b)=>a+Math.floor(rand()*(b-a+1));
function check(v,msg){checks++;if(!v)throw Error(msg)}
const regimes=["dispersed","peak","high_burden","incomplete"], policies=["fcfs","money","access"];
function generate(regime,i){
 const peak=regime==="peak", expensive=regime==="high_burden", incomplete=regime==="incomplete";
 const assets=["A","B"].map((id,j)=>{const blocked=int(0,7),use=rand()<.5;return {id,operator:peak?"P":`P${j}`,blocked:use?[blocked]:[]}});
 const operators=[...new Set(assets.map(a=>a.operator))].map(id=>{const blocked=int(0,7),use=rand()<.5;return {id,blocked:peak&&use?[blocked]:[]}});
 const requests=["O1","O1","O2","O3","O2","O4"].map((org,k)=>{
  const optIn=rand()<.9,fallbackEvidence=rand()<.95,fallback=int(500,1200),duration=int(1,2),earliest=peak?int(2,3):int(0,4),latest=Math.min(7-duration-1,earliest+int(0,peak?1:2));
  const options=assets.flatMap(a=>Array.from({length:latest-earliest+1},(_,j)=>{
   const start=earliest+j;return {id:`R${k}-${a.id}-${start}`,asset:a.id,start,fee:int(180,450),travel:int(20,120),staff:int(30,150),coordination:expensive?int(180,350):int(20,70),minimum:int(180,300),evidence:rand()<(incomplete?.55:.95)};
  }));return {id:`R${k}`,org,optIn,fallbackEvidence,fallback,duration,earliest,latest,options};
 });
 return {id:`${regime}-${String(i).padStart(2,"0")}`,regime,slots:8,assets,operators,requests,overhead:expensive?500:100};
}
const bitmask=(start,end)=>((1<<(end-start))-1)<<start;
const blockmask=slots=>slots.reduce((m,s)=>m|(1<<s),0);
function prepare(day){
 const assets=Object.fromEntries(day.assets.map((x,i)=>[x.id,{...x,i,blockedMask:blockmask(x.blocked)}]));
 const operators=Object.fromEntries(day.operators.map((x,i)=>[x.id,{...x,i,blockedMask:blockmask(x.blocked)}]));
 const rejected={consent:0,fallbackEvidence:0,optionEvidence:0,ownerMinimum:0,noGain:0,time:0,blocked:0};
 const options=day.requests.map(r=>r.options.flatMap(q=>{
  const a=assets[q.asset],op=a&&operators[a.operator],end=q.start+r.duration+1,spend=q.fee+q.travel+q.staff+q.coordination,gain=r.fallback-spend;
  let why=null;
  if(!r.optIn)why="consent";else if(!r.fallbackEvidence)why="fallbackEvidence";else if(!q.evidence)why="optionEvidence";else if(q.fee<q.minimum)why="ownerMinimum";else if(gain<=0)why="noGain";else if(!a||!op||q.start<r.earliest||q.start>r.latest||q.start<0||end>day.slots)why="time";else if((a.blockedMask|op.blockedMask)&bitmask(q.start,end))why="blocked";
  if(why){rejected[why]++;return []}
  return [{request:r.id,org:r.org,optionId:q.id,asset:q.asset,operator:a.operator,start:q.start,end,gain,spend,fee:q.fee,travel:q.travel,staff:q.staff,coordination:q.coordination,ai:a.i,oi:op.i,mask:bitmask(q.start,end)}];
 }).sort((a,b)=>a.optionId<b.optionId?-1:a.optionId>b.optionId?1:0));
 return {options,rejected};
}
function metrics(selected,day){
 const lines=selected.filter(Boolean),orgs=[...new Set(lines.map(l=>l.org))].sort(),gain=sum(lines.map(l=>l.gain)),overhead=lines.length?day.overhead:0;
 return {selected:lines.map(({ai,oi,mask,...l})=>l),gain,coverage:gain-overhead,overhead,bookings:lines.length,orgs,orgCount:orgs.length,ownerFees:sum(lines.map(l=>l.fee)),occupiedSlots:sum(lines.map(l=>l.end-l.start)),serviceSlots:sum(lines.map(l=>l.end-l.start-1)),key:selected.map(l=>l?l.optionId:"~").join("|")};
}
function choose(day,policy,prep){
 const {options}=prep,am=day.assets.map(()=>0),om=day.operators.map(()=>0),selected=day.requests.map(()=>null);
 const free=l=>!(am[l.ai]&l.mask)&&!(om[l.oi]&l.mask);
 function set(l){am[l.ai]|=l.mask;om[l.oi]|=l.mask}
 function unset(l){am[l.ai]^=l.mask;om[l.oi]^=l.mask}
 if(policy==="fcfs"){
  for(let i=0;i<options.length;i++){const v=options[i].filter(free).sort((a,b)=>b.gain-a.gain||(a.optionId<b.optionId?-1:1))[0];if(v){selected[i]=v;set(v)}}
  return metrics(selected,day);
 }
 let best=null,leaves=0;
 function better(x,y){if(!y)return true;const a=policy==="money"?[x.gain,x.orgCount,x.bookings]:[x.orgCount,x.bookings,x.gain],b=policy==="money"?[y.gain,y.orgCount,y.bookings]:[y.orgCount,y.bookings,y.gain];for(let i=0;i<a.length;i++){if(a[i]!==b[i])return a[i]>b[i]}return x.key<y.key}
 function visit(i){if(i===selected.length){leaves++;const x=metrics(selected,day);if(better(x,best))best=x;return}
  selected[i]=null;visit(i+1);
  for(const l of options[i])if(free(l)){selected[i]=l;set(l);visit(i+1);unset(l)}
  selected[i]=null;
 }
 visit(0);return {...best,leaves};
}
function verify(day,v){
 const a=new Map(day.assets.map(x=>[x.id,new Set(x.blocked)])),op=new Map(day.operators.map(x=>[x.id,new Set(x.blocked)])),requests=new Set(),orgs=new Set();let gain=0,fees=0,occupied=0;
 for(const line of v.selected){
  const r=day.requests.find(x=>x.id===line.request),q=r&&r.options.find(x=>x.id===line.optionId),asset=q&&day.assets.find(x=>x.id===q.asset);
  check(!!r&&!!q&&!!asset,"selected entities");check(!requests.has(r.id),"unique request");requests.add(r.id);orgs.add(r.org);
  check(r.optIn&&r.fallbackEvidence&&q.evidence&&q.fee>=q.minimum,"consent and evidence");
  check(q.start>=r.earliest&&q.start<=r.latest&&q.start+r.duration+1<=day.slots,"window");
  check(line.start===q.start&&line.end===q.start+r.duration+1&&line.asset===asset.id&&line.operator===asset.operator,"booking identity");
  const spend=q.fee+q.travel+q.staff+q.coordination,delta=r.fallback-spend;check(delta>0&&delta===line.gain&&spend===line.spend,"buyer gain");gain+=delta;fees+=q.fee;occupied+=r.duration+1;
  for(let s=q.start;s<q.start+r.duration+1;s++){check(!a.get(asset.id).has(s),"asset conflict");check(!op.get(asset.operator).has(s),"operator conflict");a.get(asset.id).add(s);op.get(asset.operator).add(s)}
 }
 check(v.gain===gain&&v.ownerFees===fees&&v.occupiedSlots===occupied,"totals");
 check(v.orgCount===orgs.size&&v.bookings===requests.size,"coverage counts");
 check(v.coverage===gain-(requests.size?day.overhead:0),"overhead");
}
function evaluate(day){
 const prep=prepare(day),result=Object.fromEntries(policies.map(p=>[p,choose(day,p,prep)]));for(const v of Object.values(result))verify(day,v);
 check(result.money.gain>=result.fcfs.gain&&result.money.gain>=result.access.gain,"money optimal bound");
 check(result.access.orgCount>=result.money.orgCount&&result.access.orgCount>=result.fcfs.orgCount,"access optimal bound");
 return {input:day,rejected:prep.rejected,eligible:sum(prep.options.map(x=>x.length)),result};
}
function fixtureRequest(id,org,start,duration,gain,over={}){
 const q={id:`${id}-A-${start}`,asset:"A",start,fee:200,travel:20,staff:30,coordination:20,minimum:180,evidence:true,...(over.q||{})};
 return {id,org,optIn:true,fallbackEvidence:true,fallback:270+gain,duration,earliest:start,latest:start,options:[q],...Object.fromEntries(Object.entries(over).filter(([k])=>k!=="q"))};
}
const day=(id,requests)=>({id,regime:"fixture",slots:8,assets:[{id:"A",operator:"P",blocked:[]},{id:"B",operator:"P",blocked:[]}],operators:[{id:"P",blocked:[]}],requests,overhead:100});
const conflict=evaluate(day("conflict",[fixtureRequest("R0","O1",0,2,100),fixtureRequest("R1","O2",0,1,160),fixtureRequest("R2","O3",2,1,160)]));
check(conflict.result.fcfs.gain===100&&conflict.result.money.gain===320&&conflict.result.money.bookings===2,"hand FCFS conflict");
const access=evaluate(day("access",[fixtureRequest("R0","O1",0,1,300),fixtureRequest("R1","O1",2,1,250),fixtureRequest("R2","O2",2,1,50)]));
check(access.result.money.gain===550&&access.result.money.orgCount===1&&access.result.access.gain===350&&access.result.access.orgCount===2,"hand access tradeoff");
const opConflict=evaluate(day("operator",[fixtureRequest("R0","O1",0,1,100),fixtureRequest("R1","O2",0,1,150,{q:{asset:"B"}})]));
check(opConflict.result.money.bookings===1&&opConflict.result.money.gain===150,"operator exclusive");
const turn=evaluate(day("turnaround",[fixtureRequest("R0","O1",0,1,100),fixtureRequest("R1","O2",1,1,110)]));
check(turn.result.money.bookings===1,"turnaround");
const invalidDay=day("invalid",[fixtureRequest("R0","O1",0,1,100,{optIn:false}),fixtureRequest("R1","O2",0,1,100,{fallbackEvidence:false}),fixtureRequest("R2","O2",0,1,100,{q:{evidence:false}}),fixtureRequest("R3","O3",0,1,100,{q:{minimum:300}}),fixtureRequest("R4","O3",0,1,0),fixtureRequest("R5","O4",2,1,100)]);
invalidDay.assets[0].blocked=[2];const invalid=evaluate(invalidDay);
check(invalid.result.money.bookings===0&&invalid.result.money.coverage===0&&invalid.rejected.consent===1&&invalid.rejected.fallbackEvidence===1&&invalid.rejected.optionEvidence===1&&invalid.rejected.ownerMinimum===1&&invalid.rejected.noGain===1&&invalid.rejected.blocked===1,"all rejection and no booking");
const tday=day("tie",[fixtureRequest("R0","O1",0,1,100)]);const q=tday.requests[0].options[0];tday.requests[0].options.push({...q,id:"AAA",asset:"B"});const tie=evaluate(tday);check(tie.result.money.selected[0].optionId==="AAA"&&tie.result.fcfs.selected[0].optionId==="AAA","stable tie");
const rows=[];for(const regime of regimes)for(let i=0;i<40;i++)rows.push(evaluate(generate(regime,i)));
const summary={};for(const regime of regimes){const g=rows.filter(r=>r.input.regime===regime);const s={cases:g.length,eligibleOptions:sum(g.map(x=>x.eligible)),rejected:Object.fromEntries(Object.keys(g[0].rejected).map(k=>[k,sum(g.map(x=>x.rejected[k]))]))};for(const p of policies){const a=g.map(r=>r.result[p]);s[p]={meanBuyerSavings:sum(a.map(v=>v.gain))/g.length,meanCoverage:sum(a.map(v=>v.coverage))/g.length,positiveCoverageDays:a.filter(v=>v.coverage>0).length,negativeCoverageDays:a.filter(v=>v.coverage<0).length,noBookingDays:a.filter(v=>!v.bookings).length,bookings:sum(a.map(v=>v.bookings)),orgDays:sum(a.map(v=>v.orgCount)),orgBookings:Object.fromEntries(["O1","O2","O3","O4"].map(o=>[o,sum(a.map(v=>v.selected.filter(l=>l.org===o).length))])),occupiedSlots:sum(a.map(v=>v.occupiedSlots)),serviceSlots:sum(a.map(v=>v.serviceSlots)),unoccupiedAssetSlotsIncludingBlocked:g.length*16-sum(a.map(v=>v.occupiedSlots)),ownerFees:sum(a.map(v=>v.ownerFees))};}
s.paired={moneyVsFcfsMean:sum(g.map(x=>x.result.money.gain-x.result.fcfs.gain))/g.length,moneyBetterDays:g.filter(x=>x.result.money.gain>x.result.fcfs.gain).length,accessVsMoneyMean:sum(g.map(x=>x.result.access.gain-x.result.money.gain))/g.length,accessMoreOrgDays:g.filter(x=>x.result.access.orgCount>x.result.money.orgCount).length};summary[regime]=s}
return {seed:12082029,cases:rows.length,checks,summary,fixtures:[conflict,access,opConflict,turn,invalid,tie],rows};
}
const a=runIP007(),b=runIP007();if(JSON.stringify(a)!==JSON.stringify(b))throw Error('determinism');console.log(JSON.stringify(a,null,2));
