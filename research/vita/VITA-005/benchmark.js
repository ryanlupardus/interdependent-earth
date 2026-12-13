"use strict";
// Run: node benchmark.js
function experiment(){
  const names=["weekday daytime","weekday evening","weekend"];
  const baseline=[2,2,1],capacity=[2,3,2];
  const scenarios=[
    {id:"evening_demand",accept:[2,2,3,3,4]},
    {id:"mixed_demand",accept:[1,2,6,3,4]},
    {id:"fixed_schedule_stress",accept:[1,1,2,2,4]}
  ];
  const sum=a=>a.reduce((s,v)=>s+v,0);
  const assert=(b,m)=>{if(!b)throw Error(m)};
  function matching(requests,cap){
    const rem=cap.slice(),assignment=[];
    function visit(j){
      if(j===requests.length)return true;
      for(let t=0;t<3;t++)if((requests[j]&(1<<t))&&rem[t]>0){
        rem[t]--;assignment.push(t);
        if(visit(j+1))return true;
        assignment.pop();rem[t]++;
      }
      return false;
    }
    return visit(0)?assignment:null;
  }
  const masks=[1,2,3,4,5,6,7];
  function subsetSum(cap,m){return sum(cap.filter((_,i)=>m&(1<<i)))}
  function confined(s,m){return s.accept.filter(a=>(a&m)===a).length}
  for(const s of scenarios)assert(matching(s.accept,baseline)!==null,"baseline all served");
  const sets=[{id:"declared",scenarios:scenarios.slice(0,2)},{id:"stress_added",scenarios}];
  let checks=0;
  const results=sets.map(set=>{
    const bounds=masks.map(m=>({mask:m,slots:names.filter((_,i)=>m&(1<<i)),confined_max:Math.max(...set.scenarios.map(s=>confined(s,m))),capacity:subsetSum(capacity,m)})).map(x=>({...x,reward_cap:x.capacity-x.confined_max}));
    const rows=[];
    for(let d=0;d<=capacity[0];d++)for(let e=0;e<=capacity[1];e++)for(let w=0;w<=capacity[2];w++){
      const rewards=[d,e,w],residual=capacity.map((v,i)=>v-rewards[i]);
      const per=set.scenarios.map(s=>{
        const a=matching(s.accept,residual);
        const ok=masks.every(m=>confined(s,m)<=subsetSum(residual,m));
        assert((a!==null)===ok,"matching Hall agreement");
        if(a!==null){
          assert(a.every((t,j)=>s.accept[j]&(1<<t)),"assignment compatibility");
          assert(capacity.every((_,i)=>a.filter(t=>t===i).length<=residual[i]),"assignment capacity");
        }
        checks++;
        return {id:s.id,ok,assignment:a};
      });
      const safe=per.every(s=>s.ok);
      const violations=bounds.filter(b=>subsetSum(rewards,b.mask)>b.reward_cap).map(b=>b.mask);
      assert(safe===(violations.length===0),"joint certificate");
      const incrementOnly=rewards.every((v,i)=>v<=capacity[i]-baseline[i]);
      assert(!incrementOnly||safe,"increment-only protection");
      rows.push({rewards,aggregate:sum(rewards)<=sum(capacity)-sum(baseline),safe,incrementOnly,violations,per});
    }
    const two=rows.filter(r=>sum(r.rewards)===2);
    return {id:set.id,bounds,rows,two_reward_vectors:two.map(r=>({rewards:r.rewards,safe:r.safe,incrementOnly:r.incrementOnly,violations:r.violations})),safe_two:two.filter(r=>r.safe).length,unsafe_two:two.filter(r=>!r.safe).length};
  });
  assert(results[0].safe_two===2&&results[1].safe_two===1,"adversarial fixture");
  return {status:"SYNTHETIC_EXACT",names,baseline,capacity,scenarios,checks,results};
}
const result=experiment();
if(JSON.stringify(result)!==JSON.stringify(experiment()))throw Error("repeatability");
console.log(JSON.stringify(result,null,2));
