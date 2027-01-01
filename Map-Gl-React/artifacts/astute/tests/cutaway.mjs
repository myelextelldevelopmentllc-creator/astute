// node_modules/.bin/esbuild tests/cutaway.mjs --bundle --platform=node --jsx=automatic --loader:.css=empty | node
import assert from 'node:assert/strict'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {designs} from '../src/research/design'
import {openings,story} from '../src/research/drawing'
import {Cutaway,SectionSlice} from '../src/research/Cutaway'

const noop=()=>{}
function draw(element,props){
 const html=renderToStaticMarkup(createElement(element,props))
 assert.doesNotMatch(html,/NaN|Infinity|undefined|(?:width|height)="-/,props.d.spec.name)
 return html
}
let levels=0,homes=0,balconies=0,shops=0
assert.equal(designs.length,20)
for(const d of designs){
 const initial=draw(Cutaway,{d,open:noop})
 assert.match(initial,/Concept on hold/)
 assert.match(initial,/Balcony supports, loads and clearances require engineering review/)
 assert.match(initial,/Open furnished plan/)
 for(let block=0;block<d.spec.blocks;block++){
  let lowerOpenings=0,lowerDecks=0
  for(let level=1;level<=d.floors;level++){
   const f=story(d,level,block)
   const html=draw(SectionSlice,{d,block,level,selected:f.homes[0],pick:noop})
   const count=needle=>html.split(needle).length-1
   assert.equal(count('data-lower="floor"'),level-1)
   assert.equal(count('data-opening='),lowerOpenings)
   assert.equal(count('data-ledge='),lowerDecks)
   assert.equal(count('data-core="stair"'),f.stairs.length)
   assert.equal(count('data-core="lift"'),Number(!!f.lift))
   assert.equal(count('data-shop='),f.units.length)
   assert.equal(count('data-home='),f.homes.length)
   assert.equal(count('data-connection="study"'),2*f.homes.filter(h=>h.deck).length)
   for(const h of f.homes){
    assert.equal(count('data-home="'+h.code+'"'),1)
    lowerOpenings+=openings(h,true).length
    if(h.deck&&h.front)lowerDecks++
    if(h.deck)balconies++
    homes++
   }
   shops+=f.units.length
   levels++
  }
 }
}
assert.equal(homes,designs.reduce((n,d)=>n+d.homes.length,0))
console.log({sites:designs.length,levels,homes,balconies,shops})
