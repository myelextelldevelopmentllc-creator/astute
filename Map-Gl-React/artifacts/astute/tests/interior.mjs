// node_modules/.bin/esbuild tests/interior.mjs --bundle --platform=node | node
import assert from 'node:assert/strict'
import {designs} from '../src/research/design'
import {openings,deckStudy,bedSize,ellWing} from '../src/research/drawing'
import {interior} from '../src/research/tourInterior'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' versus '+b)
let homes=0,balconies=0,lights=0,max=0
for(const d of designs)for(const h of d.homes){
 const items=interior(h)
 const by=role=>items.filter(a=>a.role===role)
 const through=h.id===6
 const x=h.x-(through&&h.mirror?4:0),y=h.y-(h.front?0:h.deck)
 const w=h.width+(through?4:0),depth=h.depth+h.deck
 for(const a of items){
  assert.ok(Number.isFinite(a.x+a.y+a.z+a.w+a.d+a.h))
  assert.ok(a.w>0&&a.d>0&&a.h>0)
  assert.ok(a.x>=x-1e-6&&a.y>=y-1e-6&&a.x+a.w<=x+w+1e-6&&a.y+a.d<=y+depth+1e-6)
  assert.ok(a.z>=-.44&&a.z+a.h<=4.121)
  if(through&&a.y+a.d>ellWing(h)+1e-6)assert.ok(a.x>=h.x-1e-6&&a.x+a.w<=h.x+h.width+1e-6)
  assert.match(a.color,/^#[a-f0-9]{6}$/i)
 }
 close(by('floor').reduce((n,a)=>n+a.w*a.d,0),h.sf)
 assert.equal(by('bed').length,h.beds)
 for(const [i,b] of by('bed').entries()){
  const size=bedSize(h,i)
  close(b.w,size==='queen'?80/12:6.25)
  close(b.d,size==='queen'?5:size==='full'?4.5:3.25)
 }
 for(const role of ['tub','wc'])assert.equal(by(role).length,h.baths)
 for(const role of ['entry','sofa','fridge','cooktop'])assert.equal(by(role).length,1)
 assert.equal(by('light').length,h.beds+2)
 lights+=by('light').length
 for(const front of [true,false]){
  for(const o of openings(h,front)){
   assert.ok(by(o.door?'slider':'window').some(a=>Math.abs(a.x-o.x)<1e-6&&Math.abs(a.w-o.w)<1e-6&&Math.abs(a.y-h.y-(front?h.depth:0))<.28))
  }
 }
 assert.equal(by('balcony').length,Number(!!h.deck))
 const deck=deckStudy(h)
 if(deck){
  const b=by('balcony')[0]
  close(b.x,deck.x)
  close(b.w,deck.w)
  close(b.y,h.front?h.y+h.depth:h.y-deck.depth)
  close(b.d,deck.depth)
  balconies++
 }
 homes++
 max=Math.max(max,items.length)
}
assert.equal(homes,874)
assert.equal(balconies,427)
console.log('Interior bounds, equipment, lights, glazing and decks', {homes,balconies,lights,max})
