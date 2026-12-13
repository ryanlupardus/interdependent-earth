// CND-009: finite synthetic purpose-neutrality audit; no personal data.
const rules=["purposeFree","fixedPriority","meritRank","disclosureGate","correlation","seedRotation","optionalCollection"];
const labels=["productive","personal","withheld"];
const pairs=[3,5,9,6,10,12];
function permutations(a){return a.length===0?[[]]:a.flatMap((x,i)=>permutations(a.filter((_,j)=>i!==j)).map(rest=>[x,...rest]));}
const seeds=permutations([0,1,2,3]);
function assign(rule,p,seed){
 if(!rules.includes(rule)||!Array.isArray(p)||p.length!==4||p.some(x=>!labels.includes(x))||!Number.isInteger(seed)||seed<0||seed>=24)throw Error("invalid input");
 const order=seeds[seed],mask=a=>a.reduce((m,i)=>m|(1<<i),0);
 switch(rule){
 case "purposeFree":case "optionalCollection":return mask(order.slice(0,2));
 case "fixedPriority":return 3;
 case "meritRank":return mask([...order].sort((a,b)=>Number(p[b]==="productive")-Number(p[a]==="productive")).slice(0,2));
 case "disclosureGate":return mask(order.filter(i=>p[i]!=="withheld").slice(0,2));
 case "correlation":return p[0]==="productive"?(seed%2?3:12):(seed%2?5:10);
 case "seedRotation":return mask(seeds[(seed+Number(p[0]==="productive"))%24].slice(0,2));
 }
}
function hist(out){const h=Array(16).fill(0);for(const m of out)h[m]++;return h;}
function marg(h){return Array.from({length:4},(_,i)=>h.reduce((n,c,m)=>n+((m&(1<<i))?c:0),0));}
function reference(rule,p){
 const choose=(a,k)=>k===0?[[]]:a.length<k?[]:choose(a.slice(1),k-1).map(t=>[a[0],...t]).concat(choose(a.slice(1),k));
 const a=[0,1,2,3],productive=a.filter(i=>p[i]==="productive"),other=a.filter(i=>p[i]!=="productive");let selected;
 switch(rule){
 case "purposeFree":case "seedRotation":case "optionalCollection":selected=choose(a,2);break;
 case "fixedPriority":selected=[[0,1]];break;
 case "correlation":selected=p[0]==="productive"?[[0,1],[2,3]]:[[0,2],[1,3]];break;
 case "disclosureGate":{const e=a.filter(i=>p[i]!=="withheld");selected=choose(e,Math.min(2,e.length));break;}
 case "meritRank":selected=productive.length>=2?choose(productive,2):choose(other,2-productive.length).map(t=>productive.concat(t));break;
 }
 const h=Array(16).fill(0);
 for(const s of selected)h[s.reduce((n,i)=>n+(1<<i),0)]+=24/selected.length;
 return h;
}
function run(){
 let assertions=0,referenceChecks=0,edgeChecks=0;
 const check=(v,m)=>{if(!v)throw Error(m);assertions++},eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const profiles=Array.from({length:81},(_,n)=>Array.from({length:4},(_,i)=>labels[Math.floor(n/3**i)%3]));
 const edges=[];for(let i=0;i<81;i++)for(let j=i+1;j<81;j++)if(profiles[i].filter((x,k)=>x!==profiles[j][k]).length===1)edges.push([i,j]);
 const results={};
 for(const rule of rules){
  const data=profiles.map(p=>{
   const out=seeds.map((_,i)=>assign(rule,p,i)),h=hist(out),m=marg(h);
   check(eq(h,reference(rule,p)),"reference "+rule);referenceChecks++;
   check(h.reduce((a,b)=>a+b,0)===24&&out.every(x=>x>=0&&x<=15&&[0,1,2,4,8,...pairs].includes(x)),"capacity");
   return {out,h,m};
  });
  let marginalEdges=0,jointEdges=0,seedEdges=0,maxTV=0,maxMarg=0,maxSeed=0,maxWithheldLoss=0;
  for(const [i,j] of edges){
   const a=data[i],b=data[j],gap=Math.max(...a.m.map((x,k)=>Math.abs(x-b.m[k]))),tv=a.h.reduce((n,x,k)=>n+Math.abs(x-b.h[k]),0)/2,seed=a.out.filter((x,k)=>x!==b.out[k]).length;
   check(tv>=gap&&seed>=tv,"bounds "+rule);edgeChecks++;
   marginalEdges+=Number(gap>0);jointEdges+=Number(tv>0);seedEdges+=Number(seed>0);
   maxTV=Math.max(maxTV,tv);maxMarg=Math.max(maxMarg,gap);maxSeed=Math.max(maxSeed,seed);
   const k=profiles[i].findIndex((x,k)=>x!==profiles[j][k]);
   if(profiles[j][k]==="withheld")maxWithheldLoss=Math.max(maxWithheldLoss,a.m[k]-b.m[k]);
   if(profiles[i][k]==="withheld")maxWithheldLoss=Math.max(maxWithheldLoss,b.m[k]-a.m[k]);
  }
  const minimalIntake=["purposeFree","fixedPriority"].includes(rule);
  results[rule]={minimalIntake,marginalEdges,jointEdges,seedEdges,maxTVNumerator:maxTV,maxMarginalNumerator:maxMarg,maxSeedMismatchNumerator:maxSeed,maxWithheldLossNumerator:maxWithheldLoss,denominator:24,equalClaimMarginals:data.every(r=>r.m.every(x=>x===12)),profiles:profiles.map((p,i)=>({p,counts:data[i].h,marginalCounts:data[i].m}))};
 }
 const r=results;
 check(edges.length===324,"edge count");
 check(r.purposeFree.jointEdges===0&&r.purposeFree.seedEdges===0&&r.purposeFree.equalClaimMarginals&&r.purposeFree.minimalIntake,"neutral baseline");
 check(r.fixedPriority.jointEdges===0&&!r.fixedPriority.equalClaimMarginals,"invariance not fairness");
 check(r.meritRank.maxMarginalNumerator===16&&r.meritRank.maxWithheldLossNumerator===16,"ranking");
 check(r.disclosureGate.maxWithheldLossNumerator===24,"disclosure penalty");
 check(r.correlation.marginalEdges===0&&r.correlation.maxTVNumerator===24&&r.correlation.equalClaimMarginals,"joint-only channel");
 check(r.seedRotation.jointEdges===0&&r.seedRotation.seedEdges>0,"fixed-seed difference");
 check(r.optionalCollection.jointEdges===0&&!r.optionalCollection.minimalIntake,"unnecessary intake");
 let rejected=false;try{assign("purposeFree",labels,0)}catch{rejected=true}check(rejected,"invalid input");
 return {assertions,referenceChecks,edgeChecks,profiles:81,edgesPerRule:edges.length,rules:results};
}
console.log(JSON.stringify(run(),null,2));
