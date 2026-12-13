// Civilizational Nondependence 001. Synthetic arithmetic only; no field data.
// Run: node research/civilizational-nondependence/audit.mjs
const config = {
  "groups": [
    "ordinary-access",
    "constrained-access"
  ],
  "weights": [
    0.8,
    0.2
  ],
  "floors": [
    90,
    90
  ],
  "budget": 100,
  "scenarios": [
    "normal",
    "refuse",
    "freeze",
    "outage"
  ]
};
const base = {
  "normal": {
    "access": [
      94,
      92
    ]
  },
  "refuse": {
    "access": [
      94,
      92
    ]
  },
  "freeze": {
    "access": [
      94,
      92
    ]
  },
  "outage": {
    "access": [
      94,
      92
    ]
  }
};
const examples = {
  "locked": {
    "normal": {
      "access": [
        99,
        96
      ],
      "cost": 70,
      "rights": true
    },
    "refuse": {
      "access": [
        97,
        80
      ],
      "cost": 80,
      "rights": true
    },
    "freeze": {
      "access": [
        95,
        86
      ],
      "cost": 82,
      "rights": true
    },
    "outage": {
      "access": [
        85,
        65
      ],
      "cost": 85,
      "rights": true
    }
  },
  "optional": {
    "normal": {
      "access": [
        99,
        96
      ],
      "cost": 84,
      "rights": true
    },
    "refuse": {
      "access": [
        95,
        92
      ],
      "cost": 88,
      "rights": true
    },
    "freeze": {
      "access": [
        97,
        94
      ],
      "cost": 92,
      "rights": true
    },
    "outage": {
      "access": [
        94,
        92
      ],
      "cost": 95,
      "rights": true
    }
  },
  "treadmill": {
    "normal": {
      "access": [
        99,
        96
      ],
      "cost": 84,
      "rights": true
    },
    "refuse": {
      "access": [
        95,
        92
      ],
      "cost": 88,
      "rights": true
    },
    "freeze": {
      "access": [
        94,
        89
      ],
      "cost": 92,
      "rights": true
    },
    "outage": {
      "access": [
        94,
        92
      ],
      "cost": 95,
      "rights": true
    }
  }
};
function audit(cfg,baseline,adoption){
  const valid=Number.isFinite;
  const n=cfg.groups.length;
  if(n===0||cfg.weights.length!==n||cfg.floors.length!==n||cfg.weights.some(w=>!valid(w)||w<=0)||Math.abs(cfg.weights.reduce((a,b)=>a+b,0)-1)>1e-9||cfg.floors.some(v=>!valid(v)||v<0||v>100)||!valid(cfg.budget)||cfg.budget<0||new Set(cfg.groups).size!==n||cfg.scenarios.length!==4||!["normal","refuse","freeze","outage"].every(s=>cfg.scenarios.includes(s)))throw Error("invalid config");
  const vector=v=>Array.isArray(v)&&v.length===n&&v.every(x=>valid(x)&&x>=0&&x<=100);
  const rows={};
  for(const s of cfg.scenarios){
    const b=baseline[s],a=adoption[s];
    if(!b||!a||b.access==null||a.access==null||a.cost==null||a.rights==null){rows[s]={status:"unknown"};continue;}
    if(!vector(b.access)||!vector(a.access)||!valid(a.cost)||a.cost<0||typeof a.rights!=="boolean")throw Error("invalid profile "+s);
    const shortfall=a.access.map((x,i)=>Math.max(0,cfg.floors[i]-x));
    const erosion=a.access.map((x,i)=>Math.max(0,b.access[i]-x));
    const change=a.access.map((x,i)=>x-b.access[i]);
    const average=Number(a.access.reduce((sum,x,i)=>sum+x*cfg.weights[i],0).toFixed(6));
    const baselineAverage=Number(b.access.reduce((sum,x,i)=>sum+x*cfg.weights[i],0).toFixed(6));
    const budgetOK=a.cost<=cfg.budget;
    const status=shortfall.every(x=>x===0)&&erosion.every(x=>x===0)&&budgetOK&&a.rights?"pass":"fail";
    rows[s]={status,average,baselineAverage,change,shortfall,erosion,cost:a.cost,budgetOK,rights:a.rights};
  }
  const normal=rows.normal;
  const gain=normal.status==="unknown"?null:normal.change.every(x=>x>=0)&&normal.change.some(x=>x>0);
  const states=Object.values(rows).map(r=>r.status);
  return {gain,qualification:states.includes("fail")||gain===false?"fail":states.includes("unknown")||gain===null?"unknown":"pass",rows};
}
function selfTest(cfg,baseline,examples){
  let count=0;
  function check(ok,name){if(!ok)throw Error("test failed: "+name);count++;}
  const a=audit(cfg,baseline,examples.locked),b=audit(cfg,baseline,examples.optional),c=audit(cfg,baseline,examples.treadmill);
  check(a.rows.normal.average===b.rows.normal.average,"same assisted performance");
  check(a.rows.refuse.average===a.rows.refuse.baselineAverage&&a.rows.refuse.shortfall[1]===10&&a.rows.refuse.erosion[1]===12,"average conceals unequal loss");
  check(a.qualification==="fail"&&b.qualification==="pass","retained alternatives change decision");
  check(c.rows.refuse.status==="pass"&&c.rows.outage.status==="pass"&&c.rows.freeze.status==="fail","freeze distinct from current refusal and outage");
  const above={...examples.optional,refuse:{access:[93,91],cost:80,rights:true}};
  const d=audit(cfg,baseline,above);
  check(d.rows.refuse.shortfall.every(x=>x===0)&&d.rows.refuse.erosion.some(x=>x>0)&&d.qualification==="fail","absolute floor not sufficient to preserve previous options");
  const lowBase={...baseline,freeze:{access:[89,89]}};
  const e=audit(cfg,lowBase,{...examples.optional,freeze:{access:[89,89],cost:90,rights:true}});
  check(e.rows.freeze.erosion.every(x=>x===0)&&e.rows.freeze.shortfall.every(x=>x===1)&&e.qualification==="fail","lack of induced erosion not sufficient for adequacy");
  check(audit(cfg,baseline,{...examples.optional,refuse:{access:[95,92],cost:101,rights:true}}).qualification==="fail","budget binding");
  check(audit(cfg,baseline,{...examples.optional,refuse:{access:[95,92],cost:88,rights:false}}).qualification==="fail","rights binding");
  check(audit(cfg,baseline,{...examples.optional,freeze:null}).qualification==="unknown","missing evidence not pass");
  check(audit(cfg,baseline,{...examples.optional,normal:{access:[94,92],cost:80,rights:true}}).qualification==="fail","not demonstrated capability expansion");
  let rejected=false;try{audit(cfg,baseline,{...examples.optional,normal:{access:[101,92],cost:80,rights:true}});}catch{rejected=true;}
  check(rejected,"invalid rates rejected");
  return count;
}
const tests=selfTest(config,base,examples);
const results=Object.fromEntries(Object.entries(examples).map(([name,p])=>[name,audit(config,base,p)]));
console.log(JSON.stringify({tests,results},null,2));
export {audit};
