import {acquisitions,reports} from './acquisitions'
import {sites,research} from './sites'
import {model,downside,sample,type Inputs} from './model'
import {annualIRR} from '../lib/cashFlow'
import {cities,states} from './markets'
export type Asset=typeof acquisitions[number]
export type Site=typeof sites[number]
export const full=(x:Asset|Site)=>x.address+', '+cities[x.market]+', '+states[x.market]+' '+x.zip
export const mapLink=(x:Asset|Site)=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(full(x))
export const keyOf=(x:Asset|Site)=>x.url.split('/')[4]
export const path=(x:Asset|Site)=>('/'+('quoted' in x?'portfolio':'development')+'/'+keyOf(x))
export function defaults(x:Asset):Inputs{
 const {price,quoted,cap,growth}=x
 const implied=Math.round(price*cap/100)
 const report=reports[x.address]
 const listed=cap?Math.min(quoted||implied,implied):quoted
 const noi=report&&!report.history?Math.min(listed,report.noi):listed
 const net=x.type==='Net lease'
 const capex=Math.round(Math.max(x.units*450,price*(net?.0015:.004),report?.history&&report.items.Lawn?3000:0))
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
 const interest=debt*.55*a.construction/100*a.build, fee=debt*.015
 const cost=direct+interest+fee, equity=cost-debt
 const dscr=service>0?(noi-reserve)/service:null
 // All equity committed up front. Interest during construction is in uses.
 const rows=Array.from({length:a.build},(_,i)=>({year:i+1,stage:'Build',income:0,reserve:0,service:0,balance:debt*(i+1)/a.build,sale:0,flow:0}))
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
 return {hard,soft,contingency,closing,direct,gross,egi,tax,insurance,management,upkeep,noi,reserve,value,byCoverage,byValue,byCost,debt,service,constraint,interest,fee,cost,equity,dscr,forward,salePrice,rows,flows,irr,extra,npv,yieldCost}
}
export function neededRent(a:Plan){
 let lo=0,hi=100000
 if(build({...a,rent:hi}).npv<0)return null
 while(hi-lo>1){const rent=Math.floor((lo+hi)/2);if(build({...a,rent}).npv>=0)hi=rent;else lo=rent}
 return hi
}
export const projects=sites.map(asset=>{const input=assumptions(asset);return{asset,input,base:build(input)}})
