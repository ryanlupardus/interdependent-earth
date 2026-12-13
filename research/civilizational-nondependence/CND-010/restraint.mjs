// CND-010: exact finite access and information audit; fictional data only.
const truth=[[0,0],[1,0],[0,1],[1,1]];
const worlds=[{"need":[0,0],"refuse":[0,0],"id":0},{"need":[0,0],"refuse":[1,0],"id":1},{"need":[0,0],"refuse":[0,1],"id":2},{"need":[0,0],"refuse":[1,1],"id":3},{"need":[1,0],"refuse":[0,0],"id":4},{"need":[1,0],"refuse":[1,0],"id":5},{"need":[1,0],"refuse":[0,1],"id":6},{"need":[1,0],"refuse":[1,1],"id":7},{"need":[0,1],"refuse":[0,0],"id":8},{"need":[0,1],"refuse":[1,0],"id":9},{"need":[0,1],"refuse":[0,1],"id":10},{"need":[0,1],"refuse":[1,1],"id":11},{"need":[1,1],"refuse":[0,0],"id":12},{"need":[1,1],"refuse":[1,0],"id":13},{"need":[1,1],"refuse":[0,1],"id":14},{"need":[1,1],"refuse":[1,1],"id":15}];
const designs={
  "legacy": [
    {
      "id": "A-flex",
      "cost": 1,
      "flex": [
        1,
        0
      ]
    },
    {
      "id": "B-flex",
      "cost": 1,
      "flex": [
        0,
        1
      ]
    },
    {
      "id": "hire-second-flex",
      "cost": 3,
      "flex": [
        1,
        1
      ]
    }
  ],
  "universal": [
    {
      "id": "two-flex",
      "cost": 2,
      "flex": [
        1,
        1
      ]
    }
  ]
};
function response(w,q){return w.refuse[q]?"?":String(w.need[q]);}
function safe(a,w){return w.need.every((n,i)=>n<=a.flex[i]);}
function policies(ws,remaining,actions){
 const out=actions.filter(a=>ws.every(w=>safe(a,w))).map(a=>({a:a.id}));
 for(const q of remaining){
  const children=["0","1","?"].map(v=>policies(ws.filter(w=>response(w,q)===v),remaining.filter(i=>i!==q),actions));
  for(const a of children[0])for(const b of children[1])for(const c of children[2])out.push({q,children:{"0":a,"1":b,"?":c}});
 }
 return out;
}
function trace(tree,w,actions){
 let node=tree,transcript=[],requested=[0,0],revealed=[0,0];
 while(node.q!==undefined){const q=node.q,v=response(w,q);requested[q]++;if(v!=="?")revealed[q]++;transcript.push([q,v]);node=node.children[v];}
 const action=actions.find(a=>a.id===node.a);
 if(!action)throw Error("invalid leaf");
 return {id:w.id,action:node.a,cost:action.cost,safe:safe(action,w),requested,revealed,transcript:[...transcript,["act",node.a]]};
}
function entropy(xs){const h=new Map();for(const x of xs){const k=JSON.stringify(x);h.set(k,(h.get(k)||0)+1);}return [...h.values()].reduce((v,n)=>v-n/xs.length*Math.log2(n/xs.length),0);}
function summarize(tree,actions){
 const all=worlds.map(w=>trace(tree,w,actions)),normal=all.filter(r=>r.id%4===0),sum=x=>x.reduce((a,b)=>a+b,0);
 if(!all.every(r=>r.safe))throw Error("unsafe tree");
 return {tree,cost4:sum(normal.map(r=>r.cost)),query4:sum(normal.map(r=>sum(r.requested))),maxCost:Math.max(...all.map(r=>r.cost)),maxRequests:Math.max(...all.map(r=>sum(r.requested))),allRefuseCost:Math.max(...all.filter(r=>r.id%4===3).map(r=>r.cost)),normalTranscriptBits:entropy(normal.map(r=>r.transcript)),normalActionBits:entropy(normal.map(r=>r.action)),perPersonQuery4:[0,1].map(i=>sum(normal.map(r=>r.requested[i])))};
}
function frontier(rows){
 const keys=["cost4","query4","maxCost","maxRequests"];
 const uniq=new Map();for(const x of rows){const key=keys.map(k=>x[k]).join("/");if(!uniq.has(key))uniq.set(key,x);}
 const arr=[...uniq.values()];
 return arr.filter(x=>!arr.some(y=>keys.every(k=>y[k]<=x[k])&&keys.some(k=>y[k]<x[k]))).sort((a,b)=>a.cost4-b.cost4||a.query4-b.query4||a.maxCost-b.maxCost||a.maxRequests-b.maxRequests);
}
function run(){
 let checks=0;const check=(v,m)=>{if(!v)throw Error(m);checks++};
 const result={};
 for(const [name,actions] of Object.entries(designs)){
  const raw=policies(worlds,[0,1],actions),rows=raw.map(t=>summarize(t,actions)),front=frontier(rows);
  const caps=[];
  for(let maxCost=1;maxCost<=3;maxCost++)for(let cost4=4;cost4<=12;cost4++){
   const ok=rows.filter(r=>r.maxCost<=maxCost&&r.cost4<=cost4);
   const best=ok.sort((a,b)=>a.query4-b.query4||a.maxRequests-b.maxRequests||a.cost4-b.cost4)[0]??null;
   // Independent analytical lower bound, derived from the both-need and first-answer branches.
   const expected=name==="universal"?(maxCost>=2&&cost4>=8?0:null):(maxCost<3||cost4<6?null:cost4<8?6:cost4<12?4:0);
   check((best?.query4??null)===expected,"analytical frontier "+name+"/"+maxCost+"/"+cost4);
   caps.push({maxCost,cost4,minimumQuery4:best?.query4??null,witness:best});
  }
  check(rows.every(r=>front.some(f=>["cost4","query4","maxCost","maxRequests"].every(k=>f[k]<=r[k]))),"Pareto coverage");
  check(rows.every(r=>r.allRefuseCost===(name==="legacy"?3:2)),"all refuse safe default");
  check(rows.every(r=>Math.abs(r.normalTranscriptBits-r.query4/4)<1e-10),"uniform independent binary answers");
  const cappedActions=actions.filter(a=>a.cost<=2);
  const capped=policies(worlds,[0,1],cappedActions);
  check((capped.length>0)===(name==="universal"),"hard cap feasibility");
  result[name]={trees:rows.length,worldChecks:rows.length*worlds.length,front,caps};
 }
 check(result.legacy.front.length===3,"legacy frontier size");
 check(result.universal.front.length===1&&result.universal.front[0].query4===0,"universal frontier");
 return {checks,worlds:worlds.length,truthStates:truth.length,result};
}
console.log(JSON.stringify(run(),null,2));
