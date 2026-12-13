"use strict";
// Run: node benchmark.js
function experiment(){
 const assert=(b,m)=>{if(!b)throw Error(m)};
 const q=10,H=10,requiredBuffer=0;
 // D: net direct emissions avoided after sharing operations; m: incremental expenditure intensity;
 // g: residual non-overlapping time-shift emission cost per hour. All emissions in tenths kg CO2e.
 const worlds=[
 {id:"normal",S:100,D:200,m:3,g:5,u:1},
 {id:"weak_savings",S:40,D:80,m:3,g:5,u:1},
 {id:"time_rebound",S:100,D:200,m:3,g:40,u:1},
 {id:"shifted_work",S:40,D:80,m:3,g:5,u:4}
 ];
 const cases=worlds.map(w=>{
 const rows=[];
 for(let h=0;h<=H;h++){
 const remaining=w.S-q*h;
 const cashOK=remaining>=requiredBuffer;
 const netHours=h-w.u;
 const emissions=cashOK?w.D-w.m*remaining-w.g*h:null;
 const qualifies=cashOK&&netHours>0&&emissions>0;
 rows.push({h,remaining,cashOK,netHours,emissionsTenths:emissions,qualifies});
 if(cashOK)assert(emissions===w.D-w.m*w.S+(w.m*q-w.g)*h,"decomposition");
 }
 const passing=rows.filter(r=>r.qualifies).map(r=>r.h);
 return {...w,slopeTenths:w.m*q-w.g,passing,rows};
 });
 const namedSets=[{id:"two_savings_levels",ids:["normal","weak_savings"]},{id:"unobserved_time_rebound",ids:["normal","weak_savings","time_rebound"]},{id:"burden_shift_stress",ids:["normal","weak_savings","shifted_work"]}];
 let policyEvaluations=0;
 const comparisons=namedSets.map(set=>{
 const group=cases.filter(c=>set.ids.includes(c.id));
 const fixed=Array.from({length:H+1},(_,i)=>i).filter(h=>group.every(c=>c.rows[h].qualifies));
 const signals=[...new Set(group.map(c=>c.S))].sort((a,b)=>a-b);
 const policies=[];
 function enumerate(j,choices){
 if(j===signals.length){
 const results=group.map(c=>({world:c.id,h:choices[String(c.S)],row:c.rows[choices[String(c.S)]]}));
 policyEvaluations++;
 if(results.every(x=>x.row.qualifies))policies.push({choices:{...choices},results});
 return;
 }
 for(let h=0;h<=H;h++)enumerate(j+1,{...choices,[String(signals[j])]:h});
 }
 enumerate(0,{});
 const independent=group.map(c=>({id:c.id,passing:c.passing}));
 return {id:set.id,ids:set.ids,fixed,signals,conditionalPolicies:policies,perfectInformation:independent.every(c=>c.passing.length>0),independent};
 });
 const normalized=[
 {source:"Swiss household goods",doi:"10.1016/j.clrc.2024.100210",rebound:[102,102]},
 {source:"UK food sharing, GHG",doi:"10.1111/jiec.13319",rebound:[59,94]},
 {source:"Municipal furniture reuse",doi:"10.1016/j.spc.2024.12.019",rebound:[82,167]}
 ].map(x=>({...x,residualPer100:[100-x.rebound[1],100-x.rebound[0]]}));
 assert(cases[0].passing.join(",")==="5,6,7,8,9,10","normal");
 assert(cases[1].passing.join(",")==="2,3,4","weak");
 assert(cases[2].passing.length===0&&cases[3].passing.length===0,"negative cases");
 assert(comparisons[0].fixed.length===0&&comparisons[0].conditionalPolicies.length===18,"observed saving adaptation");
 assert(comparisons[1].conditionalPolicies.length===0&&comparisons[2].conditionalPolicies.length===0,"stress no solution");
 return {status:"SYNTHETIC_SCENARIO_CHECK_NOT_EMPIRICAL",q,H,requiredBuffer,normalized,cases,comparisons,policyEvaluations};
}
const output=experiment();
if(JSON.stringify(output)!==JSON.stringify(experiment()))throw Error("repeatability");
console.log(JSON.stringify(output,null,2));
