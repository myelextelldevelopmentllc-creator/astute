// Run node tests/specialreview.mjs to test the two standalone review panels.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
const entry=`
  import {renderToStaticMarkup} from 'react-dom/server'
  import {CompanyReview,NoteReview} from './SpecialReview'
  export * from './special'
  export * from './SpecialReview'
  export const html=x=>renderToStaticMarkup('sde' in x?<CompanyReview x={x}/>:<NoteReview x={x}/>)
`
const {outputFiles}=await build({stdin:{contents:entry,resolveDir:fileURLToPath(new URL('../src/research/',import.meta.url)),loader:'tsx'},
  banner:{js:'import {createRequire} from "node:module";const require=createRequire('+JSON.stringify(import.meta.url)+');'},
  write:false,jsx:'automatic',platform:'node',bundle:true,format:'esm',define:{'process.env.NODE_ENV':'"production"'}})
const {companies,notes,splitCompany,recoverNote,html}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
const approx=(a,b,tol=.001)=>assert(Math.abs(a-b)<tol,a+' vs '+b)
const pv=(cash,r)=>cash.reduceRight((sum,f)=>(sum+f)/(1+r),0)
const terms={salary:50000,unsupported:4000,bookRent:20000,marketRent:45000,missing:5500,reserve:8500,funding:15000,liabilities:7000,cap:6,multiple:3}
assert.equal(companies.length,3)
assert.equal(notes.length,2)
for(const x of [...companies,...notes]){
 const markup=html(x)
 assert.match(markup,/On hold/)
 assert.match(markup,/autoComplete="off"/i)
 assert.doesNotMatch(markup,/NaN|Infinity/)
}
for(const x of companies){
 const initial=JSON.stringify(x)
 const b=splitCompany(x,terms),d=splitCompany(x,terms,true)
 approx(b.annual,x.sde+20000-50000-4000-5500-8500)
 approx(b.property,750000)
 approx(b.operation,3*(x.sde-50000-4000+20000-45000-5500))
 approx(b.annual,splitCompany(x,{...terms,marketRent:66000}).annual)
 approx(b.terminal,(b.operation+b.property)*.96)
 approx(b.equity,x.price*1.02+22000)
 assert(b.annual>d.annual&&b.terminal>d.terminal&&b.npv>d.npv)
 for(const c of [b,d]){
   approx(pv(c.cash,c.irr),c.equity)
   for(const [rate,price] of [[.07,c.price7],[.2,c.price20]]){
     const surplus=pv(c.cash,rate)-22000-1.02*price
     assert(surplus>=-.0001&&surplus<1.02)
   }
 }
 assert.equal(splitCompany(x,{...terms,marketRent:x.sde*2}).operation,0)
 assert.throws(()=>splitCompany(x,{...terms,cap:0}))
 assert.equal(JSON.stringify(x),initial)
}
const stress={price:410000,fees:5000,feeIncome:2000,collateral:2000000,haircut:20,
 selling:5,liens:20000,senior:1100000,accrual:5,enforcement:20000,paid:6,delay:12}
for(const x of notes){
 const a=recoverNote(x,stress),d=recoverNote(x,stress,true)
 approx(a.principal,1600000-80000-20000-20000-1155000)
 approx(a.outlay,413000)
 assert.equal(a.cash.length,18)
 assert.equal(d.cash.length,30)
 approx(d.principal,0)
 approx(a.cash[0],x.balance*x.rate/12)
 approx(a.cash[6],0)
 approx(a.cash.at(-1),a.principal)
 for(const z of [a,d]){
   approx(pv(z.cash,(1+z.irr)**(1/12)-1),z.outlay)
   for(const [rate,price] of [[.07,z.price7],[.2,z.price20]]){
     const gap=pv(z.cash,(1+rate)**(1/12)-1)-price-3000
     assert(gap>=-.0001&&gap<1)
   }
 }
 const noPrice=recoverNote(x,{...stress,price:null})
 assert.equal(noPrice.irr,null)
 assert.equal(noPrice.npv,null)
 assert.equal(noPrice.price20,a.price20)
 const wipe=recoverNote(x,{...stress,paid:0,haircut:100})
 assert.equal(wipe.principal,0)
 assert.equal(wipe.irr,null)
 assert.equal(wipe.price7,null)
 approx(recoverNote(x,{...stress,collateral:10000000}).principal,x.balance)
 assert.throws(()=>recoverNote(x,{...stress,paid:x.months+1}))
 assert.throws(()=>recoverNote(x,{...stress,delay:0}))
 assert.throws(()=>recoverNote(x,{...stress,feeIncome:415000}))
}
console.log('Verified all five panels, company valuations, recovery priority, cash timing and 7% / 20% prices.')
