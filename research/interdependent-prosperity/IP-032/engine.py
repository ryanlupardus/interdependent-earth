"""IP-032: unified offline research console. No operational decisions or live inputs."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

PARENT = 'a586a7da9904d18b35b6e92feb6087b42da502da'
OLD = 'cd4d19cade73f7f965135754ef143e0a805ae2ea'
TITLES = ('Foundations','Economic optimization','Gain sharing','Contracts','Market screen',
          'Purchasing','Shared scheduling','Ownership lifecycle','Institutional feasibility',
          'Automation dividend','Material access','Human Access Engine','Network resilience',
          'Relational value','Study instrument','Adoption and funding','Rights and governance',
          'Legacy replay harness','Signed decisions','Transactional custody','Purchasing application',
          'Delivered cost and remedy','Quotation qualification','Institutional discovery',
          'Economic graph','Missing capabilities','Public capability atlas','Circulation evidence',
          'Advance demand','Reserve protection','Sequential recovery')
LEGACY = tuple(f'IP-{n:03}' for n in (*range(2,9),*range(10,17)))
# Pins taken from the exact parent tree, not from the working directory.
PINS = dict(line.split() for line in '''IP-018/replay.cjs 21370280b7ffc32e1fec86f040e2c29d29edbca0
IP-006/engine.cjs 22d0963ed18c04cde22cd8b3ada4a9f8829f64e6
IP-006/fixture.cjs 8b4fd7425ede03d3a5d64bac2e502fb55e40ed2b
IP-012/engine.cjs c1c52887a0170ff02916caae2be42c5a06d2633d
IP-019/decision.cjs 6a5d2ec4bec0800662736ab51640a29bd59927d5
IP-019/test.cjs 2c6082dda28e94677b0d5ae7d77ce5f8486780fc
IP-019/results.json 637df1e08d16b9f336d7f4cbefc74a057a583508
IP-020/store.cjs ad557369861a2e51359a0f108c28ea75157f133a
IP-020/test.cjs ad0c54950c00c600ce7e7500725768cfe808b591
IP-020/results.json 0277a5301692a97b9a034e727bbc9b79c7f826d5
IP-021/workflow.cjs e176435ce67f123f4dd6f550a96fdd4451457961
IP-021/test.cjs 451f6c230aa4c5d34afd6f9c7cbedd2193f3f990
IP-021/results.json 225e9d79d9d2a80a67968b3c0aafb3759f0cdacc
IP-021/app.cjs 50f25f49dbc04da2d20c1b348ec0609088b718b0
IP-021/http-test.cjs cc0001cb6ee3e6c3a8dfbd7ec41586dca89c306d
IP-021/http-results.json b4b8a4755355d6164c8746433e992882a7993627
IP-022/screen.cjs 226e406e7e5eb448bd6dccf117698e348cb075e5
IP-022/results.json d8a22dc2f9843a37cfbf5698d4763b1444caddd9
IP-023/gate.cjs b25e8fc18fdd509b2e57331c9a4715d841d9bc8b
IP-023/fixture.cjs a00f5a219430bea6acf4137cb1ca0cd50c66fa38
IP-023/test.cjs b73c2dcd9d62a499cb7dad24eba91ef8d36cc5b3
IP-023/manual.py cc28425615fb35acde7d11bcedc6dbc36ed0db40
IP-023/results.json c1258e450a6f159f1b56ce1aa3a883fa230080fa
IP-023/manual-results.json 1baf97c6abc0bf4aada687ab3352cba8c089b7be
IP-025/graph.py b9265aeaf35c140a106bc65b9841d5fb2fb6a602
IP-025/test_graph.py 098f8c721684321c479549c5955719fe9776a559
IP-025/results.json 9d1d30695ee6dfba381a8aa2acc9256dac2ab6f1
IP-026/capability.py ea0c4df7471d9d51f5816b7a48779522ec3159e7
IP-026/test_capability.py 5728c1500c93f7811c6638249b943e2a4da4aea0
IP-026/results.json 349378bdfb4c6b62c26fa0c8c7a9aeb5b649f8ba
IP-027/ATLAS.json e88eb39b1992b54db3149d41ed48feb7d08e45fb
IP-027/COVERAGE.json 107effc44fc22cb9449536e52b659d4302db5f88
IP-027/coverage.cjs f9ea0eb409a1b6f54fafdd95cbeac9c8e9def486
IP-029/demand.py 655bf6bdc25063443db67ea8a1774e70d53069ed
IP-029/results.json 190f9e0a15ccf85cec63a551f4f8cecf210a0e73
IP-030/reserve.py 282fc825a36ec1de49d7707931a8076a7b01e6c5
IP-030/results.json 51c96ea83191cbbba6c9976bc87da7080a51f72d
IP-031/recovery.py ed5b11456e6846cf7f0a56dff65d8a07005e6b76
IP-031/results.json 7c9969807574d38dea1dae0ea70bd0a5484bacbf'''.splitlines())
D = ('IP-006/engine.cjs','IP-006/fixture.cjs','IP-012/engine.cjs','IP-019/decision.cjs')
# Entries and required local source/dependency/receipt paths, additional stages below.
SPECS = {
    'IP-019':('test.cjs',D),
    'IP-020':('test.cjs',D+('IP-020/store.cjs',)),
    'IP-021':('test.cjs',D+('IP-020/store.cjs','IP-021/workflow.cjs','IP-021/app.cjs','IP-021/http-test.cjs','IP-021/http-results.json')),
    'IP-022':('screen.cjs',()),
    'IP-023':('test.cjs',('IP-023/gate.cjs','IP-023/fixture.cjs','IP-023/manual.py','IP-023/manual-results.json')),
    'IP-025':('test_graph.py',('IP-025/graph.py',)),
    'IP-026':('test_capability.py',('IP-025/graph.py','IP-026/capability.py')),
    'IP-027':('coverage.cjs',('IP-027/ATLAS.json',)),
    'IP-029':('demand.py',()), 'IP-030':('reserve.py',()), 'IP-031':('recovery.py',()),
}
BRIEF = ('IP-022','IP-025','IP-026','IP-029','IP-030','IP-031')


def blob(b):
    return hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()


def receipt_name(phase):
    return phase+('/COVERAGE.json' if phase=='IP-027' else '/results.json')


def files(phase):
    entry,deps=SPECS[phase]
    return tuple(dict.fromkeys((phase+'/'+entry,receipt_name(phase),*deps)))


def read_pinned(root, name):
    p=root/name
    if not p.is_file(): raise FileNotFoundError(name)
    # Refuse escape from the supplied root; do not stage symlink targets outside it.
    if not p.resolve().is_relative_to(root.resolve()): raise ValueError('path escape: '+name)
    data=p.read_bytes()
    if blob(data)!=PINS[name]: raise ValueError('blob mismatch: '+name)
    return data


def call(entry, cwd, args=()):
    exe=sys.executable if entry.endswith('.py') else shutil.which('node')
    if not exe: raise FileNotFoundError('node runtime')
    # Avoid interpreter startup hooks, optimized assertions and inherited render paths.
    env={k:v for k,v in os.environ.items() if k not in ('NODE_OPTIONS','NODE_PATH','PYTHONPATH','PYTHONHOME','PYTHONOPTIMIZE','IP021_RENDER_DIR')}
    env.update(PYTHONHASHSEED='0',PYTHONDONTWRITEBYTECODE='1',GIT_TERMINAL_PROMPT='0',GIT_NO_LAZY_FETCH='1')
    cmd=[exe]+(['-B'] if entry.endswith('.py') else ['--no-warnings'])+[entry,*args]
    return subprocess.run(cmd,cwd=cwd,env=env,check=True,timeout=180,stdout=subprocess.PIPE,stderr=subprocess.PIPE).stdout


def legacy(root, phase):
    # Use the previous exact-commit runner, not an imitation of its chunk rules.
    name='IP-018/replay.cjs'; data=read_pinned(root,name)
    repo=root.parents[1]
    env={**os.environ,'GIT_TERMINAL_PROMPT':'0','GIT_NO_LAZY_FETCH':'1'}
    p=subprocess.run(['git','-C',str(repo),'rev-parse','--verify',OLD+'^{commit}'],env=env,capture_output=True,timeout=15)
    if p.returncode or p.stdout.decode().strip()!=OLD: raise FileNotFoundError('original IP-017 Git commit')
    with tempfile.TemporaryDirectory(prefix='ip032-legacy-') as t:
        tmp=Path(t); (tmp/'replay.cjs').write_bytes(data)
        out=json.loads(call('replay.cjs',tmp,(str(repo),phase)))
        row=out['results'][0]
        if row['phase']!=phase or row['status']!='NATIVE_JSON_REPLAY_MATCH': raise ValueError('legacy replay did not match')
        return dict(status='MATCH',method='IP-018 exact-commit JSON comparison',receipt=row)


def replay(root,phase):
    try:
        if phase in LEGACY: return dict(phase=phase,**legacy(root,phase))
        entry,_=SPECS[phase]
        payload={name:read_pinned(root,name) for name in files(phase)}
        with tempfile.TemporaryDirectory(prefix='ip032-') as t:
            tmp=Path(t)
            for name,data in payload.items():
                p=tmp/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(data)
            cwd=tmp/phase
            actual=call(entry,cwd,('cases.json',) if phase=='IP-023' else ())
            target=receipt_name(phase); expected=payload[target]
            method='byte_exact'; extras=[]
            if phase=='IP-027':
                if json.loads(actual)!=json.loads(expected)['coverage']: raise ValueError('coverage mismatch')
                method='coverage_JSON_exact'
            elif actual!=expected: raise ValueError('output mismatch: '+phase)
            if phase=='IP-023':
                other=call('manual.py',cwd,('cases.json',)); target2=phase+'/manual-results.json'
                if other!=payload[target2]: raise ValueError('manual output mismatch')
                extras.append(dict(entry='manual.py',outputBlob=blob(other)))
            if phase=='IP-021':
                other=call('http-test.cjs',cwd); target2=phase+'/http-results.json'
                if other!=payload[target2]: raise ValueError('HTTP output mismatch')
                extras.append(dict(entry='http-test.cjs',outputBlob=blob(other)))
            return dict(phase=phase,status='MATCH',method=method,files={k:blob(v) for k,v in payload.items()},outputBlob=blob(actual),extras=extras)
    except FileNotFoundError as e: return dict(phase=phase,status='BLOCKED',reason=str(e))
    except (ValueError,KeyError,OSError,subprocess.SubprocessError) as e:
        return dict(phase=phase,status='FAIL',reason=str(e)[:400])


def catalog():
    return [dict(phase=p,title=t,kind='legacy_replay' if p in LEGACY else 'native_adapter' if p in SPECS else 'document_or_harness',
                 report='README.md' if i==1 else 'IP-009/READINESS.md' if i==9 else p+'/RESULT.md')
            for i,t in enumerate(TITLES,1) for p in (f'IP-{i:03}',)]


def brief(root):
    receipts=[replay(root,p) for p in BRIEF]
    result=dict(mode='SYNTHETIC_RESEARCH_ONLY',parent=PARENT,authority='NONE',realBenefitStatus='NOT_ESTABLISHED',
                actionReadiness='BLOCKED',receipts=receipts,sections=[],aggregation='FORBIDDEN_ACROSS_DIFFERENT_FIXTURES')
    if any(r['status']!='MATCH' for r in receipts):
        result['status']='INCOMPLETE_REPLAY';return result
    e,g,c,d,f,r=(json.loads(read_pinned(root,receipt_name(p))) for p in BRIEF)
    if g['fixturePin']!=c['base']['datasetPin']: raise ValueError('graph/capability scope mismatch')
    b=c['base']; original=next(x for x in b['rows'] if x['options']==[]); selected=next(x for x in b['rows'] if x['options']==b['bestCostOptions'])
    case=next(x for x in d['signal_rows'] if x['accuracy']==.8)
    def reserve(cross,policy): return next(x['uncovered'] for x in f['rows'] if x['cross']==cross and x['temporal']=='fresh' and x['policy']==policy)
    def recovery(s):
        x=next(x for x in r['rows'] if x['scenario']==s and x['policy']=='stock_8_backup_2d' and not x['shared'])
        return {k:x[k] for k in ('served','unmet','ending_stock','preparedness_cash')}
    result['sections']=[
        dict(scope='IP-022 separate fictional procurement sensitivity and remedy',sources=['IP-022'],baseMinimumBuyers=next(x['minBuyers'] for x in e['rows'] if x['kg']==10 and x['spread']==400 and x['variant']=='base'),individualLossPaise=e['funded']['need'],conditionalRemedy=e['funded']['status'],noConsentRemedy=e['unfunded']['status']),
        dict(scope='IP-025/026 common fictional paper fixture',sources=['IP-025','IP-026'],fixturePin=g['fixturePin'],candidateCount=len(g['graph']['candidates']),simultaneousNeeds=g['portfolio']['maximumSimultaneousNeeds'],baselinePaise=original['leastCost'],alternativePaise=selected['leastCost'],alternative=selected['options'],higherPremiumChoice=c['stress']['bestCostOptions'],weakDemandChoice=c['weakDemand']['bestCostOptions']),
        dict(scope='IP-029 separate fictional demand fixture',sources=['IP-029'],accuracy=.8,blindINR=d['blind_cost'],informedINR=case['frozen_cost'],breakEven=d['break_even_accuracy']),
        dict(scope='IP-030 separate fictional reserve fixture',sources=['IP-030'],independentIndividualINR=reserve('independent','individual'),independentPooledINR=reserve('independent','pool_free'),commonPooledINR=reserve('common','pool_free')),
        dict(scope='IP-031 separate fictional recovery fixture',sources=['IP-031'],early=recovery('single_four'),late=recovery('late_four'))]
    result['status']='TECHNICAL_DEMO_MATCHED'
    result['missingRealGates']=['host-defined need and permission','actual equivalent quotes and source truth','individual benefits and burden','independent review and custody','rights/legal/privacy/security and exit','actual observed outcomes']
    return result


def main():
    p=argparse.ArgumentParser(description=__doc__); p.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1]);p.add_argument('command',choices=('catalog','replay','brief'));p.add_argument('phases',nargs='*');a=p.parse_args();root=a.root.resolve()
    if a.command!='replay' and a.phases:p.error('phases only allowed with replay')
    if a.command=='catalog':out=dict(parent=PARENT,phases=catalog());ok=True
    elif a.command=='brief':out=brief(root);ok=out['status']=='TECHNICAL_DEMO_MATCHED'
    else:
        phases=list(LEGACY)+list(SPECS) if a.phases==['all'] else a.phases
        if not phases or len(set(phases))!=len(phases) or any(x not in LEGACY and x not in SPECS for x in phases):p.error('select replayable phase IDs or all')
        rows=[replay(root,x) for x in phases];ok=all(x['status']=='MATCH' for x in rows);out=dict(parent=PARENT,results=rows,allMatched=ok,realBenefitStatus='NOT_ESTABLISHED')
    print(json.dumps(out,indent=2,sort_keys=True));return 0 if ok else 1


if __name__=='__main__':sys.exit(main())
