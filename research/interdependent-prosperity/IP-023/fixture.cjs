'use strict';
const {digest}=require('./gate.cjs');
const policy={mode:'SYNTHETIC',start:'2027-01-04T00:00:00Z',weeks:8,minEligible:4,paidRate:12000,unpaidRate:12000,stressFixedPaise:3000,stressPerKgPaise:50};
const zero=()=>({transport:0,handling:0,packaging:0,storage:0,waste:0,finance:0,platform:0,review:0});
const extra=(cash={},paidMinutes=0,unpaidMinutes=0)=>({cash:{...zero(),...cash},paidMinutes,unpaidMinutes});
function fixture(){const cycles=Array.from({length:8},(_,i)=>{const week=i+1,observed=new Date(Date.parse(policy.start)+i*7*86400000).toISOString().replace('.000','');if(i>=4)return {week,state:'NO_OFFER',reason:'Fictional supplier unavailable',observed,terms:null,buyers:[],offers:[],shared:null,safeguards:null};
 const terms={item:'rice',grade:'fictional-A',pack:'10kg sealed',deliveryPoint:'demo-hub',deliveryAt:new Date(Date.parse(observed)+2*86400000).toISOString().replace('.000',''),payment:'net7',returns:'replace',currency:'INR',unit:'kg'};
 const q=(suffix,buyer,kg,unitPaise,supplier)=>({id:'Q'+week+suffix,evidence:'E'+week+suffix,supplier,scope:'W'+week,buyer,kg,minKg:kg,maxKg:kg,issued:observed,expires:new Date(Date.parse(observed)+86400000).toISOString().replace('.000',''),terms:{...terms},unitPaise,charges:{tax:0,delivery:0,loading:0,packaging:0},firm:true,verification:'SYNTHETIC_CHECKED'});
 const buyers=[{id:'A',kg:100,ordinary:q('A','A',100,4000,'normalA'),ordinaryExtra:extra({},15,0),pooledExtra:extra({},0,5)},{id:'B',kg:100,ordinary:q('B','B',100,4000,'normalB'),ordinaryExtra:extra({},15,0),pooledExtra:extra({},0,5)}];
 return {week,state:'QUOTED',reason:null,observed,terms,buyers,offers:[q('G1','GROUP',200,3600,'group1'),q('G2','GROUP',200,3700,'group2')],shared:extra({transport:15000,handling:20000,platform:2000,review:1000},60,0),safeguards:{entitlementsUnaffected:true,supplierViabilityChecked:true,voluntary:true,noDisputedEvidence:true}}});return {policy:{...policy},cycles}}
module.exports={fixture,pin:digest(policy)};
if(require.main===module)console.log(JSON.stringify(fixture(),null,2));
