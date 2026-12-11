'use strict';
function runIP013(){
"use strict";
const demand=10, groups={corridor_N:12,material_X:9,local_power:12,corridor_S:6,local_material:5}, suppliers=[
{id:"A",local:true,cap:8,cost:1000,fee:100,uses:["corridor_N","material_X","local_power"]},
{id:"B",local:true,cap:7,cost:1050,fee:100,uses:["corridor_N","material_X","local_power"]},
{id:"C",local:false,cap:10,cost:900,fee:200,uses:["corridor_N"]},
{id:"D",local:false,cap:6,cost:1250,fee:300,uses:["corridor_S"]},
{id:"E",local:true,cap:5,cost:1450,fee:400,uses:["local_material","local_power"]}];
let checks=0;const check=(ok,msg)=>{checks++;if(!ok)throw Error(msg)},sum=a=>a.reduce((s,v)=>s+v,0),indices=m=>suppliers.map((_,i)=>i).filter(i=>m&(1<<i)),ids=m=>indices(m).map(i=>suppliers[i].id),fee=m=>sum(indices(m).map(i=>suppliers[i].fee)),pop=m=>indices(m).length,lex=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0};
const scenarios=[{id:"normal",groupsOff:[],suppliersOff:[],design:false},...Object.keys(groups).map(k=>({id:k+"_off",groupsOff:[k],suppliersOff:[],design:true})),...suppliers.map(s=>({id:s.id+"_off",groupsOff:[],suppliersOff:[s.id],design:true})),{id:"compound_N_power",groupsOff:["corridor_N","local_power"],suppliersOff:[],design:false},{id:"E_unqualified",groupsOff:[],suppliersOff:["E"],design:false},{id:"N_E_unqualified",groupsOff:["corridor_N"],suppliersOff:["E"],design:false}];
function caps(s){return {g:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,s.groupsOff.includes(k)?0:v])),p:suppliers.map(x=>s.suppliersOff.includes(x.id)?0:x.cap)}}
function better(a,b){return b===null||a.cost<b.cost||(a.cost===b.cost&&lex(a.q,b.q)<0)}
function curves(s){
 const {g,p}=caps(s),raw=Array.from({length:32},()=>Array(demand+1).fill(null)),div=Array.from({length:32},()=>Array(demand+1).fill(null)),q=[0,0,0,0,0];
 let leaves=0,feasible=0;
 function visit(i,n,mask,cost){
 if(i===suppliers.length){
 leaves++;if(Object.keys(g).some(k=>sum(suppliers.map((a,j)=>a.uses.includes(k)?q[j]:0))>g[k]))return;
 feasible++;const z={cost,q:q.slice()};if(better(z,raw[mask][n]))raw[mask][n]=z;
 if(Math.max(...q)<=6&&better(z,div[mask][n]))div[mask][n]=z;return;
 }
 for(let v=0;v<=Math.min(p[i],demand-n);v++){q[i]=v;visit(i+1,n+v,mask|(v?1<<i:0),cost+v*suppliers[i].cost)}q[i]=0;
 }
 visit(0,0,0,0);
 function forMask(m,table){return Array.from({length:demand+1},(_,n)=>{let best=null;for(let sub=m;;sub=(sub-1)&m){const a=table[sub][n];if(a&&better(a,best))best=a;if(!sub)break}return best?{cost:best.cost+fee(m),q:best.q.slice()}:null})}
 const result=Array.from({length:31},(_,i)=>({mask:i+1,normalCurve:forMask(i+1,raw),diversifiedCurve:s.id==="normal"?forMask(i+1,div):null}));
 for(const r of result)for(const [type,curve] of [["ordinary",r.normalCurve],["diversified",r.diversifiedCurve]])if(curve)for(const [n,z] of curve.entries())if(z){
 check(sum(z.q)===n,"quantity identity");check(z.q.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=p[i]&&(!v||!!(r.mask&(1<<i)))),"supplier cap and portfolio");check(Object.keys(g).every(k=>sum(suppliers.map((a,j)=>a.uses.includes(k)?z.q[j]:0))<=g[k]),"shared capacity");check(z.cost===fee(r.mask)+sum(z.q.map((v,i)=>v*suppliers[i].cost)),"cash identity");if(type==="diversified")check(Math.max(...z.q)<=6,"diversification cap");}
 return {scenario:s,leaves,feasible,curves:result};
}
const tables=scenarios.map(curves),lookup=(s,m,div=false)=>tables.find(x=>x.scenario.id===s).curves[m-1][div?"diversifiedCurve":"normalCurve"];
const normal=(m,div=false)=>lookup("normal",m,div)[demand];
function maxService(curve,budget=Infinity){for(let n=demand;n>=0;n--)if(curve[n]&&curve[n].cost<=budget)return {lots:n,...curve[n],budgetFeasible:true};return {lots:0,cost:null,q:null,budgetFeasible:false}}
const design=scenarios.filter(x=>x.design).map(x=>x.id),allMasks=Array.from({length:31},(_,i)=>i+1);
const ordinaryComparator=(x,y,div=false)=>normal(x,div).cost-normal(y,div).cost||pop(x)-pop(y)||x-y;
const costOnly=allMasks.filter(m=>normal(m)).sort((a,b)=>ordinaryComparator(a,b))[0];
const localOnly=allMasks.filter(m=>indices(m).every(i=>suppliers[i].local)&&normal(m)).sort((a,b)=>ordinaryComparator(a,b))[0];
const nominalDiversified=allMasks.filter(m=>normal(m,true)).sort((a,b)=>ordinaryComparator(a,b,true))[0];
function evaluate(m,cap){
 const stress=Object.fromEntries(design.map(s=>[s,maxService(lookup(s,m),cap).lots]));
 return {mask:m,suppliers:ids(m),normalCost:normal(m).cost,worst:Math.min(...Object.values(stress)),sumLots:sum(Object.values(stress)),stress};
}
function robust(normalCap,emergencyCap){
 const all=allMasks.filter(m=>normal(m)&&normal(m).cost<=normalCap).map(m=>evaluate(m,emergencyCap));
 all.sort((a,b)=>b.worst-a.worst||a.normalCost-b.normalCost||b.sumLots-a.sumLots||pop(a.mask)-pop(b.mask)||a.mask-b.mask);
 return all[0]??null;
}
const main=robust(11000,14000);
function policy(name,m,div=false){
 const n=normal(m,div);return {name,mask:m,suppliers:ids(m),readinessFee:fee(m),normal:n,normalPremium:n.cost-normal(costOnly).cost,scenarios:scenarios.filter(s=>s.id!=="normal").map(s=>{const c=lookup(s.id,m),phys=maxService(c),funded=maxService(c,14000);return {id:s.id,design:s.design,physicalLots:phys.lots,fullCost:c[demand]?.cost??null,fundedLots:funded.lots,fundedCost:funded.cost,allocation:funded.q,budgetFeasible:funded.budgetFeasible}})}
}
const policies=[policy("least_cost",costOnly),policy("local_only",localOnly),policy("nominal_diversification",nominalDiversified,true),policy("stress_aware",main.mask)];
for(const p of policies){p.worstDesignFundedLots=Math.min(...p.scenarios.filter(s=>s.design).map(s=>s.fundedLots));p.worstDesignPhysicalLots=Math.min(...p.scenarios.filter(s=>s.design).map(s=>s.physicalLots));}
const grid=[];for(const normalCap of [9500,10000,11000,12000])for(const emergencyCap of [10000,12000,14000,16000])grid.push({normalCap,emergencyCap,chosen:robust(normalCap,emergencyCap)});
for(const a of grid)for(const b of grid)if(a.normalCap<=b.normalCap&&a.emergencyCap<=b.emergencyCap)check((a.chosen?.worst??-1)<=(b.chosen?.worst??-1),"budget monotonicity");
const full=allMasks.filter(m=>normal(m)&&normal(m).cost<=11000&&design.every(s=>lookup(s,m)[demand])).map(m=>({mask:m,suppliers:ids(m),normalCost:normal(m).cost,minEmergencyCap:Math.max(...design.map(s=>lookup(s,m)[demand].cost))})).sort((a,b)=>a.minEmergencyCap-b.minEmergencyCap||a.normalCost-b.normalCost||pop(a.mask)-pop(b.mask)||a.mask-b.mask);
for(const m of allMasks){
 for(const s of scenarios){const curve=lookup(s.id,m);check(maxService(curve).lots<=maxService(lookup("normal",m)).lots,"shock cannot increase physical max");for(const B of [10000,12000,14000])check(maxService(curve,B).lots<=maxService(curve,B+2000).lots,"funded monotone");}
}
let smallBest=0;for(let a=0;a<=5;a++)for(let b=0;b<=5;b++)if(a+b<=5)smallBest=Math.max(smallBest,a+b);
check(smallBest===5,"shared bottleneck fixture");
check(policies[0].normal.cost===9200,"cheap hand cost");
check(policies[0].scenarios.find(x=>x.id==="corridor_N_off").physicalLots===0,"common route cutoff");
check(policies[2].normal.q.every(v=>v<=6),"nominal allocation constraint");
check(policies[1].scenarios.find(x=>x.id==="local_power_off").physicalLots===0,"local shared dependency");
check(main.worst===policies[3].worstDesignFundedLots,"robust reported worst");
return {checks,inputs:{demand,groups,suppliers,scenarios},summary:{policies,grid,minFullServiceEmergencyBudget:full[0]??null,allFullServicePortfolios:full,enumeratedPortfolios:31,scenarios:scenarios.length,allocationLeaves:sum(tables.map(t=>t.leaves)),feasibleAllocationLeaves:sum(tables.map(t=>t.feasible))},tables};
}
const a=runIP013(),b=runIP013();if(JSON.stringify(a)!==JSON.stringify(b))throw Error('non deterministic');console.log(JSON.stringify(a));
