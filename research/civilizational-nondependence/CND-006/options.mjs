// CND-006: finite fictional scheduling options; no personal data.
const persons=["A","B","C","D"];
const requests=[{"id":"AB","people":["A","B"],"duration":2},{"id":"CD","people":["C","D"],"duration":2},{"id":"AC","people":["A","C"],"duration":2},{"id":"BD","people":["B","D"],"duration":2}];
const cases={
  "baseline": {
    "free": {
      "A": [
        0,
        1
      ],
      "B": [
        0,
        1
      ],
      "C": [
        4,
        5
      ],
      "D": [
        4,
        5
      ]
    },
    "rooms": 2,
    "required": []
  },
  "fragmented": {
    "free": {
      "A": [
        0,
        2,
        4,
        6
      ],
      "B": [
        1,
        3,
        5,
        7
      ],
      "C": [
        0,
        2,
        4,
        6
      ],
      "D": [
        1,
        3,
        5,
        7
      ]
    },
    "rooms": 2,
    "required": []
  },
  "aligned": {
    "free": {
      "A": [
        0,
        1,
        2,
        3
      ],
      "B": [
        0,
        1,
        2,
        3
      ],
      "C": [
        4,
        5,
        6,
        7
      ],
      "D": [
        4,
        5,
        6,
        7
      ]
    },
    "rooms": 2,
    "required": []
  },
  "rotated": {
    "free": {
      "A": [
        0,
        1,
        2,
        3
      ],
      "B": [
        4,
        5,
        6,
        7
      ],
      "C": [
        0,
        1,
        2,
        3
      ],
      "D": [
        4,
        5,
        6,
        7
      ]
    },
    "rooms": 2,
    "required": []
  },
  "inclusive": {
    "free": {
      "A": [
        0,
        1,
        2,
        3
      ],
      "B": [
        0,
        1,
        2,
        3
      ],
      "C": [
        0,
        1,
        2,
        3
      ],
      "D": [
        0,
        1,
        2,
        3
      ]
    },
    "rooms": 2,
    "required": []
  },
  "roomLimited": {
    "free": {
      "A": [
        0,
        1,
        2,
        3
      ],
      "B": [
        0,
        1,
        2,
        3
      ],
      "C": [
        0,
        1,
        2,
        3
      ],
      "D": [
        0,
        1,
        2,
        3
      ]
    },
    "rooms": 1,
    "required": []
  },
  "concurrentOnly": {
    "free": {
      "A": [
        0,
        1
      ],
      "B": [
        0,
        1
      ],
      "C": [
        0,
        1
      ],
      "D": [
        0,
        1
      ]
    },
    "rooms": 2,
    "required": []
  },
  "gated": {
    "free": {
      "A": [
        0,
        1,
        2,
        3
      ],
      "B": [
        0,
        1,
        2,
        3
      ],
      "C": [
        0,
        1,
        2,
        3
      ],
      "D": [
        0,
        1,
        2,
        3
      ]
    },
    "rooms": 2,
    "required": [
      "AB"
    ]
  }
};
function enumerate(c,horizon=8){
 if(!Number.isInteger(horizon)||horizon<1||horizon>8||!Number.isInteger(c.rooms)||c.rooms<0||!Array.isArray(c.required)||c.required.some(id=>!requests.some(r=>r.id===id))||persons.some(p=>!Array.isArray(c.free[p])||new Set(c.free[p]).size!==c.free[p].length||c.free[p].some(t=>!Number.isInteger(t)||t<0||t>=horizon)))throw Error("invalid fixture");
 const busy=Object.fromEntries(persons.map(p=>[p,Array(horizon).fill(false)])),rooms=Array(horizon).fill(0),witnesses=new Map();
 function visit(i,mask,selected){
  if(i===requests.length){if(!witnesses.has(mask))witnesses.set(mask,selected.map(x=>({...x})));return;}
  const r=requests[i];
  visit(i+1,mask,selected);
  for(let start=0;start+r.duration<=horizon;start++){
   const times=Array.from({length:r.duration},(_,k)=>start+k);
   if(!times.every(t=>rooms[t]<c.rooms&&r.people.every(p=>c.free[p].includes(t)&&!busy[p][t])))continue;
   for(const t of times){rooms[t]++;for(const p of r.people)busy[p][t]=true;}
   selected.push({id:r.id,start});visit(i+1,mask|(1<<i),selected);selected.pop();
   for(const t of times){rooms[t]--;for(const p of r.people)busy[p][t]=false;}
  }
 }
 visit(0,0,[]);
 const masks=[...witnesses.keys()].sort((a,b)=>a-b);
 const required=requests.reduce((m,r,i)=>c.required.includes(r.id)?m|(1<<i):m,0);
 const joint=masks.filter(m=>(m&required)===required);
 return {hours:persons.map(p=>c.free[p].length),masks,accessCompatible:joint,singletons:requests.filter((r,i)=>masks.includes(1<<i)).map(r=>r.id),max:Math.max(...masks.map(m=>requests.filter((r,i)=>m&(1<<i)).length)),refusalWithoutPenalty:joint.includes(0),witnesses:Object.fromEntries(witnesses)};
}
function reference(c,horizon=8){
 // Enumerate Cartesian product of starts (-1 means not chosen).
 const out=new Set();
 const options=requests.map(r=>[-1,...Array.from({length:Math.max(0,horizon-r.duration+1)},(_,i)=>i)]);
 function cart(i,starts){
  if(i<requests.length){for(const x of options[i])cart(i+1,[...starts,x]);return;}
  for(let t=0;t<horizon;t++){
   const active=requests.filter((r,k)=>starts[k]>=0&&starts[k]<=t&&t<starts[k]+r.duration);
   if(active.length>c.rooms)return;
   const ps=active.flatMap(r=>r.people);
   if(new Set(ps).size!==ps.length||ps.some(p=>!c.free[p].includes(t)))return;
  }
  out.add(starts.reduce((m,s,i)=>s>=0?m|(1<<i):m,0));
 }
 cart(0,[]);return [...out].sort((a,b)=>a-b);
}
function run(){
 let assertions=0,referenceChecks=0,monotoneChecks=0,downwardChecks=0;
 const check=(condition,label)=>{if(!condition)throw Error(label);assertions++;};
 const inclusion=(a,b)=>a.every(x=>b.includes(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const results=Object.fromEntries(Object.entries(cases).map(([k,c])=>[k,enumerate(c)]));
 const b=results.baseline;
 const comparison=Object.fromEntries(Object.entries(results).map(([k,r])=>[k,{freeSlots:r.hours.reduce((a,b)=>a+b,0),lost:b.masks.filter(m=>!r.masks.includes(m)),gained:r.masks.filter(m=>!b.masks.includes(m)),preservesBaseline:inclusion(b.masks,r.masks),preservesBaselineWithRefusal:inclusion(b.masks,r.accessCompatible)&&r.refusalWithoutPenalty,physicalBundleCount:r.masks.length,accessCompatibleBundleCount:r.accessCompatible.length,singletons:r.singletons,max:r.max}]));
 check(eq(b.masks,[0,1,2,3]),"baseline");
 check(eq(results.fragmented.masks,[0])&&results.fragmented.hours.every((x,i)=>x===2*b.hours[i]),"more free hours, no joint option");
 check(eq(results.aligned.masks,b.masks),"aligned preserves");
 check(eq(results.rotated.masks,[0,4,8,12])&&results.rotated.max===b.max&&!comparison.rotated.preservesBaseline,"equal counts, lost identities");
 check(results.inclusive.masks.length===16&&results.inclusive.max===4,"inclusive");
 check(results.roomLimited.singletons.length===4&&results.roomLimited.max===2&&results.roomLimited.masks.length===11,"rooms shared");
 check(results.concurrentOnly.singletons.length===4&&results.concurrentOnly.max===2&&results.concurrentOnly.masks.length===7,"individual feasibility not joint");
 check(eq(results.gated.masks,results.inclusive.masks)&&results.gated.accessCompatible.length===8&&!results.gated.refusalWithoutPenalty&&!comparison.gated.preservesBaselineWithRefusal,"gating invalidates optionality");
 check(Object.values(results).every(r=>r.masks.includes(0)),"physical empty schedule");
 let invalid=false;try{enumerate({...cases.baseline,rooms:-1});}catch{invalid=true;}check(invalid,"invalid rooms");
 for(const [name,c] of Object.entries(cases)){check(eq(results[name].masks,reference(c)),"reference "+name);referenceChecks++;}
 const choices=[];for(let x=0;x<4;x++)for(let y=x+1;y<4;y++)choices.push([x,y]);
 let states=0;
 for(const a of choices)for(const b of choices)for(const c of choices)for(const d of choices){
  const free={A:a,B:b,C:c,D:d},f={free,rooms:2,required:[]};
  const base=enumerate(f,4);states++;
  check(eq(base.masks,reference(f,4)),"small-grid reference");referenceChecks++;
  check(base.masks.every(m=>base.masks.includes(m&~1)&&base.masks.includes(m&~2)&&base.masks.includes(m&~4)&&base.masks.includes(m&~8)),"downward closure");downwardChecks++;
  for(const p of persons)for(let t=0;t<4;t++)if(!free[p].includes(t)){
   const expanded=enumerate({...f,free:{...free,[p]:[...free[p],t]}},4);
   check(inclusion(base.masks,expanded.masks),"actual availability superset");monotoneChecks++;
  }
 }
 return {assertions,referenceChecks,monotoneChecks,downwardChecks,states,results,comparison};
}
console.log(JSON.stringify(run(),null,2));
