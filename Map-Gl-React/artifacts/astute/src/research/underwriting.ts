import {model,stressed,type Inputs} from './model'

export type Terms={
  ltv:number; cover:number; yieldFloor:number; commitment:number|null
  refiLtv:number; refiRate:number; downsideWeight:number; severeWeight:number
}
export type Bridge={reported:number; remove:number; restore:number; forwardChange:number}
export function termsFor(a:Inputs):Terms{
  return {ltv:a.ltv,cover:1.25,yieldFloor:10,commitment:null,
    refiLtv:Math.min(a.ltv,60),refiRate:a.rate+1,downsideWeight:30,severeWeight:15}
}
export function sizeLoan(value:number,noi:number,rate:number,amort:number,t:Terms){
  const monthly=rate/1200
  const constant=monthly===0?1/amort:12*monthly/(-Math.expm1(-12*amort*Math.log1p(monthly)))
  const cash=Math.max(0,noi)
  const limits=[
    {label:'Loan to value',amount:Math.max(value,0)*t.ltv/100},
    {label:'Debt coverage',amount:cash/(t.cover*constant)},
    {label:'Debt yield',amount:cash*100/t.yieldFloor},
    {label:'Lender limit',amount:t.commitment}
  ]
  const loan=Math.min(...limits.map(x=>x.amount??Infinity))
  const binding=limits.filter(x=>x.amount!==null&&Math.abs(x.amount-loan)<.005).map(x=>x.label).join(' + ')
  return {loan,binding,limits,constant}
}

const pv=(flows:number[],r:number)=>flows.reduce((v,f,i)=>v+f/(1+r)**i,0)

// Operating amounts, exit yield, financing terms and fixed dollar allowances stay put.
// Re-size a single acquisition loan at each trial price, then shock the asset after closing.
export function priceTest(a:Inputs,income:number,t:Terms,hurdle:number){
  const result=model({...a,ltv:0})
  const asset=pv(result.flows,hurdle)+a.price*(1+a.fees/100)
  if(asset<=0)return null
  // Net PV of each dollar borrowed, after points, service and principal payoff.
  const unit=model({...a,price:1,ltv:100})
  const credit=1-a.points/100-unit.rows.reduce((s,x)=>s+x.payments/(1+hurdle)**x.year,0)
    -unit.rows[unit.rows.length-1].balance/(1+hurdle)**a.years
  const value=(price:number)=>asset-price*(1+a.fees/100)+credit*sizeLoan(price,income,a.rate,a.amort,t).loan
  let lo=0,hi=Math.ceil(Math.max(a.price,asset))
  while(value(hi)>=0&&hi<Number.MAX_SAFE_INTEGER/2)hi*=2
  if(value(hi)>=0)return null
  while(hi-lo>1){
    const mid=Math.floor(lo+(hi-lo)/2)
    if(value(mid)>=0)lo=mid
    else hi=mid
  }
  return lo||null
}

export function underwrite(a:Inputs,t=termsFor(a),bridge:Bridge|null=null){
  if(![a.price,a.amort,a.years,a.exit,t.cover,t.yieldFloor].every(x=>Number.isFinite(x)&&x>0)
    ||![t.refiLtv,t.ltv].every(x=>x>=0&&x<=95)
    ||![a.rate,t.refiRate,t.downsideWeight,t.severeWeight,t.commitment??0].every(x=>Number.isFinite(x)&&x>=0)
    ||t.downsideWeight+t.severeWeight>100||!Number.isInteger(a.years)
    ||(bridge&&!Object.values(bridge).every(Number.isFinite)))throw Error('Invalid underwriting assumptions')
  const normalized=bridge?bridge.reported-bridge.remove+bridge.restore:null
  const income=normalized??a.noi
  const entry=sizeLoan(a.price,income,a.rate,a.amort,t)
  const base={...a,ltv:100*entry.loan/a.price,noi:income+(bridge?.forwardChange??0)}
  const stress=stressed(base)
  const severe={...base,noi:base.noi-.25*Math.abs(base.noi),capex:base.capex*1.25,
    exit:base.exit+2,growth:base.noi>0?Math.min(-2,base.growth):Math.max(2,base.growth)}
  const weights=[100-t.downsideWeight-t.severeWeight,t.downsideWeight,t.severeWeight]
  const cases=[base,stress,severe].map((input,i)=>{
    const v=model(input)
    const last=v.rows[v.rows.length-1]
    // Refinancing and selling are mutually exclusive exit paths. The new loan uses
    // forward NOI, a fresh amortization schedule and no assumed takeout commitment.
    const refiRate=t.refiRate+i
    const refi=sizeLoan(v.resale,v.forward,refiRate,a.amort,{...t,ltv:t.refiLtv,commitment:null})
    const calls=v.rows.reduce((s,r)=>s+Math.max(0,-r.flow),0)
    const coverages=v.rows.filter(r=>r.payments>.005).map(r=>r.noi/r.payments)
    return {label:['Base','Downside','Severe'][i],weight:weights[i],input,v,
      unlevered:model({...input,ltv:0}).irr,
      yield:v.debt>0?input.noi/v.debt:null,
      lowCover:coverages.length?Math.min(...coverages):null,
      balance:last.balance,netSale:last.sale,refi,refiRate,gap:Math.max(0,last.balance-refi.loan),
      calls,total:v.equity+calls,price7:priceTest(input,income,t,.07),price20:priceTest(input,income,t,.20)}
  })
  return {entry,income,normalized,bridge,terms:t,source:a,cases,
    weighted:cases.reduce((s,c)=>s+c.v.npv*c.weight/100,0)}
}
export type Study=ReturnType<typeof underwrite>
