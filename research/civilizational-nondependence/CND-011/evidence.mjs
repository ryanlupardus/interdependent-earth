// CND-011: evidence-projection counterexamples, not a receipt or cryptography implementation.
const cases=[
  {
    "id": "no-request",
    "attempt": false,
    "holder": false,
    "witness": false,
    "reviewerReachable": true,
    "logged": null,
    "executed": null,
    "now": 2,
    "deadline": 1
  },
  {
    "id": "blocked-before-admission",
    "attempt": true,
    "holder": false,
    "witness": false,
    "reviewerReachable": true,
    "logged": null,
    "executed": null,
    "now": 2,
    "deadline": 1
  },
  {
    "id": "admitted-pending",
    "attempt": true,
    "holder": true,
    "witness": true,
    "reviewerReachable": true,
    "logged": null,
    "executed": null,
    "now": 0,
    "deadline": 1
  },
  {
    "id": "admitted-overdue",
    "attempt": true,
    "holder": true,
    "witness": true,
    "reviewerReachable": true,
    "logged": null,
    "executed": null,
    "now": 2,
    "deadline": 1
  },
  {
    "id": "overdue-holder-lost",
    "attempt": true,
    "holder": false,
    "witness": true,
    "reviewerReachable": true,
    "logged": null,
    "executed": null,
    "now": 2,
    "deadline": 1
  },
  {
    "id": "overdue-witness-unreachable",
    "attempt": true,
    "holder": false,
    "witness": true,
    "reviewerReachable": false,
    "logged": null,
    "executed": null,
    "now": 2,
    "deadline": 1
  },
  {
    "id": "timely-denial",
    "attempt": true,
    "holder": true,
    "witness": true,
    "reviewerReachable": true,
    "logged": {
      "at": 1,
      "kind": "deny"
    },
    "executed": null,
    "now": 2,
    "deadline": 1
  },
  {
    "id": "timely-grant-delivered",
    "attempt": true,
    "holder": true,
    "witness": true,
    "reviewerReachable": true,
    "logged": {
      "at": 1,
      "kind": "grant"
    },
    "executed": true,
    "now": 2,
    "deadline": 1
  },
  {
    "id": "timely-grant-unexecuted",
    "attempt": true,
    "holder": true,
    "witness": true,
    "reviewerReachable": true,
    "logged": {
      "at": 1,
      "kind": "grant"
    },
    "executed": false,
    "now": 2,
    "deadline": 1
  },
  {
    "id": "late-grant",
    "attempt": true,
    "holder": true,
    "witness": true,
    "reviewerReachable": true,
    "logged": {
      "at": 2,
      "kind": "grant"
    },
    "executed": true,
    "now": 2,
    "deadline": 1
  },
  {
    "id": "operator-receipt-only",
    "attempt": true,
    "holder": true,
    "witness": false,
    "reviewerReachable": true,
    "logged": null,
    "executed": null,
    "now": 2,
    "deadline": 1
  }
];
function view(c,mode){
 // The comparison has a known case handle only when some authenticated
 // admission evidence or matching response exists. Private fields excluded.
 const admitted=mode==="history"?false:c.holder||(mode==="independent"&&c.witness&&c.reviewerReachable);
 return {admitted,logged:c.logged,now:c.now,deadline:admitted?c.deadline:null};
}
function status(v){
 if(v.logged!==null){
  if(!v.admitted)return "recorded-decision-admission-deadline-unverified";
  return v.logged.at<=v.deadline?"recorded-timely-decision-merits-and-execution-unverified":"recorded-late-decision-merits-and-execution-unverified";
 }
 if(!v.admitted)return "no-evidence-of-admission-not-proof-of-no-attempt";
 return v.now<=v.deadline?"admitted-pending":"admitted-overdue-no-verified-resolution";
}
function run(){
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const modes=["history","holder","independent"];
 const output=Object.fromEntries(cases.map(c=>[c.id,Object.fromEntries(modes.map(m=>{const v=view(c,m);return [m,{view:v,status:status(v)}]}))]));
 let checks=0;const check=(a,m)=>{if(!a)throw Error(m);checks++};
 const same=(a,b,m)=>eq(output[a][m].view,output[b][m].view);
 for(const m of modes){
  check(same("no-request","blocked-before-admission",m),"pre-admission boundary "+m);
  check(same("timely-grant-delivered","timely-grant-unexecuted",m),"execution boundary "+m);
 }
 check(same("no-request","admitted-overdue","history"),"history omits acknowledged request");
 check(!same("no-request","admitted-overdue","holder"),"retained receipt separates");
 check(same("no-request","overdue-holder-lost","holder"),"receipt loss");
 check(!same("no-request","overdue-holder-lost","independent"),"witness recovery");
 check(same("no-request","overdue-witness-unreachable","independent"),"unreachable witness");
 check(output["admitted-pending"].independent.status==="admitted-pending","deadline");
 check(output["admitted-overdue"].independent.status==="admitted-overdue-no-verified-resolution","overdue");
 check(output["late-grant"].independent.status.startsWith("recorded-late-decision"),"late");
 check(output["timely-denial"].independent.status.startsWith("recorded-timely-decision"),"denial not necessarily wrongdoing");
 check(output["operator-receipt-only"].holder.status==="admitted-overdue-no-verified-resolution","receipt already sufficient if retained and valid");
 check(output["overdue-holder-lost"].independent.status==="admitted-overdue-no-verified-resolution","recoverable admission");
 return {checks,traceCount:cases.length,modes,output};
}
console.log(JSON.stringify(run(),null,2));
