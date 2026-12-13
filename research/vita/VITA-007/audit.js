"use strict";
// Run: node audit.js
function audit(){
  const r={loans:1049,activeMembers:222,feePence:2500,reportedLoansPerMember:6.9,lateFeePence:34,reportedLoanCostPence:384,roundedPurchasePence:5300,preventedPurchases:262,reportedBodySavingsPence:5156884,reportedHeadlineSavingsPence:5569875,reportedRentalSavingsPence:506900,reportedDeficitPence:200000,topTenPricesPence:[3500,7199,2800,9900,3900,5100,2199,5200,8400,4899]};
  const sum=a=>a.reduce((x,y)=>x+y,0);
  const assert=(b,m)=>{if(!b)throw Error(m)};
  const gap=r.roundedPurchasePence-r.reportedLoanCostPence;
  const reading={reported:r,meanCataloguePricePence:sum(r.topTenPricesPence)/10,allLoansPurchaseComparisonPence:r.loans*gap,statedDisplacementCountComparisonPence:r.preventedPurchases*gap,statedDisplacementCountGrossAvoidedPurchasePence:r.preventedPurchases*r.roundedPurchasePence,conditionalSavingsMinusAllLoanChargesPence:r.preventedPurchases*r.roundedPurchasePence-r.loans*r.reportedLoanCostPence,headlineMinusBodyPence:r.reportedHeadlineSavingsPence-r.reportedBodySavingsPence,headlineMinusBodyAndRentalPence:r.reportedHeadlineSavingsPence-r.reportedBodySavingsPence-r.reportedRentalSavingsPence,impliedLoanCostFromReportedFeeAndFrequencyPence:r.feePence/r.reportedLoansPerMember+r.lateFeePence,loansDividedByActiveMembers:r.loans/r.activeMembers,impliedLoansIfCommonDenominator:r.activeMembers*r.reportedLoansPerMember};
  assert(reading.allLoansPurchaseComparisonPence===r.reportedBodySavingsPence,"body formula");
  assert(reading.statedDisplacementCountComparisonPence===1287992,"conditional comparison");
  const funding=[];
  for(const replacement of [0,100000,300000])for(const marginal of [0,500,1000,1500,2000,2500]){
    const need=r.reportedDeficitPence+replacement,net=r.feePence-marginal;
    const added=net>0?Math.ceil(need/net):null;
    if(added!==null){assert(added*net>=need,"coverage");assert((added-1)*net<need,"minimum");}
    funding.push({hypotheticalExtraAnnualReservePence:replacement,hypotheticalMarginalCostPerAddedMemberPence:marginal,minimumAddedPayingMembers:added});
  }
  const old={displacementPercent:25,purchasePence:14000,borrowPence:1050,reportedPeriodLoans:10065,reportedPreventedCount:2516};
  const updated={displacementPercent:50,purchasePence:29700,borrowPence:1138};
  const per=x=>(x.purchasePence-x.borrowPence)*x.displacementPercent/100;
  const london={old,updated,oldEstimatedPerLoanPence:per(old),updatedEstimatedPerLoanPence:per(updated),ratio:per(updated)/per(old),oldReportedCalculationPence:old.reportedPreventedCount*(old.purchasePence-old.borrowPence),fixedVolumeOldRoundedCountPence:old.reportedPreventedCount*(old.purchasePence-old.borrowPence),fixedVolumeUpdatedUnroundedPence:old.reportedPeriodLoans*per(updated)};
  assert(london.oldReportedCalculationPence===32582200,"London old formula");
  return {status:"SOURCE_ANCHORED_ARITHMETIC_AUDIT_NOT_FIELD_VALIDATION",units:"GBP pence except rates/counts",reading,london,funding};
}
const output=audit();
if(JSON.stringify(output)!==JSON.stringify(audit()))throw Error("repeatability");
console.log(JSON.stringify(output,null,2));
