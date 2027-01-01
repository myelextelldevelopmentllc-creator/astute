import {useState} from 'react'
import {Download,RotateCcw} from 'lucide-react'
import {pct,usd} from './markets'
import type {Inputs} from './model'
import {termsFor,underwrite,type Bridge,type Terms,type Study} from './underwriting'
import './underwriting.css'

type Props={a:Inputs;name:string;url:string;note:string}
type Case=Study['cases'][number]
type Line=[string,(c:Case)=>string]
const ratio=(n:number|null)=>n===null?'N/A':n.toFixed(2)+'×'
const price=(n:number|null)=>n===null?'No positive price':usd(n)
const rows:Line[]=[
 ['Year 1 NOI',c=>usd(c.input.noi)],['Annual NOI growth',c=>pct(c.input.growth/100)],
 ['Year 1 DSCR',c=>ratio(c.v.dscr)],['Lowest annual DSCR',c=>ratio(c.lowCover)],
 ['Year 1 debt yield',c=>pct(c.yield)],['Unlevered IRR',c=>pct(c.unlevered)],
 ['Equity IRR',c=>pct(c.v.irr)],['Equity multiple',c=>ratio(c.v.multiple)],
 ['NPV at 7%',c=>usd(c.v.npv)],['Additional equity calls',c=>usd(c.calls)],
 ['Total cash contributed',c=>usd(c.total)],['Price at 7%',c=>price(c.price7)],['Price at 20%',c=>price(c.price20)],
 ['Exit cap rate',c=>pct(c.input.exit/100)],['Forward NOI at exit',c=>usd(c.v.forward)],
 ['Gross sale',c=>usd(c.v.resale)],['Loan payoff',c=>usd(c.balance)],['Net sale to equity',c=>usd(c.netSale)],
 ['Refinance rate',c=>pct(c.refiRate/100)],['Refinance proceeds',c=>usd(c.refi.loan)],
 ['Refinance gap',c=>usd(c.gap)],['Refinance constraint',c=>c.refi.binding]
]
const rounded=(n:number)=>Number(n.toFixed(3))
const notVerified='On hold · No verified performance or investment recommendation'
const rules=[
 'Debt is sized on the lower of the price-based LTV cap, coverage, debt yield and any entered lender limit. Price substitutes for an appraisal. No lender approval is assumed.',
 'The loan stays fixed after closing. Downside reduces first-year NOI by 10%, caps growth at zero and adds 1 point to the exit cap and refinance rate. Severe reduces NOI by 25%, assumes at least 2% annual deterioration, raises reserves by 25% and adds 2 points to both rates. Existing losses deepen.',
 'Price tests re-size the acquisition loan at each price, keeping exit yields, operating assumptions and dollar allowances fixed. Each shows the highest whole-dollar price with nonnegative equity NPV at that discount rate. A missing IRR indicates no conventional result.',
 'Cash calls cover negative annual flows after sale proceeds, excluding the initial contribution. Refinance is a separate maturity test using next-year NOI and the same exit value. It uses fresh amortization, the same coverage and yield floors, and no new loan fees or commitment cap. Any gap requires new capital if the asset is retained.'
]
function termsText(s:Study){
 const a=s.source,t=s.terms
 return [a.years+' years · '+pct(a.rate/100)+' fixed · '+a.amort+' years amortization · monthly payments',
  pct(a.fees/100)+' closing costs · '+pct(a.points/100)+' loan fee · '+pct(a.selling/100)+' selling costs',
  usd(a.rehab)+' upfront work · '+usd(a.capex)+' first-year reserve increasing 3% each year',
  pct(t.ltv/100)+' maximum LTV · '+ratio(t.cover)+' minimum DSCR · '+pct(t.yieldFloor/100)+' minimum debt yield · '+pct(t.refiLtv/100)+' refinance LTV ceiling']
}
function memo({a,url,name,note}:Props,s:Study){
 const escape=(v:string)=>v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const table=(data:string[][])=>'<table>'+data.map((r,i)=>'<tr>'+r.map(x=>i?'<td>'+escape(x)+'</td>':'<th>'+escape(x)+'</th>').join('')+'</tr>').join('')+'</table>'
 const para=(x:string)=>'<p>'+escape(x)+'</p>'
 const b=s.bridge
 const content='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(name)+' · Astute</title><style>body{font:15px/1.5 system-ui;color:#39202a;max-width:980px;margin:4% auto;padding:0 4%;overflow-wrap:anywhere}h1,h2{font-family:Georgia,serif;font-weight:400}table{width:100%;font:13px system-ui;border-collapse:collapse;font-variant-numeric:tabular-nums}th,td{text-align:right;padding:8px;border-bottom:1px solid #ddd}th:first-child,td:first-child{text-align:left}th{background:#eee9df}h2{break-after:avoid}tr{break-inside:avoid}a{color:#256353}@media print{body{font-size:11px}table{font-size:10px}td,th{padding:4px}}</style>'
 +'<b>ASTUTE　 /　 PROPERTY REVIEW</b><h1>'+escape(name)+'</h1><strong>'+notVerified+'</strong>'
 +para('Prepared '+new Date().toISOString().slice(0,10)+' UTC · USD · Pre-tax scenarios · Amounts rounded')
 +para(note)+(/^https?:\/\//.test(url)?'<a href="'+escape(url)+'">'+escape(url)+'</a>':'')
 +'<h2>Income basis</h2>'+para('Screen price '+usd(a.price)+' · Unverified NOI input '+usd(a.noi)+' · Verified trailing NOI and realized IRR unavailable.')
 +para(b?'Unverified trailing NOI entered '+usd(b.reported)+' less deductions '+usd(b.remove)+' plus add-backs '+usd(b.restore)+' gives normalized '+usd(s.income)+'. Forward change '+usd(b.forwardChange)+'.':'No current statements entered. The original scenario supplies the income proxy.')
 +'<h2>Funding at closing</h2>'+termsText(s).map(para).join('')
 +table([['Limit','Proceeds'],...s.entry.limits.map(x=>[x.label,x.amount===null?'Unspecified':usd(x.amount)]),['Debt · '+s.entry.binding,usd(s.entry.loan)],['Initial equity',usd(s.cases[0].v.equity)]])
 +'<h2>Risk and exit</h2>'+table([['Scenario',...s.cases.map(c=>c.label+' · '+c.weight+'%')],...rows.map(([k,f])=>[k,...s.cases.map(f)])])
 +para('Illustrative weighted NPV at 7% '+usd(s.weighted)+'. Weights are assumptions.')
 +s.cases.map(c=>'<h2>'+c.label+' · annual cash flows</h2>'+table([['Year','NOI','Reserve','Debt service','Balance','Net sale','Equity cash'],['0','—','—','—',usd(c.v.debt),'—',usd(-c.v.equity)],...c.v.rows.map(r=>[String(r.year),...[r.noi,r.reserve,r.payments,r.balance,r.sale,r.flow].map(usd)])])).join('')
 +'<h2>Open conditions</h2>'+para('Obtain leases, deposits, trailing statements, invoices, current tax and insurance, title, inspection and environmental records, a lender quote and support for resale value. Require independent review before any decision.')+rules.map(para).join('')
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([content],{type:'text/html;charset=utf-8'}))
 link.download='astute-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-memo.html'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
const termFields:[keyof Terms,string,number,number][]=[
 ['ltv','Maximum LTV (%)',0,95],['cover','Minimum DSCR (×)',1,5],['yieldFloor','Debt yield floor (%)',1,50],['commitment','Loan limit ($, optional)',0,1e12],
 ['refiLtv','Refinance LTV (%)',0,95],['refiRate','Refinance rate (%)',0,35],['downsideWeight','Downside weight (%)',0,100],['severeWeight','Severe weight (%)',0,100]
]
const incomeFields:[keyof Bridge,string,number,number][]=[
 ['reported','Reported trailing NOI ($)',-1e10,1e10],['remove','One-time income + missing costs ($)',0,1e10],
 ['restore','One-time expense add-backs ($)',0,1e10],['forwardChange','Year 1 change (+/− $)',-1e10,1e10]
]
function Panel(props:Props){
 const {a}=props
 const [values,edit]=useState<Record<string,string>>({})
 const [useBridge,toggle]=useState(false)
 const [mode,choose]=useState(0)
 const t=termsFor(a),b:Bridge={reported:0,remove:0,restore:0,forwardChange:0}
 const controls=[...termFields,...(useBridge?incomeFields:[])].map(([key,label,min,max])=>{
   const value=values[key]??(key in t?String(t[key as keyof Terms]??''):'')
   const empty=key==='commitment'&&value===''
   const valid=empty||(value.trim()!==''&&Number.isFinite(+value)&&+value>=min&&+value<=max)
   if(valid)Object.assign(key in t?t:b,{[key]:empty?null:+value})
   return {key,label,min,max,value,valid}
 })
 const error=controls.find(x=>!x.valid)
 const total=t.downsideWeight+t.severeWeight
 const s=!error&&total<=100?underwrite(a,t,useBridge?b:null):null
 const field=({key,label,min,max,value,valid}:typeof controls[number])=><label key={key}>{label}<input type="number" step="any" min={min} max={max} value={value} placeholder={key==='commitment'?'Unspecified':'Required'} aria-invalid={!valid} onChange={e=>edit({...values,[key]:e.target.value})}/></label>
 return <div className="uw-body">
  <div className="row"><small>{notVerified}</small><button onClick={()=>{edit({});toggle(false);choose(0)}}><RotateCcw size={14}/> Reset analysis</button></div>
  <p>Compare the original screen with a loan sized to property income. Changes stay in this analysis. All results are pre-tax projections.</p>
  <div className="uw-band">{[['Screen NOI',usd(a.noi)],['Verified trailing NOI','Unavailable'],['Normalized NOI',s?.normalized==null?'Not entered':usd(s.normalized)],['Forecast year 1',s?usd(s.cases[0].input.noi):'Pending']].map(([k,v])=><div key={k}>{k}<strong>{v}</strong></div>)}</div>
  <label className="uw-toggle"><input type="checkbox" checked={useBridge} onChange={e=>toggle(e.target.checked)}/> Test a trailing 12-month income statement</label>
  {useBridge?<><p>Enter all four annual amounts, including any documented zeros. Deduct unusual income and omitted recurring costs, then restore one-time expenses. The final adjustment only affects the forecast. Entries remain unverified.</p><div className="uw-fields">{controls.slice(termFields.length).map(field)}</div></>:<small>Without a statement, the unverified screen NOI is a proxy for current and forecast income.</small>}
  <h4>Financing limits</h4><div className="uw-fields">{controls.slice(0,termFields.length).map(field)}</div>
  {!s?<p role="alert">{error?'Check '+error.label+' within '+error.min+' to '+error.max+'.':'Total scenario weights cannot exceed 100%.'}</p>:
  <>
   <div className="uw-sizing"><div><small>Modeled loan · {s.entry.binding}</small><strong>{usd(s.entry.loan)}</strong><span>Initial equity {usd(s.cases[0].v.equity)}</span><span>Price {usd(a.price)}</span></div>
    <div>{s.entry.limits.map(l=><div className="uw-limit" key={l.label}><span>{l.label}</span><span className="uw-rail"><span style={{width:(l.amount??0)/Math.max(1,...s.entry.limits.map(x=>x.amount??0))*100+'%'}}/></span><strong>{l.amount===null?'Unspecified':usd(l.amount)}</strong></div>)}</div>
   </div>
   <p>{rules[0]}</p><small>{termsText(s).slice(0,3).join(' · ')}</small>
   <div className="row"><h4>Capital at risk</h4><button onClick={()=>memo(props,s)}><Download size={15}/> Download memo</button></div>
   <p>Illustrative weighted NPV at 7% <b>{usd(s.weighted)}</b>. The base weight is the balance after downside and severe. Weights are assumptions.</p>
   <div className="scroll" tabIndex={0} role="region" aria-label="Scenario comparison"><table>
    <thead><tr><th>Modeled outcomes</th>{s.cases.map(c=><th key={c.label}>{c.label} · {rounded(c.weight)}%</th>)}</tr></thead>
    <tbody>{rows.map(([k,f],i)=><tr className={[6,11,12,20].includes(i)?'uw-emphasis':''} key={k}><th scope="row">{k}</th>{s.cases.map(c=><td key={c.label}>{f(c)}</td>)}</tr>)}</tbody></table></div>
   <p>{rules[1]}</p><p>{rules[2]}</p><p>{rules[3]}</p>
   <h4>Equity cash flows</h4>
   <div className="uw-switch">{s.cases.map((c,i)=><button key={c.label} aria-pressed={i===mode} onClick={()=>choose(i)}>{c.label}</button>)}</div>
   <div className="scroll" tabIndex={0} role="region" aria-label={s.cases[mode].label+' annual cash flows'}><table><thead><tr><th>Year</th><th>NOI</th><th>Reserve</th><th>Debt service</th><th>Balance</th><th>Net sale</th><th>Net equity cash</th></tr></thead><tbody>
   <tr><th scope="row">0</th><td>—</td><td>—</td><td>—</td><td>{usd(s.entry.loan)}</td><td>—</td><td>{usd(-s.cases[mode].v.equity)}</td></tr>
   {s.cases[mode].v.rows.map(r=><tr key={r.year}><th scope="row">{r.year}</th>{[r.noi,r.reserve,r.payments,r.balance,r.sale,r.flow].map((n,i)=><td key={i}>{usd(n)}</td>)}</tr>)}</tbody></table></div>
   <small>Reconcile leases, receipts and paid expenses. Confirm appraisal, collateral, loan terms and exit comparables before relying on any scenario.</small>
  </>}
 </div>
}
export function Underwrite(props:Props){
 const [seen,show]=useState(false)
 return <details className="uw" onToggle={e=>{if(e.currentTarget.open)show(true)}}>
 <summary>Underwriting · Debt limits, refinance and stress tests</summary>
 {seen&&<Panel key={props.name+props.url} {...props}/>}</details>
}
