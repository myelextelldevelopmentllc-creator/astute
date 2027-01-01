// Run node_modules/.bin/esbuild tests/exterior.mjs --bundle --platform=node | node
import assert from 'node:assert/strict'
import {designs} from '../src/research/design'
import {deckStudy,openings,story} from '../src/research/drawing'
import {exterior} from '../src/research/tourExterior'

const near=(a,b)=>Math.abs(a-b)<1e-6
let buildings=0, peak=0, windows=0, homes=0, balconies=0, stores=0
for(const d of designs){
 for(let b=0;b<d.spec.blocks;b++){
  const solids=exterior(d,b)
  buildings++
  const height=d.id===0?117+11/12:d.floors*10
  const hs=d.homes.filter(h=>h.block===b)
  const codes=new Set(hs.map(h=>h.code))
  const byRole=(role)=>solids.filter(s=>s.role===role)
  assert.ok(solids.length<3500)
  peak=Math.max(peak,solids.length)
  for(const s of solids){
   assert.ok([s.x,s.y,s.z,s.w,s.d,s.h].every(Number.isFinite))
   assert.ok(s.w>0&&s.d>0&&s.h>0)
   assert.ok(s.x>=-6&&s.x+s.w<=d.W+6.001)
   assert.ok(s.y>=-6&&s.y+s.d<=d.depth+12.001)
   assert.ok(s.z>=-1.15&&s.z+s.h<=height+.351)
   assert.match(s.color,/^#[\da-f]{6}$/i)
   if(s.glow){
    assert.ok(s.glow>0&&s.glow<=1)
    assert.match(s.night,/^#[\da-f]{6}$/i)
   }
   if(['frame','window','side-glass','connection','balcony','bay','guard'].includes(s.role))assert.ok(codes.has(s.unit))
  }
  for(const h of hs){
   const tagged=solids.filter(s=>s.unit===h.code)
   const parts=role=>tagged.filter(s=>s.role===role)
   const level=story(d,h.level,b)
   const glass=parts('window')
   assert.equal(glass.length,openings(h,true).length+openings(h,false).length)
   assert.ok(glass.length>=2&&glass.every(s=>s.glow>0))
   homes++
   windows+=glass.length
   const z=(h.level-1)*height/d.floors
   for(const front of [false,true]){
    const openingsHere=openings(h,front)
    if(!openingsHere.length)continue
    const onSide=s=>front?s.y>=level.H:s.y+s.d<=0
    const panel=parts('bay').find(s=>near(s.y+(front?s.d:0),front?level.H:0))
    assert.ok(panel&&near(panel.z,z)&&near(panel.x,h.x)&&near(panel.w,h.width))
    for(const g of openingsHere){
     const s=glass.find(p=>near(p.x,g.x)&&near(p.w,g.w)&&onSide(p))
     assert.ok(s&&near(s.z,z+(g.door?.25:2.2)))
     assert.ok(near(s.z+s.h,z+height/d.floors-1.45))
    }
   }
   const deck=deckStudy(h)
   assert.equal(parts('balcony').length,deck?1:0)
   assert.equal(parts('connection').length,deck?2:0)
   if(deck){
    balconies++
    const slab=parts('balcony')[0]
    assert.ok(near(slab.x,deck.x)&&near(slab.w,deck.w)&&near(slab.d,deck.depth))
    assert.ok(near(slab.y,h.front?level.H:-deck.depth))
    for(const inset of deck.insets)assert.ok(parts('connection').some(s=>near(s.x+s.w/2,slab.x+inset)))
   }
  }
  const storefronts=story(d,1,b).units
  assert.equal(byRole('shop').length>0,storefronts.length>0)
  for(const u of storefronts){
   stores++
   assert.ok(byRole('shop').some(s=>near(s.x,u.x+.64)&&near(s.w,u.w-1.28)&&s.glow))
  }
  assert.equal(byRole('side-glass').length,d.id===5?d.floors*2:0)
 }
}
assert.equal(designs.length,20)
assert.equal(homes,874)
assert.equal(balconies,427)
assert.equal(stores,6)
console.log({buildings,homes,windows,balconies,stores,peak})
