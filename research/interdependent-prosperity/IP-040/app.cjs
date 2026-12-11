'use strict';
// Synthetic local wrapper. Each review remains a distinct human decision.
const fs=require('node:fs'),c=require('node:crypto'),path=require('node:path'),http=require('node:http');
const b=fs.readFileSync(path.join(__dirname,'../IP-038/app.cjs'));
if(c.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')!=='d81bcdf21e9554dc736104188863fab2e17dde85')throw Error('source_pin');
const base=require('../IP-038/app.cjs'),ok=(x,m)=>{if(!x)throw Error(m)},copy=x=>JSON.parse(JSON.stringify(x));
const digest=x=>c.createHash('sha256').update(JSON.stringify([x.packet,x.pin])).digest('hex');
function create(fault=()=>{}){const d=base.create();let revision=0,pending=null,closed=false;
 const snapshot=()=>d.exportHistory().latestAtExport;
 function view(){const v=d.view();v.revision=revision;v.pending=pending?copy(pending):null;
  if(pending)v.live={status:pending.stage,current:null};
  else if(v.live.status==='ACCOUNTING_REQUIRED'&&v.profile==='short')v.live={status:'NONCOMPARABLE_DELIVERY',current:null};
  return v;}
 function syncTarget(){ok(pending?.stage==='SYNC_PENDING','recovery_not_available');let x=snapshot();ok(digest(x)===pending.target,'upstream_changed');
  if(!x.imported){fault('before_sync');d.act('sync',{},d.view().revision);fault('after_sync');}
  x=snapshot();ok(x.imported&&digest(x)===pending.target,'sync_not_verified');pending=null;}
 function act(action,args={},expected){ok(!closed&&expected===revision,'stale_form');const v=view();
  if(pending){if(action==='resume'&&pending.stage==='SYNC_PENDING'){revision++;syncTarget();return view();}
   // A dispute must not depend on successful archive synchronization.
   ok(action==='dispute'&&pending.stage==='SYNC_PENDING'&&v.state==='REVIEWED','review_pending');}
  const previousPending=pending;
  ok(action!=='resume','recovery_not_available');if(action==='account')ok(v.live.status==='ACCOUNTING_REQUIRED','comparable_review_required');
  revision++;
  if(!['accept','dispute'].includes(action)){d.act(action,args,d.view().revision);return view();}
  const old=digest(snapshot());pending={stage:'UPSTREAM_UNCERTAIN',action,target:null};
  try{d.act(action,args,d.view().revision);}catch(e){try{if(digest(snapshot())===old)pending=previousPending;}catch{}throw e;}
  const x=snapshot();ok(digest(x)!==old,'upstream_not_advanced');
  ok(d.view().state===(action==='accept'?'REVIEWED':'DISPUTED'),'unexpected_state');
  pending={stage:'SYNC_PENDING',action,target:digest(x)};syncTarget();return view();}
 function exportHistory(){return {...d.exportHistory(),workspace:'IP040-v1',pending:pending?copy(pending):null};}
 return {view,act,exportHistory,close(){closed=true;d.close();}};
}
function render(v,token,error=''){let html=base.render(v,token,error).replaceAll('IP-038','IP-040').replace('Simulate outcome review','Simulate outcome review and synchronize');
 if(v.live.status==='NONCOMPARABLE_DELIVERY')html=html.replace('<p id="withheld">','<p>Short delivery is not comparable to the original quotation.</p><p id="withheld">');
 if(v.pending){const recover=v.pending.stage==='SYNC_PENDING';html=html.replace(/<form\b[\s\S]*?<\/form>/g,f=>recover&&v.state==='REVIEWED'&&f.includes('name="action" value="dispute"')?f:'');
  const safe=String(token).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  html=html.replace('<section id="needs">','<section class="note"><h2>Review interrupted</h2><p>No current comparison. '+(recover?'The decision is recorded. Confirm synchronization without repeating the decision. A participant may still dispute a reviewed result.':'Upstream outcome uncertain. Stop and review the historical export; no retry allowed.')+'</p>'+(recover?'<form method="post" action="/action"><input type="hidden" name="token" value="'+safe+'"><input type="hidden" name="revision" value="'+v.revision+'"><input type="hidden" name="action" value="resume"><button>Recover archive synchronization</button></form>':'')+'</section><section id="needs">');}
 return html;
}
// Reuse the prior reviewed form schema and local transport controls.
function server(fault){const demo=create(fault),token=c.randomBytes(32).toString('hex');let listening=false;const srv=http.createServer(async(req,res)=>{const send=(status,body,type='text/html; charset=utf-8')=>{res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"});res.end(body)};try{const host='127.0.0.1:'+srv.address().port;if(req.headers.host!==host)return send(403,'Host rejected','text/plain');if(req.method==='GET'&&req.url==='/')return send(200,render(demo.view(),token));if(req.method==='GET'&&req.url==='/history.json')return send(200,JSON.stringify(demo.exportHistory(),null,2),'application/json');if(req.method!=='POST'||req.url!=='/action')return send(404,'Not found','text/plain');if(req.headers.origin!=='http://'+host||req.headers['content-type']?.split(';')[0]!=='application/x-www-form-urlencoded')return send(403,'Origin or content type rejected','text/plain');let chunks=[],len=0;for await(const b of req){len+=b.length;if(len>2048){return send(413,'Body too large','text/plain')}chunks.push(b)}const data=new URLSearchParams(Buffer.concat(chunks).toString('utf8'));ok(new Set(data.keys()).size===[...data.keys()].length,'duplicate_field');if(data.get('token')!==token)return send(403,'Token rejected','text/plain');const a=data.get('action'),keys=['token','revision','action',...(a==='intent'?['q0','q1','q2','q3']:['approve','decline','withdraw','dispute'].includes(a)?['actor']:['observe','correct'].includes(a)?['profile']:[])];ok([...data.keys()].length===keys.length&&keys.every(k=>data.has(k)),'form_fields');ok(/^\d+$/.test(data.get('revision')),'revision');const args={actor:data.get('actor'),profile:data.get('profile')};if(a==='intent'){args.quantities=[0,1,2,3].map(n=>{const q=data.get('q'+n);ok(/^\d{1,2}$/.test(q),'quantity');return Number(q)})}demo.act(a,args,Number(data.get('revision')));res.writeHead(303,{Location:'/', 'Cache-Control':'no-store'});res.end();}catch(e){try{send(409,render(demo.view(),token,e.message))}catch{send(503,'Review unavailable; no current accounting displayed.','text/plain')}}});return {srv,listen(port=8787){ok(!listening,'already_listening');listening=true;return new Promise((resolve,reject)=>{srv.once('error',reject);srv.listen(port,'127.0.0.1',()=>resolve(srv.address().port))})},close(){return new Promise(resolve=>srv.close(()=>{demo.close();resolve()}))}};}
if(require.main===module){const port=Number(process.argv[2]||8787);ok(Number.isInteger(port)&&port>=1024&&port<=65535,'port');const x=server();x.listen(port).then(p=>console.log('Synthetic streamlined workspace: http://127.0.0.1:'+p)).catch(e=>{console.error(e.message);process.exit(1)});for(const sig of ['SIGINT','SIGTERM'])process.once(sig,()=>x.close().then(()=>process.exit(0)));}
module.exports={create,render,server};
