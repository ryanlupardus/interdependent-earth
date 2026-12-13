// CND-004: exact finite-menu robustness audit, fictional units only.
// Run node research/civilizational-nondependence/CND-004/frontier.mjs
const cases={"separate":[[5,5],[7,5],[5,7]],"joint":[[5,5],[7,5],[5,7],[7,7]]};
function solve({reserve,budget,scenarios,innovationAllowed=true,restoreCost=[0,4,7],scaleCost=3,moduleCost=3}){
  if(!Number.isInteger(reserve)||reserve<0||reserve>2||!Number.isFinite(budget)||budget<0||!Array.isArray(scenarios)||scenarios.length===0||scenarios.some(d=>!Array.isArray(d)||d.length!==2||d.some(n=>!Number.isInteger(n)||n<0))||!Array.isArray(restoreCost)||restoreCost.length!==3||restoreCost[0]!==0||restoreCost.some(x=>!Number.isFinite(x)||x<0)||!Number.isFinite(scaleCost)||scaleCost<=0||!Number.isFinite(moduleCost)||moduleCost<=0||typeof innovationAllowed!=="boolean")throw Error("invalid input");
  let feasible=0,examined=0;const candidates=[];
  for(let a=0;a<=2;a++)for(let b=0;b<=2;b++)for(let u=0;u<=Number(innovationAllowed);u++)for(let v=0;v<=Number(innovationAllowed);v++)for(let r=0;r<=2-reserve;r++){
    examined++;
    const cost=scaleCost*(a+b)+moduleCost*(u+v)+restoreCost[r];
    if(cost>budget)continue;
    const cap=[5+a+2*u,5+b+2*v],flex=reserve+r;
    // Each demand scenario is mutually exclusive. Allocate shared reserve only once per scenario.
    const residuals=scenarios.map(d=>d.map((x,i)=>Math.max(0,x-cap[i])));
    if(residuals.some(x=>x[0]+x[1]>flex))continue;
    feasible++;
    candidates.push({innovations:u+v,cost,scale:[a,b],modules:[u,v],restore:r,capacity:cap,flex,residuals});
  }
  candidates.sort((a,b)=>a.innovations-b.innovations||a.cost-b.cost||a.restore-b.restore||a.scale[0]-b.scale[0]||a.scale[1]-b.scale[1]||a.modules[0]-b.modules[0]||a.modules[1]-b.modules[1]);
  return {status:feasible?"feasible":"infeasible-in-menu",examined,feasible,minimum:candidates[0]??null};
}
function run(){
  const rows=[];
  for(const [set,scenarios] of Object.entries(cases))for(const reserve of [0,2])for(let budget=0;budget<=14;budget++){
    const input={reserve,budget,scenarios};
    const robust=solve(input),freeze=solve({...input,innovationAllowed:false});
    const perfect=scenarios.map(d=>solve({...input,scenarios:[d]}));
    const perfectMin=perfect.every(x=>x.minimum!==null)?Math.max(...perfect.map(x=>x.minimum.innovations)):null;
    const minCost=robust.minimum?.cost??null;
    rows.push({set,reserve,budget,robust:robust.minimum?.innovations??null,perfectMin,freeze:freeze.status==="feasible",cost:minCost,witness:robust.minimum,examined:robust.examined,feasible:robust.feasible});
  }
  const sensitivities=[5,6,7,8,9].map(price=>({restoreTwoCost:price,atBudget6:solve({reserve:0,budget:6,scenarios:cases.separate,restoreCost:[0,4,price]}).minimum?.innovations??null,atBudget7:solve({reserve:0,budget:7,scenarios:cases.separate,restoreCost:[0,4,price]}).minimum?.innovations??null}));
  return {rows,sensitivities};
}
function tests(results){
  let n=0;const check=(x,msg)=>{if(!x)throw Error(msg);n++};
  const row=(s,r,b)=>results.rows.find(x=>x.set===s&&x.reserve===r&&x.budget===b);
  check(row("separate",0,5).robust===null,"budget 5 infeasible");
  check(row("separate",0,6).robust===2,"budget 6 requires 2 modules");
  check(row("separate",0,6).perfectMin===0,"clairvoyant budget 6 needs no new capability");
  check(row("separate",0,7).robust===0&&row("separate",0,7).witness.restore===2,"budget 7 restores flexibility");
  check(row("separate",2,0).robust===0&&row("separate",2,0).cost===0,"retained reserve");
  check(row("joint",0,7).robust===2,"joint shock defeats shared reserve");
  check(row("joint",0,12).robust===0,"scaling existing technique suffices for joint shock");
  check(row("joint",2,0).robust===null,"retained reserve not universal");
  check(row("joint",2,6).robust===0,"retained reserve + conventional capacity");
  check(results.rows.every(x=>x.freeze===(x.robust===0)),"freeze equivalence");
  check(results.rows.every(x=>x.robust===null||(x.perfectMin!==null&&x.perfectMin<=x.robust)),"perfect information lower bound");
  check(results.rows.filter(x=>x.robust!==null).every(x=>x.witness.residuals.every(r=>r[0]+r[1]<=x.witness.flex)&&x.witness.cost<=x.budget),"witness feasibility");
  for(const set of Object.keys(cases))for(const r of [0,2])for(let b=0;b<14;b++){const a=row(set,r,b),c=row(set,r,b+1);check(a.robust===null||c.robust!==null&&c.robust<=a.robust,"monotone budget")}
  check(results.sensitivities.find(x=>x.restoreTwoCost===6).atBudget6===0,"restoration cheaper");
  check(results.sensitivities.find(x=>x.restoreTwoCost===8).atBudget7===2,"restoration more expensive");
  let threw=false;try{solve({reserve:3,budget:6,scenarios:cases.separate})}catch{threw=true}check(threw,"invalid input");
  return n;
}
const result=run();
console.log(JSON.stringify({assertions:tests(result),...result},null,2));
