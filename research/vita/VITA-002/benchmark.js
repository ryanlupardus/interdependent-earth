"use strict";
// Run: node benchmark.js
function experiment(){
  const P=[{id:"A",cost:800,saving:900,hours:100},{id:"B",cost:500,saving:450,hours:60},{id:"C",cost:400,saving:400,hours:80}];
  const n=P.length,seed=600,horizon=4,term=3;
  const assert=(b,m)=>{if(!b)throw Error(m)};
  const sum=a=>a.reduce((s,x)=>s+x,0),bits=m=>P.map((_,i)=>i).filter(i=>m&(1<<i)),masks=Array.from({length:8},(_,i)=>i);
  const money=(x)=>Math.round(x*1e8)/1e8;
  function evaluate(regime,pooled,floor,pct){
    const worlds=masks.filter(m=>regime==="independent"||m===0||m===7).map(m=>({low:m,weight:regime==="common"?(m===0?48:16):3**(n-bits(m).length)}));
    assert(sum(worlds.map(w=>w.weight))===64,"probability");
    function initial(){return {cash:pooled?[n*(seed-floor)]:P.map(()=>seed-floor),reserve:n*floor,remaining:P.map(()=>0),start:P.map(()=>0),lost:0,savings:P.map(()=>0),hours:P.map(()=>0),years:P.map(()=>0),repaid:0,spent:0,rows:[]}}
    const acct=i=>pooled?0:i;
    function advance(s,y,mask,low){
      const t=JSON.parse(JSON.stringify(s));
      for(const i of bits(mask)){
        if(t.start[i]||t.cash[acct(i)]<P[i].cost)return null;
        t.cash[acct(i)]-=P[i].cost;t.spent+=P[i].cost;t.remaining[i]=P[i].cost;t.start[i]=y;
      }
      const ret=[0,0,0],h=[0,0,0],paid=[0,0,0],expired=[0,0,0];
      for(let i=0;i<n;i++)if(t.start[i]){
        const saving=low&(1<<i)?Math.floor(P[i].saving/4):P[i].saving;
        h[i]=P[i].hours;
        if(y-t.start[i]<term){
          paid[i]=Math.min(t.remaining[i],Math.floor(saving*pct/100));
          t.remaining[i]-=paid[i];t.cash[acct(i)]+=paid[i];t.repaid+=paid[i];
          if(y-t.start[i]===term-1){expired[i]=t.remaining[i];t.lost+=expired[i];t.remaining[i]=0;}
        }
        ret[i]=saving-paid[i];t.savings[i]+=ret[i];t.hours[i]+=h[i];t.years[i]++;
        assert(ret[i]>=0&&paid[i]<=Math.floor(saving*pct/100),"household protection");
      }
      assert(t.cash.every(x=>x>=0)&&t.remaining.every(x=>x>=0),"nonnegative");
      assert(sum(t.cash)+t.reserve+sum(t.remaining)+t.lost===n*seed,"fund conservation");
      assert(t.spent===t.repaid+sum(t.remaining)+t.lost,"principal conservation");
      t.rows.push({year:y,opened:bits(mask).map(i=>P[i].id),cash:t.cash,reserve:t.reserve,retained:ret,hours:h,paid,expired,remaining:t.remaining});
      return t;
    }
    const score=t=>[sum(t.years),sum(t.savings),sum(t.hours),sum(t.cash)+t.reserve];
    const better=(a,b)=>!b||a.some((v,i)=>v>b[i]&&a.slice(0,i).every((x,j)=>x===b[j]));
    let best=null,firstCount=0,secondCount=0;
    for(const first of masks){
      // Year 1 action must be feasible and identical in every world.
      let cases=[],tot=[0,0,0,0],ok=true;
      for(const w of worlds){
        const s=advance(initial(),1,first,w.low);
        if(!s){ok=false;break;}
        let local=null;
        for(const second of masks){
          let t=advance(s,2,second,w.low);
          if(!t)continue;
          t=advance(t,3,0,w.low);t=advance(t,4,0,w.low);
          assert(sum(t.remaining)===0,"all contracts expired");
          secondCount++;
          const sc=score(t);
          if(better(sc,local?.score))local={second:bits(second).map(i=>P[i].id),score:sc,final:t};
        }
        assert(local,"wait feasible");
        cases.push({...w,...local});
        tot=tot.map((v,i)=>v+local.score[i]*w.weight);
      }
      if(ok){
        firstCount++;
        if(better(tot,best?.weighted_score))best={first:bits(first).map(i=>P[i].id),weighted_score:tot,cases};
      }
    }
    const avg=fn=>money(sum(best.cases.map(c=>c.weight*fn(c)))/64);
    const per=P.map((p,i)=>({community:p.id,active_years:avg(c=>c.final.years[i]),retained:avg(c=>c.final.savings[i]),hours:avg(c=>c.final.hours[i])}));
    return {regime,pooled,floor,pct,first:best.first,expected_active_years:avg(c=>c.score[0]),expected_household_cash:avg(c=>c.score[1]),expected_hours:avg(c=>c.score[2]),expected_ending_liquid:avg(c=>c.score[3]),expected_expired_principal:avg(c=>c.final.lost),worst_ending_liquid:Math.min(...best.cases.map(c=>c.score[3])),prob_all_served:avg(c=>Number(c.final.start.every(Boolean))),protected_reserve:n*floor,first_actions:firstCount,second_evaluations:secondCount,per_community:per,worlds:best.cases};
  }
  const cases=[];
  for(const regime of ["independent","common"])for(const pct of [40,0])for(const pooled of [false,true])for(const floor of [0,200])cases.push(evaluate(regime,pooled,floor,pct));
  for(const r of cases){
    assert(r.expected_ending_liquid+r.expected_expired_principal===n*seed,"terminal conservation");
    assert(r.worst_ending_liquid>=r.protected_reserve,"reserve floor");
    if(r.pct===0)assert(r.worlds.every(w=>w.final.repaid===0),"grant");
    const peer=cases.find(x=>x.regime===r.regime&&x.pct===r.pct&&x.floor===r.floor&&x.pooled);
    if(!r.pooled)assert(peer.expected_active_years>=r.expected_active_years,"pool feasible superset");
  }
  return {status:"SYNTHETIC_EXPLORATORY",seed,horizon,term,projects:P,objective:"lexicographic expected active community-years, retained cash, hours, ending total liquid; fixed mask order tie",cases};
}
const result=experiment();
if(JSON.stringify(result)!==JSON.stringify(experiment()))throw Error("repeatability");
console.log(JSON.stringify(result,null,2));
