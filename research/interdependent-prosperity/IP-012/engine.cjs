'use strict';
function makeEngine(){
"use strict";
const manifest={
 procurement:{path:"../IP-006/results.json",blob:"6d5163607152db3050f984ba55c8a367e81a3226"},
 resources:{path:"../IP-007/summary.json",blob:"d5f509588960c5aa12c6124a2b857449b6bac6c0"},
 ownership:{path:"../IP-008/results.json",blob:"479213a055eec82368cc8401c44c9cf1bb3ca459"},
 automation:{path:"../IP-010/summary.json",blob:"6f0e1053f4d798e0f572531f2e2f3cd1c3861948"},
 financing:{path:"../IP-011/results.json",blob:"97e7762f693190364d836a585701c4aed1e457cc"}
};
const parent="08153af2396f065140cbfac697a210df20e6aed8";
const fail=m=>{throw Error(m)},assert=(v,m)=>{if(!v)fail(m)},copy=x=>JSON.parse(JSON.stringify(x));
const money=n=>{assert(Number.isFinite(n)&&Math.abs(n)<=1e10,"invalid_archive_amount");return Math.round(n*100)};
function loadArchive(read,blobHash){
 const a={};for(const [k,m] of Object.entries(manifest)){const bytes=read(m.path);assert(blobHash(bytes,m.path)===m.blob,"archive_blob_mismatch:"+k);a[k]=JSON.parse(bytes.toString())}return a;
}
function bridge(a){
 const p=a.procurement.proposal.proposal,r=a.procurement.reconciliation,
 f=a.resources.fixtures.find(x=>x.input.id==="conflict"),o=a.ownership.anchor,
 t=a.automation.anchor.ai.strict.maxTime,
 b=a.financing.funding.find(x=>x.caseId==="partial_public_funding"),
 u=a.financing.funding.find(x=>x.caseId==="unfunded");
 assert(a.procurement.proposal.status==="PROPOSAL_ONLY"&&r.status==="COMPARABLE_RECORDED_COSTS"&&r.synthetic===true,"archive_procurement");
 assert(p.baselinePaise===r.baselinePaise&&p.groupPaise===r.plannedPaise&&p.baselinePaise-p.groupPaise===p.savingsPaise&&r.baselinePaise-r.actualPaise===r.observedVsBaselinePaise,"archive_procurement_identity");
 assert(r.allMarkedPaid===r.lines.every(l=>l.paymentStatus==="paid"),"archive_payment_identity");
 assert(f.result.money.gain-f.result.money.overhead===f.result.money.coverage,"archive_resource_identity");
 assert(Math.abs(o.privateNPV-o.fullNPV-192000)<.001,"archive_capital_identity");
 assert(t.revenue-t.payroll-t.nonlabor-t.aiCost===t.surplus&&Math.abs(t.releasedHours+t.requiredHours-3200)<1e-8,"archive_automation_identity");
 for(const x of [b,u])assert(x.fee+x.transfer-x.after===x.surplus&&x.householdReduction===x.realCostReduction+x.transfer-x.surplus,"archive_financing_identity");
 const section=(k,stage,window,metrics,unknowns,blockers)=>({domain:k,source:{parent,...manifest[k]},stage,window,metrics,unknowns,blockers});
 const m=(name,value,unit)=>({name,value,unit});
 return {mode:"SYNTHETIC_RESEARCH_ONLY",realBenefitStatus:"NOT_ESTABLISHED",aggregation:"PROHIBITED_ACROSS_DISTINCT_SCOPES",sections:[
 section("procurement","SYNTHETIC_RECORDED_VS_QUOTE","one fictional purchase cycle",[m("quantity",p.kg,"kg"),m("projected_buyer_difference",p.savingsPaise,"INR_paise"),m("recorded_cost_difference",r.observedVsBaselinePaise,"INR_paise"),m("all_invoices_marked_paid",r.allMarkedPaid,"boolean")],["actual_delivery","actual_cash_paid","supplier_welfare","ecological_effect"],["unpaid_invoice_in_fixture","not_real_data","quoted_counterfactual"]),
 section("resources","SCENARIO","one fictional scheduling day",[m("fcfs_buyer_gain",money(f.result.fcfs.gain),"INR_paise"),m("optimized_buyer_gain",money(f.result.money.gain),"INR_paise"),m("gain_less_unfunded_overhead",money(f.result.money.coverage),"INR_paise"),m("optimized_orgs_scheduled",f.result.money.orgCount,"count")],["actual_bookings","operator_revenue","owner_full_cost","real_access"],["no_reservation","coverage_not_cash_income"]),
 section("ownership","SCENARIO","annual demand / five-year NPV",[m("annual_demand",o.D,"service_acre_per_year"),m("annual_owned_service",o.H,"service_acre_per_year"),m("subsidized_npv",money(o.privateNPV),"INR_paise_NPV_5y"),m("full_cost_npv",money(o.fullNPV),"INR_paise_NPV_5y"),m("full_replacement_member_difference",money(o.memberDifference),"INR_paise_per_year")],["actual_capacity","actual_title","actual_cost","grant_availability"],["full_cost_negative","replacement_cash_comparison_negative"]),
 section("automation","SCENARIO","one fictional month",[m("potential_time_release",t.releasedHours,"worker_hours"),m("actual_paid_time_release",null,"worker_hours"),m("modeled_operating_surplus",money(t.surplus),"INR_paise"),m("modeled_output",t.q,"service_units")],["actual_quality","actual_demand","actual_pay_schedule","worker_choice"],["time_is_not_cash","no_actual_schedule_reduction"]),
 section("financing","SCENARIO","one fictional month",[m("household_payment_reduction",money(b.householdReduction),"INR_paise"),m("real_cost_reduction_in_model",money(b.realCostReduction),"INR_paise"),m("external_transfer",money(b.transfer),"INR_paise"),m("unfunded_variant_balance",money(u.surplus),"INR_paise")],["actual_funding","actual_resource_cost","eligibility","distribution"],["transfer_not_efficiency","unfunded_variant_shortfall"])
 ]};
}
const fields=["delivery","cash","funding","labor","consent"],sides=["baseline","actual"];
function shape(x,keys){assert(x&&typeof x==="object"&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(x,k)),"invalid_fields")}
function id(s){assert(typeof s==="string"&&/^[A-Za-z0-9_-]{1,80}$/.test(s),"invalid_id")}
function value(v){assert(v===null||(Number.isSafeInteger(v)&&v>=0&&v<=100000000000),"invalid_amount")}
function flag(v){assert(v===null||typeof v==="boolean","invalid_flag")}
function assess(x){
 try{
 shape(x,["mode","scope","window","unit","required","evidence","baseline","actual"]);
 assert(x.mode==="SYNTHETIC","unsupported_mode");id(x.scope);id(x.window);id(x.unit);value(x.required);assert(x.required!==null&&x.required>0,"invalid_required_quantity");
 assert(Array.isArray(x.evidence)&&x.evidence.length<=30,"invalid_evidence");const map=new Map(),used=new Set();
 for(const e of x.evidence){shape(e,["id","scope","window","side","kind","status"]);id(e.id);id(e.scope);id(e.window);assert(sides.includes(e.side)&&fields.includes(e.kind)&&["recorded","missing","disputed"].includes(e.status),"invalid_evidence_status");assert(!map.has(e.id),"duplicate_evidence");map.set(e.id,e)}
 const z={};for(const side of sides){const y=x[side];shape(y,["quantity","quality","timely","userCash","feeReceipts","otherFunding","providerCost","paidMinutes","unpaidMinutes","consent","refs"]);for(const k of ["quantity","userCash","feeReceipts","otherFunding","providerCost","paidMinutes","unpaidMinutes"])value(y[k]);for(const k of ["quality","timely","consent"])flag(y[k]);assert(y.quantity===null||y.quantity<=x.required,"quantity_exceeds_scope");shape(y.refs,fields);
 const known={};for(const k of fields){const ref=y.refs[k];if(ref===null){known[k]=false;continue}id(ref);assert(!used.has(ref),"reused_evidence");used.add(ref);const e=map.get(ref);assert(e&&e.scope===x.scope&&e.window===x.window&&e.side===side&&e.kind===k,"evidence_scope_side_kind_mismatch");known[k]=e.status==="recorded"}
 const permission=known.consent&&y.consent===true;
 const delivery=!permission||!known.delivery||y.quantity===null||y.quality===null||y.timely===null?"UNKNOWN":y.quantity===x.required&&y.quality&&y.timely?"COMPLETE":"NOT_EQUIVALENT";
 const cash=permission&&known.cash&&y.userCash!==null?y.userCash:null;
 const funding=permission&&known.funding&&known.cash&&[y.userCash,y.feeReceipts,y.otherFunding,y.providerCost].every(v=>v!==null);
 if(funding)assert(y.userCash===y.feeReceipts,"payer_receipt_mismatch");
 z[side]={permission,delivery,quantity:permission&&known.delivery?y.quantity:null,userCash:cash,providerCost:funding?y.providerCost:null,otherFunding:funding?y.otherFunding:null,balance:funding?y.feeReceipts+y.otherFunding-y.providerCost:null,paidMinutes:permission&&known.labor?y.paidMinutes:null,unpaidMinutes:permission&&known.labor?y.unpaidMinutes:null};
 }
 const b=z.baseline,a=z.actual,permitted=b.permission&&a.permission,comparable=permitted&&b.delivery==="COMPLETE"&&a.delivery==="COMPLETE",diff=(key,reverse=false)=>permitted&&b[key]!==null&&a[key]!==null?(reverse?a[key]-b[key]:b[key]-a[key]):null;
 const cash=comparable?diff("userCash"):null,cost=comparable?diff("providerCost"):null,paid=diff("paidMinutes",true),unpaid=diff("unpaidMinutes",true),adverse=[];
 if(a.delivery==="NOT_EQUIVALENT")adverse.push("actual_service_not_equivalent");
 if(a.balance!==null&&a.balance<0)adverse.push("actual_financing_shortfall");
 if(paid!==null&&paid>0)adverse.push("paid_work_increased");
 if(unpaid!==null&&unpaid>0)adverse.push("unpaid_work_increased");
 if(cash!==null&&cash<0)adverse.push("user_cash_cost_increased");
 return {status:!permitted?"ABSTAIN_CONSENT":!comparable?"ABSTAIN_COMPARABILITY":cash===null?"ABSTAIN_CASH_EVIDENCE":"SYNTHETIC_MATCHED_CASH_COMPARISON",scope:x.scope,window:x.window,unit:x.unit,required:x.required,baseline:b,actual:a,cashDifferencePaise:cash,providerCostDifferencePaise:cost,paidMinutesChange:paid,unpaidMinutesChange:unpaid,adverse,realBenefitStatus:"NOT_ESTABLISHED",limitations:["Fictional evidence labels are not authentication.","Matched cash difference is not causal welfare or resource efficiency.","Provider balance is a bounded same-window illustration, not a solvency assessment."]};
 }catch(e){return {status:"INVALID_INPUT",reason:String(e.message),realBenefitStatus:"NOT_ESTABLISHED"}}
}
function fixture(){
 const scope="demo-service",window="demo-month",evidence=[];
 function side(name,values){const refs={};for(const kind of fields){const key=name+"-"+kind;refs[kind]=key;evidence.push({id:key,scope,window,side:name,kind,status:"recorded"})}return {...values,refs}}
 const common={quantity:100,quality:true,timely:true,consent:true};
 return {mode:"SYNTHETIC",scope,window,unit:"service_unit",required:100,evidence,baseline:side("baseline",{...common,userCash:10000000,feeReceipts:10000000,otherFunding:0,providerCost:10000000,paidMinutes:6000,unpaidMinutes:1000}),actual:side("actual",{...common,userCash:5000000,feeReceipts:5000000,otherFunding:3000000,providerCost:8000000,paidMinutes:5400,unpaidMinutes:1300})};
}
return {manifest:copy(manifest),loadArchive,bridge,assess,fixture};
}
module.exports=makeEngine();
