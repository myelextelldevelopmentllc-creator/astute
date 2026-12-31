import {annualIRR} from '../lib/cashFlow'
export const sample={price:1000000,noi:70000,capex:5000,rehab:15000,ltv:55,rate:6.75,growth:1.5,exit:7.5,fees:2,selling:4,points:1,amort:30,years:5}
export type Inputs=typeof sample
export function model(a:Inputs){
 const debt=a.price*a.ltv/100, r=a.rate/1200,n=a.amort*12
 const service=r?debt*r/(-Math.expm1(-n*Math.log1p(r))):debt/n
 const equity=a.price*(1+a.fees/100)+a.rehab-debt*(1-a.points/100)
 const forward=a.noi*(1+a.growth/100)**a.years
 const resale=Math.max(0,forward)/(a.exit/100)
 let balance=debt
 const rows=Array.from({length:a.years},(_,i)=>{
  const noi=a.noi*(1+a.growth/100)**i,reserve=a.capex*1.03**i
  let payments=0
  for(let m=0;m<12;m++){
   const due=balance*(1+r),pay=Math.min(service,due)
   payments+=pay;balance=due-pay
  }
  const sale=i===a.years-1?resale*(1-a.selling/100)-balance:0
  return {year:i+1,noi,reserve,payments,balance,sale,flow:noi-reserve-payments+sale}
 })
 const flows=[-equity,...rows.map(y=>y.flow)]
 const irr=annualIRR(flows),npv=flows.reduce((s,x,i)=>s+x/1.07**i,0)
 const dscr=rows[0].payments?a.noi/rows[0].payments:null
 const multiple=flows.reduce((s,v)=>s+Math.max(0,v),0)/-flows.reduce((s,v)=>s+Math.min(0,v),0)
 return {flows,rows,irr,dscr,equity,npv,resale,forward,debt,multiple}
}
export function stressed(a:Inputs){
 // An operating loss must not shrink under stress, nor should a declining property improve.
 return {...a,noi:a.noi-Math.abs(a.noi)*.1,exit:a.exit+1,growth:a.noi>0?Math.min(0,a.growth):Math.max(0,a.growth)}
}
export function downside(a:Inputs){return model(stressed(a))}
