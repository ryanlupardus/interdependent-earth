"use strict";
// Run: node benchmark.js
function experiment(){
 const assert=(b,m)=>{if(!b)throw Error(m)};
 const names=["A","B","C","D"],pairs=[];
 for(let a=0;a<4;a++)for(let b=a+1;b<4;b++)pairs.push({id:names[a]+names[b],mask:(1<<a)|(1<<b)});
 const worlds=[];
 for(let a=0;a<=4;a++)for(let b=0;b<=4-a;b++){
  const c=4-a-b,counts=[a,b,c,c,b,a];
  const marg=names.map((_,i)=>pairs.reduce((s,p,j)=>s+((p.mask&(1<<i))?counts[j]:0),0));
  assert(marg.every(x=>x===4),"margins");
  assert(counts.reduce((s,x)=>s+x,0)===8,"population");
  const coverage=pairs.map(p=>{
   const n=pairs.reduce((s,q,j)=>s+((p.mask&q.mask)?counts[j]:0),0);
   const both=pairs.reduce((s,q,j)=>s+((p.mask&q.mask)===p.mask?counts[j]:0),0);
   assert(n===8-both,"inclusion-exclusion");
   return {pair:p.id,coverage:n,twoOptions:both};
  });
  worlds.push({counts,marg,coverage,best:Math.max(...coverage.map(x=>x.coverage)),average:coverage.reduce((s,x)=>s+x.coverage,0)/6});
 }
 // Independent enumeration of nonnegative pair-type counts, sum 8, each marginal four.
 let valid=0;
 function visit(prefix,total){
  if(prefix.length===6){
   if(total!==8)return;
   const marg=names.map((_,i)=>pairs.reduce((s,p,j)=>s+((p.mask&(1<<i))?prefix[j]:0),0));
   if(marg.every(x=>x===4)){
    valid++;
    assert(worlds.some(w=>w.counts.every((x,j)=>x===prefix[j])),"completeness");
   }
   return;
  }
  for(let v=0;v<=Math.min(4,8-total);v++)visit([...prefix,v],total+v);
 }
 visit([],0);
 assert(valid===15&&worlds.length===valid,"world count");
 const summaries=pairs.map(p=>{const values=worlds.map(w=>w.coverage.find(x=>x.pair===p.id).coverage);return {pair:p.id,min:Math.min(...values),max:Math.max(...values)}});
 assert(summaries.every(x=>x.min===4&&x.max===8),"sharp bound");
 assert(worlds.every(w=>w.average===40/6),"uniform pair expectation");
 const profile1=worlds.find(w=>w.counts.join(",")==="4,0,0,0,0,4");
 const profile2=worlds.find(w=>w.counts.join(",")==="0,4,0,0,4,0");
 assert(profile1.coverage[0].coverage===4&&profile2.coverage[0].coverage===8,"counterexample");
 return {status:"SYNTHETIC_IDENTIFIABILITY_CHECK",population:8,slots:names,pairTypes:pairs.map(p=>p.id),worlds,verifiedWorlds:valid,summaries,bestCoverageRange:[Math.min(...worlds.map(w=>w.best)),Math.max(...worlds.map(w=>w.best))],uniformPairExpectedCoverage:40/6,oneCancellationCoverage:4,examples:[profile1,profile2]};
}
const result=experiment();
if(JSON.stringify(result)!==JSON.stringify(experiment()))throw Error("nonrepeatable");
console.log(JSON.stringify(result,null,2));
