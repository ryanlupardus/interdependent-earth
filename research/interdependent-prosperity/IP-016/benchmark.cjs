'use strict';
function runIP016(){
"use strict";
const M=[20000,30000,40000,50000,60000,80000,100000,120000].map((spend,i)=>({id:"O"+(i+1),spend,admin:[300,350,400,450,500,600,700,900][i],setup:[600,900,1200,1500,1800,2400,3000,3600][i]}));
const policies=["equal","capacity","performance"],factors=[50,75,100],sum=a=>a.reduce((s,v)=>s+v,0);
let checks=0;const check=(ok,msg)=>{checks++;if(!ok)throw Error(msg)};
function allocate(K,weights,ids){
const W=sum(weights);check(W>0&&weights.every(w=>Number.isSafeInteger(w)&&w>=0),"allocation inputs");
const q=weights.map(w=>Math.floor(K*w/W)),left=K-sum(q);
const order=weights.map((w,i)=>({i,rem:K*w%W,id:ids[i]})).sort((a,b)=>b.rem-a.rem||(a.id<b.id?-1:1));
for(let i=0;i<left;i++)q[order[i].i]++;
check(sum(q)===K,"integer allocation conservation");return q;
}
function context(mask,factor){
const members=M.filter((_,i)=>mask&(1<<i)),n=members.length,spend=sum(members.map(m=>m.spend)),bps=spend>=400000?500:spend>=250000?300:spend>=100000?150:0,recurring=6000+250*n,K=recurring+2500;
const rows=members.map(m=>{const gross=Math.floor(m.spend*bps*factor/1000000),G=gross-m.admin,setupMonthly=m.setup/6;return {...m,gross,G,setupMonthly,H:G-setupMonthly-100}});
return {mask,factor,n,spend,bps,recurring,K,openingCash:15000+recurring,rows};
}
function evaluate(c,policy,frozen=null){
let fees=null;const ids=c.rows.map(m=>m.id),headroom=c.rows.map(m=>m.H);
if(frozen!==null&&policy!=="performance")fees=c.rows.map(m=>frozen[m.id]);
else if(policy==="equal")fees=allocate(c.K,c.rows.map(()=>1),ids);
else if(policy==="capacity"){if(headroom.every(h=>h>=0)&&sum(headroom)>=c.K)fees=allocate(c.K,headroom,ids);}
else if(policy==="performance")fees=c.rows.map(m=>Math.min(Math.floor(Math.max(0,m.G)/2),Math.max(0,m.H)));
else throw Error("unknown policy");
if(fees===null)return {policy,feasible:false,reason:"insufficient_nonnegative_fee_capacity",headroomTotal:sum(headroom),minimumHeadroom:Math.min(...headroom),fees:null};
const rows=c.rows.map((m,i)=>({...m,fee:fees[i],retained:m.G-m.setupMonthly-fees[i]}));
const revenue=sum(fees),operatorNet=revenue-c.K,operatorRecurringNet=revenue-c.recurring,retainedTotal=sum(rows.map(m=>m.retained)),minimumRetained=Math.min(...rows.map(m=>m.retained)),feasible=minimumRetained>=100&&operatorNet>=0;
check(fees.every(f=>Number.isSafeInteger(f)&&f>=0),"integer fee");
check(retainedTotal+operatorNet===sum(c.rows.map(m=>m.G-m.setupMonthly))-c.K,"combined accounting identity");
check(!feasible||rows.every(m=>m.fee<=m.H&&m.retained>=100),"feasible member floor");
if(frozen===null&&["equal","capacity"].includes(policy))check(revenue===c.K,"exact recovery");
if(policy==="performance")check(rows.every(m=>m.fee<=Math.max(0,m.H)&&m.fee<=Math.floor(Math.max(0,m.G)/2)),"performance cap");
return {policy,feasible,reason:feasible?null:minimumRetained<100&&operatorNet<0?"member_and_operator_shortfall":minimumRetained<100?"member_floor":"operator_shortfall",headroomTotal:sum(headroom),minimumHeadroom:Math.min(...headroom),fees:Object.fromEntries(rows.map(m=>[m.id,m.fee])),rows,revenue,operatorNet,operatorRecurringNet,retainedTotal,minimumRetained,sixMonthMemberNet:6*retainedTotal,sixMonthOperatorNet:6*operatorNet};
}
const cases=[];
for(const factor of factors)for(let mask=1;mask<256;mask++){const c=context(mask,factor);cases.push({context:c,plans:Object.fromEntries(policies.map(p=>[p,evaluate(c,p)]))});}
for(let mask=1;mask<256;mask++){const rows=factors.map(f=>context(mask,f));for(let i=0;i<rows[0].n;i++)check(rows[0].rows[i].gross<=rows[1].rows[i].gross&&rows[1].rows[i].gross<=rows[2].rows[i].gross,"realization monotonicity");}
function best(factor,policy){return cases.filter(x=>x.context.factor===factor&&x.plans[policy].feasible).sort((a,b)=>b.context.n-a.context.n||b.plans[policy].retainedTotal-a.plans[policy].retainedTotal||a.context.mask-b.context.mask)[0]??null;}
const summary=factors.map(factor=>({factor,policies:Object.fromEntries(policies.map(p=>{const b=best(factor,p);return [p,{feasibleSubsets:cases.filter(x=>x.context.factor===factor&&x.plans[p].feasible).length,maxMembers:b?.context.n??0,best:b?{context:b.context,plan:b.plans[p]}:null}]})),fullCohort:cases.find(x=>x.context.factor===factor&&x.context.mask===255)}));
const stress={};for(const p of policies){const b=best(100,p);if(!b){stress[p]=null;continue}const m=b.context.mask,fees=b.plans[p].fees,scenario=(name,mask,factor)=>{const c=context(mask,factor),plan=evaluate(c,p,p==="performance"?null:fees);return {name,context:c,plan};};stress[p]=[scenario("nominal",m,100),scenario("realization_75",m,75),scenario("realization_50",m,50),...M.flatMap((v,i)=>m&(1<<i)?[scenario("withdraw_"+v.id,m&~(1<<i),100),scenario("withdraw_"+v.id+"_and_75",m&~(1<<i),75)]:[])];}
const full=summary[2].fullCohort;
check(full.context.spend===500000&&full.context.bps===500&&full.context.K===10500,"full hand context");
check(sum(full.context.rows.map(m=>m.gross))===25000&&sum(full.context.rows.map(m=>m.H))===17500,"full hand headroom");
check(!full.plans.equal.feasible&&full.plans.capacity.feasible,"headroom versus equal");
check(!summary[0].policies.capacity.best,"no half realization cohort");
check(allocate(7,[2,5],["A","B"]).join(",")==="2,5","hand capacity");
check(cases.length===765,"case count");
return {status:"SYNTHETIC_ADOPTION_COST_RECOVERY_SCREEN",checks,inputs:{members:M,factors,policies,horizonMonths:6},summary,stress,cases};
}
const a=runIP016(),b=runIP016();if(JSON.stringify(a)!==JSON.stringify(b))throw Error('non deterministic');console.log(JSON.stringify(a));
