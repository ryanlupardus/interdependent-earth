"use strict";
// Run: node benchmark.js
function experiment(){
  // All inputs invented. Integer accounting units ($) and net discretionary hours/year.
  const projects=[
    {id:"bulk",cost:600,s:[300,250,-50],h:[20,10,-60]},
    {id:"delivery",cost:400,s:[0,0,100],h:[0,0,80]},
    {id:"repair",cost:500,s:[150,150,100],h:[25,25,20]},
    {id:"transport",cost:700,s:[50,100,300],h:[0,20,70]},
    {id:"energy",cost:1000,s:[250,250,250],h:[0,0,0]},
    {id:"childcare",cost:600,s:[0,100,100],h:[0,50,100]}
  ];
  const sum=x=>x.reduce((a,b)=>a+b,0);
  const assert=(b,m)=>{if(!b)throw Error(m)};
  const horizon=6;
  function solve(seed,pct,shock,protectedMode){
    let best=null, leaves=0, rejected=0;
    function step(year,mask,cash,outstanding,rows,totalS,totalH){
      if(year===horizon){
        leaves++;
        const score=[sum(totalS),sum(totalH),cash,Math.min(...totalS)];
        const better=best===null||score.some((x,i)=>x>best.score[i]&&score.slice(0,i).every((v,j)=>v===best.score[j]));
        if(better)best={score,sequence:rows.map(r=>r.start),household_cash:totalS,household_hours:totalH,ending_fund_cash:cash,unrecovered_capital:outstanding,rows};
        return;
      }
      for(let j=-1;j<projects.length;j++){
        const cost=j===-1?0:projects[j].cost;
        if(j!==-1&&((mask&(1<<j))||cost>cash))continue;
        const newMask=j===-1?mask:mask|(1<<j);
        const savings=[0,0,0],hours=[0,0,0];
        for(let k=0;k<projects.length;k++)if(newMask&(1<<k)){
          for(let i=0;i<3;i++){
            const v=projects[k].s[i];
            savings[i]+=v>0?Math.floor(v*shock/100):v;
            hours[i]+=projects[k].h[i];
          }
        }
        const caps=savings.map(v=>Math.floor(Math.max(v,0)*pct/100));
        const cap=sum(caps);
        const due=outstanding+cost;
        const payment=Math.min(due,cap);
        const paid=caps.map(v=>cap?Math.floor(payment*v/cap):0);
        let left=payment-sum(paid);
        for(let i=0;left&&i<3;i++)if(paid[i]<caps[i]){paid[i]++;left--;}
        assert(left===0,"allocation");
        const net=savings.map((v,i)=>v-paid[i]);
        const nextCash=cash-cost+payment,nextDue=due-payment;
        assert(nextCash>=0&&nextDue>=0&&nextCash+nextDue===seed,"fund accounting");
        assert(paid.every((v,i)=>v>=0&&v<=caps[i]),"individual payment cap");
        assert(sum(net)+payment===sum(savings),"household accounting");
        if(protectedMode&&(net.some(v=>v<0)||hours.some(v=>v<0))){rejected++;continue;}
        const row={year:year+1,start:j===-1?"wait":projects[j].id,cost,savings,hours,paid,net,cash:nextCash,outstanding:nextDue};
        step(year+1,newMask,nextCash,nextDue,[...rows,row],totalS.map((v,i)=>v+net[i]),totalH.map((v,i)=>v+hours[i]));
      }
    }
    step(0,0,seed,0,[],[0,0,0],[0,0,0]);
    assert(best!==null,"wait always possible");
    // Replay selected rows for conservation and temporal protection.
    let c=seed,d=0; const ss=[0,0,0],hh=[0,0,0];
    for(const r of best.rows){
      assert(r.cost<=c,"start liquidity");
      c+=sum(r.paid)-r.cost;d+=r.cost-sum(r.paid);
      assert(c===r.cash&&d===r.outstanding,"replay");
      for(let i=0;i<3;i++){ss[i]+=r.net[i];hh[i]+=r.hours[i];}
      if(protectedMode)assert(r.net.every(x=>x>=0)&&r.hours.every(x=>x>=0),"protection");
    }
    assert(ss.every((v,i)=>v===best.household_cash[i])&&hh.every((v,i)=>v===best.household_hours[i]),"totals");
    return {...best,leaves,rejected,negative_cash_household_years:sum(best.rows.map(r=>r.net.filter(x=>x<0).length)),negative_time_household_years:sum(best.rows.map(r=>r.hours.filter(x=>x<0).length)),gross_savings:sum(best.rows.map(r=>sum(r.savings))),repaid:sum(best.rows.map(r=>sum(r.paid)))};
  }
  const cases=[];
  for(const seed of [800,1000,1200])for(const shock of [100,60]){
    const pooled=solve(seed,40,shock,false);
    const protectedPlan=solve(seed,40,shock,true);
    const grant=solve(seed,0,shock,true);
    assert(pooled.score[0]>=protectedPlan.score[0],"relaxation bound");
    cases.push({seed,shock,pooled,protected:protectedPlan,grant});
  }
  return {status:"SYNTHETIC_EXPLORATORY",horizon,projects,objective:"lexicographic: retained cash, net discretionary hours, terminal liquid fund, minimum cumulative household cash; fixed order tie",cases};
}
const result = experiment();
if (JSON.stringify(result) !== JSON.stringify(experiment())) throw Error("nonrepeatable");
console.log(JSON.stringify(result,null,2));
