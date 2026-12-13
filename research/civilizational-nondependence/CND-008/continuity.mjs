// CND-008: finite fictional service funding and staffing stress audit.
const scenarios={
  "normal": {
    "optional": [
      2,
      2,
      2
    ],
    "need": [
      3,
      3,
      3
    ],
    "materials": [
      4,
      4,
      4
    ],
    "workers": [
      3,
      3,
      3
    ]
  },
  "abstain": {
    "optional": [
      0,
      0,
      0
    ],
    "need": [
      3,
      3,
      3
    ],
    "materials": [
      4,
      4,
      4
    ],
    "workers": [
      3,
      3,
      3
    ]
  },
  "joint": {
    "optional": [
      0,
      0,
      0
    ],
    "need": [
      3,
      4,
      3
    ],
    "materials": [
      4,
      5,
      4
    ],
    "workers": [
      3,
      2,
      3
    ]
  }
};
const designs={
  "linked": {
    "receipts": [
      8,
      8,
      8
    ],
    "reserve": 0,
    "backup": [
      0,
      2,
      0
    ],
    "rights": true
  },
  "buffer": {
    "receipts": [
      8,
      8,
      8
    ],
    "reserve": 6,
    "backup": [
      0,
      2,
      0
    ],
    "rights": true
  },
  "secured": {
    "receipts": [
      10,
      10,
      10
    ],
    "reserve": 0,
    "backup": [
      0,
      2,
      0
    ],
    "rights": true
  },
  "backloaded": {
    "receipts": [
      0,
      10,
      20
    ],
    "reserve": 0,
    "backup": [
      0,
      2,
      0
    ],
    "rights": true
  },
  "cashOnly": {
    "receipts": [
      10,
      10,
      10
    ],
    "reserve": 10,
    "backup": [
      0,
      0,
      0
    ],
    "rights": true
  },
  "stressReady": {
    "receipts": [
      10,
      10,
      10
    ],
    "reserve": 5,
    "backup": [
      0,
      2,
      0
    ],
    "rights": true
  },
  "gated": {
    "receipts": [
      10,
      10,
      10
    ],
    "reserve": 5,
    "backup": [
      0,
      2,
      0
    ],
    "rights": false
  }
};
function audit(d,s){
 const vecs=[d.receipts,d.backup,s.optional,s.need,s.materials,s.workers];
 if(!Number.isInteger(d.reserve)||d.reserve<0||typeof d.rights!=="boolean"||vecs.some(v=>!Array.isArray(v)||v.length!==3||v.some(x=>!Number.isInteger(x)||x<0)))throw Error("invalid input");
 let cash=d.reserve,net=0,minimumReserve=0;
 const steps=[];
 for(let t=0;t<3;t++){
  const regular=Math.min(s.need[t],s.workers[t]),replacement=Math.min(s.need[t]-regular,d.backup[t]),short=s.need[t]-regular-replacement;
  const fullCost=s.materials[t]+2*regular+3*(s.need[t]-regular);
  // Shadow costs assume missing paid shifts could be bought at backup rate.
  // A financial threshold is not a staffing certificate.
  const receipts=d.receipts[t]+s.optional[t];
  net+=receipts-fullCost;minimumReserve=Math.max(minimumReserve,-net);
  cash+=receipts-fullCost;
  steps.push({t:t+1,receipts,regular,replacement,short,fullCost,cash});
 }
 const staffOK=steps.every(x=>x.short===0),cashOK=d.reserve>=minimumReserve;
 return {staffOK,cashOK,rights:d.rights,pass:staffOK&&cashOK&&d.rights,minimumReserve,minimumAdditionalReserve:Math.max(0,minimumReserve-d.reserve),finalCash:cash,steps};
}
function reference(d,s){
 let needed=null,staff=true;
 for(let t=0;t<3;t++){
  let ok=false;
  for(let a=0;a<=s.workers[t];a++)for(let b=0;b<=d.backup[t];b++)if(a+b===s.need[t])ok=true;
  staff=staff&&ok;
 }
 // Separate simulation scans candidate opening reserves and every prefix.
 for(let r=0;r<=100;r++){
  let cash=r,ok=true;
  for(let t=0;t<3;t++){
   const a=Math.min(s.need[t],s.workers[t]);
   cash+=d.receipts[t]+s.optional[t]-s.materials[t]-2*a-3*(s.need[t]-a);
   if(cash<0)ok=false;
  }
  if(ok){needed=r;break;}
 }
 return {staffOK:staff,minimumReserve:needed,pass:staff&&needed!==null&&d.reserve>=needed&&d.rights};
}
function run(){
 let assertions=0,referenceChecks=0,monotonicity=0;
 const check=(p,m)=>{if(!p)throw Error(m);assertions++};
 const results=Object.fromEntries(Object.entries(designs).map(([n,d])=>[n,Object.fromEntries(Object.entries(scenarios).map(([k,s])=>[k,audit(d,s)]))]));
 check(results.linked.normal.pass&&!results.linked.abstain.pass&&results.linked.abstain.minimumReserve===6,"optional revenue dependence");
 check(results.buffer.abstain.pass&&!results.buffer.joint.pass&&results.buffer.joint.minimumReserve===11,"finite buffer");
 check(results.secured.abstain.pass&&!results.secured.joint.pass&&results.secured.joint.minimumReserve===5,"joint stress");
 check(results.backloaded.abstain.finalCash===0&&!results.backloaded.abstain.cashOK&&results.backloaded.abstain.minimumReserve===10,"cash timing");
 check(results.cashOnly.joint.cashOK&&!results.cashOnly.joint.staffOK,"money is not staffing");
 check(results.stressReady.joint.pass&&!results.gated.joint.pass,"rights remain separate");
 function compare(d,s,r){
  const ref=reference(d,s);
  check(r.staffOK===ref.staffOK&&r.minimumReserve===ref.minimumReserve&&r.pass===ref.pass,"reference");referenceChecks++;
 }
 for(const [name,d] of Object.entries(designs))for(const [key,s] of Object.entries(scenarios))compare(d,s,results[name][key]);
 let grid=0;
 for(let base=6;base<=12;base++)for(let reserve=0;reserve<=12;reserve++)for(let backup=0;backup<=2;backup++)for(const s of Object.values(scenarios)){
  const d={receipts:[base,base,base],reserve,backup:[0,backup,0],rights:true};
  const a=audit(d,s);grid++;compare(d,s,a);
  check(a.minimumReserve>=0&&a.minimumAdditionalReserve>=0,"nonnegative threshold");
  const b=audit({...d,reserve:reserve+1},s);
  check(b.minimumAdditionalReserve<=a.minimumAdditionalReserve&&(!a.pass||b.pass),"reserve monotonic");monotonicity++;
  const c=audit({...d,backup:[0,backup+1,0]},s);
  check(!a.staffOK||c.staffOK,"backup monotonic");monotonicity++;
 }
 let bad=false;try{audit({...designs.linked,reserve:-1},scenarios.normal)}catch{bad=true}check(bad,"invalid");
 return {assertions,referenceChecks,monotonicity,grid,results};
}
console.log(JSON.stringify(run(),null,2));
