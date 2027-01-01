import assert from 'node:assert/strict'
import {designs} from '../src/research/design'
import {exterior} from '../src/research/tourExterior'
import {interior} from '../src/research/tourInterior'
import {Model} from '../src/research/tourRender'
let homes=0,blocks=0
for(const d of designs){
 for(let b=0;b<d.spec.blocks;b++){
  const geo=exterior(d,b)
  const model=new Model(geo)
  const group=d.homes.filter(h=>h.block===b)
  const ids=new Set(group.map(h=>h.code)),picked=new Set()
  blocks++
  for(const yaw of [0,Math.PI]){
   const v={yaw,pitch:.07,zoom:.96}
   const rgba=model.draw(480,300,v,0,undefined,true)
   assert.equal(rgba.length,480*300*4)
   assert.equal(model.pick(-.01,.5),undefined)
   for(let y=0;y<300;y+=2)for(let x=0;x<480;x+=2){
    const code=model.pick(x/480,y/300)
    if(code){assert.ok(ids.has(code));picked.add(code)}
   }
   for(const o of geo.filter(o=>o.role==='window')){
    const [x,y]=model.screen([o.x+o.w*.5,o.y+o.d*.5,o.z+o.h*.5])
    const front=o.y>d.depth*.5
    if(front===(yaw===0))assert.equal(model.pick(x,y),o.unit,d.site.address+' '+o.unit)
   }
  }
  assert.deepEqual([...picked].sort(),[...ids].sort())
  homes+=picked.size
 }
 const h=d.homes.find(o=>o.deck)||d.homes[0]
 const room=new Model(interior(h))
 const v={yaw:0,pitch:Math.PI/2,zoom:.92}
 const day=room.draw(230,200,v,0).slice()
 const night=room.draw(230,200,v,1)
 assert.ok(day.filter((x,i)=>x!==night[i]).length>5000)
}
assert.equal(homes,874)
console.log({blocks,homes,dualLighting:designs.length})
