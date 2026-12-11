'use strict';
function runIP008(){
"use strict";
const N=5,r=.08,C=240000,Cp=48000,AF=Array.from({length:N},(_,i)=>Math.pow(1+r,-i-1)).reduce((a,b)=>a+b,0);
let checks=0;const check=(ok,msg)=>{checks++;if(!ok)throw Error(msg)},near=(a,b)=>Math.abs(a-b)<=1e-7*Math.max(1,Math.abs(a),Math.abs(b)),sum=a=>a.reduce((a,b)=>a+b,0);
function calc(D,R,v,F,d){
 const H=Math.floor(D*(100-d)/100),backup=D-H,external=D*R,operating=F+H*v,backupCost=backup*R,A=external-operating-backupCost;
 const privateNPV=AF*A-Cp,fullNPV=AF*A-C;
 const repl=C/N,replGrant=Cp/N;
 const fee=H?(operating+repl)/H:null,feeGrant=H?(operating+replGrant)/H:null;
 const memberDifference=H*R-operating-repl,grantDifference=H*R-operating-replGrant;
 check(near(A,H*(R-v)-F),"annual accounting identity");
 check(near(privateNPV,AF*external-(Cp+AF*(operating+backupCost))),"private direct discount");
 check(near(fullNPV,AF*external-(C+AF*(operating+backupCost))),"full direct discount");
 check(near(privateNPV-fullNPV,C-Cp),"grant transfer separation");
 check(near(N*repl,C)&&near(N*replGrant,Cp),"replacement fund");
 if(H){check(near(H*fee,operating+repl)&&near(H*feeGrant,operating+replGrant),"cost recovery");
 check(near(memberDifference,external-(H*fee+backupCost))&&near(grantDifference,external-(H*feeGrant+backupCost)),"member difference");}
 else check(fee===null&&feeGrant===null,"zero use no fee quote");
 return {D,R,v,F,d,H,backup,external,operating,backupCost,A,privateNPV,fullNPV,annualEquivalentPrivate:A-Cp/AF,annualEquivalentFull:A-C/AF,annualReplacement:repl,fee,feeGrant,memberDifference,grantDifference};
}
function threshold(R,v,F,d,basis){
 if(R<=v||d===100)return null;
 const annual= basis==="replacement"?C/N:(basis==="private"?Cp:C)/AF;
 const H=Math.floor((annual+F)/(R-v))+1,D=Math.ceil(H*100/(100-d));
 const z=calc(D,R,v,F,d),p=calc(D-1,R,v,F,d);
 const val=x=>basis==="replacement"?x.memberDifference:basis==="private"?x.privateNPV:x.fullNPV;
 check(val(z)>0&&val(p)<=0,"strict threshold minimality "+basis);
 return {served:H,demand:D};
}
const rows=[];
for(const D of [50,100,150,300,500])for(const R of [200,275,350])for(const v of [100,125,150])for(const F of [5000,15000])for(const d of [0,10,25]){
 const z=calc(D,R,v,F,d);
 const thresholds=Object.fromEntries(["private","full","replacement"].map(k=>[k,threshold(R,v,F,d,k)]));
 for(const key of ["privateNPV","fullNPV"]){
  check(calc(D+1,R,v,F,d)[key]>=z[key],"demand monotonic");
  check(calc(D,R+1,v,F,d)[key]>=z[key],"rent monotonic");
  check(calc(D,R,v-1,F,d)[key]>=z[key],"variable cost monotonic");
  check(calc(D,R,v,F-1,d)[key]>=z[key],"fixed cost monotonic");
  check(calc(D,R,v,F,d+1)[key]<=z[key],"downtime monotonic");
 }
 rows.push({...z,thresholds});
}
check(rows.length===270,"grid size");
check(threshold(125,125,5000,0,"full")===null&&threshold(100,125,5000,0,"full")===null,"no spread");
check(threshold(275,125,5000,100,"full")===null&&calc(100,275,125,5000,100).fee===null&&calc(0,275,125,5000,0).fee===null,"no use");
const anchor=rows.find(x=>x.D===150&&x.R===275&&x.v===125&&x.F===5000&&x.d===10);
const stress=rows.filter(x=>x.R===275&&x.v===125&&x.F===5000);
const fund=[];
for(const B of [300000,150000,0])for(const f of [.1,.25,.5]){
 const annual=B*f,retained=B-annual,years=annual?Math.ceil(C/annual):null;
 check(near(annual+retained,B),"fund allocation");
 if(years!==null)check((years-1)*annual<C&&years*annual>=C,"fund threshold");
 fund.push({verifiedSavingsAssumption:B,fraction:f,annual,retained,years});
}
const summary={grid:rows.length,privatePositive:rows.filter(x=>x.privateNPV>0).length,fullPositive:rows.filter(x=>x.fullNPV>0).length,privatePositiveFullNonpositive:rows.filter(x=>x.privateNPV>0&&x.fullNPV<=0).length,replacementNonnegative:rows.filter(x=>x.memberDifference>=0).length,privatePositiveReplacementNegative:rows.filter(x=>x.privateNPV>0&&x.memberDifference<0).length,byDemand:[50,100,150,300,500].map(D=>{const g=rows.filter(x=>x.D===D);return {D,n:g.length,privatePositive:g.filter(x=>x.privateNPV>0).length,fullPositive:g.filter(x=>x.fullNPV>0).length,replacementNonnegative:g.filter(x=>x.memberDifference>=0).length}})};
return {assumptions:{N,r,C,Cp,AF},checks,summary,anchor,stress,fund,rows};
}
const a=runIP008(),b=runIP008();if(JSON.stringify(a)!==JSON.stringify(b))throw Error('determinism');console.log(JSON.stringify(a,null,2));
