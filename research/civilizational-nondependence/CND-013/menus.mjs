// CND-013: source-derived synthetic quote arithmetic, not IP runtime or authorization.
const fixture={
  "quantities": [
    5,
    10,
    15,
    20
  ],
  "ordinaryUnit": 6000,
  "ordinaryFreight": 1000,
  "coordination": 200,
  "offers": [
    {
      "id": 1,
      "unit": 5500,
      "freight": 10000,
      "min": 20,
      "max": 200
    },
    {
      "id": 2,
      "unit": 5700,
      "freight": 4000,
      "min": 10,
      "max": 200
    }
  ],
  "stressFixed": 3000,
  "stressPerKg": 50
};
function sum(a){return a.reduce((x,y)=>x+y,0)}
function split(total,indices){
 const q=sum(indices.map(i=>fixture.quantities[i]));
 const rows=indices.map(i=>({i,share:Math.floor(total*fixture.quantities[i]/q),rem:total*fixture.quantities[i]%q}));
 const left=total-sum(rows.map(r=>r.share));
 rows.sort((a,b)=>b.rem-a.rem||a.i-b.i);
 for(let j=0;j<left;j++)rows[j].share++;
 return Object.fromEntries(rows.map(x=>[x.i,x.share]));
}
function evaluate(profile){
 if(profile.length!==4||profile.some(x=>![0,1,2].includes(x)))throw Error("invalid profile");
 const baseline=fixture.quantities.map(q=>q*fixture.ordinaryUnit+fixture.ordinaryFreight);
 const costs=[...baseline],stress=[...baseline],reasons=[];
 for(const o of fixture.offers){
  const ids=[0,1,2,3].filter(i=>profile[i]===o.id);
  if(!ids.length)continue;
  const q=sum(ids.map(i=>fixture.quantities[i]));
  if(ids.length<2||q<o.min||q>o.max)reasons.push({offer:o.id,code:"minimum-or-capacity"});
  const f=split(o.freight,ids),s=split(fixture.stressFixed+fixture.stressPerKg*q,ids);
  for(const i of ids){costs[i]=fixture.quantities[i]*o.unit+f[i]+fixture.coordination;stress[i]=costs[i]+s[i]}
  if(ids.some(i=>costs[i]>baseline[i])||sum(ids.map(i=>baseline[i]-costs[i]))<=0)reasons.push({offer:o.id,code:"base-loss-or-no-gain"});
  if(ids.some(i=>stress[i]>baseline[i])||sum(ids.map(i=>baseline[i]-stress[i]))<=0)reasons.push({offer:o.id,code:"stress-loss-or-no-gain"});
 }
 const baseOK=!reasons.some(r=>r.code!=="stress-loss-or-no-gain"),stressOK=reasons.length===0;
 return {profile,costs,stress,saving:sum(baseline)-sum(costs),stressSaving:sum(baseline)-sum(stress),baseOK,stressOK,reasons};
}
function run(){
 let checks=0;const check=(x,m)=>{if(!x)throw Error(m);checks++};
 const profiles=Array.from({length:81},(_,n)=>Array.from({length:4},(_,i)=>Math.floor(n/3**i)%3));
 const rows=profiles.map(evaluate);
 const base=rows.filter(r=>r.baseOK),safe=rows.filter(r=>r.stressOK);
 const single=safe.filter(r=>new Set(r.profile.filter(x=>x!==0)).size<=1);
 const cmp=(a,b)=>b.saving-a.saving||b.stressSaving-a.stressSaving||a.profile.join("").localeCompare(b.profile.join(""));
 const best=[...safe].sort(cmp)[0],bestSingle=[...single].sort(cmp)[0];
 const individual=[0,1,2,3].map(i=>[0,1,2].filter(o=>safe.some(r=>r.profile[i]===o)));
 const menus=Array.from({length:256},(_,n)=>Array.from({length:4},(_,i)=>1+2*(Math.floor(n/4**i)%4)));
 const menuAudit=menus.map(m=>{
  const contained=rows.filter(r=>r.profile.every((o,i)=>m[i]&(1<<o)));
  return {m,profiles:contained.length,guaranteed:contained.every(r=>r.stressOK)};
 });
 const all1=evaluate([1,1,1,1]),all2=evaluate([2,2,2,2]);
 const withdrawals=[1,2].map(o=>({offer:o,outcomes:[0,1,2,3].map(i=>evaluate([0,1,2,3].map(j=>i===j?0:o)))}));
 check(all1.saving===18200&&all1.stressSaving===12700&&all1.stressOK,"retained IP fixture G1");
 check(all2.saving===14200&&all2.stressSaving===8700&&all2.stressOK,"G2 arithmetic");
 check(bestSingle.saving===18200&&bestSingle.profile.every(x=>x===1),"single proposal comparison");
 check(safe.every(r=>r.baseOK),"stress implies base");
 check(base.some(r=>r.profile.includes(1)&&r.profile.includes(2))&&!safe.some(r=>r.profile.includes(1)&&r.profile.includes(2)),"mixed choices fail stress");
 check(individual.every(m=>m.length===3),"all three routes possible individually");
 check(menuAudit.filter(r=>r.guaranteed).length===1&&menuAudit.find(r=>r.guaranteed).m.every(m=>m===1),"no nontrivial independent guarantee");
 check(!evaluate([1,0,0,0]).stressOK&&!evaluate([2,0,0,0]).stressOK,"lone join");
 function coalition(mask,o){
  const ids=[0,1,2,3].filter(i=>mask>>i&1),q=sum(ids.map(i=>fixture.quantities[i]));
  if(!ids.length)return true;
  if(ids.length<2||q<o.min||q>o.max)return false;
  const charges=[o.freight,fixture.stressFixed+fixture.stressPerKg*q].map(total=>{
   const shares=ids.map(i=>Math.floor(total*fixture.quantities[i]/q));
   const rem=sum(shares);
   const ranks=ids.map((i,j)=>[j,total*fixture.quantities[i]%q]).sort((a,b)=>b[1]-a[1]||a[0]-b[0]);
   for(let k=0;k<total-rem;k++)shares[ranks[k][0]]++;
   return shares;
  });
  const margins=ids.map((i,j)=>fixture.quantities[i]*(fixture.ordinaryUnit-o.unit)+fixture.ordinaryFreight-fixture.coordination-charges[0][j]-charges[1][j]);
  return margins.every(x=>x>=0)&&sum(margins)>0;
 }
 const reference=[];
 for(let a=0;a<16;a++)for(let b=0;b<16;b++)if(!(a&b)&&coalition(a,fixture.offers[0])&&coalition(b,fixture.offers[1]))reference.push([0,1,2,3].map(i=>a>>i&1?1:b>>i&1?2:0).join(""));
 check(JSON.stringify(reference.sort())===JSON.stringify(safe.map(r=>r.profile.join("")).sort()),"independent coalition enumeration");
 return {checks,profileCount:rows.length,baseCount:base.length,stressCount:safe.length,singleCount:single.length,mixedCount:safe.length-single.length,baseMixedCount:base.filter(r=>r.profile.includes(1)&&r.profile.includes(2)).length,individual,menuCount:menus.length,guaranteedMenuCount:menuAudit.filter(r=>r.guaranteed).length,best,bestSingle,all1,all2,withdrawals,rows,menuAudit};
}
console.log(JSON.stringify(run(),null,2));
