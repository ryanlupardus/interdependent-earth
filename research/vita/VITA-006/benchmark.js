"use strict";
// Run: node benchmark.js
function experiment(){
  const N=100, issue=10, P=N*issue, ceilDiv=(a,b)=>Math.floor((a+b-1)/b);
  const assert=(v,m)=>{if(!v)throw Error(m)};
  const initial=[];
  let allocations=0;
  for(const grant of [0,200,500])for(const floor of [6,8,10])for(const loss of [0,10,25])for(const redeem of [25,50,100]){
    const available=P+grant, claim=N*redeem/100*floor;
    const needed=ceilDiv(claim*100,100-loss);
    const formula=available>=needed?available-needed:null;
    let brute=null;
    for(let k=0;k<=available;k++){
      const pre=available-k,post=Math.floor(pre*(100-loss)/100);
      assert(pre+k===available,"cash partition");
      if(post>=claim)brute=k;
      allocations++;
    }
    assert(brute===formula,"liquidity frontier");
    const sample=[0,200,400,600].filter(k=>k<=available).map(k=>{
      const reserve=available-k,post=Math.floor(reserve*(100-loss)/100);
      return {project:k,reserve,post,claim,shortfall:Math.max(0,claim-post),passes:post>=claim};
    });
    initial.push({grant,floor,loss,redeem,available,claim,needed,max_project:formula,sample});
  }
  const growth=[];
  let surplusChecks=0;
  for(const loss of [0,100,250])for(const surplus of [0,100,200,300,500])for(const inflation of [0,3])for(const realGrowth of [0,5]){
    const communityFloor=100;
    const target=ceilDiv(P*(100+inflation)*(100+realGrowth),10000);
    const opening=P-loss;
    const required=Math.max(0,target-opening);
    const formula=surplus>=communityFloor+required;
    let feasible=false;
    for(let addition=0;addition<=surplus;addition++){
      if(surplus-addition>=communityFloor&&opening+addition>=target)feasible=true;
      surplusChecks++;
    }
    assert(feasible===formula,"surplus frontier");
    growth.push({loss,surplus,inflation,realGrowth,communityFloor,target,opening,required,minimum_surplus:communityFloor+required,feasible,max_reserve_if_community_funded:surplus<communityFloor?null:opening+surplus-communityFloor});
  }
  const priority=[];
  let priorityChecks=0;
  // Terminal settlement after complete project loss. All claims equal; no remaining assets or new money.
  for(const reserve of [600,800,1000])for(const early of [0,20,40,60,80,100]){
    const earlyPaid=Math.min(reserve,early*issue);
    const latePaid=Math.min(reserve-earlyPaid,(N-early)*issue);
    const proEarly=reserve*early/N,proLate=reserve-proEarly;
    assert(earlyPaid+latePaid===reserve,"sequential cash");
    assert(proEarly+proLate===reserve,"pro rata cash");
    assert(earlyPaid>=proEarly,"early group advantage");
    priorityChecks++;
    priority.push({reserve,early,earlyPaid,latePaid,earlyPerUnit:early?earlyPaid/early:null,latePerUnit:early<N?latePaid/(N-early):null,proRataPerUnit:reserve/N,shiftToEarly:earlyPaid-proEarly});
  }
  return {status:"SYNTHETIC_ACCOUNTING_FRONTIER",N,issue,P,initial,growth,priority,checks:{allocations,surplusChecks,priorityChecks}};
}
const result=experiment();
if(JSON.stringify(result)!==JSON.stringify(experiment()))throw Error("repeatability");
console.log(JSON.stringify(result,null,2));
