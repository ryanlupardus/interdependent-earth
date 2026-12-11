'use strict';
function makeFixture(){
const terms={item:"Rice",grade:"Synthetic Grade A",unit:"kg",deliveryPoint:"DEMO-HUB",deliveryDay:"2026-12-15",paymentTerms:"net_7_days",returnTerms:"replace_rejected"};
const extra=(freight=0,coordination=0)=>({tax:0,freight,handling:0,storage:0,coordination,time:0,replacement:0,credits:0});
const base=(id,buyerId,unitPaise,ex,scope)=>({id,supplierId:"demo-supplier-"+id,scope,buyerId,terms:{...terms},issuedAt:"2026-12-08T09:00:00Z",validUntil:"2026-12-09T09:00:00Z",firm:true,evidenceRef:"synthetic:quote:"+id,minKg:1,maxKg:600,unitPaise,extra:ex});
const input={mode:"SYNTHETIC",cycleId:"demo-cycle-1",asOf:"2026-12-08T10:00:00Z",terms,requests:[100,200,300].map((kg,i)=>({id:"R"+(i+1),buyerId:"B"+(i+1),kg,optIn:true,groupExtraPaise:2000,evidenceRef:"synthetic:request:"+i,baseline:base("Q"+(i+1),"B"+(i+1),6000,extra(10000),"individual")})),groupQuotes:[base("G1",null,5700,extra(12000,6000),"group")]};
const record={cycleId:input.cycleId,quoteId:"G1",requestIds:["R1","R2","R3"],supplierAcceptanceRef:"synthetic:acceptance",outcomes:[100,200,300].map((kg,i)=>({requestId:"R"+(i+1),buyerApprovalRef:"synthetic:approval:"+i,invoiceId:"I"+(i+1),invoiceEvidenceRef:"synthetic:invoice:"+i,deliveryEvidenceRef:"synthetic:delivery:"+i,terms:{...terms},fulfilledKg:kg,qualityConfirmed:true,costs:{item:kg*5700,...extra(2000*(i+1),1000*(i+1)),time:2000,replacement:i===0?6000:0},paymentStatus:i===2?"unpaid":"paid",paymentEvidenceRef:i===2?null:"synthetic:payment:"+i}))};
return {input,record};
}
module.exports=makeFixture;
