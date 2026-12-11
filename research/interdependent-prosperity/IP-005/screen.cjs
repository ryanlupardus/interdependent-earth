'use strict';
function analyze(d){
 let checks=0;
 function check(ok,msg){checks++;if(!ok)throw Error(msg)}
 const markets=["SMY Dharamshala","SMY Nagrota Bagwan","SMY Palampur"],items=["Potato","Onion","Cabbage","Cauliflower","Brinjal","Carrot","Tomato"];
 const local=markets[0],r=d.rows,lookup=(m,c)=>r.find(x=>x.market===m&&x.commodity===c);
 check(d.status==="UNQUALIFIED_SECONDARY_TRANSCRIPTION","source status");
 check(r.length===21,"row count");
 check(new Set(r.map(x=>[x.date,x.market,x.commodity,x.variety,x.grade].join("|"))).size===21,"unique keys");
 for(const x of r){check(x.date==="2026-12-07","date");check(markets.includes(x.market)&&items.includes(x.commodity),"scope");check(x.variety===x.commodity&&x.grade==="FAQ","variety/grade");check(x.unit==="INR/quintal","unit");check([x.min,x.modal,x.max].every(n=>Number.isSafeInteger(n)&&n>0),"integer");check(x.min<=x.modal&&x.modal<=x.max,"ordered");check(x.quantity===null,"unknown availability");}
 for(const m of markets)for(const c of items)check(!!lookup(m,c),"complete grid");
 let matches=0;for(const x of d.corroboration){const a=lookup(x.market,x.commodity);check(x.date===a.date,"same date");check(JSON.stringify(x.prices)===JSON.stringify([a.min,a.modal,a.max]),"numeric mirror");matches++;}
 const basket=Object.fromEntries(markets.map(m=>[m,items.reduce((n,c)=>n+lookup(m,c).modal,0)]));
 const itemsResult=items.map(c=>{const home=lookup(local,c),other=markets.slice(1).map(m=>{const a=lookup(m,c);return {market:m,modal:a.modal,grossDifferencePer100kg:home.modal-a.modal,rangeSeparationPer100kg:home.min-a.max};});const best=markets.map(m=>lookup(m,c)).reduce((a,b)=>b.modal<a.modal?b:a);return {commodity:c,localModal:home.modal,bestMarket:best.market,bestModal:best.modal,grossDifferencePer100kg:home.modal-best.modal,other};});
 const split=itemsResult.reduce((n,x)=>n+x.bestModal,0),gross=basket[local]-split;
 check(gross>=0,"split includes local");
 const sensitivity=[0,100,300,500].map(extra=>({extra,net:gross-extra}));
 for(const x of d.earlier){check(x.date==="2026-12-05"&&x.commodity==="Tomato"&&x.grade===null&&x.variety===null,"weak snapshot");check([x.min,x.modal,x.max].every(v=>Number.isSafeInteger(v)&&v>0)&&x.min<=x.modal&&x.modal<=x.max,"weak order");}
 check(new Set(d.earlier.map(x=>x.market)).size===3,"earlier market count");
 const earlierLocal=d.earlier.find(x=>x.market===local),earlierComparisons=d.earlier.filter(x=>x.market!==local).map(x=>({market:x.market,grossDifferencePer100kg:earlierLocal.modal-x.modal,rangeSeparationPer100kg:earlierLocal.min-x.max}));
 return {checks,status:"EXPLORATORY_NOT_EXECUTABLE",strictRows:r.length,numericMirrorChecks:matches,uniqueRowsCorroborated:new Set(d.corroboration.map(x=>[x.market,x.commodity].join("|"))).size,illustrativeQuantityKg:items.length*100,basket,split,gross,grossPercent:100*gross/basket[local],localCheapestOrTied:itemsResult.filter(x=>x.bestMarket===local).length,positiveAlternativeRangeSeparations:itemsResult.flatMap(x=>x.other).filter(x=>x.rangeSeparationPer100kg>0).length,items:itemsResult,sensitivity,earlierComparisons};
}
const data=require('./market-sample.json');
const a=analyze(data),b=analyze(data);
if(JSON.stringify(a)!==JSON.stringify(b))throw Error('non deterministic');
console.log(JSON.stringify(a,null,2));
