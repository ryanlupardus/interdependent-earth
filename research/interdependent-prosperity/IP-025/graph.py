"""IP-025 bounded fictional relationship discovery; no authority or benefit claim."""
import hashlib, itertools, json
from collections import defaultdict, Counter
from copy import deepcopy

VERSION = 'IP025-v1'

def digest(x):
    return hashlib.sha256(json.dumps(x, sort_keys=True, separators=(',', ':'), ensure_ascii=True, allow_nan=False).encode()).hexdigest()

def require(ok, reason):
    if not ok: raise ValueError(reason)

def integer(x, low=1, high=100000):
    require(type(x) is int and low <= x <= high, 'integer')
    return x

def text(x):
    require(type(x) is str and 0 < len(x) <= 100 and x.strip() == x, 'text')
    return x

def shape(x, fields):
    require(type(x) is dict and set(x) == set(fields.split()), 'shape')

def resource(x):
    shape(x, 'kind item grade unit place window')
    for v in x.values(): text(v)
    require(x['kind'] in ('material','service'), 'kind')
    require(x['kind'] != 'material' or x['unit'] == 'kg', 'material_unit')
    return tuple(x[k] for k in ('kind','item','grade','unit','place','window'))

def validate(data, pin):
    require(digest(data) == pin, 'input_pin')
    shape(data, 'mode host window offers needs recipes sources')
    require(data['mode'] == 'SYNTHETIC', 'mode')
    text(data['host']); text(data['window'])
    byid={}; source={}; pools=set()
    for key, limit in [('offers',24),('needs',8),('recipes',8),('sources',40)]:
        require(type(data[key]) is list and len(data[key]) <= limit, 'limit')
    for s in data['sources']:
        shape(s, 'id host window record digest status')
        for v in s.values(): text(v)
        require(s['id'] not in source, 'duplicate_source')
        require(s['status'] in ('recorded','missing','disputed'), 'status')
        source[s['id']]=s
    for group in ('offers','needs','recipes'):
        for r in data[group]:
            shape(r, {'offers':'id actor pool resource capacity permission source', 'needs':'id actor resource quantity permission source', 'recipes':'id actor output yieldKg residualKg inputs permission source'}[group])
            for k in ('id','actor','source'): text(r[k])
            require(r['id'] not in byid, 'duplicate_record'); byid[r['id']]=r
            require(r['permission'] in ('yes','no','unknown'), 'permission')
            if group=='offers':
                text(r['pool']); require(r['pool'] not in pools,'duplicate_capacity_pool'); pools.add(r['pool'])
            if group!='recipes':
                resource(r['resource']); integer(r['capacity' if group=='offers' else 'quantity'])
            else:
                require(r['id']!='direct','reserved_path'); out=resource(r['output']); require(out[0]=='material', 'output_kind')
                integer(r['yieldKg']); integer(r['residualKg'],0)
                require(type(r['inputs']) is list and 1<=len(r['inputs'])<=4,'recipe_inputs')
                keys=[]; mass=0
                for i in r['inputs']:
                    shape(i,'resource quantity'); k=resource(i['resource']); keys.append(k); integer(i['quantity'])
                    require(k[4:]==out[4:], 'recipe_scope')
                    if k[0]=='material': mass+=i['quantity']
                require(len(set(keys))==len(keys), 'duplicate_input')
                require(mass==r['yieldKg']+r['residualKg'], 'mass_balance')
                require(out not in keys, 'self_conversion')
    def standing(r):
        if r['permission']!='yes': return 'permission_'+r['permission']
        s=source.get(r['source'])
        if s is None: return 'missing_source'
        if s['record']!=r['id'] or s['digest']!=digest(r) or s['host']!=data['host'] or s['window']!=data['window']: return 'source_scope_or_digest'
        if s['status']!='recorded': return 'source_'+s['status']
        if any(x['window']!=data['window'] for x in ([r['resource']] if 'resource' in r else [r['output']]+[i['resource'] for i in r['inputs']])): return 'window'
        return 'eligible'
    return standing

def discover(data, pin, indexed=True):
    standing=validate(data,pin)
    offers=sorted(data['offers'],key=lambda x:x['id']); index=defaultdict(list)
    for o in offers: index[resource(o['resource'])].append(o)
    candidates=[]; gaps=[]; evaluations=0
    for need in sorted(data['needs'],key=lambda x:x['id']):
        if standing(need)!='eligible':
            gaps.append([need['id'],'need',standing(need)]); continue
        paths=[('direct',None,[(need['resource'],need['quantity'])],0)]
        for recipe in sorted(data['recipes'],key=lambda x:x['id']):
            if resource(recipe['output'])!=resource(need['resource']): continue
            if standing(recipe)!='eligible': gaps.append([need['id'],recipe['id'],standing(recipe)]); continue
            if need['quantity']%recipe['yieldKg']:
                gaps.append([need['id'],recipe['id'],'nonintegral_batch']); continue
            n=need['quantity']//recipe['yieldKg']
            paths.append((recipe['id'],recipe,[(i['resource'],i['quantity']*n) for i in recipe['inputs']],recipe['residualKg']*n))
        for name,recipe,reqs,residual in paths:
            groups=[]
            for target,qty in reqs:
                pool=index[resource(target)] if indexed else offers
                matches=[]
                for o in pool:
                    evaluations+=1
                    if resource(o['resource'])!=resource(target): continue
                    if standing(o)!='eligible': gaps.append([need['id'],name,o['id']+':'+standing(o)]); continue
                    if o['capacity']<qty: gaps.append([need['id'],name,o['id']+':capacity']); continue
                    matches.append((o,qty))
                if not matches: gaps.append([need['id'],name,'unmet:'+target['item']])
                groups.append(matches)
            for combo in itertools.product(*groups):
                require(len(candidates)<128, 'candidate_limit')
                uses=sorted([[o['id'],q] for o,q in combo]); records=[need]+([recipe] if recipe else [])+[o for o,_ in combo]
                candidates.append({'need':need['id'],'path':name,'uses':uses,'residualKg':residual,'derivedFrom':sorted(r['id'] for r in records),'sources':sorted(r['source'] for r in records),'status':'STRUCTURALLY_MATCHED_SYNTHETIC','authority':'NONE','realBenefitStatus':'NOT_ESTABLISHED'})
    candidates.sort(key=lambda x:(x['need'],x['path'],x['uses']))
    return {'candidates':candidates,'gaps':sorted(set(tuple(x) for x in gaps)), 'offerChecks':evaluations}

def portfolio(data, pin):
    """Count diagnostic only. No allocation or prioritization recommendation."""
    candidates=discover(data,pin)['candidates']
    cap={o['id']:o['capacity'] for o in data['offers']}; byneed=defaultdict(list)
    for x in candidates: byneed[x['need']].append(x)
    choices=[[None]+byneed[k] for k in sorted(byneed)]
    size=1
    for group in choices: size*=len(group)
    require(size<=200000,'portfolio_limit')
    best=0; optima=[]; feasible=0
    for choice in itertools.product(*choices):
        used=Counter(); selected=[x for x in choice if x is not None]
        for x in selected:
            for k,q in x['uses']: used[k]+=q
        if any(v>cap[k] for k,v in used.items()): continue
        feasible+=1; count=len(selected)
        if count>best: best=count;optima=[]
        if count==best: optima.append([{'need':x['need'],'path':x['path'],'uses':x['uses']} for x in selected])
    return {'maximumSimultaneousNeeds':best,'feasibleCombinations':feasible,'maximalByCount':optima,'authority':'NONE'}

def fixture():
    window='fictional-week'; host='demo-community'
    def r(item,kind='material',unit='kg',grade='clean',place='demo-hub',w=window):
        return dict(kind=kind,item=item,grade=grade,unit=unit,place=place,window=w)
    paper=r('sorted-paper'); output=r('recovered-paper'); pickup=r('pickup', 'service','kg_capacity','standard'); processing=r('processing','service','batch','standard'); work=r('paid-work','service','minute','standard')
    def offer(i,actor,res,cap,p='yes'): return dict(id=i,actor=actor,pool='pool-'+i,resource=deepcopy(res),capacity=cap,permission=p,source='src-'+i)
    def need(i): return dict(id=i,actor='fictional-'+i,resource=deepcopy(output),quantity=40,permission='yes',source='src-'+i)
    rec=dict(id='convert',actor='fictional-workshop',output=output,yieldKg=40,residualKg=10,inputs=[dict(resource=paper,quantity=50),dict(resource=pickup,quantity=50),dict(resource=processing,quantity=1),dict(resource=work,quantity=60)],permission='yes',source='src-convert')
    data=dict(mode='SYNTHETIC',host=host,window=window,offers=[offer('paper-a','fictional-office-a',paper,50),offer('paper-b','fictional-office-b',paper,50),offer('pickup','fictional-collector',pickup,100),offer('machine','fictional-workshop',processing,1),offer('labor','fictional-worker-pool',work,120),offer('bad-grade','fictional-office-c',r('sorted-paper',grade='mixed'),100),offer('wrong-place','fictional-office-d',r('sorted-paper',place='other-hub'),100),offer('unconfirmed','fictional-office-e',paper,100,'unknown')],needs=[need('need-a'),need('need-b')],recipes=[rec],sources=[])
    return reseal(data)

def reseal(data):
    data['sources']=[dict(id=r['source'],host=data['host'],window=data['window'],record=r['id'],digest=digest(r),status='recorded') for k in ('offers','needs','recipes') for r in data[k]]
    return data
