'use strict';
// IP-036: offline synthetic qualification, not a security sandbox.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),c=require('node:crypto'),{spawnSync}=require('node:child_process');
const pins=Object.freeze({
 'IP-006/engine.cjs':'22d0963ed18c04cde22cd8b3ada4a9f8829f64e6',
 'IP-012/engine.cjs':'c1c52887a0170ff02916caae2be42c5a06d2633d',
 'IP-019/decision.cjs':'6a5d2ec4bec0800662736ab51640a29bd59927d5',
 'IP-020/store.cjs':'ad557369861a2e51359a0f108c28ea75157f133a',
 'IP-021/workflow.cjs':'e176435ce67f123f4dd6f550a96fdd4451457961',
 'IP-021/app.cjs':'50f25f49dbc04da2d20c1b348ec0609088b718b0',
 'IP-023/gate.cjs':'b25e8fc18fdd509b2e57331c9a4715d841d9bc8b',
 'IP-033/workflow.cjs':'b733ae572ee28c48ad57d7d3c8235f306acdfeb0',
 'IP-034/accounting.cjs':'42395b5fba64e777d65185adec9fe79db7753b87',
 'IP-035/journal.cjs':'37e4b62c85438b17a598cdf4d0f31fcc0d4c9fb0',
 'IP-035/adapter.cjs':'20af826e3881a885d8e19fe2a248afb6f72c08d4',
 'IP-035/render.cjs':'2dbbe96bc43fe3563912ca30d02ad3bc97ebf372',
 'IP-035/test.cjs':'a739fbf1d04a37015a2f18d8d4fc2fe83f92940a',
 'IP-035/integration-test.cjs':'d8af88a15311804245a736b6e64184c946f64130',
 'IP-035/results.json':'ecd00d614b442f47553a18081324e4d8be908b42',
 'IP-036/boundaries.cjs':'e3d8851c93a4dec367ca87ed03f629942628690d',
 'IP-036/boundaries.json':'e5668a8f68583b6226f36739bbbb60eb37685e1e',
 'IP-036/fullstack.json':'432cbfc8d2792d9e52fcb4acb033873fd1efeec2'});
const suites=[['custody-test-double','IP-035/test.cjs','IP-035/results.json',31],['pinned-full-stack','IP-035/integration-test.cjs','IP-036/fullstack.json',9],['pinned-boundaries','IP-036/boundaries.cjs','IP-036/boundaries.json',11]];
const blob=b=>c.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const sha=b=>c.createHash('sha256').update(b).digest('hex');
const emit=x=>console.log(JSON.stringify(x,null,2));
function main(){const root=path.resolve(__dirname,'..'),files=new Map(),problems=[];const report={mode:'SYNTHETIC_OFFLINE_QUALIFICATION',parent:'e1b0e68c228ac0d6af51f572c161e396129fd81d',runtime:process.version,platform:process.platform,verifiedFiles:0,requiredFiles:Object.keys(pins).length,problems,suites:[],realBenefitStatus:'NOT_ESTABLISHED',actionAuthority:'NONE'};
 for(const [name,pin] of Object.entries(pins)){try{const b=fs.readFileSync(path.join(root,name));if(blob(b)!==pin)problems.push({name,status:'BLOB_MISMATCH'});else files.set(name,b)}catch(e){problems.push({name,status:e.code==='ENOENT'?'MISSING':'UNREADABLE'})}}
 report.verifiedFiles=files.size;if(problems.length){report.status='BLOCKED_SOURCE_VERIFICATION';emit(report);return 1}
 const stage=fs.mkdtempSync(path.join(os.tmpdir(),'ip036-qualify-'));try{for(const [name,b] of files){const p=path.join(stage,name);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,b,{flag:'wx'})}
 const env={...process.env};delete env.NODE_OPTIONS;delete env.NODE_PATH;
 for(const [name,script,receipt,count] of suites){const row={name,expectedChecks:count,runs:[]};report.suites.push(row);const expected=files.get(receipt);
  for(let i=0;i<2;i++){const p=spawnSync(process.execPath,['--no-warnings',path.join(stage,script)],{cwd:path.dirname(path.join(stage,script)),env,timeout:120000,maxBuffer:1024*1024});const exact=Buffer.isBuffer(p.stdout)&&p.stdout.equals(expected);row.runs.push({status:p.error?(p.error.code==='ETIMEDOUT'?'TIMEOUT':'SPAWN_FAILED'):p.status!==0?'FAILED':exact?'EXACT_MATCH':'RECEIPT_MISMATCH',exitCode:p.status,stdoutSha256:Buffer.isBuffer(p.stdout)?sha(p.stdout):null});if(row.runs.at(-1).status!=='EXACT_MATCH')break}
  row.status=row.runs.length===2&&row.runs.every(r=>r.status==='EXACT_MATCH')?'MATCHED_TWICE':'NOT_QUALIFIED';
 }
 report.status=report.suites.every(s=>s.status==='MATCHED_TWICE')?'SYNTHETIC_SLICE_REPLAY_MATCHED':'REPLAY_NOT_QUALIFIED';emit(report);return report.status==='SYNTHETIC_SLICE_REPLAY_MATCHED'?0:1;
 }finally{fs.rmSync(stage,{recursive:true,force:true})}}
process.exitCode=main();
