"""IP-026 synthetic counterfactual screen; not an acquisition or allocation authority."""
import hashlib, itertools
from pathlib import Path
from collections import Counter
from copy import deepcopy

# Native replay accepts the retained local sibling or the original repository layout.
root = Path(__file__).resolve().parent
upstream = next((p for p in (root.parent/'IP-025'/'graph.py', root.parent/'ip025'/'graph.py') if p.is_file()), None)
if upstream is None: raise RuntimeError('missing IP-025')
b = upstream.read_bytes()
if hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest() != 'b9265aeaf35c140a106bc65b9841d5fb2fb6a602': raise RuntimeError('upstream blob mismatch')
# Execute exactly the verified bytes, not an unverified cached module.
ns = {'__name__':'ip025_pinned'}
exec(compile(b,str(upstream),'exec'),ns)
digest, validate, discover, fixture, reseal = (ns[k] for k in ('digest','validate','discover','fixture','reseal'))
require, integer, shape, text = (ns[k] for k in ('require','integer','shape','text'))

def prepare(data, dp, policy, pp):
    standing=validate(data,dp)
    require(digest(policy)==pp,'policy_pin')
    shape(policy,'mode demand outside rates residual options')
    require(policy['mode']=='SYNTHETIC','mode')
    needs={n['id']:n for n in data['needs']}; offers={o['id']:o for o in data['offers']}
    require(type(policy['demand']) is dict and set(policy['demand'])==set(needs),'demand_scope')
    require(all(v in ('stipulated','hypothetical') for v in policy['demand'].values()),'demand_status')
    active=sorted(k for k,v in policy['demand'].items() if v=='stipulated')
    require(all(standing(needs[k])=='eligible' for k in active),'demand_evidence')
    for key,expected in [('outside',needs),('rates',offers)]:
        require(type(policy[key]) is dict and set(policy[key])==set(expected),'cost_coverage')
        for v in policy[key].values(): integer(v,0,10000000)
    integer(policy['residual'],0,10000000)
    require(type(policy['options']) is list and len(policy['options'])<=8,'option_limit')
    ids=set()
    for a in policy['options']:
        shape(a,'id offer extra fixed premium')
        text(a['id']); require(a['id'] not in ids,'duplicate_option'); ids.add(a['id'])
        require(a['offer'] in offers and standing(offers[a['offer']])=='eligible','option_evidence')
        integer(a['extra'],1,100000); integer(a['fixed'],0,10000000); integer(a['premium'],0,10000000)
        require(offers[a['offer']]['capacity']+a['extra']<=100000,'capacity_limit')
    return active, offers

def counterfactual(data, actions):
    # Preserve old input; derive only changed offers, append synthetic source records.
    d=deepcopy(data)
    offers={o['id']:o for o in d['offers']}
    existing={s['id'] for s in d['sources']}
    for a in actions:
        o=offers[a['offer']]; sid='scenario-'+a['id']
        require(sid not in existing,'scenario_source_collision'); existing.add(sid)
        o['capacity']+=a['extra']; o['source']=sid
        d['sources'].append(dict(id=sid,host=d['host'],window=d['window'],record=o['id'],digest=digest(o),status='recorded'))
    return d

def evaluate(data, policy, active, offers, actions, stress):
    d=counterfactual(data,actions); cand=discover(d,digest(d))['candidates']
    caps={o['id']:o['capacity'] for o in d['offers']}; aa={a['offer']:a for a in actions}
    groups=[[None]+[c for c in cand if c['need']==k] for k in active]
    size=1
    for g in groups: size*=len(g)
    require(size<=200000,'combination_limit')
    best=None; maximum=0; count=0
    for choice in itertools.product(*groups):
        used=Counter(); cost=sum(a['fixed'] for a in actions); served=[]
        for k,c in zip(active,choice):
            if c is None: cost+=policy['outside'][k]; continue
            served.append(k); cost+=c['residualKg']*policy['residual']
            for o,q in c['uses']: used[o]+=q; cost+=q*policy['rates'][o]
        if any(v>caps[k] for k,v in used.items()): continue
        for k,a in aa.items(): cost+=max(0,used[k]-offers[k]['capacity'])*(a['premium']+stress.get(a['id'],0))
        count+=1; maximum=max(maximum,len(served))
        key=(cost,-len(served),tuple(served),tuple(sorted(used.items())))
        if best is None or key<best[0]: best=(key,served,dict(sorted(used.items())))
    return dict(options=[a['id'] for a in actions],maximumLocal=maximum,leastCost=best[0][0],localAtLeastCost=len(best[1]),outsideAtLeastCost=len(active)-len(best[1]),uses=best[2],feasible=count,scenarioPin=digest(d))

def screen(data,dp,policy,pp,stress=None):
    active,offers=prepare(data,dp,policy,pp)
    stress={} if stress is None else stress
    require(type(stress) is dict and set(stress)<= {a['id'] for a in policy['options']},'stress_scope')
    for v in stress.values(): integer(v,0,10000000)
    options=sorted(policy['options'],key=lambda a:a['id']); rows=[]
    for n in range(len(options)+1):
        for actions in itertools.combinations(options,n):
            if len({a['offer'] for a in actions})!=n: continue # alternative ways to extend same pool
            rows.append(evaluate(data,policy,active,offers,actions,stress))
    base=rows[0]; unlocks=[]
    for r in rows[1:]:
        r['differenceVsNoExpansion']=base['leastCost']-r['leastCost']
        if r['maximumLocal']>base['maximumLocal'] and not any(set(u)<set(r['options']) for u in unlocks): unlocks.append(r['options'])
    base['differenceVsNoExpansion']=0
    best=min(rows,key=lambda r:(r['leastCost'],len(r['options']),r['options']))
    return dict(active=active,hypothetical=sorted(set(policy['demand'])-set(active)),datasetPin=dp,policyPin=pp,rows=rows,minimalUnlocks=unlocks,bestCostOptions=best['options'],stressByOptionPaisePerExtraUnit=stress,authority='NONE',realBenefitStatus='NOT_ESTABLISHED')

def demo():
    d=fixture()
    rates={o['id']:0 for o in d['offers']}
    rates.update({'paper-a':100,'paper-b':100,'pickup':100,'machine':10000,'labor':300})
    # All costs paise. Existing local batch: 50+50+100+180+20 INR.
    p=dict(mode='SYNTHETIC',demand={n['id']:'stipulated' for n in d['needs']},outside={n['id']:70000 for n in d['needs']},rates=rates,residual=200,options=[
        dict(id='rent-slot',offer='machine',extra=1,fixed=0,premium=12000),
        dict(id='own-slot',offer='machine',extra=1,fixed=40000,premium=0),
        dict(id='extra-labor',offer='labor',extra=60,fixed=0,premium=100),
        dict(id='extra-pickup',offer='pickup',extra=50,fixed=0,premium=100)])
    return d,p
