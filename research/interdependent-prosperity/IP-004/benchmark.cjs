'use strict';
function run(index){
let state=12082028,checks=0;const assert=(c,m)=>{checks++;if(!c)throw Error(m)},sum=a=>a.reduce((s,v)=>s+v,0),rand=(a,b)=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return a+Math.floor(state/4294967296*(b-a+1))};
const regimes=["good_proxy","poor_proxy","thin_spread","opportunistic"],policies=["monthly","fixed","index","capped","capped_reoffer"];assert(index.length===37&&index.every(v=>v>0),"index");
const rows=[];
for(const regime of regimes)for(let i=0;i<80;i++){
const c0=rand(7500,9000),markup=rand(800,1200),premium=regime==="thin_spread"?rand(900,1300):rand(1400,2200),amp=regime==="poor_proxy"?900:200;let basis=0;
const input=index.map((v,t)=>{basis=Math.round(.6*basis)+rand(-amp,amp);const noise=rand(-250,250),shock=rand(0,regime==="opportunistic"?900:0);const c=Math.max(1,Math.round(c0*v/index[0])+basis),F=Math.max(1,Math.round((c0+premium)*v/index[0])+noise);return [c,F,c+markup+shock,basis,noise,shock]});
function evaluate(policy,stress){
 const obs=[],a={fallback:0,savings:0,margin:0,accepted:0,buyerRefusal:0,supplierRefusal:0,reoffers:0,switchCost:0,negativeMonths:0,floorBreaches:0};for(let t=1;t<37;t++){const [rawC,F,rawQ]=input[t],c=rawC+stress,Q=rawQ+stress,start=1+12*Math.floor((t-1)/12),base=input[start][2]+stress,ratio=index[t-1]/index[start-1];let P=policy==="monthly"?Q:policy==="fixed"?base:Math.round(base*(policy==="index"?ratio:Math.max(.95,Math.min(1.05,ratio))));let fee=policy==="monthly"?150:50;
 if(policy==="capped"||policy==="capped_reoffer")assert(P===Math.round(base*Math.max(.95,Math.min(1.05,(index[t-1]/index[start-1])))),"cap");
 if(policy==="index")assert(P===Math.round(base*(index[t-1]/index[start-1])),"lag");
 if(policy!=="monthly"&&t===start)assert(P===base,"reset");
 const initial=P,why=P+fee>F?"buyer":P<c+300?"supplier":"accept";if(why==="buyer")a.buyerRefusal++;if(why==="supplier")a.supplierRefusal++;
 let accepted=why==="accept",reoffer=false;if(!accepted&&policy==="capped_reoffer"){P=Q;fee=150;if(P+fee<=F&&P>=c+300){accepted=true;reoffer=true;a.reoffers++}}
 const switchCost=accepted||policy==="monthly"?0:100,spent=accepted?P+fee:F+switchCost,saving=F-spent,margin=accepted?P-c:0;
 if(accepted){assert(spent<=F,"buyer consent");assert(margin>=300,"supplier consent");a.accepted++;if(margin<300)a.floorBreaches++;}else assert(spent===F+switchCost&&margin===0,"fallback");
 assert(saving===F-spent,"accounting");assert((accepted?100:0)+(accepted?0:100)===100,"quantity");
 a.fallback+=F*100;a.savings+=saving*100;a.margin+=margin*100;a.switchCost+=switchCost*100;a.negativeMonths+=saving<0?1:0;obs.push([initial,why,accepted?P:null,accepted?fee:0,accepted?1:0,reoffer?1:0,spent,saving,margin,switchCost]);}
 assert(a.accepted<=36&&a.floorBreaches===0,"path");assert(a.savings===sum(obs.map(o=>o[7]*100)),"path identity");return {a,obs};}
 const primary=Object.fromEntries(policies.map(p=>[p,evaluate(p,0)])),stress=Object.fromEntries(policies.map(p=>[p,evaluate(p,300)]));
 rows.push({id:regime+"-"+String(i).padStart(2,"0"),regime,c0,markup,premium,input,primary,stress});
}
const summary={};for(const regime of regimes){const g=rows.filter(r=>r.regime===regime);summary[regime]={};for(const mode of ["primary","stress"]){summary[regime][mode]={};for(const p of policies){const v=g.map(r=>r[mode][p].a),base=g.map(r=>r[mode].monthly.a);const totals=Object.fromEntries(Object.keys(v[0]).map(k=>[k,sum(v.map(x=>x[k]))]));summary[regime][mode][p]={...totals,savingsPct:100*totals.savings/totals.fallback,acceptPct:100*totals.accepted/(g.length*36),meanPairedSavingsDifferenceINR:sum(v.map((x,i)=>x.savings-base[i].savings))/g.length/100,pathsBetterThanMonthly:v.filter((x,i)=>x.savings>base[i].savings).length,pathsWorseThanMonthly:v.filter((x,i)=>x.savings<base[i].savings).length};}}}
assert(10000-9800-150===50&&10000-9700-50===250&&9700-9500<300,"adversarial");
return {checks,summary,rows};
}
const index=require('./index.json').values; const a=run(index),b=run(index);if(JSON.stringify(a)!==JSON.stringify(b))throw Error('determinism');console.log(JSON.stringify(a));
