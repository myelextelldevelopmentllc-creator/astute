import assert from 'node:assert/strict'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {designs} from '../src/research/design'
import {story,openings} from '../src/research/drawing'
import {Plan,Floor} from '../src/research/Plan'
import {Elevation} from '../src/research/Elevation'

let units=0,floors=0,views=0,balconies=0
function draw(el,props){
 const s=renderToStaticMarkup(createElement(el,props))
 assert.ok(!/NaN|Infinity|undefined|(?:width|height)="-/.test(s),el.name)
 return s
}
for(const d of designs){
 for(const home of d.homes){
  const drawing=draw(Plan,{home})
  assert.ok(drawing.includes(home.code))
  assert.ok(drawing.includes('Living')&&drawing.includes('Bed 1'))
  if(home.deck)balconies++
  units++
 }
 for(let block=0;block<d.spec.blocks;block++){
  for(let level=1;level<=d.floors;level++){
   const {homes,units:shops}=story(d,level,block)
   const plan=draw(Floor,{d,block,level})
   assert.equal((plan.match(/class="pickFrame"/g)||[]).length,homes.length)
   for(const h of homes)assert.ok(plan.includes(h.code))
   for(const shop of shops)assert.ok(plan.includes(shop.area+' sf'))
   floors++
  }
  for(const front of [true,false])for(const perspective of [true,false]){
   const s=draw(Elevation,{d,block,front,perspective})
   const visible=d.homes.filter(h=>h.block===block&&openings(h,front).length>0)
   assert.equal((s.match(/<title>/g)||[]).length,visible.length)
   const slabs=Array.from(s.matchAll(/M0 3\.58l(-?[\d.]+) (-?[\d.]+)h/g))
   assert.equal(slabs.length,visible.filter(h=>h.deck>0).length)
   for(const [,x,y] of slabs){
    assert.ok(Math.abs(+x)<1.33&&Math.abs(+y)<.73)
    if(!perspective)assert.ok(+x===0&&+y===0)
   }
   views++
  }
 }
}
console.log({units,floors,views,balconies})
