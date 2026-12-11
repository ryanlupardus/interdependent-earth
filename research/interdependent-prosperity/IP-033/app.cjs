'use strict';
// Fictional local demonstration. Reuse the pinned IP-021 page; never expose on LAN.
const http=require('node:http'),crypto=require('node:crypto'),w=require('./workflow.cjs'),legacy=require('../IP-021/app.cjs');
const h=x=>String(x).replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
const ru=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(n/100);
function page(v,token,error=''){
 const q=v.qualification,r=q?.result?.rows?.[7],o=v.outcomeGate;
 const gate=q?`<section><h2>Quote qualification</h2><p id="gate">${h(q.status)}</p><p>Eight invented test weeks, not actual history. ${q.result?.eligible??0} comparable cycles. Stress assumptions are not measured costs.</p>${r?.baseDifference!==undefined?`<div class="metrics"><div>Base quoted difference<strong>${ru(r.baseDifference)}</strong></div><div>Stressed difference<strong>${ru(r.stressDifference)}</strong></div></div>`:''}${q.reason?`<p class="notice">Blocked: ${h(q.reason)}. No approval or authorization.</p>`:''}${q.excluded.map(x=>`<p>Excluded ${h(x.id)}: ${h(x.reason)}</p>`).join('')}</section>`:'';
 const result=v.state==='REVIEWED'?`<section><h2>Outcome qualification</h2><p id="outcome">${h(o.status)}</p><p>Actual full economic cost not qualified. No real benefit, transfer or remedy authorized.</p></section>`:'';
 return legacy.page(v,token,error).replace('IP-021 Cooperative demonstration','IP-033 Integrated demonstration').replace('Community purchasing</h1>','Integrated community purchasing</h1>').replace('</header>','</header>'+gate).replace('<footer>',result+'<footer>');
}
function createApp(){const s=w.makeSession(),token=crypto.randomBytes(24).toString('hex');let closed=false;
 const server=http.createServer((req,res)=>{const send=(code,type,body)=>{res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'"});res.end(body);};
 if(!/^127\.0\.0\.1:\d+$/.test(req.headers.host||''))return send(403,'text/plain','Loopback only');
 if(req.method==='GET'&&req.url==='/')return send(200,'text/html; charset=utf-8',page(s.view(),token));
 if(req.method==='GET'&&req.url==='/export')return send(200,'application/json',JSON.stringify(s.packet()));
 if(req.method==='GET'&&req.url==='/witness')return send(200,'application/json',JSON.stringify(s.independentTrust()));
 if(req.method!=='POST'||req.url!=='/action')return send(404,'text/plain','Not found');
 if(req.headers.origin!==`http://${req.headers.host}`||!(req.headers['content-type']||'').startsWith('application/x-www-form-urlencoded'))return send(403,'text/plain','Invalid origin');
 let raw='';req.on('data',b=>{raw+=b;if(raw.length>4096)req.destroy()});req.on('end',()=>{try{const f=new URLSearchParams(raw);if(f.get('token')!==token)return send(403,'text/plain','Invalid token');const a=f.get('action'),actor=f.get('actor'),integer=k=>{const v=f.get(k);if(!/^\d+$/.test(v||''))throw Error('Whole number required');return Number(v)};
 switch(a){case 'start':s.start([0,1,2,3].map(i=>integer('q'+i)));break;case 'approve':case 'decline':s.choose(actor,a);break;case 'supplier':s.supplierAccept();break;case 'authorize':s.authorize();break;case 'withdraw':s.withdraw(actor);break;case 'observe':case 'correct':s.observe({extraActor:f.get('extraActor'),extraPaise:integer('extraPaise'),unpaidActor:f.get('unpaidActor'),shortActor:f.get('shortActor')},a==='correct');break;case 'accept':s.accept();break;case 'dispute':s.dispute(actor);break;default:throw Error('Unknown action');}
 res.writeHead(303,{Location:'/'});res.end();}catch(e){send(400,'text/html; charset=utf-8',page(s.view(),token,e.message));}});
 });return {server,close(){if(closed)return;closed=true;server.closeAllConnections();server.close(()=>s.close());}};}
if(require.main===module){const app=createApp();app.server.listen(Number(process.argv[2]||8787),'127.0.0.1',()=>console.log('http://127.0.0.1:'+app.server.address().port));process.on('SIGINT',()=>app.close());process.on('SIGTERM',()=>app.close());}
module.exports={createApp,page};
