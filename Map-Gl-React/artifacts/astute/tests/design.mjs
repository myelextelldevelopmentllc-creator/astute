import {geometry,story,openings,ledge,localX} from '../src/research/drawing'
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
  const g=geometry(h)
  assert.ok(g.room>=8.8 && g.lw>=8.8,site.address)
  assert.ok(g.runWidth>=8&&h.depth>=23.4,site.address)
  assert.ok(h.width<=spec.span+1e-6&&h.depth<=depth)
  assert.equal(g.glass.length,h.beds+Number(!g.narrow))
  for(const o of openings(h)){
    assert.ok(o.x>=h.x&&o.x+o.w<=h.x+h.width)
    if(o.door)assert.ok(h.deck>0&&o.x>=ledge(h).x&&o.x+o.w<=ledge(h).x+ledge(h).w)
  }
  assert.equal(g.glass.some(o=>o.door),!!h.deck)
  if(id===0||id===1||id===5)assert.ok(localX(h,g.entry,3)>=16)
  const storyInfo=story(designs[id],h.level,h.block)
  assert.ok(h.x+h.width<=storyInfo.W+1e-6&&h.y+h.depth<=storyInfo.H+1e-6)
  assert.ok(h.front?Math.abs(h.y+h.depth-storyInfo.H)<.001:h.y===0)
 }
 for(let level=1;level<=floors;level++){
  for(let block=0;block<spec.blocks;block++){
   const {W,H,homes:units,stairs,lift,retail,shopX,shopW,shopD}=story(designs[id],level,block)
   const rects=units.map(h=>[h.x,h.y,h.width,h.depth,h.code])
   if(retail)rects.push([shopX,H-shopD,shopW,shopD,'retail'])
   if(lift)rects.push([lift.x,lift.y,7.6,7.7,'lift'])
   stairs.forEach(st=>rects.push([st.x,st.y,st.angle===1?16:8.5,st.angle===1?8.5:16,'stair']))
   for(const [idx,[x,y,w,h,name]] of rects.entries()){
    assert.ok(x>=-.001&&y>=-.001&&x+w<=W+.001&&y+h<=H+.001,site.address+' '+name)
    for(const [X,Y,A,B,N] of rects.slice(idx+1))assert.ok(x+w<=X+.001||y+h<=Y+.001||X+A<=x+.001||Y+B<=y+.001,site.address+' '+name+' / '+N)
   }
  }
  const used=homes.filter(h=>h.level===level).reduce((a,h)=>a+h.sf,0)+(level===1?spec.retail:0)
  assert.ok(used<=(id===0&&level>6?footprint-15*spec.span:footprint),site.address+' floor '+level)
 }
}
assert.equal(designs[0].floors,12)
assert.equal(designs[8].net,25292)
assert.deepEqual(designs[8].counts,[1,22,2])
assert.deepEqual(designs[10].counts,[12,4])
console.log(ids.size,'unique homes in',designs.length,'studies,',designs.reduce((n,x)=>n+x.counts.length,0),'layout records.')
