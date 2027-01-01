import {commercial,archived} from './planbook'
import {count} from './pipelineCount'
import {Link,useSearchParams} from 'react-router-dom'
import {Download,ArrowUpRight,PauseCircle} from 'lucide-react'
import {full,path,targets,projects,type Asset,type Site} from './finance'
import {restriction,register,review,stressCount,registerRows,heather,rentCheck,stressPrice} from './review'
import {cities,pct,usd} from './markets'
import {download} from './Lab'
import './diligence.css'

export function Notice(){
 return <div className="decision"><div className="wrap"><span><PauseCircle size={15}/>{register.length+count} on hold</span><span>Projected returns only · Investment recommendations suspended</span><Link to="/diligence">Review evidence <ArrowUpRight size={14}/></Link></div></div>
}
export function SourceNote({asset:x}:{asset:Asset|Site}){
 const {stage,note,next}=review(x)
 return <div className="recordNote"><div><b>{stage}</b>
 <p>{note?.finding||x.note}</p>
 {note&&<div className="links"><a className="source" target="_blank" rel="noreferrer" href={note.url}>View record ↗</a>{note.extra&&<a className="source" target="_blank" rel="noreferrer" href={note.extra}>Second source ↗</a>}</div>}</div>
 <div><b>{'quoted'in x?'Reconciliation needed':'Design review on hold'}</b><p>{note?next:'Compare the signed leases and rent roll to 12 months of collections, bank deposits and paid expenses. Resolve differences with the owner.'}</p>
 {'quoted' in x&&<a className="source" onClick={()=>{const d=document.querySelector<HTMLDetailsElement>("#reconcile details");if(d)d.open=true}} href="#reconcile">Check monthly records ↓</a>}</div></div>
}
export function UnderReview({asset:x}:{asset:Asset}){
 const threshold=stressPrice(x)
 const check=x.address===heather?rentCheck(x):null
 return <section className="reviewPanel">
 <div className="row"><span className="reviewFlag">On hold</span><Link className="source" to="/diligence">Evidence register ↗</Link></div>
 <h3>Verified performance</h3>
 <div className="truthGrid">{['Signed leases','Collected rent','Operating expenses','Actual NOI','Realized return'].map(t=><div key={t}>{t}<b>Unavailable</b></div>)}</div>
 <SourceNote asset={x}/>
 {check&&<div className="exception"><h3>Three rents, three different outcomes</h3>
 <p>The historical packet lists six units at $850 per month on page 13 and about $995 in the description on page 5. The $1,300 projection assumes renovations. That is a $32,400 annual increase over the rent roll. None establishes today’s collections.</p>
 <div className="scroll" tabIndex={0}><table><thead><tr><th>Rent source</th><th>Monthly / home</th><th>Annual rent</th><th>Modeled NOI</th><th>Year 1 coverage</th><th>5-year IRR</th></tr></thead>
 <tbody>{check.rows.map((r,i)=><tr key={i}><td>{['Historical rent roll','Marketing text','Pro forma'][i]}</td><td>{usd(r.rent)}</td><td>{usd(r.annual)}</td><td>{usd(r.noi)}</td><td>{r.dscr?.toFixed(2)}×</td><td>{pct(r.irr)}</td></tr>)}</tbody></table></div>
 <p>The 7% model requires about {usd(check.floor)} per home per month. Each sensitivity keeps the {usd(x.price)} price, {Math.round((1-check.retained)*100)}% vacancy, {usd(check.cost)} in expenses, financing, reserves and exit cap fixed. The historical packet uses different costs and pricing.</p></div>}
 <div className="stressLine"><span>Downside price at 7% <b>{usd(threshold)}</b></span><span>{pct(1-threshold/x.price)} below snapshot price</span></div>
 <small>Scenario math only. Initial NOI falls 10%, growth is flat and the exit cap rises one percentage point. Reserves and upfront work stay fixed in dollars. No bid is authorized.</small>
 </section>
}
export function Diligence(){
 const [query,set]=useSearchParams()
 const mode=query.get('show')||'all',term=query.get('q')||''
 function change(k:string,v:string){const p=new URLSearchParams(query);if(v)p.set(k,v);else p.delete(k);set(p,{replace:true})}
 const list=register.filter(({asset:x,stage,note,flagged})=>(mode==='all'||(mode==='archive'?'quoted'in x&&archived(x.address):mode==='assets'?'quoted'in x&&!archived(x.address):mode==='sites'?!('quoted'in x):mode==='flags'&&flagged))&&[full(x),stage,note?.finding].join(' ').toLowerCase().includes(term.trim().toLowerCase()))
 return <section className="pad diligence"><div className="eyebrow">Evidence register　/　December 2026 · Selected zoning checks January 1, 2027</div>
 <div className="row"><h1>Due diligence</h1><button disabled={!list.length} onClick={()=>download('astute-evidence',registerRows(list))}><Download size={16}/>Export register</button></div>
 <div className="riskBanner"><span>{count} new leads · December 31</span><Link className="source" to="/portfolio">Review new sources, plans and projections ↗</Link></div>
 <p>The original register below preserves all 70 files, including {targets.length-commercial.length} archived housing and mixed-use records. The original projections remain for audit. Every acquisition and site remains on hold. Public records can identify a conflict, but only supporting documents can establish collected income, paid expenses or a permitted design.</p>
 <div className="truthGrid"><div>Acquisitions on hold<b>{targets.length} / {targets.length}</b></div><div>Sites on hold<b>{projects.length} / {projects.length}</b></div><div>Verified results<b>0 / {register.length}</b></div><div>Modeled base IRR ≥ 7%<b>{targets.filter(t=>t.passes).length} / {targets.length}</b></div><div>Modeled downside IRR ≥ 7%<b>{stressCount} / {targets.length}</b></div></div>
 <p>{projects.filter(p=>p.base.npv<0).length} of {projects.length} development studies have negative modeled NPV at 7%. No design is cleared.</p><details className="compare"><summary>How to verify a property</summary>
 <div className="procedure"><div><h3>Acquisitions</h3><ol><li>Confirm the seller, title, parcel IDs and lease dates. Match each signed lease and amendment to a unit in the dated rent roll.</li><li>For each of 12 consecutive months, reconcile the rent owed after concessions with receipts and bank deposits. Separate arrears, security deposits and other income.</li><li>Tie the operating statement to the general ledger and paid invoices. Separate capital work and debt service. Check taxes, insurance, vacancies and deferred maintenance.</li><li>Open the acquisition and choose “Check monthly records” for its private CSV template. Investigate timing differences and missing sources before using the results.</li></ol></div>
 <div><h3>Development</h3><ol><li>Use the parcel map, survey, zoning letter, overlays and current approvals to establish the permitted envelope, use, floor area and unit count.</li><li>Reconcile each level, opening and balcony with the approved plans, structural details and accessible routes. Match street photos to the measured frontage.</li><li>Obtain rent restrictions, comparable leases, itemized contractor bids, a loan term sheet and an independent schedule.</li></ol></div></div>
 <p>Review every exception with a qualified reviewer and document the source, period and scope before a separate investment decision. Imports, saved lists and model edits cannot release a hold. A realized IRR also requires dated investment cash flows and a realized exit.</p></details>
 <div className="tools filters"><select aria-label="Record group" value={mode} onChange={e=>change('show',e.target.value)}><option value="all">Original register</option><option value="assets">Commercial register</option><option value="archive">Archived acquisitions</option><option value="sites">Development</option><option value="flags">Priority discrepancies and risks</option></select>
 <input type="search" aria-label="Search evidence" value={term} onChange={e=>change('q',e.target.value)} placeholder="Address, city or issue"/><small aria-live="polite">{list.length} on hold</small>{!!query.size&&<button onClick={()=>set({})}>Clear filters</button>}</div>
 {list.map(({asset:x,stage,note,next,requirements})=><article className="dueRow" key={path(x)}>
 <div><small>{cities[x.market]} · {'quoted'in x?(archived(x.address)?'Archive':'Commercial'):'Development'}</small><h3><Link to={path(x)}>{x.address} <ArrowUpRight size={18}/></Link></h3><span className="reviewFlag">{stage}</span></div>
 <div><b>{note?'Source review':'Open question'}</b><p>{note?.finding||x.note}</p>
 <div className="links"><a className="source" target="_blank" rel="noreferrer" href={x.url}>Listing ↗</a>{note&&note.url!==x.url&&<a className="source" target="_blank" rel="noreferrer" href={note.url}>Evidence ↗</a>}{note?.extra&&note.extra!==x.url&&<a className="source" target="_blank" rel="noreferrer" href={note.extra}>More ↗</a>}</div></div>
 <div><b>Next check</b><p>{note?next:requirements[0]}</p><Link className="source" to={path(x)}>{'quoted'in x?'Review financials':'Check zoning'} ↗</Link></div>
 </article>)}
 {!list.length&&<p>No records match these filters.</p>}
 <small>{restriction}</small></section>
}
