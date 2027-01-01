import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {ReusePlan} from '../src/research/ReusePlan'
import {studies} from '../src/research/reuse'
import {designs} from '../src/research/design'
import {review} from '../src/research/review'
import {newHits} from '../src/research/Pipeline'
assert.equal(studies.length,7)
let count=0
for(const study of studies){
 assert.ok(newHits.some(([link])=>link===study.href),study.name)
 assert.ok(existsSync('public/design/reuse-'+study.ref+'.webp'))
 assert.ok(study.levels.length)
 for(const floor of study.levels){
  const html=renderToStaticMarkup(createElement(ReusePlan,{floor,name:study.name}))
  assert.doesNotMatch(html,/Infinity|undefined|NaN|(?:width|height)="-/)
  assert.match(html,/Concept on hold/)
  assert.match(html,/Plan north assumed/)
  assert.match(html,/10 ft/)
  assert.equal(floor.area,floor.parts.reduce((a,p)=>a+p.w*p.h,0))
  for(const [i,p] of floor.parts.entries()){
   assert.ok(p.w>0&&p.h>0&&p.x>=0&&p.y>=0)
   for(const q of floor.parts.slice(i+1)){
    assert.ok(p.x>=q.x+q.w||p.y>=q.y+q.h||p.x+p.w<=q.x||p.y+p.h<=q.y)
   }
  }
  count++
 }
}
assert.equal(count,15)
const parts=(i,type)=>studies[i].levels.flatMap(f=>f.parts.filter(p=>p.use===type))
assert.equal(studies[0].total,12000)
assert.deepEqual(parts(0,'flat').map(p=>p.n).sort(),[2,2,2,2,3,3,3,4])
assert.equal(parts(1,'flat').length,6)
assert.equal(studies[2].total,30800)
assert.equal(parts(2,'suite').length,38)
for(const i of [0,1]){
 for(const floor of studies[i].levels){
  for(const stair of floor.parts.filter(p=>p.use==='stair')){
   assert.equal(stair.door,floor===studies[i].levels[0]?'S':'')
  }
 }
}
for(const floor of studies[2].levels){
 const hall=floor.parts.find(p=>p.use==='hall')
 for(const p of floor.parts.filter(p=>p.use==='suite')){
  assert.ok(p.x+p.entryX-1.5>hall.x && p.x+p.entryX+1.5<hall.x+hall.w)
  assert.equal(p.door,p.y?'N':'S')
 }
 assert.equal(floor.parts.filter(p=>p.exit).length,floor.title.endsWith('1')?2:0)
}
assert.equal(studies[3].total,4824)
assert.equal(studies[4].total,4600)
assert.equal(studies[5].total,6000)
assert.equal(studies[6].total,9600)
assert.ok(existsSync('public/design/reuse-7.webp'))
for(const d of designs){
 assert.ok(existsSync('public/design/entry-'+d.id+'.webp'))
 assert.equal(review(d.site).hold,true)
}
assert.match(review(designs[13].site).note.finding,/2025-06-05-0439/)
assert.match(review(designs[1].site).note.finding,/96-104/)
console.log('Verified 7 renovations, 15 plates, 28 image files and 20 holds.')
