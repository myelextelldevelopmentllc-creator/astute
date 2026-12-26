import {useState} from 'react'
import {Link,useLocation,useParams,useSearchParams} from 'react-router-dom'
import {ArrowUpRight,ArrowLeft,Bookmark,Download,MapPin,Printer,X,SlidersHorizontal} from 'lucide-react'
import {cities,states,usd,pct} from './markets'
import {targets,projects,path,full,mapLink,keyOf,defaults,minimumIncome,type Site,type Asset} from './finance'
import {model} from './model'
import {reports} from './acquisitions'
import Lab,{download} from './Lab'
import Deck from './Deck'

export const counts=(i:number)=>targets.filter(t=>t.asset.market===i).length
export const searchItems=[...targets,...projects].map(({asset})=>[path(asset),full(asset)])
const market=(x:Asset|Site)=>cities[x.market]+', '+states[x.market]
const signed=(n:number)=>n>0?'+'+usd(n):usd(n)
export function tally(i:number){
 const pick=targets.filter(t=>i<0||t.asset.market===i)
 return [pick.filter(t=>t.passes).length,pick.filter(t=>(t.stress.irr??0)>=.07).length,pick.length,projects.filter(t=>i<0||t.asset.market===i).length]
}
function useSaved(){
 const [ids,set]=useState<string[]>(()=>{try{const x=JSON.parse(localStorage.getItem('astute.v2')||'[]');return Array.isArray(x)?x:[]}catch{return []}})
 function save(id:string){
  const v=ids.includes(id)?ids.filter(x=>x!==id):[...ids,id];set(v)
  try{localStorage.setItem('astute.v2',JSON.stringify(v))}catch{}
 }
 return {ids,save}
}
function Pin({asset,ids,save}:{asset:Asset|Site;ids:string[];save:(s:string)=>void}){
 const id=keyOf(asset),on=ids.includes(id)
 return <button className="pin" aria-pressed={on} title={on?'Remove from saved':'Save for comparison'} aria-label={'Save '+asset.address+' for comparison'} onClick={()=>save(id)}><Bookmark fill={on?'currentColor':'none'} size={16}/></button>
}
const compact=(n:number)=>n>=1e6?'$'+(n/1e6).toFixed(2)+'m':usd(n)
export function Desk({land=false}:{land?:boolean}){
 const [params,set]=useSearchParams(),saved=useSaved()
 const m=Number(params.get('city')??-1),q=params.get('q')||'',sort=params.get('sort')||'market'
 const only=params.get('only')||'', savedOnly=params.has('saved'),max=params.get('max')||''
 const route=land?'/development':'/portfolio'
 const change=(key:string,v:string)=>{const p=new URLSearchParams(params);if(v)p.set(key,v);else p.delete(key);set(p,{replace:true})}
 const all=land?projects:targets
 const rows=all.filter(y=>{
  const x=y.asset
  return (m===-1||x.market===m)&&(!savedOnly||saved.ids.includes(keyOf(x)))&&(!q||(full(x)+' '+('type' in x?x.type:x.zone)).toLowerCase().includes(q.trim().toLowerCase()))&&(!max||x.price<=+max)&&(!only||('passes'in y&&(only==='7'?y.passes:only==='stress'?(y.stress.irr??-1)>=.07:xHasType(x,only))))
 }).sort((a,b)=>sort==='price'?a.asset.price-b.asset.price:sort==='irr'?(b.base.irr??-Infinity)-(a.base.irr??-Infinity):sort==='equity'?a.base.equity-b.base.equity:a.asset.market-b.asset.market)
 const pins=all.filter(y=>saved.ids.includes(keyOf(y.asset)))
 const summary=tally(m)
 function exportList(){
  const data=rows.map(y=>[full(y.asset),y.asset.price,...('passes' in y?[y.input.noi,pct(y.stress.irr),y.limit,minimumIncome(y.input),y.input.noi-minimumIncome(y.input),y.asset.quoted||"Implied from cap",reports[y.asset.address]?.src||""]:[y.input.units,y.base.cost,y.base.noi]),y.base.equity,pct(y.base.irr),y.asset.url,'Preliminary only. Income, costs, availability and terms unverified.'])
  download('astute-'+(land?'land':'acquisitions'),[['Address','Ask USD',...(land?['Concept homes','Estimated cost','Stabilized NOI']:['Screen NOI','Downside IRR','Price at 7%','Minimum NOI at 7%','Year 1 NOI cushion','Listed NOI','Expense source']), 'Initial equity','Modeled pre-tax equity IRR','Source','Status'],...data])
 }
 return <section className="pad">
 <div className="eyebrow">Research desk　/　December 25, 2026</div>
 <div className="row"><h1>{land?'Development':'Acquisitions'}</h1><button disabled={!rows.length} onClick={exportList}><Download size={15}/> Export results</button></div>
 <p>{land?'Explore two rental concepts per market. Open a site to test the budget, compare funding sources and print its investment deck. These plans have no contractor bids or confirmed approvals.':'Five candidates per city. The five-year screen uses reported or implied net income. No property has a verified expense statement. Open a record to review the source, calculate a target price or replace the assumptions.'}</p>
 <div className="band"><span>{m>=0&&cities[m]?cities[m]:'All markets'}</span>{land?<><b>{summary[3]} sites</b><span>Feasibility studies</span></>:<><b>{summary[0]} of {summary[2]} at 7% or more</b><span>{summary[1]} at 7% in downside</span></>}<Link to={(land?'/portfolio':'/development')+(m>=0?'?city='+m:'')}>{land?'View acquisitions':'View development'} ↗</Link></div>
 <div className="tools filters">
 <select aria-label="City" value={m} onChange={e=>change('city',e.target.value==='-1'?'':e.target.value)}><option value={-1}>All cities</option>{cities.map((c,i)=><option value={i} key={c}>{c}</option>)}</select>
 <input type="search" aria-label="Filter results" placeholder="Address or ZIP" value={q} onChange={e=>change('q',e.target.value)}/>
 <input type="number" min="0" aria-label="Maximum asking price" placeholder="Max ask ($)" value={max} onChange={e=>change('max',e.target.value)}/>
 {!land&&<select aria-label="Return or property type" value={only} onChange={e=>change('only',e.target.value)}><option value="">All candidates</option><option value="7">IRR ≥ 7%</option><option value="stress">Downside ≥ 7%</option>{Array.from(new Set(targets.map(t=>t.asset.type))).map(t=><option key={t}>{t}</option>)}</select>}
 <select aria-label="Sort results" value={sort} onChange={e=>change('sort',e.target.value)}><option value="market">By city</option><option value="irr">Highest IRR</option><option value="price">Lowest ask</option><option value="equity">Lowest equity</option></select>
 <button aria-pressed={savedOnly} onClick={()=>change('saved',savedOnly?'':'yes')}><Bookmark size={14}/> Saved ({pins.length})</button>
 {!!params.size&&<button onClick={()=>set({})}><X size={14}/> Clear</button>}</div>
 {pins.length>0&&<details className="compare"><summary>Compare saved {land?'sites':'properties'} ({pins.length})</summary><div className="scroll" tabIndex={0}><table><thead><tr><th>Record</th><th>Ask</th><th>Equity</th><th>Loan</th><th>IRR</th><th>{land?'Total cost':'Downside'}</th><th>NPV at 7%</th><th>Save</th></tr></thead><tbody>{pins.map(y=><tr key={path(y.asset)}><td><Link className="source" to={path(y.asset)}>{y.asset.address}</Link></td><td>{usd(y.asset.price)}</td><td>{usd(y.base.equity)}</td><td>{usd(y.base.debt)}</td><td>{pct(y.base.irr)}</td><td>{'stress' in y?pct(y.stress.irr):usd(y.base.cost)}</td><td>{usd(y.base.npv)}</td><td><Pin asset={y.asset} {...saved}/></td></tr>)}</tbody></table></div><small>Saved on this device where storage is available. Comparison uses the original scenarios.</small></details>}
 <div className="row"><small aria-live="polite">{rows.length} results · USD · modeled pre-tax equity returns</small><small>Bookmark to compare</small></div>
 <div className="ledger legend"><span>Property</span><span>{land?'Homes':'Use'}</span><span>{land?'Land ask':'Asking price'}</span><span>{land?'Est. cost':'Year 1 NOI'}</span><span>Equity IRR</span><span>{land?'Cost / home':'Price at 7%'}</span></div>
 {rows.map(y=>{const x=y.asset;return <div className="record" key={path(x)}><Link className="ledger" state={{from:route+'?'+params.toString()}} to={path(x)}>
 <span><strong>{x.address} <ArrowUpRight size={14}/></strong><small>{market(x)} · {x.zip}{'quoted' in x&&!x.quoted?' · Implied NOI':reports[x.address]?' · Expense detail':''}</small></span>
 <span data-label={land?'Homes':'Use'}>{'type' in x?x.type:x.units}</span>
 <span data-label={land?'Land ask':'Asking price'}>{usd(x.price)}</span>
 <span data-label={land?'Est. cost':'Year 1 NOI'}>{'passes'in y?usd(y.input.noi):compact(y.base.cost)}</span>
 <span data-label="IRR" className={y.base.irr!==null&&y.base.irr>=.07?'pass':''}>{pct(y.base.irr)}</span>
 <span data-label={land?'Cost / home':'Price at 7%'}>{'limit'in y?usd(y.limit):usd(y.base.cost/y.asset.units)}</span>
 </Link><Pin asset={x} {...saved}/></div>})}
 {!rows.length&&<div className="pad"><h3>No matching records</h3><p>{only==='stress'?'No candidate meets the hurdle under these downside assumptions.':'Try a broader price range or a different city.'}</p><button onClick={()=>set({})}>Reset filters</button></div>}
 <p>{land?'Concept sizes require independent zoning and site checks. The cost includes land, allowances, fees and construction interest. Loan amounts are hypothetical.':'The 7% price holds dollar reserves, upfront work, income and exit yield constant. It is a scenario threshold only. Base returns assume continuous income, including after lease expiry.'}</p>
 <small>Public offers may change or be withdrawn. Confirm availability directly with the listing representative. No affiliation with sellers, builders or lenders.</small>
 </section>
}
function xHasType(x:Asset|Site,key:string){return 'type' in x&&x.type===key}

function Expenses({asset:x}:{asset:Asset}){
 const [edits,edit]=useState<Record<string,string>>({}),[applied,apply]=useState<number|null>(null)
 const labels=['Scheduled rent','Other income','Vacancy and bad debt','Property taxes','Insurance','Management','Repairs and maintenance','Utilities','Payroll and admin','Other operating costs']
 const val=(k:string)=>edits[k]??(k===labels[0]&&x.gross&&!reports[x.address]?.history?String(x.gross):'')
 const good=labels.every(k=>val(k)!==''&&+val(k)>=0&&+val(k)<=1e9)
 const net=labels.reduce((s,k,i)=>s+(i<2?1:-1)*+val(k),0)
 const a=defaults(x)
 return <><details className="compare"><summary><SlidersHorizontal size={16}/> Rebuild net income from annual expenses</summary>
 <p>Use the seller’s trailing 12 months and actual leases. Enter annual dollars, including zero where verified. Unavailable amounts stay blank. Replacing income here keeps the original exit yield.</p>
 <div className="fields budget">{labels.map(k=><label key={k}>{k}<input type="number" min={0} placeholder="Unconfirmed" value={val(k)} onChange={e=>{edit({...edits,[k]:e.target.value});apply(null)}}/></label>)}</div>
 <p>{good?'Rebuilt NOI '+usd(net)+' · Change from screen '+signed(net-a.noi):'Complete all ten lines to calculate net operating income.'}</p>
 <div className="buttons"><button disabled={!good||Math.abs(net)>1e9} onClick={()=>apply(net)}>Apply to model</button><button onClick={()=>{edit({});apply(null)}}>Restore listing inputs</button><button disabled={!good} onClick={()=>download('operating-statement',[[full(x),'Annual USD'],...labels.map(k=>[k,val(k)]),['Net operating income',net]])}>Export expenses</button></div></details>
 <Lab key={String(applied)} start={{...a,noi:applied??a.noi}} title={applied===null?'Acquisition model':'Rebuilt income model'}/></>
}
function Memo({asset:x}:{asset:Asset}){
 const a=defaults(x),t=targets.find(y=>y.asset===x)!,b=model(a),proof=reports[x.address],floor=minimumIncome(a)
 const cushion=a.noi-floor
 return <>
 <div className="metrics">{[['Asking price',usd(x.price)],['Screen NOI',usd(a.noi)],['Implied cap rate',pct(a.noi/a.price)],['Five-year equity IRR',pct(b.irr)],['Price at 7%',usd(t.limit)],['Downside IRR',pct(t.stress.irr)]].map(([k,v])=><div key={k}>{k}<strong>{v}</strong></div>)}</div>
 <div className="split note"><div><h3>{t.passes?'Clears the model hurdle':'Below the model hurdle'}</h3><p>{t.passes?'The modeled price cushion is '+usd(t.limit-x.price)+'.':'Asking price exceeds the modeled 7% threshold by '+usd(x.price-t.limit)+'.'} Actual returns remain unverified.</p>
 <small>{x.type}{x.units?' · '+x.units+' residential unit'+(x.units===1?'':'s'):''}</small></div>
 <div><h3>Income evidence</h3><p>The income source was indexed {x.ageText==='today'?'on the review date':x.ageText.replace('ago','before the review').replace('last month','in the preceding month').replace('last week','in the preceding week')}. {x.quoted?'It reported '+usd(x.quoted)+' in annual net operating income. ':'No separate NOI was available from this source. '}
 {x.cap?'The advertised '+x.cap+'% yield implies '+usd(Math.round(x.price*x.cap/100))+' at the listed price. ':''}The screen uses {usd(a.noi)}, the lowest applicable figure. Advertised yields may reflect future rents. {x.gross&&!proof?'The annualized gross of '+usd(x.gross)+' leaves a combined '+usd(x.gross-a.noi)+' for vacancy and expenses.':''}</p>
 <p>{x.note}</p><p>Ask for the rent roll, leases, operating ledger, tax bills after transfer, insurance quote, utilities, service contracts and a capital inspection. Review leasing commissions, downtime and tenant improvements separately. <a href="https://mfguide.fanniemae.com/node/4301">Multifamily underwriting reference</a></p></div></div>
 <section className="callout"><h3>How much can costs rise?</h3>
 <p>At the asking price, this model needs at least <b>{usd(floor)}</b> of first-year net income for a 7% annual return. A recurring expense increase of more than <b>{usd(cushion)}</b> in year one would take the model below target if it grows with NOI. Financing and exit yield stay fixed.</p>
 {proof&&<><h3>{proof.history?'Historical comparison':'Published income and costs'}</h3><div className="audit"><div><small>Annual gross or scheduled rent</small><b>{usd(proof.gross)}</b></div><div><small>Operating expenses</small><b>{proof.cost===null?'Undisclosed':usd(proof.cost)}</b></div><div><small>Income before reserves</small><b>{usd(proof.noi)}</b></div></div>
 {proof.cost!==null&&<p>Gross less operating costs and stated net income leaves {usd(proof.gross-proof.cost-proof.noi)} to reconcile for vacancy or other adjustments.</p>}
 {Object.keys(proof.items).length>0&&<><small>Selected published amounts · annual dollars · included for comparison only</small><div className="audit lines">{Object.entries(proof.items).map(([k,v])=><div key={k}><small>{k}</small><b>{usd(v)}</b></div>)}</div></>}
 <p>{proof.reason} <a href={proof.src} target="_blank" rel="noreferrer">Review source ↗</a></p></>}
 <button onClick={()=>download('diligence-'+keyOf(x),[[full(x),'Request for verification','Status'],['Listing',x.url,'Reconfirm availability'],['Screen NOI',a.noi,'Unverified'],['Minimum annual NOI at 7%',floor,'Calculated'],...(proof?Object.entries(proof.items).map(([k,v])=>[k,v,'Public figure only']):[]),...['Signed rent roll and leases','12-month operating statement and receipts','Delinquency and concessions','Tax bill and expected reassessment','Insurance declarations and renewal quote','Repairs, payroll, utilities and vendor contracts','Management fees','Tenant reimbursements and commissions','Inspection and 5-year capital plan','Zoning and title','Lender term sheet'].map(k=>[k,'','Requested item']),['Site question',x.note,'Open']])}><Download size={15}/> Diligence checklist</button></section>
 <p>Base case uses the entry yield at resale, {a.growth}% annual NOI growth, {usd(a.rehab)} of initial work and a {usd(a.capex)} first-year capital reserve. Initial work equals {x.type==='Net lease'?'0.5%':'1%'} of price. Reserves use the larger of $450 per home or {x.type==='Net lease'?'0.15%':'0.4%'} of price, with any higher documented allowance retained. The model assumes renewals without interruptions and excludes investor taxes.</p>
 <Expenses asset={x}/></>
}
export function Detail(){
 const {id}=useParams(),loc=useLocation(),land=loc.pathname.startsWith('/development/'),saved=useSaved()
 const x=(land?projects:targets).find(y=>keyOf(y.asset)===id)?.asset
 const index=land?'/development':'/portfolio'
 if(!x)return <section className="pad"><h2>Record unavailable</h2><p>Older records have been retired.</p><Link className="primary" to={index}>Return to research</Link></section>
 return <section className={'pad detail'+(land?' development':'')} key={id}>
 <div className="row tools"><Link to={loc.state?.from?.startsWith(index)?loc.state.from:index+'?city='+x.market}><ArrowLeft size={15}/> {land?'Development':'Acquisitions'}</Link>
 <div className="buttons"><Pin asset={x} {...saved}/><a href={mapLink(x)} target="_blank" rel="noreferrer"><MapPin size={15}/> Map</a><a href={x.url} target="_blank" rel="noreferrer">Listing <ArrowUpRight size={15}/></a>{!land&&<button onClick={()=>window.print()}><Printer size={16}/> Print</button>}</div></div>
 <div className="title"><div className="eyebrow">{land?'Development concept':'Acquisition screen'}　/　{market(x)} {x.zip}</div><h1>{x.address}</h1>
 <p>December 25, 2026 · Preliminary research · Price and availability subject to confirmation</p></div>
 {'quoted' in x?<Memo asset={x}/>:<Deck asset={x}/>}
 </section>
}
