import {useRef,useState} from 'react'
import {Link,useSearchParams} from 'react-router-dom'
import {ArrowUpRight,Download,Expand,Printer,X} from 'lucide-react'
import {studies,type ReuseStudy} from './reuse'
import {ReusePlan} from './ReusePlan'
import './renovations.css'

const url=(i:number)=>import.meta.env.BASE_URL+'design/reuse-'+i+'.webp'
const path=(id:string)=>'/development/renovations?building='+id
const area=(v:number)=>v.toLocaleString('en-US')+' sf'
export function RenovationLink({name}:{name:string}){
 const study=studies.find(t=>t.name===name)
 if(!study)return null
 return <Link to={path(study.id)} className="renLink"><img src={url(study.ref)} alt="" loading="lazy"/><span><small>Illustrative renovation · on hold</small><b>Rendering & floor plans</b></span><ArrowUpRight size={19}/></Link>
}
function Project({s}:{s:ReuseStudy}){
 const [level,choose]=useState(0),[inside,show]=useState(false)
 const [zoom,magnify]=useState(false)
 const modal=useRef<HTMLDialogElement>(null),board=useRef<HTMLDivElement>(null)
 const floor=s.levels[level]
 const picture=url(inside?7:s.ref)
 const view=<ReusePlan floor={floor} name={s.name}/>
 function save(){
  const svg=board.current?.querySelector('svg')
  if(!svg)return
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}))
  a.download='astute-'+s.id+'-concept-'+(level+1)+'.svg'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 }
 return <div aria-live="polite">
 <div className="renLead">
 <div>
 <a href={picture} className="renPhoto" target="_blank" rel="noreferrer"><img src={picture} alt={s.name+' · generated renovation concept'}/><span>Generated concept <Expand size={14}/></span></a>
 {s.ref===0&&<div className="links"><button aria-pressed={!inside} onClick={()=>show(false)}>Street</button><button aria-pressed={inside} onClick={()=>show(true)}>Kitchen & living</button></div>}
 </div>
 <div className="renText"><div className="eyebrow">{s.market}　/　Study 0{s.ref+1}</div>
 <h2>{s.name}</h2><span className="reviewFlag">On hold · Zoning unresolved</span>
 <p><strong>Listing evidence</strong>　{s.basis}</p>
 <p><strong>Renovation concept</strong>　{s.scope}</p>
 <p><strong>Before design</strong>　{s.check}</p>
 <div className="links"><Link className="primary" to={s.href}>Financial review ↗</Link><a className="source" href={s.listing} target="_blank" rel="noreferrer">Offering ↗</a>
 {s.photo&&s.photo!==s.listing&&<a className="source" href={s.photo} target="_blank" rel="noreferrer">Photo reference ↗</a>}
 {s.cityUrl&&<><a className="source" href={s.cityUrl} target="_blank" rel="noreferrer">Zoning lookup ↗</a>
 <a className="source" target="_blank" rel="noreferrer" href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s.name+', '+s.market)}>Check street ↗</a></>}</div></div>
 </div>
 <section className="renSheet"><div className="row"><h2>Floor plans</h2>
 <div className="links"><button onClick={()=>modal.current?.showModal()}><Expand size={15}/> Enlarge</button><button onClick={save}><Download size={15}/> Save SVG</button><button onClick={()=>window.print()}><Printer size={15}/> Print</button></div></div>
 <div className="row"><div className="links">{s.levels.map((l,i)=><button key={l.title} aria-pressed={i===level} onClick={()=>choose(i)}>{l.title}</button>)}</div>
 <strong>{area(floor.area)} on this level · {area(s.total)} drawn in total</strong></div>
 <div ref={board} className="renBoard" tabIndex={0} aria-label="Scale drawing">{view}</div>
 <div className="renKey"><span>Blue glazing</span><span>Rust door swings</span><span>Sand circulation</span><span>S · stair</span>{s.ref<3&&<span>BR · bedroom　BA · bath　Bed 60 × 80 in</span>}<span>Bar length · 10 ft</span></div>
 <p>All dimensions, north, room positions and openings are assumed. The symbols share one scale. Wall thicknesses, equipment clearances and building services need field verification. No private balcony is assumed.</p>
 <details><summary>Room and area schedule · {floor.parts.length} zones</summary>
 <div className="scroll"><table><thead><tr><th>Space</th><th>Width</th><th>Depth</th><th>Gross diagram area</th></tr></thead><tbody>
 {floor.parts.map(p=><tr key={p.x+'-'+p.y}><td>{p.use==='stair'?'Stair ':''}{p.label}{p.n?' · '+p.n+' BR':''}</td><td>{p.w} ft</td><td>{p.h} ft</td><td>{area(p.w*p.h)}</td></tr>)}</tbody></table></div></details>
 </section>
 <dialog ref={modal} className="renZoom" aria-label="Enlarged floor plan"><div className="row"><strong>{s.name} · {floor.title}</strong><div className="links"><button aria-pressed={zoom} onClick={()=>magnify(!zoom)}>{zoom?'Fit drawing':'Zoom in'}</button><button aria-label="Close drawing" onClick={()=>modal.current?.close()}><X size={19}/></button></div></div><div tabIndex={0} className={'renBoard'+(zoom?' magnified':'')}>{view}</div></dialog>
 </div>
}
export default function Renovations(){
 const [params]=useSearchParams()
 const s=studies.find(t=>t.id===params.get('building'))||studies[0]
 return <section className="pad ren">
 <div className="eyebrow">Development　/　Existing buildings</div><h1>Renovation studies</h1>
 <div className="pipelineTabs"><Link to="/development">Ground-up & rehabilitation</Link><Link aria-current="page" to="/development/renovations">Acquisition renovations <span>{studies.length}</span></Link></div>
 <p>Explore seven renovation concepts. The images illustrate materials and neighborhood character. Actual surroundings, permits, layouts and costs remain unverified. No proposed improvement has been credited to earnings.</p>
 <div className="renIndex" aria-label="Select a building">{studies.map(t=><Link key={t.id} to={path(t.id)} aria-current={s.id===t.id?'true':undefined}><img src={url(t.ref)} alt=""/><b>{t.name}</b></Link>)}</div>
 <Project key={s.id} s={s}/>
 </section>
}
