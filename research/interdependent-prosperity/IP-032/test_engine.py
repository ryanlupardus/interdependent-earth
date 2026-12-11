"""Native wrapper and negative tests using the six staged pinned phases."""
import json
from pathlib import Path
import shutil
import tempfile
from unittest.mock import patch
import engine as e

root=Path(__file__).resolve().parents[1]
checks=[]
def check(name,ok):
    assert ok,name
    checks.append(name)

c=e.catalog();check('31 phase catalog, unique IDs',len(c)==len({x['phase'] for x in c})==31)
check('25 replayable phases including 14 delegated',len(e.LEGACY)==14 and len(e.SPECS)==11 and not set(e.LEGACY)&set(e.SPECS))
check('all newer required inputs have fixed pins',all(k in e.PINS for p in e.SPECS for k in e.files(p)))
b=e.brief(root)
check('six exact replays required for brief',b['status']=='TECHNICAL_DEMO_MATCHED' and len(b['receipts'])==6 and all(r['status']=='MATCH' and r['method']=='byte_exact' for r in b['receipts']))
check('common fixture link and cost delta',b['sections'][1]['baselinePaise']==110000 and b['sections'][1]['alternativePaise']==92000)
check('separate scopes and no cross-fixture aggregation',len(b['sections'])==5 and len({x['scope'] for x in b['sections']})==5 and b['aggregation']=='FORBIDDEN_ACROSS_DIFFERENT_FIXTURES' and 'totalBenefit' not in b)
check('unfunded loss visible',b['sections'][0]['individualLossPaise']==700 and b['sections'][0]['noConsentRemedy']=='UNFUNDED')
check('negative economic counterfactuals retained',b['sections'][1]['higherPremiumChoice']==[] and b['sections'][1]['weakDemandChoice']==[])
check('complete service need not imply restored stock',b['sections'][-1]['early']['served']==b['sections'][-1]['late']['served']==32 and b['sections'][-1]['late']['ending_stock']==0)
check('no authority or real benefit granted',b['authority']=='NONE' and b['actionReadiness']=='BLOCKED' and b['realBenefitStatus']=='NOT_ESTABLISHED')
with tempfile.TemporaryDirectory() as t:
    other=Path(t)
    check('missing source returns BLOCKED',e.replay(other,'IP-025')['status']=='BLOCKED')
    check('missing legacy harness returns BLOCKED',e.replay(other,'IP-002')['status']=='BLOCKED')
    for name in e.files('IP-029'):
        p=other/name;p.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(root/name,p)
    p=other/'IP-029/demand.py';p.write_bytes(p.read_bytes()+b'\n')
    with patch.object(e,'call',side_effect=AssertionError('must not execute')):
        check('changed executable rejected before launch',e.replay(other,'IP-029')['status']=='FAIL')
    shutil.copyfile(root/'IP-029/demand.py',p)
    p=other/'IP-029/results.json';p.write_bytes(p.read_bytes()+b'\n')
    with patch.object(e,'call',side_effect=AssertionError('must not execute')):
        check('changed receipt rejected before launch',e.replay(other,'IP-029')['status']=='FAIL')
    shutil.copyfile(root/'IP-029/results.json',p)
    with patch.object(e,'call',return_value=b'{}\n'):
        check('runtime output mismatch fails',e.replay(other,'IP-029')['status']=='FAIL')
    with patch.object(e,'call',side_effect=FileNotFoundError('runtime')):
        check('missing runtime blocked',e.replay(other,'IP-029')['status']=='BLOCKED')
    with patch.object(e,'call',side_effect=e.subprocess.TimeoutExpired('test',1)):
        check('runtime timeout fails',e.replay(other,'IP-029')['status']=='FAIL')
    with patch.object(e,'replay',side_effect=lambda r,p:dict(phase=p,status='BLOCKED')):
        bad=e.brief(other)
    check('brief abstains if any replay unavailable',bad['status']=='INCOMPLETE_REPLAY' and not bad['sections'] and bad['actionReadiness']=='BLOCKED')
print(json.dumps(dict(checks=checks,passed=len(checks),realBenefitStatus='NOT_ESTABLISHED'),indent=2,sort_keys=True))
