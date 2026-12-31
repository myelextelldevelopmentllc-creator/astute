import assert from 'node:assert/strict'
import {createElement as h} from 'react'
import {renderToStaticMarkup as render} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {actions,commercial} from '../src/research/planbook'
import {original,scans,valueAt20,twentyRows} from '../src/research/leads'
import {register,registerRows,rentCheck,heather} from '../src/research/review'
import {notes,credit,companies,operating} from '../src/research/special'
import {designs} from '../src/research/design'
import {deckStudy,openings,coreDepth,story} from '../src/research/drawing'
import {streetPoints} from '../src/research/streetPoints'
import {PlotPage,plotSize} from '../src/research/Sheets'
import {Plan} from '../src/research/Plan'
import {Desk} from '../src/research/Desk'
import {Diligence} from '../src/research/Diligence'
import {Markets} from '../src/research/Atlas'
import {targets,projects} from '../src/research/finance'
assert.equal(register.length,70)
assert.ok(register.every(r=>r.hold&&r.actualNOI===null&&r.actualIRR===null&&r.note?.url.startsWith('https://')&&r.next))
assert.equal(rentCheck(targets.find(t=>t.asset.address===heather).asset).floor,1266)
for(const list of [registerRows(register),twentyRows()])assert.ok(list.every(r=>r.length===list[0].length))
assert.equal(commercial.length,21)
assert.equal(scans.filter(s=>!s.x.proxy).length,2)
assert.equal(scans.filter(s=>s.match).length,3)
for(const s of [...scans,...original]){
 const a=s.a||s.input
 assert.ok(valueAt20({...a,price:s.breakEven})>=-1e-5&&valueAt20({...a,price:s.breakEven+1})<0)
 assert.ok(s.stress.irr<.18)
 const x=s.x||s.asset
 assert.equal(actions[x.address].length,4)
}
assert.equal(credit(notes[0]).base,null)
assert.ok(Math.abs(credit(notes[1]).base-(1.01**12-1))<1e-8)
for(const x of companies){
 const b=operating(x,0,0)
 assert.ok(b.need>0&&b.need>b.need7&&b.base>b.down)
}
for(const x of [...notes,...companies])assert.equal(actions[x.name].length,4)
let units=0,floors=0,decks=0
function check(s,unit){
 const [,w,z]=s.match(/viewBox="[^ ]+ [^ ]+ ([^ ]+) ([^"]+)"/)
 const size=plotSize(+w,+z,unit)
 assert.ok(size.width<=29&&size.height<=22.9&&size.width>0&&size.height>0)
}
for(const d of designs){
 assert.equal(!!streetPoints[d.site.address],d.id!==12)
 for(const home of d.homes){
  units++
  const svg=render(h(Plan,{home}))
  check(svg,true)
  const deck=deckStudy(home)
  assert.equal((svg.match(/data-connection/g)||[]).length,deck?2:0)
  if(deck){
   decks++
   const door=openings(home).filter(g=>g.door)
   assert.equal(door.length,1)
   assert.ok(Math.abs(door[0].x+door[0].w/2-deck.x-deck.w/2)<.001)
  }
 }
 for(let b=0;b<d.spec.blocks;b++)for(let l=1;l<=d.floors;l++){
  floors++
  const html=render(h(PlotPage,{d,b,l}))
  check(html,false)
  assert.ok(html.includes('On hold'))
  if(!b&&l===1&&[10,11,14].includes(d.id))assert.ok(html.includes('data-lobby'))
 }
}
assert.equal(decks,427)
assert.equal(Math.round(coreDepth(designs[0],story(designs[0],7,0))*100),1978)
const page=(component,url)=>render(h(MemoryRouter,{initialEntries:[url]},h(component)))
for(const [tab,term] of [['all','Testing a 20%'],['housing','551 Cooper'],['credit','Sarasota first'],['business','Philadelphia laundry'],['book','Commercial register']]){
 const s=page(Desk,'/portfolio?tab='+tab)
 assert.ok(s.includes(term)&&!s.includes('Heatherbrae')&&!s.includes('Rosedale St.')&&!s.includes('Infinity')&&!s.includes('NaN'),tab)
 if(tab!=='all'&&tab!=='housing')assert.ok(!s.includes('8 apartments'))
}
assert.ok(page(Diligence,'/diligence?show=archive').includes('Heatherbrae'))
assert.ok(!page(Markets,'/insights').includes('Infinity'))
console.log({units,floors,decks,commercial:commercial.length,leads:scans.length,notes:notes.length,businesses:companies.length,development:projects.length})
