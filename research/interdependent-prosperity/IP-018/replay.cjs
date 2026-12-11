'use strict';
// IP-018: offline native replay from the exact inherited Git commit.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const PIN='cd4d19cade73f7f965135754ef143e0a805ae2ea',ROOT='side-projects/interdependent-prosperity/';
const range=n=>Array.from({length:n},(_,i)=>i),chunks=(prefix,n)=>range(n).map(i=>prefix+i+'.json');
const specs={
 'IP-002':{entry:'benchmark.cjs',chunkFiles:chunks('results-',4),field:'rows',unwrap:'rows'},
 'IP-003':{entry:'benchmark.cjs',deps:chunks('results-',4).map(n=>'IP-002/'+n),chunkFiles:chunks('results-',4),field:'rows'},
 'IP-004':{entry:'benchmark.cjs',inputs:['index.json'],chunkFiles:range(4).flatMap(i=>range(2).map(j=>`paths-${i}-${j}.json`)),field:'rows'},
 'IP-005':{entry:'screen.cjs',inputs:['market-sample.json']},
 'IP-006':{entry:'test.cjs',inputs:['engine.cjs','fixture.cjs','cli.cjs']},
 'IP-007':{entry:'benchmark.cjs',chunkFiles:chunks('results-',4),field:'rows'},
 'IP-008':{entry:'benchmark.cjs'},
 'IP-010':{entry:'benchmark.cjs',chunkFiles:chunks('results-',6),field:'rows'},
 'IP-011':{entry:'screen.cjs',inputs:['state-aggregate.json']},
 'IP-012':{entry:'test.cjs',inputs:['engine.cjs','host.cjs','cli.cjs'],deps:['IP-006/results.json','IP-007/summary.json','IP-008/results.json','IP-010/summary.json','IP-011/results.json']},
 'IP-013':{entry:'benchmark.cjs',chunkFiles:chunks('curves-',4),field:'tables'},
 'IP-014':{entry:'test.cjs',inputs:['engine.cjs']},
 'IP-015':{entry:'test.cjs',inputs:['instrument.cjs','packet.cjs']},
 'IP-016':{entry:'benchmark.cjs',chunkFiles:chunks('cases-',6),field:'cases'}
};
function call(exe,args,cwd){const p=spawnSync(exe,args,{cwd,encoding:null,timeout:120000,maxBuffer:64*1024*1024,windowsHide:true,env:{...process.env,GIT_TERMINAL_PROMPT:'0',GIT_NO_LAZY_FETCH:'1',NODE_OPTIONS:''}});if(p.error||p.status!==0)throw Error(`${exe} failed (${p.status}): ${p.error?.message||String(p.stderr).slice(0,2000)}`);return p.stdout;}
const blob=bytes=>crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
function replayPhase(repo,pin,phase){
 const s=specs[phase];assert.ok(s,'unknown phase');assert.match(pin,/^[0-9a-f]{40}$/);assert.equal(call('git',['rev-parse','--verify',pin+'^{commit}'],repo).toString().trim(),pin);
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ip018-'));const receipts={};
 try{
  const get=name=>{const rel=ROOT+name,oid=call('git',['rev-parse','--verify',pin+':'+rel],repo).toString().trim();assert.match(oid,/^[0-9a-f]{40}$/);const bytes=call('git',['cat-file','blob',oid],repo);assert.equal(blob(bytes),oid,'Git blob mismatch '+name);receipts[name]=oid;return bytes;};
  const materialize=name=>{const bytes=get(name),dest=path.join(tmp,name);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,bytes);};
  for(const name of [s.entry,...(s.inputs||[])])materialize(phase+'/'+name);
  for(const name of s.deps||[])materialize(name);
  const retained=get(phase+'/'+(s.chunkFiles?'summary.json':'results.json')),expected=JSON.parse(retained.toString());
  if(s.chunkFiles){expected[s.field]=s.chunkFiles.flatMap(n=>{const c=JSON.parse(get(phase+'/'+n).toString());const rows=s.unwrap?c[s.unwrap]:c;assert.ok(Array.isArray(rows),'invalid chunk');return rows;});
   if(Object.hasOwn(expected,'deterministicReplay')){assert.equal(expected.deterministicReplay,true);delete expected.deterministicReplay;}
   if(phase==='IP-004'){assert.equal(expected.paths,expected.rows.length);assert.ok(expected.rows.every(r=>r.input.length===expected.months+1));delete expected.paths;delete expected.months;}
  }
  const cwd=path.join(tmp,phase),stdout=call(process.execPath,[s.entry],cwd),actual=JSON.parse(stdout.toString());
  assert.ok(require('node:util').isDeepStrictEqual(actual,expected),'retained JSON mismatch');if(Object.hasOwn(actual,'failed'))assert.equal(actual.failed,0);
  const extra=[];
  if(phase==='IP-006'){
   const fixture=require(path.join(cwd,'fixture.cjs'))();fs.writeFileSync(path.join(cwd,'cycle.json'),JSON.stringify(fixture.input));fs.writeFileSync(path.join(cwd,'record.json'),JSON.stringify(fixture.record));
   const invoke=args=>JSON.parse(call(process.execPath,['cli.cjs',...args],cwd).toString());
   assert.deepEqual(invoke(['demo']),{plan:actual.proposal,reconciliation:actual.reconciliation});extra.push('cli_demo');
   assert.deepEqual(invoke(['plan','cycle.json']),actual.proposal);extra.push('cli_plan');
   assert.deepEqual(invoke(['reconcile','cycle.json','record.json']),actual.reconciliation);extra.push('cli_reconcile');
   const bad=spawnSync(process.execPath,['cli.cjs','bad'],{cwd,timeout:10000,windowsHide:true});assert.equal(bad.status,2);extra.push('cli_invalid_exit');
  }
  if(phase==='IP-012'){
   assert.deepEqual(JSON.parse(call(process.execPath,['cli.cjs','archive'],cwd)),actual.archiveReport);extra.push('cli_archive');
   assert.deepEqual(JSON.parse(call(process.execPath,['cli.cjs','demo'],cwd)),actual.syntheticAssessment);extra.push('cli_demo');
  }
  if(phase==='IP-015')for(const arm of ['P','C','F','R']){const packet=get(phase+'/packet-'+arm+'.md').toString();const rendered=call(process.execPath,['packet.cjs',arm,'AB','0'],cwd).toString();assert.equal(rendered,packet+'\n');extra.push('cli_packet_'+arm);}
  return {phase,status:'NATIVE_JSON_REPLAY_MATCH',sourceCommit:pin,files:receipts,outputBlob:blob(stdout),retainedByteMatch:!s.chunkFiles&&stdout.equals(retained),reportedChecks:typeof actual.checks==='number'?actual.checks:actual.passed??null,extra};
 }finally{fs.rmSync(tmp,{recursive:true,force:true});}
}
function main(){const [repo=process.cwd(),...selected]=process.argv.slice(2),phases=selected.length?selected:Object.keys(specs);if(phases.some(p=>!Object.hasOwn(specs,p))||new Set(phases).size!==phases.length)throw Error('Use node replay.cjs <repository-path> [IP-006 IP-011 ...]');const results=phases.map(phase=>{try{return replayPhase(path.resolve(repo),PIN,phase)}catch(e){return {phase,status:'FAIL_OR_BLOCKED',reason:String(e.message).slice(0,3000)}}});console.log(JSON.stringify({pin:PIN,node:process.version,platform:process.platform,results,allPassed:results.every(r=>r.status==='NATIVE_JSON_REPLAY_MATCH')},null,2));if(results.some(r=>r.status!=='NATIVE_JSON_REPLAY_MATCH'))process.exitCode=1;}
module.exports={replayPhase,specs,PIN};
if(require.main===module)main();
