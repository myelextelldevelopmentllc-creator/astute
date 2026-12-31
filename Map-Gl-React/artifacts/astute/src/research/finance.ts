import {acquisitions,reports} from './acquisitions'
import {sites,research} from './sites'
import {model,downside,stressed,sample,type Inputs} from './model'
import {annualIRR} from '../lib/cashFlow'
import {cities,states} from './markets'
export type Asset=typeof acquisitions[number]
export type Site=typeof sites[number]
export const full=(x:Asset|Site)=>x.address+', '+cities[x.market]+', '+states[x.market]+' '+x.zip
export const mapLink=(x:Asset|Site)=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(full(x))
export const keyOf=(x:Asset|Site)=>x.url.startsWith('https://www.har.com/')?'har-'+x.url.split('/').pop():x.url.split('/')[4]
export const path=(x:Asset|Site)=>('/'+('quoted' in x?'portfolio':'development')+'/'+keyOf(x))
export function defaults(x:Asset):Inputs{
 const {price,quoted,cap,growth}=x
 const implied=Math.round(price*cap/100)
 const report=reports[x.address]
 const listed=cap?Math.min(quoted||implied,implied,x.prior??Infinity):quoted
 const noi=report&&!report.history?Math.min(listed,report.noi):listed
 const net=x.type==='Net lease'
 const capex=Math.round(Math.max(x.units*450,price*(net?.0015:.004),report?.annualReserve??0))
 const rehab=Math.round(price*(net?.005:.01))
 return {...sample,price,noi,growth,capex,rehab,exit:100*noi/price}
}
export function bid(a:Inputs) {
 // Keep the forward sale, operations, and dollar reserves unchanged as price changes.
 const low=model({...a,price:0}).npv, slope=low-model({...a,price:1000000}).npv
 return slope>0?Math.floor(Math.max(0,low*1000000/slope)):0
}
export function minimumIncome(a:Inputs){
 const zero=model({...a,noi:0}).npv
 const step=model({...a,noi:100000}).npv-zero
 return Math.ceil(Math.max(0,-zero*100000/step))
}
export function basis(x:Asset){
 if(x.address==='2144 W Heatherbrae Dr')return 'Pro forma only'
 const a=defaults(x),report=reports[x.address]
 if(report&&!report.history&&a.noi===report.noi&&a.noi!==x.quoted)return 'Expense source'
 if(x.prior===a.noi)return 'Earlier NOI'
 if(!x.quoted||a.noi<x.quoted)return 'Cap rate estimate'
 return x.contingent?'Proposed lease':x.proxy?'Net rent proxy':'Marketing NOI'
}
export const targets=acquisitions.map(asset=>{
 const input=defaults(asset),base=model(input),stress=downside(input)
 return {asset,input,base,stress,limit:bid(input),passes:base.irr!==null&&base.irr>=.07}
})
export function assumptions(x:Site){
 return {price:x.price,units:x.units,area:x.area,hard:x.hard,soft:20,cont:10,build:x.units>60||x.market===0?3:2,
  rent:research[x.market].rent,vacancy:7,tax:[17,12,15,19,9,12,19,12,19,19][x.market],
  insurance:5,manage:5,maint:12,reserve:450,ltc:60,construction:8.5,permanent:6.75,exit:x.exit,growth:2}
}
export type Plan=ReturnType<typeof assumptions>
export function build(a:Plan){
 const hard=a.hard*a.area, soft=hard*a.soft/100, contingency=hard*a.cont/100
 const closing=a.price*.02, direct=a.price+closing+hard+soft+contingency
 const gross=a.units*a.rent*12, egi=gross*(1-a.vacancy/100)
 const tax=egi*a.tax/100, insurance=egi*a.insurance/100, management=egi*a.manage/100, upkeep=egi*a.maint/100
 const noi=egi-tax-insurance-management-upkeep, reserve=a.reserve*a.units
 const value=noi/(a.exit/100), r=a.permanent/1200
 const factor=r?12*r/(-Math.expm1(-360*Math.log1p(r))):1/30
 const byCoverage=Math.max(0,(noi-reserve)/(factor*1.25)),byCost=direct*a.ltc/100,byValue=.65*value
 const debt=Math.min(byCost,byValue,byCoverage),service=debt*factor
 const constraint=debt===byCoverage?'Debt coverage':debt===byValue?'Completed value':'Loan to cost'
 // Draw 10% at closing and the remaining 90% evenly over the build period.
 const draws=Array.from({length:a.build},(_,i)=>{
  const start=debt*(.1+.9*i/a.build),end=debt*(.1+.9*(i+1)/a.build)
  return {year:i+1,start,end,interest:(start+end)/2*a.construction/100}
 })
 const interest=draws.reduce((s,row)=>s+row.interest,0), fee=debt*.015
 const cost=direct+interest+fee, equity=cost-debt
 const dscr=service>0?(noi-reserve)/service:null
 // All equity committed up front. Interest during construction is in uses.
 const rows=Array.from({length:a.build},(_,i)=>({year:i+1,stage:'Build',income:0,reserve:0,service:0,balance:draws[i].end,sale:0,flow:0}))
 let balance=debt
 const forward=noi*(1+a.growth/100)**4
 const salePrice=forward/(a.exit/100)
 for(let j=0;j<5;j++){
  const income=j?noi*(1+a.growth/100)**(j-1):.6*egi-(tax+insurance+management+upkeep)
  for(let m=0;m<12;m++) balance=Math.max(0,balance*(1+r)-service/12)
  const sale=j===4?salePrice*.96-balance:0
  const allowance=reserve*1.03**Math.max(0,j-1)
  rows.push({year:a.build+j+1,stage:j===0?'Lease-up':j===4?'Sale':'Operating',income,reserve:allowance,service,balance,sale,flow:income-allowance-service+sale})
 }
 const flows=[-equity,...rows.map(y=>y.flow)], irr=annualIRR(flows)
 const extra=-rows.reduce((sum,y)=>sum+Math.min(0,y.flow),0)
 const npv=flows.reduce((sum,v,i)=>sum+v/1.07**i,0)
 const yieldCost=noi/cost
 return {draws,hard,soft,contingency,closing,direct,gross,egi,tax,insurance,management,upkeep,noi,reserve,value,byCoverage,byValue,byCost,debt,service,constraint,interest,fee,cost,equity,dscr,forward,salePrice,rows,flows,irr,extra,npv,yieldCost}
}
export function neededRent(a:Plan){
 let lo=0,hi=100000
 if(build({...a,rent:hi}).npv<0)return null
 while(hi-lo>1){const rent=Math.floor((lo+hi)/2);if(build({...a,rent}).npv>=0)hi=rent;else lo=rent}
 return hi
}
export const projects=sites.map(asset=>{const input=assumptions(asset);return{asset,input,base:build(input),rentFloor:neededRent(input),maxHard:costLimit(input)}})

export function costLimit(a:Plan) {
 // Max whole dollars per gross sf for a nonnegative NPV. Re-size debt on each pass.
 let low=0,high=100000
 if(build({...a,hard:0}).npv<0)return null
 while(high-low>1){
  const hard=Math.floor((low+high)/2)
  if(build({...a,hard}).npv<0)high=hard
  else low=hard
 }
 return low
}
export const scenarios=[
 ['base','Base','Marketing figures with assumed financing, reserves and growth. The downside result stays visible for comparison.'],
 ['income','Lower income','Cut first-year NOI by 5%. Keep the same growth rate and exit cap.'],
 ['debt','Higher rates','Raise the fixed loan rate by one percentage point.'],
 ['stress','Downside','Cut NOI by 10%, hold it flat and raise the exit cap by one point.']
]
export function shifted(a:Inputs,mode:string):Inputs {
 if(mode==='income')return {...a,noi:a.noi-Math.abs(a.noi)*.05}
 if(mode==='debt')return {...a,rate:a.rate+1}
 if(mode==='stress')return stressed(a)
 return a
}
export function scenario(t:typeof targets[number],mode:string){
 const input=shifted(t.input,mode)
 if(input===t.input)return t
 const base=model(input)
 return {...t,input,base,passes:base.irr!==null&&base.irr>=.07,limit:bid(input)}
}
export function combine(entries:{base:{flows:number[];equity:number;debt:number}}[]){
 const length=Math.max(0,...entries.map(x=>x.base.flows.length))
 const flows=Array.from({length},(_,i)=>entries.reduce((sum,x)=>sum+(x.base.flows[i]??0),0))
 return {flows,irr:annualIRR(flows),equity:entries.reduce((s,x)=>s+x.base.equity,0),debt:entries.reduce((s,x)=>s+x.base.debt,0),npv:flows.reduce((sum,f,i)=>sum+f/1.07**i,0)}
}
