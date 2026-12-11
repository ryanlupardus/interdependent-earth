'use strict';
function runIP002(){
 const seed=12082026;let state=seed>>>0;function rand(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}function int(a,b){return a+Math.floor(rand()*(b-a+1))}function sum(a){return a.reduce((s,v)=>s+v,0)}
 const regimes=["efficient","transfer_risk","expensive_coordination","incomplete_evidence"],policies=["individual_price","single_pool","multi_pool_price","relational_surplus"];let checks=0;function assert(c,m){checks++;if(!c)throw Error(m)}
 function make(r,id){
 const transfer=r==="transfer_risk",expensive=r==="expensive_coordination",incomplete=r==="incomplete_evidence";
 const buyers=Array.from({length:5},()=>{const q=int(8,22),p=int(96,116),m=transfer?int(30,44):int(12,25);return {q,price:q*p,incMargin:q*m}});
 const suppliers=Array.from({length:3},()=>({capacity:int(24,65),unitPrice:int(84,100),variable:transfer?int(72,86):int(47,71),dispatch:int(45,150),discount:int(3,9),threshold:int(25,40)}));
 const edges=buyers.map(()=>suppliers.map(()=>({compatible:rand()<.86,evidence:rand()<(incomplete?.45:.98)})));
 return {id,regime:r,buyers,suppliers,edges,fixed:expensive?int(350,800):int(20,150),perBuyer:expensive?int(90,160):int(10,45)};
 }
 function assess(x,a,p){
 const pooled=p!=="individual_price",counts=x.suppliers.map(()=>0),qty=x.suppliers.map(()=>0);
 const active=a.map((s,i)=>s>=0?i:-1).filter(i=>i>=0);
 if(!active.length)return {assignment:[...a],active:0,B:0,S:0,L:0,W:0,fee:0,missing:0,buyerSavings:x.buyers.map(()=>0),supplierMargins:x.suppliers.map(()=>0),compensationCeiling:0,uncoveredLoss:0};
 for(const i of active){const s=a[i];if(!x.edges[i][s].compatible)return null;counts[s]++;qty[s]+=x.buyers[i].q}
 if(p==="single_pool"&&counts.filter(n=>n>0).length>1)return null;
 if(qty.some((q,j)=>q>x.suppliers[j].capacity))return null;
 const fees=x.buyers.map(()=>0),bs=x.buyers.map(()=>0),receipts=x.suppliers.map(()=>0),costs=x.suppliers.map(()=>0);
 const baseFee=Math.floor(x.fixed/active.length),rem=x.fixed%active.length;
 let avoided=0,loss=0,missing=0;
 for(const [k,i] of active.entries()){
 const j=a[i],b=x.buyers[i],s=x.suppliers[j],volume=pooled?qty[j]:b.q;
 const price=b.q*(s.unitPrice-(volume>=s.threshold?s.discount:0));
 fees[i]=baseFee+(k<rem?1:0)+x.perBuyer;bs[i]=b.price-price-fees[i];
 if(bs[i]<0)return null;
 receipts[j]+=price;costs[j]+=b.q*s.variable;avoided+=b.price-b.incMargin;loss+=b.incMargin;missing+=x.edges[i][j].evidence?0:1;
 if(!pooled&&price-b.q*s.variable-s.dispatch<2*b.q)return null;
 }
 for(let j=0;j<qty.length;j++)if(qty[j])costs[j]+=x.suppliers[j].dispatch*(pooled?1:counts[j]);
 const margins=receipts.map((r,j)=>r-costs[j]);if(margins.some((m,j)=>m<2*qty[j]))return null;
 const B=sum(bs),S=sum(margins),L=loss,fee=sum(fees),W=B+S-L;
 assert(W===avoided-sum(costs)-fee,"accounting identity");assert(fee===x.fixed+active.length*x.perBuyer,"fee identity");
 assert(bs.every(v=>v>=0)&&margins.every((v,j)=>v>=2*qty[j]),"participation constraints");assert(qty.every((v,j)=>v<=x.suppliers[j].capacity),"capacity");assert(active.every(i=>x.edges[i][a[i]].compatible),"compatibility");
 if(p==="relational_surplus"&&(missing||W<=0))return null;
 return {assignment:[...a],active:active.length,B,S,L,W,fee,missing,buyerSavings:bs,supplierMargins:margins,compensationCeiling:Math.min(L,B+S),uncoveredLoss:Math.max(0,L-B-S)};
 }
 function solve(x,p){
 let best=assess(x,[-1,-1,-1,-1,-1],p);let feasible=0;
 for(let n=0;n<1024;n++){let t=n;const a=[];for(let i=0;i<5;i++){a.push(t%4-1);t=Math.floor(t/4)}const v=assess(x,a,p);if(!v)continue;feasible++;if(p==="relational_surplus"?(v.W>best.W||(v.W===best.W&&v.B>best.B)):v.B>best.B)best=v;}
 assert(best.active===0||best.B>=0,"winner buyer nonloss");if(p==="relational_surplus")assert(!best.missing&&(best.active===0||best.W>0),"relational guard");
 return {...best,feasible};
 }
 const rows=[];for(const r of regimes)for(let i=0;i<80;i++){const x=make(r,`${r}-${String(i).padStart(2,"0")}`);const outcomes=Object.fromEntries(policies.map(p=>[p,solve(x,p)]));assert(outcomes.multi_pool_price.B>=outcomes.single_pool.B,"nested single");assert(outcomes.multi_pool_price.B>=outcomes.relational_surplus.B,"buyer objective bound");if(!outcomes.multi_pool_price.missing)assert(outcomes.relational_surplus.W>=Math.max(0,outcomes.multi_pool_price.W),"surplus objective bound");rows.push({input:x,outcomes})}
 function fixture(incMargin,evidence){return {id:"adversarial",regime:"fixture",buyers:Array.from({length:5},(_,i)=>({q:10,price:1000,incMargin:i===0?incMargin:100})),suppliers:[{capacity:10,unitPrice:80,variable:60,dispatch:10,discount:0,threshold:100},...Array.from({length:2},()=>({capacity:0,unitPrice:100,variable:90,dispatch:10,discount:0,threshold:100}))],edges:Array.from({length:5},(_,i)=>Array.from({length:3},(_,j)=>({compatible:i===0&&j===0,evidence}))),fixed:10,perBuyer:10}}
 const fx1=fixture(400,true),fx2=fixture(100,false),fx3=fixture(100,true);const fixtures=[fx1,fx2,fx3].map(x=>({input:x,outcomes:Object.fromEntries(policies.map(p=>[p,solve(x,p)]))}));
 assert(fixtures[0].outcomes.multi_pool_price.B===180&&fixtures[0].outcomes.multi_pool_price.W===-30&&fixtures[0].outcomes.relational_surplus.active===0,"transfer fixture");
 assert(fixtures[1].outcomes.multi_pool_price.W===270&&fixtures[1].outcomes.relational_surplus.active===0,"missing evidence fixture");
 assert(fixtures[2].outcomes.relational_surplus.W===270,"verified fixture");
 const summary={};for(const r of regimes){const group=rows.filter(z=>z.input.regime===r);summary[r]={};for(const p of policies){const z=group.map(z=>z.outcomes[p]);summary[r][p]={meanBuyer:sum(z.map(v=>v.B))/z.length,meanSurplus:sum(z.map(v=>v.W))/z.length,meanIncumbentLoss:sum(z.map(v=>v.L))/z.length,active:z.filter(v=>v.active).length,negative:z.filter(v=>v.W<0).length,missing:z.filter(v=>v.missing).length,positive:z.filter(v=>v.W>0).length};}const dif=group.map(z=>({w:z.outcomes.relational_surplus.W-z.outcomes.multi_pool_price.W,b:z.outcomes.multi_pool_price.B-z.outcomes.relational_surplus.B}));summary[r].comparison={meanSurplusDifference:sum(dif.map(v=>v.w))/group.length,meanBuyerSavingsSacrificed:sum(dif.map(v=>v.b))/group.length,relationalLowerSurplus:dif.filter(v=>v.w<0).length,relationalHigherSurplus:dif.filter(v=>v.w>0).length};}
 return {seed,instances:rows.length,checks,summary,fixtures,rows};
}
const a=runIP002(),b=runIP002();
if(JSON.stringify(a)!==JSON.stringify(b))throw Error('deterministic replay failed');
console.log(JSON.stringify(a,null,2));
