import {Exterior} from './Studio'
import {designFor} from './design'
import {useState} from 'react'
import {Link,useLocation,useParams,useSearchParams} from 'react-router-dom'
import {ArrowUpRight,ArrowLeft,Bookmark,Download,MapPin,Printer,X,SlidersHorizontal} from 'lucide-react'
import {cities,states,usd,pct} from './markets'
import {targets,projects,path,full,mapLink,keyOf,defaults,minimumIncome,scenario,scenarios,combine,basis,type Site,type Asset} from './finance'
import {model,type Inputs} from './model'
import {reports} from './acquisitions'
import Lab,{download} from './Lab'
import Deck from './Deck'

export const searchItems=[...targets,...projects].map(({asset})=>[path(asset),full(asset)])
const market=(x:Asset|Site)=>cities[x.market]+', '+states[x.market]
const signed=(n:number)=>n>0?'+'+usd(n):usd(n)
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
 const [mode,name,description]=scenarios.find(x=>!land&&x[0]===params.get('case'))||scenarios[0]
 const gallery=land&&params.get('view')!=='list'
 const all=land?projects:targets.map(t=>scenario(t,mode))
 const detailLink=(x:Asset|Site)=>path(x)+(mode==='base'?'':'?case='+mode)
 const cushion=(y:typeof all[number])=>'passes' in y?1-minimumIncome(y.input)/y.input.noi:0
 const rentGap=(y:typeof all[number])=>'rentFloor' in y&&y.rentFloor!==null?y.rentFloor/y.input.rent-1:Infinity
 const column=land?(sort==='gap'?'Rent gap':'Cost / home'):(sort==='room'?'NOI cushion':'Price at 7%')
 const rows=all.filter(y=>{
  const x=y.asset
  return (m===-1||x.market===m)&&(!savedOnly||saved.ids.includes(keyOf(x)))&&(!q||(full(x)+' '+('type' in x?x.type:x.zone)).toLowerCase().includes(q.trim().toLowerCase()))&&(!max||x.price<=+max)&&(!only||('passes'in y&&(only==='7'?y.passes:only==='proof'?!!reports[x.address]:only==='implied'?basis(y.asset)==='Cap rate estimate':only==='recent'?x.updatedDays!=null&&x.updatedDays<=60:only==='stress'?(y.stress.irr??-1)>=.07:xHasType(x,only))))
 }).sort((a,b)=>sort==='price'?a.asset.price-b.asset.price:sort==='irr'?(b.base.irr??-Infinity)-(a.base.irr??-Infinity):sort==='equity'?a.base.equity-b.base.equity:sort==='room'?cushion(a)-cushion(b):sort==='gap'?rentGap(a)-rentGap(b):a.asset.market-b.asset.market)
 const pins=all.filter(y=>saved.ids.includes(keyOf(y.asset)))
 const combined=combine(pins)
 const above=rows.filter(y=>y.base.irr!==null&&y.base.irr>=.07).length
 const percentage=rows.length?100*above/rows.length:0
 const caseURL=(id:string)=>{const p=new URLSearchParams(params);if(id==='base')p.delete('case');else p.set('case',id);if(only==='7'||only==='stress')p.delete('only');return route+'?'+p.toString()}
 function exportList(){
  const data=rows.map(y=>[full(y.asset),y.asset.price,...('passes' in y?[y.input.noi,pct(y.stress.irr),y.limit,minimumIncome(y.input),y.input.noi-minimumIncome(y.input),basis(y.asset),y.asset.quoted||'',y.asset.cap||'',y.input.rate,y.input.exit,y.input.growth,reports[y.asset.address]?.src||y.asset.priorUrl||'',name]:[y.input.units,y.base.cost,y.base.noi,y.input.rent,y.rentFloor??'Outside range',y.input.hard,y.maxHard??'Below target even at zero',y.base.extra,y.base.npv]),y.base.equity,pct(y.base.irr),y.asset.url,'2026-12-27',y.asset.updatedDays??'Unknown','Preliminary only. Income, costs, availability and terms unverified.'])
  download('astute-'+(land?'land':'acquisitions'),[['Address','Ask USD',...(land?['Concept homes','Estimated cost','Stabilized NOI','Monthly rent per home','Monthly rent for 7%','Hard cost per gross sf','Maximum hard cost per sf at 7%','Additional cash calls','NPV at 7%']:['Screen NOI','Downside IRR','Price at 7%','Minimum NOI at 7%','Year 1 NOI cushion','Income basis before scenario','Listed income or net rent','Listed cap %','Interest %','Exit cap %','Income growth %','Additional source','Scenario']), 'Initial equity','Modeled pre-tax equity IRR','Source','Review date','Days since update shown by source','Status'],...data])
 }
 return <section className="pad">
 <div className="eyebrow">Research desk　/　December 27, 2026</div>
 <div className="row"><h1>{land?'Development':'Acquisitions'}</h1><button disabled={!rows.length} onClick={exportList}><Download size={15}/> Export results</button></div>
 <p>{land?'Explore two projects per city. Open a concept for furnished plans, site constraints, finishes and a rent check. AI exteriors illustrate design intent. Verify approvals and pricing before relying on these studies.':'Test five properties per city against a 7% annual return over five years. Each scenario updates the target prices, returns and cash flows. All net income is unverified.'}</p>
 {land?<div className="band"><span>{cities[m]||'All markets'}</span><b>{rows.length} matching sites</b><button aria-pressed={sort==='gap'} onClick={()=>change('sort',sort==='gap'?'':'gap')}>Rank by rent gap</button><span>{above} at 7% or above</span><Link to={'/portfolio'+(m>=0?'?city='+m:'')}>View acquisitions ↗</Link></div>:
 <div className="stressBoard"><div><div className="cases" aria-label="Scenario">{scenarios.map(([id,label])=><Link key={id} to={caseURL(id)} replace aria-current={id===mode?'true':undefined}>{label}</Link>)}</div>
 <div className="explain">{description}</div></div><div className="meter" aria-live="polite">
 <div className="row"><b>{above} of {rows.length}</b><span>at 7% or more</span></div><div><i style={{width:percentage+'%'}}/></div></div></div>}
 {land&&sort==='gap'&&<p className="gapHelp">The gap is the percent increase over modeled rent needed to reach 7%. Each row shows the starting monthly rent per home and the required amount with debt resized.</p>}
 <div className="tools filters">
 <select aria-label="City" value={m} onChange={e=>change('city',e.target.value==='-1'?'':e.target.value)}><option value={-1}>All cities</option>{cities.map((c,i)=><option value={i} key={c}>{c}</option>)}</select>
 <input type="search" aria-label="Filter results" placeholder="Address or ZIP" value={q} onChange={e=>change('q',e.target.value)}/>
 <input type="number" min="0" aria-label="Maximum asking price" placeholder="Max ask ($)" value={max} onChange={e=>change('max',e.target.value)}/>
 {!land&&<select aria-label="Return or property type" value={only} onChange={e=>change('only',e.target.value)}><option value="">All candidates</option><option value="7">IRR ≥ 7%</option><option value="proof">Expense detail</option><option value="implied">Cap rate estimate</option><option value="recent">Updated ≤ 60 days</option>{only==="stress"&&<option value="stress">Downside ≥ 7%</option>}{Array.from(new Set(targets.map(t=>t.asset.type))).map(t=><option key={t}>{t}</option>)}</select>}
 <select aria-label="Sort results" value={sort} onChange={e=>change('sort',e.target.value)}><option value="market">By city</option><option value="irr">Highest IRR</option><option value="price">Lowest ask</option><option value="equity">Lowest equity</option>{land?<option value="gap">Smallest rent gap</option>:<option value="room">Least NOI cushion</option>}</select>
 <button aria-pressed={savedOnly} onClick={()=>change('saved',savedOnly?'':'yes')}><Bookmark size={14}/> Saved ({pins.length})</button>
 {!!params.size&&<button onClick={()=>set({})}><X size={14}/> Clear</button>}</div>
 {pins.length>0&&<details className="compare"><summary>Compare saved {land?'sites':'properties'} ({pins.length})</summary>
 <div className="basket"><div>Initial equity<b>{compact(combined.equity)}</b></div><div>Total debt<b>{compact(combined.debt)}</b></div><div>Combined IRR<b>{pct(combined.irr)}</b></div><div>NPV at 7%<b>{usd(combined.npv)}</b></div></div>
 <p>All saved {land?'sites':'properties'} start together. We sum cash flows by year before calculating IRR. {land?'Cash flow ends at each site’s exit.':name+' scenario applies to every saved property.'} Filters only affect the results below.</p>
 <div className="scroll" tabIndex={0}><table><thead><tr><th>Record</th><th>Ask</th><th>Equity</th><th>Loan</th><th>IRR</th><th>{land?'Total cost':'Downside'}</th><th>NPV at 7%</th><th>Save</th></tr></thead><tbody>{pins.map(y=><tr key={path(y.asset)}><td><Link className="source" to={detailLink(y.asset)}>{y.asset.address}</Link></td><td>{usd(y.asset.price)}</td><td>{usd(y.base.equity)}</td><td>{usd(y.base.debt)}</td><td>{pct(y.base.irr)}</td><td>{'stress' in y?pct(y.stress.irr):usd(y.base.cost)}</td><td>{usd(y.base.npv)}</td><td><Pin asset={y.asset} {...saved}/></td></tr>)}</tbody></table></div><small>Saved on this device where storage is available. Edits inside individual models stay separate.</small><div><button onClick={()=>download("astute-comparison",[[land?"Development":name,"Modeled pre-tax USD"],["Property",...combined.flows.map((_,i)=>"Year "+i),"Source"],...pins.map(y=>[full(y.asset),...combined.flows.map((_,i)=>y.base.flows[i]??0),y.asset.url]),["Total cash flow",...combined.flows],["Combined IRR",pct(combined.irr)],["NPV at 7%",combined.npv]])}><Download size={16}/> Export comparison</button></div></details>}
 <div className="row"><small aria-live="polite">{rows.length} results · USD · {land?'Concept':name} · Pre-tax equity returns</small>{!land&&<Link className="source small" to={'/development'+(m>=0?'?city='+m:'')}>Explore development ↗</Link>}</div>
 {land&&<div className="viewChoice"><button aria-pressed={gallery} onClick={()=>change('view','')}>Gallery</button><button aria-pressed={!gallery} onClick={()=>change('view','list')}>Table</button></div>}
 {gallery?<div className="designGallery">{rows.map(y=>{
 if('passes' in y)return null
 const x=y.asset,d=designFor(x)
 return <article key={path(x)}><Link state={{from:route+'?'+params.toString()}} to={path(x)}>
 <Exterior site={x}/><div className="tileInfo"><small>{market(x)}　·　{x.units} homes</small><h3>{x.address}</h3>
 <div className="tileValues"><span>{x.area.toLocaleString('en-US')} gross sf</span><span>{sort==='gap'?'Rent gap '+pct(rentGap(y)):usd(x.price)+' land'}</span></div>
 <div className="tileAction">{d.counts.length} furnished {d.counts.length===1?'layout':'layouts'} <ArrowUpRight size={16}/></div></div></Link><Pin asset={x} {...saved}/></article>
 })}</div>:<> <div className="ledger legend"><span>Property</span><span>{land?'Homes':'Use'}</span><span>{land?'Land ask':'Asking price'}</span><span>{land?'Est. cost':'Year 1 NOI'}</span><span>Equity IRR</span><span>{column}</span></div>
 {rows.map(y=>{const x=y.asset;return <div className="record" key={path(x)}><Link className="ledger" state={{from:route+'?'+params.toString()}} to={detailLink(x)}>
 <span><strong>{x.address} <ArrowUpRight size={14}/></strong><small>{market(x)} · {x.zip}{'quoted' in x?' · '+basis(x):''}{reports[x.address]?' · Cost detail':''}</small>{'rentFloor' in y&&sort==='gap'&&<small className="rentTarget">{usd(y.input.rent)} → {y.rentFloor===null?'Outside range':usd(y.rentFloor)} / month</small>}</span>
 <span data-label={land?'Homes':'Use'}>{'type' in x?x.type:x.units}</span>
 <span data-label={land?'Land ask':'Asking price'}>{usd(x.price)}</span>
 <span data-label={land?'Est. cost':'Year 1 NOI'}>{'passes'in y?usd(y.input.noi):compact(y.base.cost)}</span>
 <span data-label="IRR" className={y.base.irr!==null&&y.base.irr>=.07?'pass':''}>{pct(y.base.irr)}</span>
 <span data-label={column}>{'limit'in y?(sort==='room'?pct(cushion(y)):usd(y.limit)):(sort==='gap'?(Number.isFinite(rentGap(y))?pct(rentGap(y)):'N/A'):usd(y.base.cost/y.asset.units))}</span>
 </Link><Pin asset={x} {...saved}/></div>})}
 </>}
 {!rows.length&&<div className="pad"><h3>No matching records</h3><p>{only==='stress'?'No candidate meets the hurdle under these downside assumptions.':'Try a broader price range or a different city.'}</p><button onClick={()=>set({})}>Reset filters</button></div>}
 <p>{land?'Concept sizes require independent zoning and site checks. The cost includes land, allowances, fees and construction interest. Loan amounts are hypothetical.':'NOI cushion measures the share of first-year income above or below the level required for 7%. The 7% price holds dollar reserves, upfront work, income and exit yield constant. It is a scenario threshold only. Base returns assume continuous income, including after lease expiry.'}</p>
 <small>Update ages refer to the last change shown by the source when reviewed. Public offers may change or be withdrawn. Confirm availability directly with the listing representative. No affiliation with sellers, builders or lenders.</small>
 </section>
}
function xHasType(x:Asset|Site,key:string){return 'type' in x&&x.type===key}

function Expenses({asset:x,start,name}:{asset:Asset;start:Inputs;name:string}){
 const [edits,edit]=useState<Record<string,string>>({}),[applied,apply]=useState<number|null>(null)
 const labels=['Scheduled rent','Other income','Vacancy and bad debt','Property taxes','Insurance','Management','Repairs and maintenance','Utilities','Payroll and admin','Other operating costs']
 const val=(k:string)=>edits[k]??''
 const good=labels.every(k=>val(k)!==''&&+val(k)>=0&&+val(k)<=1e9)
 const net=labels.reduce((s,k,i)=>s+(i<2?1:-1)*+val(k),0)
 const a=start
 return <><details className="compare"><summary><SlidersHorizontal size={16}/> Rebuild net income from annual expenses</summary>
 <p>Use the seller’s trailing 12 months and actual leases. Enter annual dollars, including zero where verified. Unavailable amounts stay blank. Replacing income here keeps the selected scenario’s exit yield and resets other model edits.</p>
 <div className="fields budget">{labels.map(k=><label key={k}>{k}<input type="number" min={0} placeholder="Unconfirmed" value={val(k)} onChange={e=>{edit({...edits,[k]:e.target.value});apply(null)}}/></label>)}</div>
 <p>{good?'Rebuilt NOI '+usd(net)+' · Change from scenario '+signed(net-a.noi):'Complete all ten lines to calculate net operating income.'}</p>
 <div className="buttons"><button disabled={!good||Math.abs(net)>1e9} onClick={()=>apply(net)}>Apply to model</button><button onClick={()=>{edit({});apply(null)}}>Clear entries</button><button disabled={!good} onClick={()=>download('operating-statement',[[full(x),'Annual USD'],...labels.map(k=>[k,val(k)]),['Net operating income',net]])}>Export expenses</button></div></details>
 <Lab identity={{name:full(x),url:x.url,id:keyOf(x)}} key={name+String(applied)} start={{...a,noi:applied??a.noi}} title={applied===null?name+' model':'Rebuilt income model'}/></>
}
function Memo({asset:x}:{asset:Asset}){
 const a=defaults(x),t=targets.find(y=>y.asset===x)!,b=model(a),proof=reports[x.address],floor=minimumIncome(a)
 const cushion=a.noi-floor
 const [params]=useSearchParams()
 const [mode,name,description]=scenarios.find(o=>o[0]===params.get('case'))||scenarios[0]
 const selected=scenario(t,mode)
 return <>
 {mode!=='base'&&<div className="selected"><div><strong>{name} · {pct(selected.base.irr)} equity IRR</strong><p>{description} Year-one NOI of {usd(selected.input.noi)} gives a 7% target price of {usd(selected.limit)}.</p></div><a className="primary" href="#model">Edit this case</a></div>}
 <div className="row heading"><b>Published base case</b><a className="source" href="#model">Go to model ↓</a></div>
 <div className="metrics">{[['Asking price',usd(x.price)],['Screen NOI',usd(a.noi)],['Implied cap rate',pct(a.noi/a.price)],['Five-year equity IRR',pct(b.irr)],['Price at 7%',usd(t.limit)],['Downside IRR',pct(t.stress.irr)]].map(([k,v])=><div key={k}>{k}<strong>{v}</strong></div>)}</div>
 <div className="split note"><div><h3>{t.passes?'Clears the model hurdle':'Below the model hurdle'}</h3><p>{t.passes?'The modeled price cushion is '+usd(t.limit-x.price)+'.':'Asking price exceeds the modeled 7% threshold by '+usd(x.price-t.limit)+'.'} Actual returns remain unverified.</p>
 <small>{x.type}{x.units?' · '+x.units+' residential unit'+(x.units===1?'':'s'):''}</small></div>
 <div><h3>Income evidence</h3><p>{x.contingent?'The annual income of '+usd(x.quoted)+' depends on a proposed lease starting at closing. No in-place rent is assumed before then. ':x.proxy?'The source quotes year-one net rent as a proxy. ':x.quoted?'The listing reports '+usd(x.quoted)+' in annual net operating income. ':'No separate NOI was available from this source. '}
 {x.cap?'The advertised '+x.cap+'% yield implies '+usd(Math.round(x.price*x.cap/100))+' at the listed price. ':''}{x.prior&&<><a href={x.priorUrl} target="_blank" rel="noreferrer">Earlier marketing</a> cited {usd(x.prior)} in annual NOI. </>}The screen uses {usd(a.noi)}, the lowest applicable figure. Advertised yields may reflect future rents. {x.gross&&!proof?'The annualized gross of '+usd(x.gross)+' leaves a combined '+usd(x.gross-a.noi)+' for vacancy and expenses.':''}</p>
 <p>{x.note}</p><p>Ask for the rent roll, leases, operating ledger, tax bills after transfer, insurance quote, utilities, service contracts and a capital inspection. Review leasing commissions, downtime and tenant improvements separately. </p></div></div>
 <section className="callout"><h3>How much can costs rise?</h3>
 <p>At the asking price, this model needs at least <b>{usd(floor)}</b> of first-year net income for a 7% annual return. {cushion>=0?<>An extra <b>{usd(cushion+1)}</b> or more of recurring costs in year one pushes the return below target if costs rise with NOI.</>:<>Annual income needs to increase by <b>{usd(-cushion)}</b> to meet the target.</>} Financing and exit yield stay fixed.</p>
 {proof&&<><h3>{proof.history?'Historical comparison':'Published income and costs'}</h3><div className="audit"><div><small>Annual gross or scheduled rent</small><b>{usd(proof.gross)}</b></div><div><small>Operating expenses</small><b>{proof.cost===null?'Undisclosed':usd(proof.cost)}</b></div><div><small>Income before reserves</small><b>{usd(proof.noi)}</b></div></div>
 {proof.cost!==null&&<p>Gross less operating costs and stated net income leaves {usd(proof.gross-proof.cost-proof.noi)} to reconcile for vacancy or other adjustments.</p>}
 {Object.keys(proof.items).length>0&&<><small>Selected published amounts · annual dollars · included for comparison only</small><div className="audit lines">{Object.entries(proof.items).map(([k,v])=><div key={k}><small>{k}</small><b>{usd(v)}</b></div>)}</div></>}
 <p>{proof.reason} <a href={proof.src} target="_blank" rel="noreferrer">Review source ↗</a></p></>}
 <button onClick={()=>download('diligence-'+keyOf(x),[[full(x),'Request for verification','Status'],['Listing',x.url,'Reconfirm availability'],['Screen NOI',a.noi,'Unverified'],['Minimum annual NOI at 7%',floor,'Calculated'],...(proof?Object.entries(proof.items).map(([k,v])=>[k,v,'Public figure only']):[]),...['Signed rent roll and leases','12-month operating statement and receipts','Delinquency and concessions','Tax bill and expected reassessment','Insurance declarations and renewal quote','Repairs, payroll, utilities and vendor contracts','Management fees','Tenant reimbursements and commissions','Inspection and 5-year capital plan','Zoning and title','Lender term sheet'].map(k=>[k,'','Requested item']),['Site question',x.note,'Open']])}><Download size={15}/> Diligence checklist</button></section>
 <p>Base case uses the entry yield at resale, {a.growth}% annual NOI growth, {usd(a.rehab)} of initial work and a {usd(a.capex)} first-year capital reserve. Initial work equals {x.type==='Net lease'?'0.5%':'1%'} of price. Reserves use the larger of $450 per home or {x.type==='Net lease'?'0.15%':'0.4%'} of price, with any higher documented allowance retained. The model assumes renewals without interruptions and excludes investor taxes.</p>
 <div id="model"><Expenses asset={x} start={selected.input} name={name}/></div></>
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
 <p>Reviewed December 27, 2026 · {x.updatedDays==null?"Source update age unavailable":"Source showed an update "+x.updatedDays+" days earlier"} · Confirm price and availability</p></div>
 {'quoted' in x?<Memo asset={x}/>:<Deck asset={x}/>}
 </section>
}
