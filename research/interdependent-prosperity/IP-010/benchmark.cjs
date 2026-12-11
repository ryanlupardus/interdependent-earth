'use strict';
function runIP010(){
"use strict";
let checks=0;const check=(c,m)=>{checks++;if(!c)throw Error(m)};
const Q0=1000,N=20,workerHours=160,H0=N*workerHours,cap=H0*60*1000000,h0=192000000,L=400000,F=20000,v=80,p0=600,S0=100000;
function solve(x,adopt=true){
 const {f,g,b,A,D,discount}=x,p=p0*(100-discount)/100,a=adopt?A:0;
 const h=adopt?192*(1000000-f*g+100*b):h0,con=p-v;
 check(Number.isSafeInteger(h)&&h>0&&Number.isSafeInteger(p)&&con>0,"valid arithmetic");
 const qmax=Math.min(D,Math.floor(cap/h));
 const calc=q=>({q,requiredHours:h*q/60000000,releasedHours:(cap-h*q)/60000000,perWorkerReleasedHours:(cap-h*q)/60000000/N,revenue:p*q,payroll:L,nonlabor:F+v*q,aiCost:a,surplus:con*q-L-F-a});
 function frontier(K){
  const qmin=Math.max(Q0,Math.ceil((L+F+a+K)/con));const feasible=qmin<=qmax;
  let lo=null,hi=null,count=0;
  for(let q=Q0;q<=D;q++){if(h*q<=cap&&p*q-L-F-v*q-a>=K){if(lo===null)lo=q;hi=q;count++}}
  check(feasible===(count>0),"frontier feasibility");
  if(!feasible){check(lo===null&&hi===null,"no solution");return {feasible:false,qmin,qmax,reason:D<Q0?"demand":Math.floor(cap/h)<Q0?"time":"cash_floor"}}
  check(lo===qmin&&hi===qmax&&count===qmax-qmin+1,"enumerated endpoints");
  const low=calc(lo),high=calc(hi);
  check(low.surplus>=K&&high.surplus>=low.surplus&&low.releasedHours>=high.releasedHours&&high.releasedHours>=0,"frontier monotonic");
  for(const z of [low,high]){check(z.q>=Q0&&z.q<=D&&z.payroll===L,"output pay constraints");check(z.revenue-z.payroll-z.nonlabor-z.aiCost===z.surplus,"cash accounting");check(Math.abs(z.requiredHours+z.releasedHours-H0)<1e-8,"time accounting")}
  return {feasible:true,qmin,qmax,reason:null,count,maxTime:low,maxCash:high,positiveTime:cap-h*lo>0};
 }
 const atBase=calc(Q0);atBase.feasible=Q0<=qmax;
 return {hTicksPerUnit:h,p,netTimeSavingPct:100*(h0-h)/h0,atBase,strict:frontier(S0),reduced:frontier(50000)};
}
const rows=[];
for(const f of [20,50,80])for(const g of [-1900,0,1304,4000])for(const b of [200,500])for(const A of [5000,20000,50000])for(const D of [1000,1100,1300])for(const discount of [0,5,10]){
 const x={f,g,b,A,D,discount};rows.push({input:x,ai:solve(x),noAI:solve(x,false)})
}
check(rows.length===648,"grid size");check(Math.abs((1-1/1.15)*10000-1304)<.5,"productivity conversion");
const central={f:50,g:4000,b:500,A:20000,D:1100,discount:0};
const anchor=rows.find(z=>Object.keys(central).every(k=>z.input[k]===central[k]));
check(anchor.ai.atBase.requiredHours===2720&&anchor.ai.atBase.surplus===80000,"anchor");
check(anchor.ai.strict.qmin===1039&&anchor.ai.strict.qmax===1100,"anchor bounds");
check(anchor.noAI.strict.maxTime.surplus===100000&&anchor.noAI.strict.maxTime.releasedHours===0,"no AI baseline");
const stress=[["discount_5",{...central,discount:5}],["demand_900",{...central,D:900}],["fee_double",{...central,A:40000}],["review_plus_10pp",{...central,b:1500}],["combined",{...central,D:900,A:40000,b:1500}]].map(([name,input])=>({name,input,ai:solve(input),noAI:solve(input,false)}));
check(!stress[1].ai.strict.feasible&&!stress[1].noAI.strict.feasible,"demand shock");
check(!rows.find(z=>z.input.g===-1900).ai.strict.feasible,"slowdown");
function summarize(g){const counts={n:g.length,strictFeasible:g.filter(x=>x.ai.strict.feasible).length,strictPositiveTime:g.filter(x=>x.ai.strict.positiveTime).length,reducedFeasible:g.filter(x=>x.ai.reduced.feasible).length,reducedPositiveTime:g.filter(x=>x.ai.reduced.positiveTime).length,noAIStrictFeasible:g.filter(x=>x.noAI.strict.feasible).length,noAIStrictPositiveTime:g.filter(x=>x.noAI.strict.positiveTime).length,noAIReducedFeasible:g.filter(x=>x.noAI.reduced.feasible).length,newStrictFeasible:g.filter(x=>x.ai.strict.feasible&&!x.noAI.strict.feasible).length,strictLost:g.filter(x=>!x.ai.strict.feasible&&x.noAI.strict.feasible).length};counts.strictFailureReasons=Object.fromEntries(["demand","time","cash_floor"].map(k=>[k,g.filter(x=>x.ai.strict.reason===k).length]));return counts;}
const summary={overall:summarize(rows),byG:[-1900,0,1304,4000].map(g=>({g,...summarize(rows.filter(x=>x.input.g===g))})),byDiscount:[0,5,10].map(discount=>({discount,...summarize(rows.filter(x=>x.input.discount===discount))})),byDemand:[1000,1100,1300].map(D=>({D,...summarize(rows.filter(x=>x.input.D===D))})),byFee:[5000,20000,50000].map(A=>({A,...summarize(rows.filter(x=>x.input.A===A))}))};
return {assumptions:{Q0,N,workerHours,H0,L,F,v,p0,S0},checks,summary,anchor,stress,rows};
}
const a=runIP010(),b=runIP010();if(JSON.stringify(a)!==JSON.stringify(b))throw Error('nondeterministic');console.log(JSON.stringify(a));
