// CND-007: finite fictional service/contribution options. No personal data.
const cases={
  "closed": {
    "auto": 3,
    "late": 3,
    "elig": [
      0,
      0,
      0
    ],
    "advertised": 0,
    "budget": 9,
    "rights": true
  },
  "ceremonial": {
    "auto": 3,
    "late": 3,
    "elig": [
      0,
      0,
      0
    ],
    "advertised": 7,
    "budget": 9,
    "rights": true
  },
  "compulsory": {
    "auto": 2,
    "late": 2,
    "elig": [
      1,
      2,
      4
    ],
    "advertised": 7,
    "budget": 9,
    "rights": true
  },
  "bottleneck": {
    "auto": 3,
    "late": 3,
    "elig": [
      1,
      1,
      1
    ],
    "advertised": 7,
    "budget": 9,
    "rights": true
  },
  "fragile": {
    "auto": 3,
    "late": 1,
    "elig": [
      1,
      2,
      4
    ],
    "advertised": 7,
    "budget": 9,
    "rights": true
  },
  "budgetLimited": {
    "auto": 3,
    "late": 3,
    "elig": [
      1,
      2,
      4
    ],
    "advertised": 7,
    "budget": 5,
    "rights": true
  },
  "open": {
    "auto": 3,
    "late": 3,
    "elig": [
      1,
      2,
      4
    ],
    "advertised": 7,
    "budget": 9,
    "rights": true
  },
  "gated": {
    "auto": 3,
    "late": 3,
    "elig": [
      1,
      2,
      4
    ],
    "advertised": 7,
    "budget": 9,
    "rights": false
  }
};
function pop(mask){return (mask&1)+((mask>>1)&1)+((mask>>2)&1);}
function solve(c){
 if(![c.auto,c.late].every(x=>Number.isInteger(x)&&x>=0&&x<=3)||!Number.isInteger(c.budget)||c.budget<0||!Array.isArray(c.elig)||c.elig.length!==3||c.elig.some(x=>!Number.isInteger(x)||x<0||x>7)||!Number.isInteger(c.advertised)||c.advertised<0||c.advertised>7||typeof c.rights!=="boolean")throw Error("invalid fixture");
 const feasible=[],protectedOptions=[],witnesses={};
 const baseline=c.auto===3&&c.budget>=3&&c.rights;
 for(let mask=0;mask<8;mask++){
  const k=pop(mask),cost=c.auto+2*k;
  if((mask&c.advertised)!==mask||3-k>c.auto||cost>c.budget)continue;
  const people=[0,1,2].filter(i=>mask&(1<<i));
  function assign(i,used,assignment){
   if(i===people.length)return assignment;
   const p=people[i];
   for(let t=0;t<3;t++)if((c.elig[p]&(1<<t))&&!(used&(1<<t))){
    const w=assign(i+1,used|(1<<t),[...assignment,[p,t]]);
    if(w!==null)return w;
   }
   return null;
  }
  const assignment=assign(0,0,[]);
  if(assignment===null)continue;
  feasible.push(mask);
  const withdrawals=[];
  for(let w=0;w<8;w++)if((w&mask)===w){
   const need=pop(w),remaining=3-k+need;
   withdrawals.push({withdrawn:w,replacement:need,adequate:need<=c.late&&remaining<=c.auto});
  }
  const safe=baseline&&withdrawals.every(w=>w.adequate);
  if(safe)protectedOptions.push(mask);
  witnesses[mask]={assignment,automaticTasks:3-k,cost,withdrawals,safe};
 }
 return {baselineAdequateWithoutContribution:c.auto===3&&c.budget>=3,unconditionalAccess:baseline,advertisedPeople:pop(c.advertised),feasible,protectedOptions,individuallyProtected:[1,2,4].filter(x=>protectedOptions.includes(x)).length,maximumProtected:protectedOptions.length?Math.max(...protectedOptions.map(pop)):null,witnesses};
}
function reference(c){
 // Independent Cartesian enumeration: each task assigned to machine (0)
 // or to one of three participants (1..3); explicit withdrawal subsets.
 const feasible=new Set(),protectedOptions=new Set();
 for(let a=0;a<=3;a++)for(let b=0;b<=3;b++)for(let d=0;d<=3;d++){
  const assigned=[a,b,d],humans=assigned.filter(x=>x>0);
  if(new Set(humans).size!==humans.length)continue;
  if(assigned.some((p,t)=>p>0&&(!(c.elig[p-1]&(1<<t))||!(c.advertised&(1<<(p-1))))))continue;
  if(3-humans.length>c.auto||c.auto+2*humans.length>c.budget)continue;
  const m=humans.reduce((x,p)=>x|(1<<(p-1)),0);
  feasible.add(m);
  if(c.auto!==3||c.budget<3||!c.rights)continue;
  let ok=true;
  for(let w=0;w<8;w++){
   if((w&m)!==w)continue;
   const withdrawn=assigned.filter(p=>p>0&&(w&(1<<(p-1)))).length;
   if(withdrawn>c.late||assigned.filter(p=>p===0||(w&(1<<(p-1)))).length>c.auto)ok=false;
  }
  if(ok)protectedOptions.add(m);
 }
 return {feasible:[...feasible].sort((a,b)=>a-b),protectedOptions:[...protectedOptions].sort((a,b)=>a-b)};
}
function run(){
 let assertions=0,referenceChecks=0,downwardChecks=0,monotoneChecks=0;
 const check=(x,m)=>{if(!x)throw Error(m);assertions++;};
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const incl=(a,b)=>a.every(x=>b.includes(x));
 const result=Object.fromEntries(Object.entries(cases).map(([name,c])=>[name,solve(c)]));
 check(eq(result.closed.protectedOptions,[0]),"closed");
 check(eq(result.ceremonial.protectedOptions,[0])&&result.ceremonial.advertisedPeople===3,"nominal not substantive");
 check(!result.compulsory.unconditionalAccess&&result.compulsory.feasible.length===7&&result.compulsory.protectedOptions.length===0,"dependence");
 check(eq(result.bottleneck.protectedOptions,[0,1,2,4]),"joint bottleneck");
 check(result.fragile.feasible.length===8&&eq(result.fragile.protectedOptions,[0,1,2,4]),"late withdrawal");
 check(eq(result.budgetLimited.protectedOptions,[0,1,2,4]),"resource cap");
 check(result.open.protectedOptions.length===8,"open");
 check(result.gated.feasible.length===8&&!result.gated.unconditionalAccess&&result.gated.protectedOptions.length===0,"conditional rights");
 const compare=(c,r)=>{const a=reference(c);check(eq(r.feasible,a.feasible)&&eq(r.protectedOptions,a.protectedOptions),"reference");referenceChecks++;};
 for(const [name,c] of Object.entries(cases))compare(c,result[name]);
 let grid=0;
 for(let a=0;a<8;a++)for(let b=0;b<8;b++)for(let d=0;d<8;d++)for(let late=0;late<=3;late++)for(const budget of [5,9]){
  const c={auto:3,late,elig:[a,b,d],advertised:7,budget,rights:true};
  const r=solve(c);grid++;compare(c,r);
  check(r.protectedOptions.every(m=>r.protectedOptions.includes(m&~1)&&r.protectedOptions.includes(m&~2)&&r.protectedOptions.includes(m&~4)),"downward closure");downwardChecks++;
  if(late<3){check(incl(r.protectedOptions,solve({...c,late:late+1}).protectedOptions),"late monotone");monotoneChecks++;}
  if(budget===5){check(incl(r.protectedOptions,solve({...c,budget:9}).protectedOptions),"budget monotone");monotoneChecks++;}
 }
 let bad=false;try{solve({...cases.open,late:4});}catch{bad=true;}check(bad,"invalid fixture");
 return {assertions,referenceChecks,downwardChecks,monotoneChecks,grid,result};
}
console.log(JSON.stringify(run(),null,2));
