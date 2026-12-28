// Bundle with esbuild for the same TypeScript resolution used by Vite.
import assert from 'node:assert/strict'
import {targets,projects,path,full,build,neededRent,bid,minimumIncome,scenario,scenarios,combine,basis,costLimit} from '../src/research/finance'
import {reports} from '../src/research/acquisitions'
import {model} from '../src/research/model'
import {research} from '../src/research/sites'
const all=[...targets,...projects]
const close=(a,b,t=.01)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b)
const npv=(flows,r)=>flows.reduce((v,f,i)=>v+f/(1+r)**i,0)
assert.equal(new Set(all.map(x=>path(x.asset))).size,70)
assert.equal(new Set(all.map(x=>full(x.asset))).size,70)
for(let i=0;i<10;i++){
 const deals=targets.filter(x=>x.asset.market===i)
 assert.equal(deals.length,5)
 assert.equal(projects.filter(x=>x.asset.market===i).length,2)
 for(const k of ['cityUrl','gcUrl','rentUrl','benchUrl'])assert.equal(new URL(research[i][k]).protocol,'https:')
}
for(const {asset,base} of all){
 assert.match(asset.zip,/^\d{5}$/)
 assert.equal(new URL(asset.url).protocol,'https:')
 assert.ok(asset.price>0)
 assert.ok(base.irr!==null)
 close(npv(base.flows,base.irr),0)
 close(npv(base.flows,.07),base.npv)
}
for(const {asset,input:a,base:b,limit,stress,passes} of targets){
 assert.equal(passes,b.irr!==null&&b.irr>=.07,asset.address)
 assert.ok(a.noi>0 && (asset.quoted===0||a.noi<=asset.quoted))
 assert.ok(stress.npv<b.npv)
 assert.ok(model({...a,price:limit}).npv>=-.01)
 assert.ok(model({...a,price:limit+1}).npv<=.01)
 const floor=minimumIncome(a)
 assert.ok(model({...a,noi:floor}).npv>=-.01 && model({...a,noi:floor-1}).npv<=.01)
 const r=a.rate/1200
 const left=b.debt*((1+r)**(a.amort*12)-(1+r)**(a.years*12))/((1+r)**(a.amort*12)-1)
 close(b.rows.at(-1).balance,left)
 close(b.rows.at(-1).sale,b.resale*(1-a.selling/100)-left)
}
for(const {input:a,base:b,rentFloor,maxHard} of projects){
 close(b.draws[0].start,b.debt*.1)
 close(b.draws.at(-1).end,b.debt)
 close(b.interest,b.debt*.55*a.construction/100*a.build)
 b.draws.forEach((d,i)=>{
  close(d.end,b.rows[i].balance)
  close(d.interest,(d.start+d.end)*a.construction/200)
  if(i)close(d.start,b.draws[i-1].end)
 })
 const ceiling=costLimit(a)
 assert.equal(ceiling,maxHard)
 assert.equal(rentFloor,neededRent(a))
 if(ceiling===null)assert.ok(build({...a,hard:0}).npv<0)
 else{
  assert.ok(build({...a,hard:ceiling}).npv>=0)
  assert.ok(build({...a,hard:ceiling+1}).npv<0)
 }
 close(b.debt+b.equity,b.hard+b.soft+b.contingency+a.price+b.closing+b.interest+b.fee)
 assert.ok(b.dscr>=1.25-1e-8)
 assert.ok(b.debt<=b.byCost&&b.debt<=b.byValue)
 assert.equal(b.rows.length,a.build+5)
 assert.equal(b.rows[a.build].stage,'Lease-up')
 const req=neededRent(a)
 assert.ok(build({...a,rent:req}).npv>=0 && build({...a,rent:req-1}).npv<0)
 close(b.rows.at(-1).sale,b.salePrice*.96-b.rows.at(-1).balance)
 assert.ok(build({...a,hard:a.hard*1.10}).npv<b.npv)
}
const a=targets[0].input
close(model({...a,rate:0,amort:5,years:5}).rows.at(-1).balance,0)
assert.equal(model({...a,ltv:0}).dscr,null)
assert.equal(bid({...a,noi:-1}),0)
console.log('Reconciled 50 acquisitions and 20 concepts across 10 cities.')
console.log('Acquisition IRR >= 7%: '+targets.filter(x=>x.passes).length+' base / '+targets.filter(x=>x.stress.irr>=.07).length+' stress')
console.log('Development NPV >= 0 at 7%: '+projects.filter(x=>x.base.npv>=0).length)

for(const address of Object.keys(reports))assert.ok(targets.some(t=>t.asset.address===address))
for(const t of targets){
 const x=t.asset
 if(x.prior)assert.ok(t.input.noi<=x.prior)
 if(basis(x)==='Cap rate estimate')close(t.input.noi,Math.round(x.cap*x.price/100))
 if(x.contingent)assert.equal(basis(x),'Proposed lease')
 if(x.proxy)assert.equal(basis(x),'Net rent proxy')
 if(x.updatedDays!==null)assert.ok(x.updatedDays>=0)
 close(t.base.equity,t.input.price-t.base.debt+t.input.rehab+t.input.price*t.input.fees/100+t.base.debt*t.input.points/100)
}
for(const [mode] of scenarios){
 const cases=targets.map(t=>scenario(t,mode))
 const joint=combine(cases)
 close(joint.npv,cases.reduce((s,t)=>s+t.base.npv,0))
 close(joint.equity,-joint.flows[0])
 if(joint.irr!==null)close(npv(joint.flows,joint.irr),0)
 cases.forEach(({base:b,input:a,limit,passes},i)=>{
  const t=targets[i]
  if(mode==='stress')b.flows.forEach((v,j)=>close(v,t.stress.flows[j]))
  if(mode==='income')close(a.noi,t.input.noi*.95)
  if(mode==='debt')close(a.rate,t.input.rate+1)
  if(mode!=='base')assert.ok(b.npv<t.base.npv)
  assert.equal(passes,b.irr!==null&&b.irr>=.07)
  assert.ok(model({...a,price:limit}).npv>=-.01)
  assert.ok(model({...a,price:limit+1}).npv<=.01)
  if(b.irr!==null)close(npv(b.flows,b.irr),0)
 })
 console.log(mode,cases.filter(c=>c.passes).length,'of',cases.length)
}
const land=combine(projects)
close(land.npv,projects.reduce((s,t)=>s+t.base.npv,0))
assert.equal(land.flows.length,Math.max(...projects.map(t=>t.base.flows.length)))
assert.deepEqual(combine([]).flows,[])
assert.equal(combine([]).irr,null)
console.log('Checked combined cash flows, 200 return scenarios and 20 hard cost thresholds.')
