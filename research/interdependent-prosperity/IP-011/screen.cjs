'use strict';
function analyzeIP011(data){
let checks=0;const ck=(v,msg)=>{checks++;if(!v)throw Error(msg)},sum=x=>x.reduce((a,b)=>a+b,0),round=(x,d=2)=>Number(x.toFixed(d)),money=x=>round(x/100),sectors={};
for(const [sector,s] of Object.entries(data.sectors)){
 ck(s.values.length===data.keys.length,"row length");const v=Object.fromEntries(data.keys.map((k,i)=>[k,Math.round(s.values[i]*100)]));
 ck(Object.values(v).every(n=>Number.isSafeInteger(n)&&n>=0),"integer paise");
 const foodResidual=v.food_total-sum(data.keys.slice(0,14).map(k=>v[k])),nonfoodResidual=v.nonfood_total-sum(data.keys.slice(15,30).map(k=>v[k])),totalResidual=v.total-v.food_total-v.nonfood_total;
 ck(Math.abs(foodResidual)<=10&&Math.abs(nonfoodResidual)<=10&&Math.abs(totalResidual)<=10,"rounding tolerances");
 ck(Math.round(v.total/100)===s.roundedOfficialMPCE,"official rounded total");
 const staples=sum(["cereal","cereal_substitutes","gram","pulses","sugar","salt","edible_oil"].map(k=>v[k]));
 const grouped={staples,other_food:v.food_total-staples,fuel_light:v.fuel_light,education:v.education,medical:v.medical_hospital+v.medical_nonhospital,conveyance:v.conveyance,rent:v.rent,durables:v.durables,household_consumables:v.toilet_articles+v.other_consumables,consumer_services:v.consumer_services,clothing_footwear:v.clothing_bedding+v.footwear,intoxicants:v.intoxicants,entertainment:v.entertainment,taxes:v.taxes,rounding_residual:nonfoodResidual+totalResidual};
 ck(sum(Object.values(grouped))===v.total,"conservation");
 const groups=Object.entries(grouped).map(([category,p])=>({category,INR:money(p),sharePct:round(100*p/v.total,4)}));
 ck(Math.abs(sum(groups.map(x=>x.sharePct))-100)<.01,"rounded shares");
 const scopes={staples,staples_fuel_transport_durables:staples+v.fuel_light+v.conveyance+v.durables,all_food:v.food_total,broad_access:v.food_total+v.fuel_light+v.education+v.medical_hospital+v.medical_nonhospital+v.conveyance+v.rent+v.durables};
 ck(scopes.staples<=scopes.all_food&&scopes.staples<=scopes.staples_fuel_transport_durables&&scopes.staples_fuel_transport_durables<=scopes.broad_access&&scopes.all_food<=scopes.broad_access&&scopes.broad_access<=v.total,"scope inclusion");
 const exposure=Object.entries(scopes).map(([scope,p])=>{const target=[5,10,20].map(t=>{const rate=t*v.total/p;ck(Math.abs(p*rate/100-v.total*t/100)<1e-7,"reverse identity");return {totalTargetPct:t,targetINR:round(v.total*t/10000),scopeReductionPct:round(rate,4),exceeds100:rate>100}});const conditional=[5,10,20].map(rate=>({scopeReductionPct:rate,consumptionValueEquivalentINR:round(p*rate/10000),totalShareEquivalentPct:round(rate*p/v.total,4)}));return {scope,INR:money(p),sharePct:round(100*p/v.total,4),target,conditional}});
 const kg=s.cerealKg;ck(Math.abs(kg.rice+kg.wheat+kg.coarse+kg.other-kg.total)<=.00200001,"cereal components");
 const physical=[100,1000].map(n=>({people:n,monthlyRiceKg:round(kg.rice*n,3),monthlyWheatKg:round(kg.wheat*n,3),monthlyTotalKg:round(kg.total*n,3),annualTotalKg:round(12*kg.total*n,3)}));ck(physical[1].monthlyTotalKg===physical[0].monthlyTotalKg*10,"physical scaling");
 sectors[sector]={totalINR:money(v.total),foodINR:money(v.food_total),foodSharePct:round(100*v.food_total/v.total,4),foodItemRoundingINR:money(foodResidual),nonfoodItemRoundingINR:money(nonfoodResidual),totalRoundingINR:money(totalResidual),groups,exposure,physical,entitlementToObservedCerealMassPct:round(500/kg.total,2),fourPersonIllustrationINR:money(v.total*4)};
}
const funding=[["retain_fee",100000,0],["cost_recovery",80000,0],["partial_public_funding",50000,30000],["free_at_point_of_use",0,80000],["unfunded",50000,0]].map(([caseId,fee,transfer])=>{const before=100000,after=80000,surplus=fee+transfer-after,householdReduction=before-fee,realCostReduction=before-after;ck(householdReduction===realCostReduction+transfer-surplus,"funding identity");return{caseId,before,after,fee,transfer,surplus,householdReduction,realCostReduction}});
return {checks,sectors,funding,pds:{asOf:"2024-12-31",cooperativeShops:3387,totalShops:5330,cooperativeSharePct:round(100*3387/5330),nextIndexedSurvey:{cooperativeShops:3395,totalShops:5389,cooperativeSharePct:round(100*3395/5389)}}};
}
const data=require('./state-aggregate.json');const a=analyzeIP011(data),b=analyzeIP011(data);if(JSON.stringify(a)!==JSON.stringify(b))throw Error('replay failed');console.log(JSON.stringify(a,null,2));
