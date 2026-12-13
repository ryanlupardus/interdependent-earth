// CND-012: bounded workflow abstraction, NOT executable IP-042 or a rights-expiry policy.
const states=["APPROVED","OBSERVED","ACCEPTED","REVIEWED","DISPUTED","REVOKED"];
const base={"APPROVED":3,"OBSERVED":2,"ACCEPTED":1,"REVIEWED":0,"DISPUTED":3,"REVOKED":0};
function next(state,k){
 const map={APPROVED:[["withdraw","REVOKED"],["observe","OBSERVED"]],OBSERVED:[["accept","ACCEPTED"]],ACCEPTED:[["review","REVIEWED"]],REVIEWED:[],DISPUTED:[["observe","OBSERVED"]],REVOKED:[]};
 const choices=map[state].map(([event,to])=>({event,to,k}));
 if(k>0&&["OBSERVED","ACCEPTED","REVIEWED"].includes(state))choices.push({event:"dispute",to:"DISPUTED",k:k-1});
 return choices;
}
function allowed(event,count,reserved){
 return count<24&&(!reserved||count<23||event==="dispute");
}
function need(state,k,memo=new Map()){
 const id=state+"/"+k;if(memo.has(id))return memo.get(id);
 const n=Math.max(0,...next(state,k).map(x=>1+need(x.to,x.k,memo)));
 memo.set(id,n);return n;
}
function guarantee(state,k,count,reserved,memo=new Map()){
 const id=[state,k,count,reserved].join("/");if(memo.has(id))return memo.get(id);
 const ok=next(state,k).every(x=>allowed(x.event,count,reserved)&&guarantee(x.to,x.k,count+1,reserved,memo));
 memo.set(id,ok);return ok;
}
function run(){
 let checks=0;const check=(x,m)=>{if(!x)throw Error(m);checks++};
 const rows=[];
 for(const state of states)for(let k=0;k<4;k++){
  const n=need(state,k);check(n===(state==="REVOKED"?0:base[state]+4*k),"closed-form");
  for(let count=0;count<=24;count++)for(const reserved of [true,false]){
   const ok=guarantee(state,k,count,reserved);
   check(ok===(n===0||count+n<=(reserved?23:24)),"capacity boundary");
   rows.push([state,k,count,reserved,n,ok]);
  }
 }
 const encoded=JSON.stringify(rows);let hash=2166136261;
 for(let i=0;i<encoded.length;i++)hash=Math.imul(hash^encoded.charCodeAt(i),16777619)>>>0;
 const checksum=hash.toString(16).padStart(8,"0");
 check(checksum==="9d9cee9a","native Python compact grid checksum");
 check(rows.filter(x=>x[3]&&x[5]).length===425,"reserved safe grid");
 check(rows.filter(x=>!x[3]&&x[5]).length===444,"unrestricted safe grid");
 check(allowed("dispute",23,true)&&!guarantee("REVIEWED",1,23,true),"recording dispute not completion");
 check(allowed("accept",22,true)&&!guarantee("OBSERVED",0,22,true),"local acceptance can strand review");
 check(!allowed("withdraw",23,true),"withdrawal blocked");
 check(guarantee("APPROVED",1,16,true)&&!guarantee("APPROVED",1,17,true),"approval threshold");
 check(guarantee("REVIEWED",1,19,true)&&!guarantee("REVIEWED",1,20,true),"reviewed threshold");
 return {checks,rows,checksum,safeReserved:rows.filter(x=>x[3]&&x[5]).length,safeUnrestricted:rows.filter(x=>!x[3]&&x[5]).length};
}
console.log(JSON.stringify(run(),null,2));
