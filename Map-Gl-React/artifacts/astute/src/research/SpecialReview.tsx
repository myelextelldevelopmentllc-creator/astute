import {useState} from 'react'
import {annualIRR} from '../lib/cashFlow'
import {pct,usd} from './markets'
import type {companies,notes} from './special'

type Company=typeof companies[number]
type Note=typeof notes[number]
type Cost={salary:number; unsupported:number; bookRent:number; marketRent:number; missing:number;
  reserve:number; funding:number; liabilities:number; cap:number; multiple:number}
type Recovery={price:number|null; fees:number; feeIncome:number; collateral:number; haircut:number; selling:number;
  liens:number; senior:number; accrual:number; enforcement:number; paid:number; delay:number}
const pv=(cash:number[],rate:number,periods=1)=>cash.reduce((s,c,i)=>s+c/(1+rate)**((i+1)/periods),0)
const ceiling=(n:number)=>n>=1?Math.floor(n):null
const limit=(n:number|null)=>n===null?'No positive price':usd(n)
const valid=(n:number)=>Number.isFinite(n)&&n>=0
const hold='Private scenario · On hold · No verified return or investment recommendation'
const money=1e11

// An assumed arm’s-length net lease converts owner-operated earnings to two cash streams.
// Rent deducted from the operating company is paid to the property company exactly once.
export function splitCompany(x:Company,t:Cost,stress=false){
 if(!Object.values(t).every(valid)||t.cap<=0||t.cap>100)throw Error('Check company inputs')
 const beforeRent=x.sde*(stress?.85:1)-t.salary-t.unsupported-t.missing+t.bookRent
 const residual=beforeRent-t.marketRent
 const property=t.marketRent/((t.cap+(stress?1.5:0))/100)
 const operation=Math.max(0,residual)*Math.max(0,t.multiple-(stress?1:0))
 const annual=residual+t.marketRent-t.reserve
 const upfront=t.funding+t.liabilities
 const equity=x.price*1.02+upfront
 const terminal=.96*(property+operation)
 const cash=[annual,annual,annual,annual,annual+terminal]
 const price=(rate:number)=>ceiling((pv(cash,rate)-upfront)/1.02)
 return {beforeRent,residual,property,operation,annual,equity,terminal,cash,irr:annualIRR([-equity,...cash]),
   price7:price(.07),price20:price(.20),npv:pv(cash,.07)-equity}
}

// Paid coupons precede default. Sale expenses and superior claims are paid before this note.
// Any deficiency is written off and excess collateral accrues to other claimants.
export function recoverNote(x:Note,t:Recovery,stress=false){
 if(!Object.entries(t).every(([key,n])=>n===null?key==='price':valid(n))
    ||!Number.isInteger(t.delay)||!Number.isInteger(t.paid)||t.paid>x.months||t.paid<0||t.delay<1||t.delay>120
    ||t.haircut>100||t.selling>100||(t.price!==null&&t.price+t.fees<=t.feeIncome))throw Error('Check note inputs')
 const delay=t.delay+(stress?12:0)
 const haircut=Math.min(100,t.haircut+(stress?15:0))
 const gross=t.collateral*(1-haircut/100)
 const saleCosts=gross*t.selling/100
 const net=Math.max(0,gross-saleCosts-t.enforcement-t.liens)
 const seniorDue=t.senior*(1+t.accrual/100*delay/12)
 const seniorPaid=Math.min(seniorDue,net)
 const principal=Math.min(x.balance,Math.max(0,net-seniorPaid))
 const cash=Array.from({length:t.paid+delay},(_,i)=>i<t.paid?x.balance*x.rate/12:0)
 cash[cash.length-1]+=principal
 const outlay=t.price===null?null:t.price+t.fees-t.feeIncome
 const monthly=outlay===null?null:annualIRR([-outlay,...cash])
 const target=(r:number)=>ceiling(pv(cash,r,12)-t.fees+t.feeIncome)
 return {delay,haircut,gross,saleCosts,net,seniorDue,seniorPaid,principal,cash,outlay,
  loss:x.balance-principal,irr:monthly===null?null:Math.expm1(Math.log1p(monthly)*12),
  npv:outlay===null?null:pv(cash,.07,12)-outlay,price7:target(.07),price20:target(.20)}
}

type Field<T>=[keyof T & string,string,number?,number?,number?,boolean?]
function useInputs<T extends object>(fields:Field<T>[]){
 const [values,set]=useState<Record<string,string>>({})
 const data:Record<string,number|null>={}
 let ready=true
 const controls=fields.map(([key,label,initial,min=0,max=money,integer=false])=>{
  const value=values[key]??(initial===undefined?'':String(initial))
  const empty=value.trim()===''
  const ok=empty?key==='price':valid(+value)&&+value>=min&&+value<=max&&(!integer||Number.isInteger(+value))
  if(!ok)ready=false
  data[key]=empty?null:+value
  return <label key={key}>{label}<input value={value} placeholder={key==='price'?'Optional':'Enter amount'} min={min} max={max} step={integer?1:'any'} type="number" autoComplete="off" aria-invalid={!empty&&!ok} onChange={e=>set({...values,[key]:e.target.value})}/></label>
 })
 const form=<><div className="row"><span className="hold">{hold}</span><button type="button" onClick={()=>set({})}>Reset inputs</button></div>
 <div className="fields budget">{controls}</div>
 {!ready&&<p role="status">Complete all required fields within the indicated limits. Enter zero only when supported.</p>}</>
 return {form,t:ready?data as T:null}
}

function Matrix({columns,rows}:{columns:[string,string];rows:[string,string,string][]}){
 return <div className="scroll" tabIndex={0} role="region" aria-label="Projected results"><table>
 <thead><tr><th>Modeled · USD</th><th>{columns[0]}</th><th>{columns[1]}</th></tr></thead>
 <tbody>{rows.map(([label,l,r])=><tr key={label}><th scope="row">{label}</th><td>{l}</td><td>{r}</td></tr>)}</tbody></table></div>
}

export function CompanyReview({x}:{x:Company}){
 const {form,t}=useInputs<Cost>([
  ['salary','Replacement labor / yr ($)'],['unsupported','Unsupported add-backs / yr ($)'],
  ['missing','Other missing costs / yr ($)'],['bookRent','Rent deducted in seller earnings / yr ($)'],
  ['marketRent','Market net rent / yr ($)'],['reserve','Recurring capital reserve / yr ($)'],
  ['funding','Extra working capital and upgrades ($)'],['liabilities','Liabilities settled at closing ($)'],
  ['cap','Property cap rate (%)',undefined,.1,100],['multiple','Business earnings multiple (×)',undefined,0,100]
 ])
 const b=t&&splitCompany(x,t),d=t&&splitCompany(x,t,true)
 return <details className="compare"><summary>Separate property value from business earnings</summary>
 <p>Start with {usd(x.sde)} of seller earnings. Restore only rent already deducted, then charge market net rent to the business and credit it once to the property. Include all tenant operating costs. Enter only working capital above the amount included in the sale.</p>
 {form}
 {b&&d&&<><Matrix columns={['Base','Downside']} rows={[
  ['Earnings before rent',usd(b.beforeRent),usd(d.beforeRent)],
  ['Business earnings after rent',usd(b.residual),usd(d.residual)],
  ['Property value',usd(b.property),usd(d.property)],
  ['Business value',usd(b.operation),usd(d.operation)],
  ['Annual cash after reserves',usd(b.annual),usd(d.annual)],
  ['Initial equity',usd(b.equity),usd(d.equity)],
  ['Net exit proceeds',usd(b.terminal),usd(d.terminal)],
  ['Five-year IRR',pct(b.irr),pct(d.irr)],
  ['NPV at 7%',usd(b.npv),usd(d.npv)],
  ['Package price at 7%',limit(b.price7),limit(d.price7)],
  ['Package price at 20%',limit(b.price20),limit(d.price20)]
 ]}/>
 {Math.min(b.residual,d.residual)<=0&&<p className="hold">At least one case cannot sustain the assumed rent with positive business earnings. Its business value is zero in this model. Check replacement tenancy, downtime and closure liabilities before using the property value.</p>}</>}
 <p>Independent, all-cash test. Five years of flat cash flows, 2% purchase costs and 4% costs on the combined exit. The business multiple applies only to positive earnings after rent. The property value assumes a tenant pays the tested net rent. Working capital is tied up throughout.</p>
 <small>Downside reduces seller earnings by 15%, adds 1.5 percentage points to the property cap rate and cuts the multiple by 1×, floored at zero. Verify payroll, add-backs, comparable net leases, title, liabilities and market multiples. Entries stay in this panel.</small>
 </details>
}

export function NoteReview({x}:{x:Note}){
 const junior=x.name==='Multifamily third mortgage'
 const {form,t}=useInputs<Recovery>([
  ['price','Funding price ($, optional)',x.price??undefined,.01],
  ['fees','Buyer costs at closing ($)',0],['feeIncome','Borrower fees retained at closing ($)',0],
  ['collateral','Collateral value ($)',junior?4000000:undefined,.01],
  ['haircut','Value haircut (%)',20,0,100],['selling','Selling costs (%)',5,0,100],
  ['enforcement','Court and enforcement costs ($)'],['liens','Priority taxes and other claims ($)'],
  ['senior','Senior payoff at default ($)',junior?1150000:0],['accrual','Senior accrual / yr (%)',junior?undefined:0,0,100],
  ['paid','Coupons paid before default',12,0,x.months,true],['delay','Months to recover after default',12,1,120,true]
 ])
 const invalid=t&&t.price!==null&&t.price+t.fees<=t.feeIncome
 const b=t&&!invalid?recoverNote(x,t):null,d=t&&!invalid?recoverNote(x,t,true):null
 return <details className="compare"><summary>Test lien priority and delayed recovery</summary>
 <p>Trace a simulated default through the collateral sale. {junior?'The starting $4 million appraisal dates to September 2025. The $1.15 million senior balance is approximate.':'The first lien is a seller claim. Check for prior claims before keeping senior debt at zero.'} Enter only documented borrower fees payable to this investor at closing.</p>
 {form}
 {invalid&&<p role="alert">Funding plus costs must exceed retained fees.</p>}
 {b&&d&&<><Matrix columns={['Workout','Longer delay']} rows={[
  ['Recovery month',String(b.cash.length),String(d.cash.length)],
  ['Gross sale after haircut',usd(b.gross),usd(d.gross)],
  ['Selling costs',usd(b.saleCosts),usd(d.saleCosts)],
  ['After costs and priority claims',usd(b.net),usd(d.net)],
  ['Senior amount due',usd(b.seniorDue),usd(d.seniorDue)],
  ['Senior proceeds',usd(b.seniorPaid),usd(d.seniorPaid)],
  ['This note’s recovery',usd(b.principal),usd(d.principal)],
  ['Principal loss',usd(b.loss),usd(d.loss)],
  ['Recovery rate',pct(b.principal/x.balance),pct(d.principal/x.balance)],
  ['Annualized IRR',pct(b.irr),pct(d.irr)],
  ['NPV at 7%',b.npv===null?'N/A':usd(b.npv),d.npv===null?'N/A':usd(d.npv)],
  ['Funding price at 7%',limit(b.price7),limit(d.price7)],
  ['Funding price at 20%',limit(b.price20),limit(d.price20)]
 ]}/><p>{b.outlay===null?'Enter a funding price for IRR and NPV.':'Net cash advanced '+usd(b.outlay)+'.'} Coupons stop at default. The note receives at most principal after selling costs, enforcement, priority claims and senior debt with simple interest during the delay.</p></>}
 <small>Independent scenario. Longer delay adds 12 months and 15 percentage points to the haircut, capped at 100%. Monthly interest only, no default interest, servicing charges or guarantor recovery. Verify title, priority, payoff letters, collateral, costs and remedies with counsel. Prices are pre-tax NPV thresholds. Entries stay in this panel.</small>
 </details>
}
