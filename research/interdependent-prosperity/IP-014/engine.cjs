'use strict';
function makeEngine(){
"use strict";
const fields=["userPayments","usableUnits","localWages","unpaidHours","energyKWh","wasteKg"],higher=new Set(["usableUnits","localWages"]);
const fail=m=>{throw Error(m)},ck=(x,m)=>{if(!x)fail(m)},sum=a=>a.reduce((s,v)=>s+v,0),copy=x=>JSON.parse(JSON.stringify(x));
function shape(x,keys){ck(x&&typeof x==="object"&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k)),"invalid_fields")}
function id(x){ck(typeof x==="string"&&/^[A-Za-z0-9_-]{1,80}$/.test(x),"invalid_id")}
function integer(x){ck(Number.isSafeInteger(x)&&x>=0&&x<=1000000000,"invalid_amount")}
function optional(x){if(x!==null)integer(x)}
function bool(x){ck(x===null||typeof x==="boolean","invalid_flag")}
function distinct(x){ck(new Set(x).size===x.length,"duplicate_id")}
function account(x){
 try{
 shape(x,["mode","caseId","scope","window","boundary","spec","requiredUnits","firms","sales","userPayments","thirdPartyFunding","physical","permission"]);
 ck(x.mode==="SYNTHETIC","unsupported_mode");for(const k of ["caseId","scope","window","boundary","spec"])id(x[k]);integer(x.requiredUnits);ck(x.requiredUnits>0,"invalid_required");
 bool(x.permission);integer(x.userPayments);integer(x.thirdPartyFunding);
 ck(Array.isArray(x.firms)&&x.firms.length>0&&x.firms.length<=8,"firm_count");ck(Array.isArray(x.sales)&&x.sales.length>0&&x.sales.length<=32,"sale_count");
 const firms=new Map();
 for(const f of x.firms){shape(f,["id","role","localWages"]);id(f.id);ck(!["EXT","USERS"].includes(f.id)&&!firms.has(f.id),"duplicate_or_reserved_firm");ck(["producer","reseller"].includes(f.role),"unsupported_role");integer(f.localWages);firms.set(f.id,f)}
 ck([...firms.values()].filter(f=>f.role==="reseller").length<=1,"resale_branch_limit");
 distinct(x.sales.map(t=>t.id));
 for(const t of x.sales){shape(t,["id","seller","buyer","kind","item","amount"]);for(const k of ["id","seller","buyer","item"])id(t[k]);integer(t.amount);ck(t.amount>0,"zero_sale");ck(t.seller!==t.buyer,"self_sale");ck(t.seller==="EXT"||firms.has(t.seller),"unknown_seller");ck(t.buyer==="USERS"||firms.has(t.buyer),"unknown_buyer");ck(["input","acquisition","final"].includes(t.kind),"unsupported_sale_kind");
 if(t.kind==="final"){ck(firms.get(t.seller)?.role==="producer"&&t.buyer==="USERS"&&t.item===x.spec,"invalid_final_sale")}
 else{ck(firms.has(t.buyer),"input_to_nonfirm");if(t.kind==="acquisition")ck(firms.get(t.buyer).role==="reseller"&&firms.get(t.seller)?.role==="producer","invalid_resale_acquisition");else if(firms.get(t.buyer).role==="reseller")ck(t.seller==="EXT","unsupported_reseller_overhead")}
 }
 const final=x.sales.filter(t=>t.kind==="final");ck(final.length===1,"single_final_sale_required");const finalInvoice=final[0].amount;ck(x.userPayments+x.thirdPartyFunding===finalInvoice,"funding_identity");
 // Enforce acyclic local stages, each connected to final producer; no unused local production/inventory.
 const visiting=new Set(),done=new Set();function visit(i){if(done.has(i))return;ck(!visiting.has(i),"cycle_in_production_chain");visiting.add(i);const children=x.sales.filter(t=>t.seller===i&&firms.has(t.buyer)).map(t=>t.buyer);for(const c of children)visit(c);visiting.delete(i);done.add(i)}
 for(const i of firms.keys())visit(i);
 function reaches(i){return i===final[0].seller||x.sales.filter(t=>t.seller===i&&firms.has(t.buyer)).some(t=>reaches(t.buyer))}
 const rows=[];
 for(const f of firms.values()){
  ck(reaches(f.id),"unconnected_local_production");const outs=x.sales.filter(t=>t.seller===f.id),ins=x.sales.filter(t=>t.buyer===f.id);ck(outs.length>0,"missing_output");const grossSales=sum(outs.map(t=>t.amount));let output=grossSales,resaleAcquisition=0;
  if(f.role==="reseller"){const acq=ins.filter(t=>t.kind==="acquisition");ck(acq.length===1&&outs.length===1&&outs[0].kind==="input"&&firms.get(outs[0].buyer)?.role==="producer"&&outs[0].item===acq[0].item,"invalid_resale_chain");resaleAcquisition=acq[0].amount;output=grossSales-resaleAcquisition;}
  else ck(ins.every(t=>t.kind==="input"),"invalid_producer_input");
  const intermediate=sum(ins.filter(t=>t.kind==="input").map(t=>t.amount)),gva=output-intermediate,residual=gva-f.localWages;
  rows.push({firm:f.id,role:f.role,grossSales,output,resaleAcquisition,intermediate,gva,localWages:f.localWages,residual});
 }
 const total=Object.fromEntries(["grossSales","output","resaleAcquisition","intermediate","gva","localWages","residual"].map(k=>[k,sum(rows.map(r=>r[k]))]));
 const externalIntermediate=sum(x.sales.filter(t=>t.seller==="EXT").map(t=>t.amount));ck(total.gva===finalInvoice-externalIntermediate,"boundary_identity");ck(total.gva===total.localWages+total.residual,"income_identity");
 shape(x.physical,["usableUnits","quality","timely","unpaidHours","energyKWh","wasteKg"]);for(const k of ["usableUnits","unpaidHours","energyKWh","wasteKg"])optional(x.physical[k]);bool(x.physical.quality);bool(x.physical.timely);ck(x.physical.usableUnits===null||x.physical.usableUnits<=x.requiredUnits,"quantity_outside_scope");
 const metrics={userPayments:x.userPayments,usableUnits:x.physical.usableUnits,localWages:total.localWages,unpaidHours:x.physical.unpaidHours,energyKWh:x.physical.energyKWh,wasteKg:x.physical.wasteKg};
 const vector={mode:"SYNTHETIC",scope:x.scope,window:x.window,boundary:x.boundary,spec:x.spec,requiredUnits:x.requiredUnits,permission:x.permission,quality:x.physical.quality,timely:x.physical.timely,metrics:Object.fromEntries(fields.map(k=>[k,metrics[k]===null?null:[metrics[k],metrics[k]]]))};
 return {status:"SYNTHETIC_ACCOUNT",caseId:x.caseId,rows,total,finalInvoice,userPayments:x.userPayments,thirdPartyFunding:x.thirdPartyFunding,externalIntermediate,vector,unmeasured:["outside_worker_outcomes","owner_residence_and_retained_income","agency","trust","ecosystem_condition","distribution_within_roles"],realBenefitStatus:"NOT_ESTABLISHED"};
 }catch(e){return {status:"INVALID_INPUT",reason:String(e.message),realBenefitStatus:"NOT_ESTABLISHED"}}
}
function compare(a,b){
 try{
 for(const v of [a,b]){
 shape(v,["mode","scope","window","boundary","spec","requiredUnits","permission","quality","timely","metrics"]);ck(v.mode==="SYNTHETIC","unsupported_mode");for(const k of ["scope","window","boundary","spec"])id(v[k]);integer(v.requiredUnits);ck(v.requiredUnits>0,"invalid_required");for(const k of ["permission","quality","timely"])bool(v[k]);shape(v.metrics,fields);
 for(const k of fields){const i=v.metrics[k];if(i!==null){ck(Array.isArray(i)&&i.length===2,"invalid_interval");integer(i[0]);integer(i[1]);ck(i[0]<=i[1],"invalid_interval");if(k==="usableUnits")ck(i[1]<=v.requiredUnits,"quantity_outside_scope")}}
 }
 const out=(status,extra={})=>({status,...extra,realBenefitStatus:"NOT_ESTABLISHED"});
 if(["scope","window","boundary","spec","requiredUnits"].some(k=>a[k]!==b[k]))return out("BLOCKED_SCOPE");
 if(a.permission!==true||b.permission!==true)return out("BLOCKED_PERMISSION");
 if([a,b].some(v=>v.quality===false||v.timely===false||(v.metrics.usableUnits!==null&&v.metrics.usableUnits[1]<v.requiredUnits)))return out("BLOCKED_NONCOMPARABLE_SERVICE");
 if([a,b].some(v=>v.quality!==true||v.timely!==true||v.metrics.usableUnits===null||v.metrics.usableUnits[0]!==v.requiredUnits))return out("INDETERMINATE_SERVICE");
 const dimensions=fields.map(k=>{
 const x=a.metrics[k],y=b.metrics[k];if(x===null||y===null)return {metric:k,relation:"UNKNOWN",noWorse:false,noBetter:false,strictGain:false,strictLoss:false};
 const hi=higher.has(k),noWorse=hi?x[0]>=y[1]:x[1]<=y[0],noBetter=hi?x[1]<=y[0]:x[0]>=y[1],strictGain=hi?x[0]>y[1]:x[1]<y[0],strictLoss=hi?x[1]<y[0]:x[0]>y[1];
 const relation=strictGain?"BETTER":strictLoss?"WORSE":noWorse&&noBetter?"EQUAL_POINT":noWorse?"NO_WORSE":noBetter?"NO_BETTER":"OVERLAP";
 return {metric:k,relation,noWorse,noBetter,strictGain,strictLoss};
 });
 const gain=dimensions.some(d=>d.strictGain),loss=dimensions.some(d=>d.strictLoss);
 const status=gain&&loss?"TRADE_OFF":dimensions.every(d=>d.noWorse)&&gain?"ROBUST_DOMINATES":dimensions.every(d=>d.noBetter)&&loss?"ROBUST_DOMINATED":dimensions.every(d=>d.relation==="EQUAL_POINT")?"EQUAL_ON_RECORDED_METRICS":"INDETERMINATE";
 return out(status,{dimensions,unmeasured:["agency","trust","distribution_within_roles","ecosystem_condition","outside_costs"],limitations:["Only supplied criteria and bounds; not preference, social welfare or decision authority.","Nominal local wages are not total income or freedom.","Synthetic inputs only."]});
 }catch(e){return {status:"INVALID_INPUT",reason:String(e.message),realBenefitStatus:"NOT_ESTABLISHED"}}
}
function fixtures(){
 const tx=(id,seller,buyer,kind,item,amount)=>({id,seller,buyer,kind,item,amount});
 const baseline={mode:"SYNTHETIC",caseId:"baseline",scope:"fictional_service",window:"period_1",boundary:"local_establishments",spec:"service",requiredUnits:100,permission:true,firms:[{id:"A",role:"producer",localWages:2000},{id:"B",role:"producer",localWages:2000}],sales:[tx("x1","EXT","A","input","raw",2000),tx("l1","A","B","input","component",5000),tx("x2","EXT","B","input","other",1500),tx("f","B","USERS","final","service",10000)],userPayments:10000,thirdPartyFunding:0,physical:{usableUnits:100,quality:true,timely:true,unpaidHours:10,energyKWh:100,wasteKg:5}};
 function variant(name,edit){const v=copy(baseline);v.caseId=name;edit(v);return v}
 const pass=variant("pass_through",v=>{v.firms.push({id:"R",role:"reseller",localWages:0});v.sales[1].buyer="R";v.sales[1].kind="acquisition";v.sales.push(tx("r1","R","B","input","component",5000))});
 const price=variant("price_only",v=>{v.sales.find(t=>t.id==="f").amount=12000;v.userPayments=12000});
 const coordinated=variant("coordinated",v=>{v.sales.find(t=>t.id==="x2").amount=800;v.sales.find(t=>t.id==="f").amount=9000;v.userPayments=9000;v.physical.unpaidHours=14;v.physical.energyKWh=80;v.physical.wasteKg=3});
 const outsourced=variant("outsourced",v=>{v.firms=v.firms.filter(f=>f.id==="B");v.firms[0].localWages=1200;v.sales=[tx("x","EXT","B","input","component",6500),tx("f","B","USERS","final","service",9000)];v.userPayments=9000;v.physical.energyKWh=null;v.physical.wasteKg=null});
 const funded=variant("funded",v=>{v.userPayments=9000;v.thirdPartyFunding=1000});
 return [baseline,pass,price,coordinated,outsourced,funded];
}
return {account,compare,fixtures};
}
module.exports=makeEngine();
