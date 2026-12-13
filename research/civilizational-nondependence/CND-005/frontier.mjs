// CND-005: fictional paired-path audit. Run node frontier.mjs.
const designs={
  "legacy": {
    "now": 0,
    "cap": [
      5,
      5
    ],
    "reserve": 2,
    "cost": [
      0,
      3,
      9
    ],
    "labor": 8,
    "refusal": [
      2,
      2
    ]
  },
  "lean": {
    "now": 1,
    "cap": [
      5,
      5
    ],
    "reserve": 0,
    "cost": [
      3,
      1,
      4
    ],
    "labor": 4,
    "refusal": [
      1,
      1
    ]
  },
  "open": {
    "now": 1,
    "cap": [
      5,
      5
    ],
    "reserve": 2,
    "cost": [
      3,
      2,
      5
    ],
    "labor": 7,
    "refusal": [
      2,
      2
    ]
  },
  "preload": {
    "now": 2,
    "cap": [
      7,
      7
    ],
    "reserve": 0,
    "cost": [
      6,
      2,
      5
    ],
    "labor": 5,
    "refusal": [
      2,
      2
    ]
  }
};
const scenarios={"separate":[[5,5],[7,5],[5,7]],"joint":[[5,5],[7,5],[5,7],[7,7]]};
function plans(d,shocks,budget,hours){
 if(!Number.isInteger(budget)||budget<0||!Number.isInteger(hours)||hours<0)throw Error("invalid resource caps");
 const rows=[];
 for(let a=0;a<=2;a++)for(let b=0;b<=2;b++)for(let u=0;u<=1;u++)for(let v=0;v<=1;v++)for(let r=0;r<=2-d.reserve;r++){
  const cost=d.cost.reduce((x,y)=>x+y,0)+3*(a+b+u+v)+[0,4,7][r],labor=d.labor+a+b+u+v+2*r;
  if(cost>budget||labor>hours)continue;
  const cap=[d.cap[0]+a+2*u,d.cap[1]+b+2*v],flex=d.reserve+r;
  if(shocks.some(([x,y])=>Math.max(0,x-cap[0])+Math.max(0,y-cap[1])>flex))continue;
  const refusal=d.refusal.every(x=>x>=2);
  rows.push({future:u+v,total:d.now+u+v,cost,labor,refusal,scale:[a,b],modules:[u,v],restore:r,cap,flex});
 }
 return rows.sort((x,y)=>x.future-y.future||x.cost-y.cost||x.labor-y.labor||x.restore-y.restore||x.scale[0]-y.scale[0]||x.scale[1]-y.scale[1]||x.modules[0]-y.modules[0]||x.modules[1]-y.modules[1]);
}
function pareto(rows){
 const metrics=["future","total","cost","labor"];
 const unique=new Map();
 for(const x of rows){if(!x.refusal)continue;const key=metrics.map(k=>x[k]).join(",");if(!unique.has(key))unique.set(key,x);}
 const all=[...unique.values()];
 return all.filter(x=>!all.some(y=>metrics.every(k=>y[k]<=x[k])&&metrics.some(k=>y[k]<x[k]))).sort((x,y)=>x.future-y.future||x.total-y.total||x.cost-y.cost||x.labor-y.labor);
}
function run(){
 const grid=[];
 for(const [scenario,shocks] of Object.entries(scenarios))for(let budget=8;budget<=20;budget++)for(let hours=5;hours<=12;hours++)for(const [design,d] of Object.entries(designs)){
  const min=plans(d,shocks,budget,hours)[0];
  grid.push([scenario,budget,hours,design,min?.future??null,min?.total??null,min?.cost??null,min?.labor??null,d.refusal.every(x=>x>=2)]);
 }
 const examples=[["separate",14,9],["joint",16,9],["joint",16,8],["joint",18,12],["separate",10,7],["joint",14,9]].map(([scenario,budget,hours])=>{
  const all=Object.entries(designs).flatMap(([design,d])=>plans(d,scenarios[scenario],budget,hours).map(p=>({...p,design})));
  return {scenario,budget,hours,minima:Object.fromEntries(Object.keys(designs).map(name=>[name,all.find(x=>x.design===name)??null])),pareto:pareto(all)};
 });
 const encoded=JSON.stringify(grid);let checksum=2166136261;for(let i=0;i<encoded.length;i++)checksum=Math.imul(checksum^encoded.charCodeAt(i),16777619)>>>0;
 return {grid,examples,checksum:checksum.toString(16).padStart(8,"0")};
}
function tests(r){
 let n=0;const check=(v,msg)=>{if(!v)throw Error(msg);n++};
 const e=(s,b,h)=>r.examples.find(x=>x.scenario===s&&x.budget===b&&x.hours===h);
 const a=e("separate",14,9).minima,b=e("joint",16,9).minima,c=e("joint",16,8).minima;
 check(a.legacy.future===0&&a.open.future===0&&a.lean.future===2,"separate shock");
 check(b.legacy.future===1&&b.open.future===0&&b.open.total===b.legacy.total,"timing shift");
 check(b.preload.future===0&&b.preload.total>b.legacy.total,"front-loading increases total count");
 check(b.open.future===0&&b.open.total<b.lean.total&&b.open.cost>b.lean.cost&&b.open.labor>b.lean.labor,"necessity vs resource tradeoff");
 check(c.open.future===1&&c.legacy===null,"paid labor cap binds");
 check(e("joint",18,12).minima.legacy.future===0,"conventional comparator catches up");
 check(!a.lean.refusal&&a.open.refusal,"adequacy distinct from refusal");
 check(e("separate",10,7).minima.legacy===null&&e("separate",10,7).minima.open.future===0,"feasibility expansion");
 check(r.grid.length===832,"complete grid");
 for(const ex of r.examples){
  const rows=Object.entries(designs).flatMap(([design,d])=>plans(d,scenarios[ex.scenario],ex.budget,ex.hours).map(p=>({...p,design}))).filter(x=>x.refusal);
  const dims=["future","total","cost","labor"];
  check(ex.pareto.every(x=>x.refusal&&!rows.some(y=>dims.every(k=>y[k]<=x[k])&&dims.some(k=>y[k]<x[k]))),"pareto soundness");
  check(rows.every(y=>ex.pareto.some(x=>dims.every(k=>x[k]<=y[k]))),"pareto coverage");
 }
 const map=new Map(r.grid.map(x=>[x.slice(0,4).join("/"),x]));
 for(const x of r.grid){
  if(x[4]===null)continue;
  for(const next of [[x[0],x[1]+1,x[2],x[3]],[x[0],x[1],x[2]+1,x[3]]]){
   const y=map.get(next.join("/"));if(y)check(y[4]!==null&&y[4]<=x[4],"budget monotonicity");
  }
  if(x[0]==="joint"){const y=map.get(["separate",x[1],x[2],x[3]].join("/"));check(y[4]!==null&&y[4]<=x[4],"scenario monotonicity");}
 }
 return n;
}
const result=run();
console.log(JSON.stringify({assertions:tests(result),...result},null,2));
