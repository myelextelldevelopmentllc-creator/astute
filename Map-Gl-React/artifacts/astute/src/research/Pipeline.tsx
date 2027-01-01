import {Underwrite} from './Underwrite'
import {CompanyReview,NoteReview} from './SpecialReview'
import {studies} from './reuse'
import './renovations.css'
import {useState,useEffect} from 'react'
import {Link,useSearchParams} from 'react-router-dom'
import {Download,ArrowUpRight} from 'lucide-react'
import {scans,twentyRows,original} from './leads'
import {companies,notes,credit,operating} from './special'
import {pct,usd} from './markets'
import {actions,commercial} from './planbook'
import Lab,{download} from './Lab'
import {LocalFile} from './Reconcile'
import {Improve} from './Improve'
import './pipeline.css'

const tabs=[['all','New leads'],['property','Commercial property'],['credit','Real estate debt'],['business','Operating businesses'],['housing','Housing'],['book','Commercial register']]
import {count} from './pipelineCount'
const slug=(v:string)=>v.toLowerCase().replace(/[^a-z0-9]+/g,'-')
export const newHits=[...scans.map(s=>[s.x.address,s.x.city,s.x.proxy?'property':'housing']),...notes.map(n=>[n.name,n.market,'credit']),...companies.map(c=>[c.name,c.market,'business'])].map(([name,market,tab])=>['/portfolio?tab='+tab+'&lead='+slug(name),name+' · '+market])
export function Categories({active}:{active:string}){
 return <div className="pipelineTabs">{tabs.map(([key,label],i)=><Link key={key} aria-current={active===key?'page':undefined} to={'/portfolio?tab='+key}>{label} <span>{[count,2,notes.length,companies.length,2,commercial.length][i]}</span></Link>)}</div>
}
function Metrics({pairs}:{pairs:[string,string][]}){return <div className="truthGrid">{pairs.map(([k,v])=><div key={k}>{k}<b>{v}</b></div>)}</div>}
function Source({url,extra}:{url:string;extra?:string}){
 return <div className="links"><a className="source" href={url} target="_blank" rel="noreferrer">Offering ↗</a>{extra&&<a className="source" href={extra} target="_blank" rel="noreferrer">Cross-check ↗</a>}<small>Availability and figures unconfirmed</small></div>
}
function RenovationLink({name}:{name:string}){
 const study=studies.find(t=>t.name===name)
 if(!study)return null
 return <Link to={'/development/renovations?building='+study.id} className="renLink"><img src={import.meta.env.BASE_URL+'design/reuse-'+study.ref+'.webp'} alt="" loading="lazy"/><span><small>Illustrative renovation · on hold</small><b>Rendering & floor plans</b></span><ArrowUpRight size={19}/></Link>
}
function Property({item}:{item:typeof scans[number]}){
 const {x,a,base,stress,breakEven,unlevered}=item
 const id=slug(x.address)
 return <article id={id} className="reviewPanel"><div className="row"><div className="eyebrow">{x.city}　/　{x.type}</div><span className="reviewFlag">On hold · {x.basis}</span></div>
 <h3>{x.address}</h3>
 <Metrics pairs={[[x.net?'Higher ask':'Asking price',usd(a.price)],['Modeled NOI',usd(a.noi)],['Projected equity IRR',pct(base.irr)],['Downside IRR',pct(stress.irr)],['Price at 20%',usd(breakEven)]]}/>
 <p>{x.note}</p><Source {...x}/><RenovationLink name={x.address}/>
 <details className="compare"><summary>Assumptions and equity cash flows</summary>
 <Metrics pairs={[[ 'Initial equity',usd(base.equity)],['Debt',usd(base.debt)],['Year 1 DSCR',base.dscr?.toFixed(2)+'×'],['Unlevered IRR',pct(unlevered)],['NPV at 7%',usd(base.npv)]]}/>
 <p>Annual NOI growth {a.growth}%. Exit cap {pct(a.exit/100)}. Starting reserve {usd(a.capex)} with 3% annual increases. Upfront work allowance {usd(a.rehab)}. The price threshold fixes the exit cap, operating income and dollar allowances. It does not authorize a bid.</p>
 <div className="scroll"><table><thead><tr><th>Year</th><th>NOI</th><th>Reserve</th><th>Debt service</th><th>Net sale</th><th>Base cash</th><th>Downside cash</th></tr></thead><tbody>
 {base.rows.map((r,i)=><tr key={i}><td>{r.year}</td>{[r.noi,r.reserve,r.payments,r.sale,r.flow,stress.rows[i].flow].map((v,j)=><td key={j}>{usd(v)}</td>)}</tr>)}</tbody></table></div>
 <Lab start={a} title="Test alternate terms" identity={{name:x.address,url:x.url,id,date:'2026-12-31'}}/></details>
 <Underwrite a={a} name={x.address+", "+x.city} url={x.url} note={x.note}/><Improve name={x.address}/><LocalFile id={id} model={Math.round(a.noi*100)}/></article>
}
const number=(v:string)=>!!v.trim()&&Number.isFinite(+v)&&+v>=0
function Business({x}:{x:typeof companies[number]}){
 const [values,set]=useState(['','','',''])
 const ready=values.every(number)
 const b=operating(x,+values[0]+ +values[1]+ +values[2],+values[3])
 return <article id={slug(x.name)} className="reviewPanel"><div className="row"><div className="eyebrow">{x.market}　/　Real estate included</div><span className="reviewFlag">On hold · Seller figures</span></div>
 <h3>{x.name}</h3><Metrics pairs={[[ 'Asking price',usd(x.price)],['Revenue',usd(x.revenue)],['Seller earnings',usd(x.sde)],['EBITDA','Undisclosed'],['Verified IRR','Unavailable']]}/>
 <p>{x.note}</p><Source url={x.url}/>
 <RenovationLink name={x.name}/><details className="compare"><summary>Normalize earnings and test the 20% target</summary>
 <p>Start with seller’s discretionary earnings (SDE). Deduct owner replacement, unsupported add-backs and recurring costs missing from SDE. Check tax returns, payroll and deposits. Avoid charging rent twice when the building is included.</p>
 <div className="fields">{['Replacement labor / yr','Unsupported add-backs / yr','Other costs and reserves / yr','Extra working capital and upgrades'].map((l,i)=><label key={l}>{l} ($)<input min="0" type="number" placeholder="Unknown" value={values[i]} onChange={e=>set(values.map((v,j)=>i===j?e.target.value:v))}/></label>)}</div>
 <p>At the entered upfront cost, a 20% return needs {usd(b.need)} of annual net cash. The 7% hurdle needs {usd(b.need7)}. {values[3]===''?'This threshold excludes extra upfront costs until entered.':''}</p>
 {ready?<Metrics pairs={[[ 'Cash invested',usd(b.equity)],['Annual cash',usd(b.net)],['Modeled IRR',pct(b.base)],['Downside IRR',pct(b.down)],['NPV at 7%',usd(b.npv)]]}/>:<p>Enter all four costs to calculate a scenario. Use zero only when supported.</p>}
 <small>Five years, all cash, 2% closing costs, flat earnings, resale at purchase price less 4% costs. Downside reduces SDE by 10% and resale by 20%. No separate real estate sale or rental income is added.</small></details>
 <CompanyReview x={x}/><Improve name={x.name}/></article>
}
function Note({x}:{x:typeof notes[number]}){
 const [ask,set]=useState(String(x.price??'')),[fees,edit]=useState('0')
 const price=number(ask)&&+ask>0?+ask:null
 const r=credit(x,price,+fees)
 return <article id={slug(x.name)} className="reviewPanel"><div className="row"><div className="eyebrow">{x.market}　/　Interest only</div><span className="reviewFlag">On hold · Borrower records missing</span></div>
 <h3>{x.name}</h3><Metrics pairs={[[ 'Principal',usd(x.balance)],['Coupon',pct(x.rate)],['Term tested',x.months+' months'],['Offered price',x.price?usd(x.price):'On request'],['Verified IRR','Unavailable']]}/>
 <p>{x.note}</p><Source url={x.url}/>
 <details className="compare" open><summary>Payment and recovery test</summary>
 <div className="fields"><label>Purchase or funding amount ($)<input type="number" min="1" value={ask} placeholder="Price required for IRR" onChange={e=>set(e.target.value)}/></label><label>Upfront costs ($)<input type="number" min="0" value={fees} onChange={e=>edit(e.target.value)}/></label></div>
 {number(fees)?<><Metrics pairs={[[ 'Modeled IRR',pct(r.base)],['Downside IRR',pct(r.down)],['NPV at 7%',r.npv===null?'N/A':usd(r.npv)],['Price at 20%',usd(r.cap)],['Stress price at 20%',usd(r.stressCap)]]}/>
 <small>Monthly cash flows annualized at an effective rate. Full interest and principal at maturity in the base case. Stress stops interest after month 12 and recovers 60% of principal at maturity. All cash. No servicing fees or legal costs included unless entered up front. Junior liens can lose all principal. At a 7% hurdle, the base price threshold is {usd(r.cap7)}. Prices are sensitivities only.</small></>:<p>Check cost input.</p>}
 </details><NoteReview x={x}/><Improve name={x.name} credit/></article>
}
export default function Pipeline(){
 const [q]=useSearchParams()
 const tab=q.get('tab')||'all'
 const target=q.get('lead')
 useEffect(()=>{if(!target)return
 const frame=requestAnimationFrame(()=>document.getElementById(target)?.scrollIntoView({block:'start'}))
 return ()=>cancelAnimationFrame(frame)
 },[target,tab])
 const matches=scans.filter(s=>s.match)
 const group=(v:string)=>tab==='all'||tab===v
 return <section className="pad pipe">
 <div className="eyebrow">Acquisitions　/　December 31, 2026</div>
 <div className="row"><h1>Acquisitions</h1><div className="links">
 <button onClick={()=>download('astute-property-screens',twentyRows())}><Download size={15}/> Property models</button>
 <button onClick={()=>download('astute-debt-business',[
 ['Name','Status','Ask','Source metric','Source figure','Verified performance','20% test','7% test','Test basis','Source','Notes'],
 ...companies.map(x=>[x.name,'Hold',x.price,'SDE',x.sde,'Unavailable',operating(x,0,0).need,operating(x,0,0).need7,'Required annual net cash before extra upfront costs. Flat sale price, 2% buy cost and 4% sale cost.',x.url,x.note]),
 ...notes.map(x=>[x.name,'Hold',x.price??'Undisclosed','Principal',x.balance,'Unavailable',credit(x).cap,credit(x).cap7,'Price assuming full payment and zero fees. Coupon '+pct(x.rate)+' for '+x.months+' months.',x.url,x.note])])}><Download size={15}/> Debt and businesses</button>
 <button onClick={()=>download('astute-upgrade-plans',[['Opportunity','Status','Physical work or collateral','Revenue or collections','Costs or servicing','Repositioning or recovery'],...Object.entries(actions).map(([n,p])=>[n,'On hold · scope only',...p])])}><Download size={15}/> Upgrade plans</button></div></div>
 <Categories active={tab}/>
 {tab==='all'&&<div className="screenIntro"><div><div className="eyebrow">Real estate · five-year projections</div><h2>Testing a 20% return</h2>
 <p>Of {original.length+scans.length} property screens, {matches.length} model at 18–22% equity IRR. None stays in that range under stress. Debt and operating businesses use separate cash flows below.</p></div>
 <div className="miniScreen"><div><span>Property</span><span>Base</span><span>Stress</span></div>{matches.map(r=><div key={r.x.address}><b><Link to={newHits.find(([,title])=>title.startsWith(r.x.address))![0]}>{r.x.address} ↗</Link></b><span>{pct(r.base.irr)}</span><span>{pct(r.stress.irr)}</span></div>)}</div></div>}
 <p>All opportunities are on hold. Confirm availability, pricing and records before relying on any figure. <Link to="/diligence">See the evidence register ↗</Link></p>
 {['property','credit','business','housing'].filter(group).map(g=><section key={g} className="bookGroup">
 <h2>{tabs.find(t=>t[0]===g)![1]}</h2>
 {g==='property'&&<p>Two new leads. <Link to="/portfolio?tab=book">Compare the {commercial.length} earlier commercial properties ↗</Link></p>}
 {g==='housing'&&<p>Only two housing purchases remain. We prioritized projected downside IRR, at least five homes, disclosed in-place income and different markets. Jackson is outside the original ten cities. Neither has verified safety, rents or expenses. Mixed-use and other housing files remain in the <Link to="/diligence?show=archive">archive</Link>.</p>}
 {(g==='property'||g==='housing')&&<><p>Five years, 55% loan to value at 6.75%, 30-year amortization, 2% closing costs, a 1% loan fee and 4% selling costs. Stress cuts starting income 10%, removes growth and increases the exit cap by one point. All results are before investor taxes.</p>
 {scans.filter(s=>!!s.x.proxy===(g==='property')).map(s=><Property item={s} key={s.x.address}/>)}</>}
 {g==='credit'&&<><p>These are debt interests secured by real estate. No ownership of the collateral is assumed. Verify priority, legal terms and recovery before considering any return.</p>{notes.map(x=><Note x={x} key={x.name}/>)}</>}
 {g==='business'&&<><p>Seller earnings include owner benefits. Reconcile them to cash available after staffing and reinvestment. Property income and business cash flow must stay separate.</p>{companies.map(x=><Business x={x} key={x.name}/>)}</>}
 </section>)}
 </section>
}
