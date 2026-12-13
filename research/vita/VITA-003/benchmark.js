"use strict";
// Run: node benchmark.js
function experiment(){
  const n=3,d=4,maxPeer=6;
  const sum=a=>a.reduce((s,v)=>s+v,0);
  const check=(b,m)=>{if(!b)throw Error(m)};
  const all=[0,1,2],both=[0,1],none=[];
  const scenarios=[{id:"normal",exit:[],localFail:[],peerFail:[]},...all.map(i=>({id:"isolated_"+i,exit:[i],localFail:[],peerFail:[]})),{id:"full_exit",exit:all,localFail:[],peerFail:[]},...all.map(i=>({id:"local_loss_"+i,exit:all,localFail:[i],peerFail:[]})),...both.map(i=>({id:"peer_loss_"+i,exit:all,localFail:[],peerFail:[i]})),{id:"common_peer_loss",exit:all,localFail:[],peerFail:both},...all.map(i=>({id:"combined_loss_"+i,exit:all,localFail:[i],peerFail:both}))];
  const gates=[
    {id:"routine",ids:["normal"]},
    {id:"isolated",ids:["normal",...scenarios.filter(s=>s.id.startsWith("isolated")).map(s=>s.id)]},
    {id:"full",ids:["normal","full_exit"]},
    {id:"single_fault",ids:["normal","full_exit",...scenarios.filter(s=>s.id.startsWith("local_loss")||s.id.startsWith("peer_loss")).map(s=>s.id)]},
    {id:"common_peer",ids:["normal","full_exit",...scenarios.filter(s=>s.id.startsWith("local_loss")||s.id.startsWith("peer_loss")).map(s=>s.id),"common_peer_loss"]},
    {id:"combined",ids:scenarios.map(s=>s.id)}
  ];
  function dispatch(local,peer,s,tariff){
    // All batches are interchangeable within site. Incumbent cheapest, then own local, then peers.
    // Failed capability incurs committed standby cost. Unmet count is not a fair allocation recommendation.
    const standby=2*sum(local)+sum(peer);
    const standbyQ=sum(local)+sum(peer);
    let central=0,own=0;
    const gaps=all.map(i=>{
      if(!s.exit.includes(i)){central+=d;return 0;}
      const use=s.localFail.includes(i)?0:local[i];own+=use;return d-use;
    });
    const available=sum(peer.filter((_,i)=>!s.peerFail.includes(i)));
    const other=Math.min(sum(gaps),available);
    const unmet=sum(gaps)-other;
    const cost=standby+tariff.central*central+tariff.local*own+tariff.peer*other;
    const workQ=standbyQ+4*central+5*own+6*other;
    check(central+own+other+unmet===n*d,"service conservation");
    check(own<=sum(local)&&other<=available&&unmet>=0,"capacity");
    return {id:s.id,central,local:own,peer:other,unmet,cost,workQ,standby,standbyQ};
  }
  const cases=[];
  const tariff={central:2,local:3,peer:4};
  function formula(local,peer,id){
    const L=sum(local),B=sum(peer),maxL=Math.max(...local),minL=Math.min(...local);
    if(id==="routine")return true;
    if(id==="isolated")return B>=d-minL;
    if(id==="full")return B>=n*d-L;
    if(id==="single_fault")return B>=n*d-L+maxL&&Math.min(...peer)>=n*d-L;
    if(id==="common_peer")return L===n*d&&B>=d;
    if(id==="combined")return false;
    throw Error("gate");
  }
  let designs=0,checks=0,formulaChecks=0;
  const configs=[];
  for(let a=0;a<=d;a++)for(let b=0;b<=d;b++)for(let c=0;c<=d;c++)for(let p=0;p<=maxPeer;p++)for(let q=0;q<=maxPeer;q++){
    const local=[a,b,c],peer=[p,q],rows=scenarios.map(s=>dispatch(local,peer,s,tariff));
    designs++;checks+=rows.length;
    const lookup=Object.fromEntries(rows.map(r=>[r.id,r]));
    const eligibility=gates.map(g=>{
      const active=g.ids.map(id=>lookup[id]),ok=active.every(r=>r.unmet===0);
      check(ok===formula(local,peer,g.id),"formula "+g.id);formulaChecks++;
      return {id:g.id,ok,maxCost:Math.max(...active.map(r=>r.cost)),maxWorkQ:Math.max(...active.map(r=>r.workQ))};
    });
    configs.push({local,peer,normal:lookup.normal,rows,eligibility});
  }
  function better(a,b){
    return !b||a.some((v,i)=>v<b[i]&&a.slice(0,i).every((x,j)=>x===b[j]));
  }
  for(const g of gates){
    for(const budget of [null,60,70,80,90]){
      let best=null,score=null,count=0;
      for(const c of configs){
        const e=c.eligibility.find(x=>x.id===g.id);
        if(!e.ok||(budget!==null&&e.maxCost>budget))continue;
        count++;
        const s=[c.normal.cost,e.maxCost,c.normal.workQ,e.maxWorkQ,...c.local,...c.peer];
        if(better(s,score)){best=c;score=s;}
      }
      cases.push({gate:g.id,budget,eligible:count,selected:best?{local:best.local,peer:best.peer,normal:best.normal,gate:best.eligibility.find(x=>x.id===g.id),rows:best.rows}:null});
    }
  }
  // Equal capacity / unchanged standby optional incumbent vs deliberate non-use in a normal week.
  const options=cases.filter(c=>c.budget===null&&c.selected).map(c=>{
    const k=c.selected,r=k.rows.find(x=>x.id==="full_exit");
    return {gate:c.gate,normalIncumbent:c.selected.normal,normalNoIncumbent:r};
  });
  check(cases.find(c=>c.gate==="combined"&&c.budget===null).eligible===0,"architectural limit");
  for(const g of gates){
    const c=cases.find(x=>x.gate===g.id&&x.budget===null);
    for(const b of [60,70,80,90]){
      const z=cases.find(x=>x.gate===g.id&&x.budget===b);
      check(z.eligible<=c.eligible,"budget monotonicity");
      if(z.selected)check(z.selected.normal.cost>=c.selected.normal.cost,"restricted minimum");
    }
  }
  return {status:"SYNTHETIC_EXPLORATORY",n,d,maxPeer,tariff,scenarios,gates,designs,dispatch_evaluations:checks,formula_checks:formulaChecks,objective:"min routine total cost; then gate worst cost; then routine paid work quarters; then gate worst paid work quarters; then lex capacities",cases,optional_use:options};
}
const result=experiment();
if(JSON.stringify(result)!==JSON.stringify(experiment()))throw Error("repeatability");
console.log(JSON.stringify(result,null,2));
