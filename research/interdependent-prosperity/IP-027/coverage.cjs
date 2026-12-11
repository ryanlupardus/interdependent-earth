'use strict';
// IP-027: descriptive membership coverage only, not available capacity.
const a=require('./ATLAS.json');
const assert=require('node:assert/strict');
const m=a.actors.filter(x=>x.kind==='MEMBER');
assert.equal(m.length,15);
assert.equal(new Set(a.actors.map(x=>x.id)).size,a.actors.length);
const sourceIds=new Set(a.sources.map(s=>s.id));
for(const x of a.actors){assert.equal(new Set(x.claims.map(c=>c.capability)).size,x.claims.length);for(const c of x.claims){assert.ok(sourceIds.has(c.source)&&Object.hasOwn(a.taxonomy,c.capability));assert.equal(c.availability,null);assert.equal(c.quantity,null);assert.equal(c.permission,'NOT_OBTAINED');}}
const cats=Object.keys(require('./COVERAGE.json').coverage);
const coverage=Object.fromEntries(cats.map(k=>{const ids=m.filter(x=>x.claims.some(c=>c.capability===k)).map(x=>x.id).sort();return [k,{count:ids.length,memberIds:ids}]}));
assert.deepEqual(coverage,require('./COVERAGE.json').coverage);
console.log(JSON.stringify(coverage,null,2));
