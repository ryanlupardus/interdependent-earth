"use strict";
// Analysis only; no random sampling or production privacy implementation.
// Run: node benchmark.js
function experiment(){
 const assert=(b,m)=>{if(!b)throw Error(m)};
 const n=8,pairs=["AB","AC","AD","BC","BD","CD"],complement=[5,4,3,2,1,0];
 const profiles=[];
 function visit(prefix,left){
   if(prefix.length===5){profiles.push([...prefix,left]);return;}
   for(let v=0;v<=left;v++)visit([...prefix,v],left-v);
 }
 visit([],n);
 const key=x=>x.join(",");
 const margins=x=>["A","B","C","D"].map(s=>x.reduce((a,v,i)=>a+(pairs[i].includes(s)?v:0),0));
 const score=x=>complement.map(i=>n-x[i]);
 const balanced=profiles.filter(x=>margins(x).every(v=>v===4));
 assert(profiles.length===1287&&balanced.length===15,"profile counts");
 const seen=new Set(balanced.map(x=>key(x)));
 assert(seen.size===15,"unique balanced");
 for(const x of profiles){const c=score(x);assert(x.every((v,i)=>v===n-c[complement[i]]),"reconstruction");}
 const twoQueryCount=new Set(balanced.map(x=>key(score(x).slice(0,2)))).size;
 const oneQueryCount=new Set(balanced.map(x=>score(x)[0])).size;
 assert(twoQueryCount===15&&oneQueryCount===5,"restricted aggregate reconstruction");
 // Differentiate aggregate profile reconstruction from identity disclosure.
 // Analytic privacy for one released categorical choice, replace-one adjacency.
 const mechanisms=[[1,1],[5,4],[3,2],[2,1],[4,1]];
 const checks=[];
 const byWorld=[];
 for(const [a,b] of mechanisms){
   const A=BigInt(a),B=BigInt(b);
   const weights=Array.from({length:n+1},(_,s)=>A**BigInt(s)*B**BigInt(n-s));
   const distributions=new Map(profiles.map(x=>{const w=score(x).map(s=>weights[s]);return [key(x),{w,z:w.reduce((a,b)=>a+b,0n)}]}));
   let directed=0,comparisons=0,maxRatio=1;
   for(const x of profiles){
     const p=distributions.get(key(x));
     for(let i=0;i<6;i++)if(x[i]>0)for(let j=0;j<6;j++)if(i!==j){
       const y=x.slice();y[i]--;y[j]++;
       const q=distributions.get(key(y));
       assert(q,"neighbor");directed++;
       for(let k=0;k<6;k++){
         assert(p.w[k]*q.z*B*B<=q.w[k]*p.z*A*A,"privacy ratio bound");
         const ratio=Number(p.w[k]*q.z)/Number(q.w[k]*p.z);
         maxRatio=Math.max(maxRatio,ratio);comparisons++;
       }
     }
   }
   const rows=balanced.map(x=>{
     const s=score(x),p=distributions.get(key(x));
     const z=Number(p.z),prob=p.w.map(w=>Number(w)/z);
     const expected=s.reduce((a,v,i)=>a+v*prob[i],0);
     const optimal=Math.max(...s);
     const floorFail=prob.reduce((a,v,i)=>a+(s[i]<7?v:0),0);
     return {profile:x,scores:s,expected,optimal,regret:optimal-expected,probBelowSeven:floorFail};
   });
   const range=arr=>[Math.min(...arr),Math.max(...arr)];
   checks.push({base:`${a}/${b}`,epsilon:2*Math.log(a/b),directedNeighborPairs:directed,exactRatioChecks:comparisons,maxObservedRatio:maxRatio,expectedCoverageRange:range(rows.map(x=>x.expected)),meanAcrossProfiles:rows.reduce((s,x)=>s+x.expected,0)/rows.length,worstProbBelowSeven:Math.max(...rows.map(x=>x.probBelowSeven)),worstRegret:Math.max(...rows.map(x=>x.regret))});
   byWorld.push({base:`${a}/${b}`,rows});
 }
 return {status:"SYNTHETIC_DISCLOSURE_AND_SELECTION_CHECK",n,pairs,complement,balanced,allProfiles:profiles.length,oneQueryCount,twoQueryCount,checks,byWorld};
}
const result=experiment();
if(JSON.stringify(result)!==JSON.stringify(experiment()))throw Error("repeatability");
console.log(JSON.stringify(result,null,2));
