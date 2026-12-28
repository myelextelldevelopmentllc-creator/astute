import {geometry} from '../src/research/Plan'
import assert from 'node:assert/strict'
import {designs,studies} from '../src/research/design'
import {sites} from '../src/research/sites'
import {path} from '../src/research/finance'
assert.equal(designs.length,20)
assert.equal(studies.length,sites.length)
const ids=new Set()
for(const {spec,site,id,homes,floors,footprint,counts,balance,depth,landDepth} of designs){
 assert.equal(id,sites.indexOf(site))
 assert.equal(homes.length,site.units,site.address)
 assert.ok(balance>=0)
 if(spec.lot)assert.ok(footprint<=spec.lot+.1)
 if(landDepth)assert.ok(depth<=landDepth+.01&&spec.blocks*spec.span<=spec.width)
 assert.equal(counts.reduce((a,b)=>a+b,0),homes.length)
 assert.ok(counts.every(c=>c>0))
 for(const h of homes){
  const key=path(site)+h.code
  assert.ok(!ids.has(key));ids.add(key)
  assert.ok(h.level<=floors && h.block<spec.blocks)
  assert.ok(Math.abs(h.width*h.depth-h.sf)<1e-6)
  assert.ok(h.width-h.baths*5.25-4.55>9.5)
  assert.ok(h.depth>=25)
  const g=geometry(h)
  assert.ok(g.room>=9 && g.lw>=9.6,site.address)
  assert.ok(g.tableY+2.8<h.depth-2.36 && g.tableX-2.8>g.k)
  assert.ok(g.narrow?h.depth>39:g.living+g.lw===h.width)
  assert.ok(h.width<=spec.span&&h.depth<=depth)
 }
 for(let level=1;level<=floors;level++){
  const used=homes.filter(h=>h.level===level).reduce((a,h)=>a+h.sf,0)+(level===1?spec.retail:0)
  assert.ok(used<=(id===0&&level>6?footprint-15*spec.span:footprint),site.address+' floor '+level)
 }
}
assert.equal(designs[0].floors,12)
assert.equal(designs[8].net,25292)
assert.deepEqual(designs[8].counts,[1,22,2])
assert.deepEqual(designs[10].counts,[12,4])
console.log(ids.size,'unique homes in',designs.length,'studies,',designs.reduce((n,x)=>n+x.counts.length,0),'layout records.')
