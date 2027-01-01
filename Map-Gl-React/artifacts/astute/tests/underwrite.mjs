// Run with node tests/underwrite.mjs. Bundle the same TS modules as the site in memory.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
const {outputFiles}=await build({stdin:{
  contents:"export * from './underwriting';export * from './leads';export {model,sample} from './model'",
  resolveDir:fileURLToPath(new URL('../src/research/',import.meta.url)),loader:'ts'},
  write:false,platform:'node',format:'esm',bundle:true})
const {underwrite,model,sizeLoan,termsFor,original,scans,sample}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
const close=(x,y,eps=1e-5)=>assert.ok(Math.abs(x-y)<eps,x+' versus '+y)
const inputs=[...original.map(x=>x.input),...scans.map(x=>x.a)]
assert.equal(inputs.length,25)
const npv=(flows,r)=>flows.reduceRight((sum,f)=>f+sum/(1+r),0)
for(const a of inputs){
 const src={...a},s=underwrite(a)
 assert.deepEqual(src,a)
 assert.equal(s.normalized,null)
 const {loan}=s.entry
 const k=a.rate/1200
 const service=loan*12*k/(1-Math.pow(1+k,-12*a.amort))
 close(loan,Math.min(a.price*a.ltv/100,a.noi/(1.25*service/loan),a.noi/.1))
 const [base,shocked,severe]=s.cases
 close(s.weighted,.55*base.v.npv+.30*shocked.v.npv+.15*severe.v.npv)
 assert(base.v.npv>shocked.v.npv&&shocked.v.npv>severe.v.npv)
 for(const c of s.cases){
   const v=c.v
   close(v.debt,loan)
   close(v.equity+loan,a.price*(1+a.fees/100)+a.rehab+loan*a.points/100)
   close(v.rows[0].payments,service)
   close(v.dscr,c.input.noi/service)
   close(c.yield,c.input.noi/loan)
   const factor=(1+k)**(a.years*12)
   close(c.balance,loan*factor-service/12*(factor-1)/k)
   close(c.netSale,v.forward/(c.input.exit/100)*(1-a.selling/100)-c.balance)
   close(c.gap,Math.max(0,c.balance-c.refi.loan))
   close(c.total,v.flows.reduce((z,f)=>z-Math.min(0,f),0))
   close(npv(v.flows,.07),v.npv)
   if(v.irr!=null)close(npv(v.flows,v.irr),0,.02)
   for(const [rate,price] of [[.07,c.price7],[.20,c.price20]]){
     assert(price>0)
     const at=p=>npv(model({...c.input,price:p,ltv:100*sizeLoan(p,s.income,a.rate,a.amort,s.terms).loan/p}).flows,rate)
     assert(at(price)>=-.0001&&at(price+1)<.0001)
   }
 }
}
const terms=termsFor(sample)
assert.equal(sizeLoan(1e6,8e4,0,30,terms).binding,'Loan to value')
assert.equal(sizeLoan(1e6,5e4,0,30,terms).binding,'Debt yield')
assert.equal(sizeLoan(1e6,5e4,15,30,terms).binding,'Debt coverage')
const cap={...terms,commitment:1e5}
const custom=underwrite({...sample,rate:0},cap,{reported:84000,remove:6000,restore:1000,forwardChange:-5500})
assert.equal(custom.entry.binding,'Lender limit')
close(custom.income,79000)
close(custom.cases[0].input.noi,73500)
close(custom.cases[0].balance,1e5*(1-5/30))
const noDebt=underwrite(sample,{...terms,commitment:0})
assert.equal(noDebt.entry.loan,0)
assert.equal(noDebt.cases[0].lowCover,null)
const loss=underwrite({...sample,noi:-1000,growth:-5})
assert.equal(loss.entry.loan,0)
assert.equal(loss.cases[0].price7,null)
assert(loss.cases[2].calls>loss.cases[1].calls)
assert.throws(()=>underwrite(sample,{...terms,downsideWeight:90}))
assert.throws(()=>underwrite(sample,{...terms,cover:0}))
console.log('Validated',inputs.length,'property screens, 75 outcomes, 150 price thresholds and alternate credit terms.')
