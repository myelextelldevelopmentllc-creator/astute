import {useState,useRef} from 'react'
import {ArrowRight,ArrowLeft,Download,Expand,Printer,X} from 'lucide-react'
import {designFor,letter,portals,type Layout} from './design'
import {type Site,full,keyOf} from './finance'
import {usd,pct} from './markets'
import {research} from './sites'
import {download} from './Lab'
import {Plan} from './Plan'
import './studio.css'

const num=(v:number)=>v.toLocaleString('en-US',{maximumFractionDigits:1})
export function Exterior({site}:{site:Site}){
 const {id,spec}=designFor(site)
 const index=id%4,group=Math.floor(id/4)
 return <span className="facade"><img src={import.meta.env.BASE_URL+'design/'+group+'.webp'} loading="lazy" alt={'Illustrative exterior for '+spec.name} style={{left:index%2?'-104%':'-1%',top:index<2?'-1%':group===0?'-110.5%':'-104%',height:group===0&&index>=2?'211%':undefined}}/></span>
}
function Section({d}:{d:Layout}){
 const {id,spec,depth,floors,parking}=d
 const height=id===0?117+11/12:floors*10
 const dy=height/floors
 const max=Math.max(depth,height)
 const pad=max*.1
 return <svg role="img" aria-label={'Side section with '+floors+' levels per building'} className="sectionArt" viewBox={[-pad,-pad,depth+pad*2,height+pad*2].join(' ')}>
 <path d={'M-'+pad+' '+height+'h'+(depth+pad*2)} stroke="#7c7260" strokeWidth={max/300}/>
 {Array.from({length:floors},(_,i)=>{
 const y=height-(i+1)*dy,off=id===0&&i>=6?15:0
 const windows=Math.max(2,Math.floor((depth-off)/10))
 const dx=(depth-off)/windows
 const count=d.homes.filter(h=>h.level===i+1&&h.block===0).length
 return <g key={i}><rect x={off} y={y} width={depth-off} height={dy} stroke="#f4f0e6" strokeWidth={max/450} fill={i===0&&spec.retail?'#8c4938':i<parking?'#70675c':i%2?'#b89576':'#c5a180'}/>
 {Array.from({length:windows},(_,j)=><rect key={j} x={off+dx*(j+.25)} y={y+dy*.24} width={dx*.5} height={dy*.55} fill={i===0&&spec.retail?'#efd8b6':'#584a42'}/>)}
 <text x={depth+pad*.2} y={y+dy*.66} fontSize={Math.min(dy*.52,max/22)} fill="#593138">{count||'–'}</text></g>
 })}</svg>
}
function Massing({d,open}:{d:Layout;open:(at:number)=>void}){
 const {spec,id,homes,depth,landDepth,floors,parking}=d
 const [floor,pick]=useState(floors)
 const [angle,turn]=useState(32)
 const a=angle*Math.PI/180,s=Math.sin(a),c=Math.cos(a)
 const width=spec.span, lotWidth=spec.width||width,lotDepth=landDepth||depth
 const height=id===0?117+11/12:floors*10
 const dz=height/floors,step=id===0&&floor>6?15:0
 const pad=Math.max(height,lotWidth,lotDepth)*.08
 const point=(x:number,y:number,z:number)=>[(x*c+y*s),(x*s-y*c)*.46-z*.888].join(',')
 const rect=(x:number,y:number,z:number,w:number,l:number)=>[point(x,y,z),point(x+w,y,z),point(x+w,y+l,z),point(x,y+l,z)].join(' ')
 const block=(lotWidth-spec.blocks*width)/(spec.blocks+1)
 const selected=homes.filter(h=>h.level===floor&&h.block===0)
 const net=selected.reduce((v,h)=>v+h.sf,0)
 const shell=floor===1?spec.retail/spec.blocks:0
 const plate=width*(depth-step)
 const current=floor<=parking?'Parking podium':shell?(net?'Homes and retail':'Commercial base'):net?'Residential':'Entry and services'
 const top=lotDepth*c*.46+height*.888
 const count=landDepth?spec.blocks:1
 return <div className="studyGrid">
 <div className="scaleBoard">
 <div className="eyebrow">{landDepth?'Reported lot · rectangular study':'One building · boundary unverified'}</div>
 <svg className="blockModel" role="img" aria-label={'Dimensional massing, level '+floor+' highlighted'} viewBox={[-pad,-top-pad,lotWidth*c+lotDepth*s+2*pad,top+lotWidth*s*.46+2*pad].join(' ')}>
 <polygon points={rect(0,0,0,lotWidth,lotDepth)} stroke="#8a806b" strokeWidth={pad*.03} strokeDasharray={landDepth?undefined:pad*.18} fill={landDepth?'#d6ddc5':'#e4d6be'}/>
 {Array.from({length:count},(_,index)=>{
 const x=landDepth?block+index*(width+block):0
 return <g key={index} stroke="#fff9ef" strokeWidth={pad*.029}>
 {Array.from({length:floors},(_,i)=>{
 const y=id===0&&i>=6?15:0,z=i*dz,t=z+dz
 const active=i===floor-1,upper=i>=floor
 return <g key={i} opacity={upper ? .1 : 1}>
 <polygon points={[point(x+width,y,z),point(x+width,depth,z),point(x+width,depth,t),point(x+width,y,t)].join(' ')} fill={active?'#873e2a':'#9b735b'}/>
 <polygon points={[point(x,y,z),point(x+width,y,z),point(x+width,y,t),point(x,y,t)].join(' ')} fill={active?'#bd6040':'#cfa987'}/>
 <polygon points={rect(x,y,t,width,depth-y)} fill={active?'#e79b71':'#e7cbaa'}/>
 </g>
 })}</g>
 })}
 </svg>
 <label className="orbit">View angle<input aria-label="View angle" type="range" min="5" max="85" value={angle} onChange={e=>turn(+e.target.value)}/>{angle}°</label>
 <small>Orange shows the selected level. {landDepth?'Lot lines and placement are approximate.':'The base shows the assumed footprint only.'} {id===0?'Height and upper setback follow the resolution. Floor heights are averaged.':'Study height assumes 10 ft per level.'}</small></div>
 <div><div className="eyebrow">{spec.blocks} {spec.blocks===1?'building':'buildings'} · {floors} levels each</div><h2>{current}</h2>
 <div className="unitSwitch"><button aria-label="Lower level" disabled={floor===1} onClick={()=>pick(floor-1)}><ArrowLeft size={16}/></button>
 <select aria-label="Choose a level" value={floor} onChange={e=>pick(+e.target.value)}>{Array.from({length:floors},(_,i)=><option key={i} value={i+1}>Level {i+1} of {floors}</option>)}</select>
 <button aria-label="Higher level" disabled={floor===floors} onClick={()=>pick(floor+1)}><ArrowRight size={16}/></button></div>
 <div className="calcList">{[['Level dimensions',num(width)+' × '+num(depth-step)+' ft'],['Study plate per building',num(plate)+' sf'],['Apartment area',num(net)+' sf'],['Commercial area',num(shell)+' sf'],[floor<=parking?'Parking and services':'Remaining area',num(plate-net-shell)+' sf']].map(([k,v])=><div key={k}>{k}<strong>{v}</strong></div>)}</div>
 {id===0&&<p>Upper floors step back 15 ft above level 6. The area here measures the outer rectangle. See Site &amp; zoning for the separate floor area calculation.</p>}
 {floor<=parking&&<p>This parking level is outside the budgeted area. Price the podium separately.</p>}
 <small>This study checks area only. The architect still needs to place the apartments, corridors, stairs and structural supports. {spec.blocks>1?'Figures refer to one typical building.':''}</small>
 {selected.length>0&&<div className="calcList">{spec.types.map(([b,,sf],i)=>{
 const group=selected.filter(h=>h.kind===i)
 return group.length?<button key={i} onClick={()=>open(homes.indexOf(group[0]))}><span>{group.length} × {b} bed · {num(sf)} sf</span><strong>Plan {letter(i)} <ArrowRight size={15}/></strong></button>:null
 })}</div>}</div></div>
}
function Evidence({d}:{d:Layout}){
 const {spec,id,site,net,footprint,depth,landDepth,balance}=d
 return <div className="studyGrid">
 <div className="scaleBoard">
 <div className="eyebrow">Side view · one building</div>
 <Section d={d}/>
 <small>Numbers show homes per level. Windows are symbolic. {id===0?'The section uses the variance height and setback.':'The section assumes 10 ft per level.'}</small>
 <div className="calcList">{[
 ['Reported land',spec.lot?num(spec.lot)+' sf':'Unresolved'],
 ['Study footprint',num(footprint)+' sf'],
 ['Site coverage',spec.lot?pct(footprint/spec.lot):'Unknown'],
 ['Gross area / land',spec.lot?(site.area/spec.lot).toFixed(2)+'×':'Unknown'],
 ['Per building',num(spec.span)+' × '+num(depth)+' ft']
 ].map(([k,v])=><div key={k}>{k}<strong>{v}</strong></div>)}</div>
 </div><div><div className="eyebrow">Site review · December 28, 2026</div><h3>{spec.zone}</h3>
 <p>{spec.review}</p>
 {id===0&&<p>The decision describes 18,500 sf of zoning area and a 421.36 sf commercial space. The broker quotes 20,552 gross sf. Reconcile the cellar and exemptions against the filed drawings.</p>}
 <p>{landDepth?'Approximate reported parcel dimensions of '+spec.width+' × '+landDepth+' ft. ':'Parcel geometry is unverified. '}The rectangle tests area only. {id===0?'The footprint uses the full width less the rear yard.':'The footprint uses equal floor plates.'} Verify actual boundaries, setbacks, access, parking, fire egress and open space. Gross area divided by land is a comparison ratio, separate from zoning FAR.</p>
 <div className="calcList">{[['Budgeted building area',site.area],['Apartment targets',net],['Commercial allowance',spec.retail],['Unassigned gross area',balance]].map(([k,v])=><div key={k}>{k}<strong>{num(+v)} sf</strong></div>)}</div>
 <small>Unassigned area must accommodate walls, circulation, structure, services and any additional program. A positive balance alone cannot confirm fit.</small>
 <div className="links">{[[site.url,'Listing'],[spec.source,id===0?'Board resolution':id===10?'PHFA proposal':'Additional source'],[portals[site.market],'City planning'],[research[site.market].cityUrl,'Permit process']].filter(([url])=>url).map(([url,t])=><a key={t} className="source" href={url} target="_blank" rel="noreferrer">{t} ↗</a>)}</div>
 </div></div>
}

export default function Studio({site,changed,apply,rent}:{site:Site;changed:boolean;apply:(n:number)=>void;rent:number}){
 const d=designFor(site),{homes,id,spec,counts}=d, m=research[site.market]
 const [view,show]=useState(0),[at,choose]=useState(0),[values,set]=useState<Record<string,string>>({})
 const home=homes[at],zoom=useRef<HTMLDialogElement>(null)
 const [applied,flag]=useState(false)
 const options=['Exterior','Furnished plans','Site & zoning','Finishes','Rent check','Building levels']
 const schedules=spec.types.map((_,i)=>{
  const target=values['t'+i]??'',gross=values['g'+i]??'',utility=values['u'+i]??''
  const valid=(v:string)=>v!==''&&Number.isFinite(+v)&&+v>=0&&+v<=100000
  const limit=valid(gross)&&valid(utility)&&+gross>=+utility?+gross-+utility:null
  const acceptable=valid(target)&&+target>0&&((gross===''&&utility==='')||(limit!==null&&+target<=limit))
  return {target,gross,utility,acceptable,limit}
 })
 const average=schedules.reduce((sum,r,i)=>sum+Number(r.target)*counts[i],0)/homes.length
 const good=schedules.every(s=>s.acceptable)
 const schedule=()=>download('homes-'+keyOf(site),[[full(site),'Illustrative program only · verify against approved drawings'],['Study unit','Block','Floor','Type','Beds','Baths','Proposed sf','Study width ft','Study depth ft','User rent','User gross cap','User utility deduction','Net ceiling','Basis'],...homes.map(h=>{
  const r=schedules[h.kind]
  return [h.code,letter(h.block),h.level,letter(h.kind),h.beds,h.baths,h.sf,h.width,h.depth,r.target,r.gross,r.utility,r.limit??'Unverified',spec.source||site.url]
 })])
 return <section className="studio" aria-label="Architectural study">
 <div className="studioTabs">{options.map((k,i)=><button key={k} aria-pressed={view===i} onClick={()=>show(i)}>{k}</button>)}</div>
 {changed&&<p className="discrepancy">The model size or home count has changed. Drawings remain tied to the original {site.units} homes and {num(site.area)} gross sf.</p>}
 <div className="studioBody">
 {view===0&&<div className="studyGrid">
 <div className="printVisual"><Exterior site={site}/><button className="stretch" onClick={()=>zoom.current?.showModal()} aria-label="Enlarge exterior"><Expand size={18}/></button></div>
 <div><div className="eyebrow">Exterior concept　/　{String(id+1).padStart(2,'0')}</div><h2>{spec.name}</h2>
 <p>{spec.finish}. {spec.blocks>1?spec.blocks+' buildings, each with '+d.floors+' levels.':d.floors+' levels in the study.'}</p>
 <div className="studyStats"><span><b>{site.units}</b>Homes</span><span><b>{num(site.area)}</b>Gross sf</span><span><b>{num(d.net)}</b>Apartment sf</span></div>
 <div className="calcList">{spec.types.map(([beds,baths,sf],i)=><button key={i} onClick={()=>{choose(homes.findIndex(h=>h.kind===i));show(1)}}><span>{counts[i]} × {beds} bed · {baths} bath</span><strong>{num(sf)} sf <ArrowRight size={15}/></strong></button>)}</div>
 <p className="caption">{id===8?'Unit sizes and counts follow the offering.':id===0||id===10?'Bedroom mix follows the published proposal. Apartment sizes are illustrative.':'Apartment types and areas are proposed.'} AI exterior imagery suggests materials and character. Floor counts, neighbors and placement may differ. See the site study for dimensions and outstanding approvals.</p>
 <button className="primary" onClick={()=>show(1)}>Explore furnished plans <ArrowRight size={15}/></button></div></div>}
 {view===1&&<div className="studyGrid"><div className="printVisual"><Plan home={home}/><button className="stretch" aria-label="Enlarge plan" onClick={()=>zoom.current?.showModal()}><Expand size={18}/></button></div>
 <div><div className="eyebrow">Furnished study　/　{at+1} of {homes.length}</div><h2>Home {home.code}</h2>
 <div className="unitSwitch"><button disabled={!at} aria-label="Previous apartment" onClick={()=>choose(at-1)}><ArrowLeft size={16}/></button>
 <select aria-label="Choose an apartment" value={at} onChange={e=>choose(+e.target.value)}>{homes.map((h,i)=><option key={h.code} value={i}>{h.code} · {h.beds} bed · {h.sf} sf</option>)}</select>
 <button aria-label="Next apartment" disabled={at===homes.length-1} onClick={()=>choose(at+1)}><ArrowRight size={16}/></button></div>
 <div className="studyStats"><span><b>{num(home.sf)}</b>Interior sf</span><span><b>{home.beds}</b>Bedrooms</span><span><b>{home.baths}</b>Baths</span></div>
 <p>Building {letter(home.block)}, level {home.level}. Layout {letter(home.kind)} applies to {counts[home.kind]} homes. {id===8?'The offering supplies the unit areas.':'Net area is a design target.'} The diagram uses a {home.width} × {home.depth.toFixed(2)} ft rectangle with indicative walls and furniture.</p>
 <small>Unit IDs, orientation, windows and internal layouts are conceptual. Gross-to-net adjustments, structural grids, clearances and accessible routes need architectural review.</small>
 <div className="links"><button onClick={schedule}><Download size={15}/> All homes CSV</button><button onClick={()=>window.print()}><Printer size={15}/> Print with deck</button></div>
 </div></div>}
 {view===5&&<Massing d={d} open={n=>{choose(n);show(1)}}/>}
 {view===2&&<Evidence d={d}/>}
 {view===3&&<div className="studyGrid"><img className="interior" src={import.meta.env.BASE_URL+'design/interior.webp'} alt="Shared concept with oak cabinets, quartz worktop, linen sofa and a round table"/>
 <div><div className="eyebrow">Proposed material palette</div><h2>Warm oak &amp; stone</h2><p>{spec.finish}. The shared interior study uses a durable rental finish package.</p>
 <div className="materials">{[['#bc946b','Oak-look plank','Living rooms and bedrooms'],['#ece8de','Warm white quartz','Kitchen counters'],['#bd8859','Light oak veneer','Flat-panel cabinets'],['#363532','Matte black','Pulls and plumbing fixtures'],['#d1c9ba','Porcelain tile','Bath floors and wet walls']].map(([c,t,f])=><div key={c}><i style={{background:c}}/><span>{t}<small>{f}</small></span></div>)}</div>
 <small>Shared AI finish reference. Furniture illustrates scale. Confirm products, quantities, accessibility and installed prices before including these selections in a bid.</small></div></div>}
 {view===4&&<div className="rentPanel"><div className="eyebrow">Monthly rent per home</div><h2>Check the rent schedule</h2>
 <p>The financial model uses {usd(rent)} per home. The starting reference is a <a href={m.rentUrl} target="_blank" rel="noreferrer">{usd(m.rent)} citywide one-bedroom average</a> from {m.date}. No verified property rent limit is on file. {id===10?'Vernon Hall was proposed as affordable housing. Obtain the regulatory agreement and income bands.':''}</p>
 <p>Enter proposed rent by type. If a gross ceiling applies, enter that ceiling and the required monthly utility deduction, including zero if applicable. Use only where all homes of that type follow the same terms. Verify program rules, set-asides and other deductions separately.</p>
 {schedules.map((r,i)=><div key={i} className="rentLine"><b>{counts[i]} × {spec.types[i][0]} bed<small>Type {letter(i)} · {spec.types[i][2]} sf</small></b>
 {['Proposed rent','Gross ceiling','Utility deduction'].map((label,j)=>{const key='tgu'[j]+i;return <label key={key}>{label}<input type="number" min="0" max="100000" step=".01" placeholder={j?'Unknown':'Enter USD'} value={values[key]??''} onChange={e=>{flag(false);set({...values,[key]:e.target.value})}}/></label>})}
 <span aria-live="polite">{r.limit===null?r.gross||r.utility?'Check limit inputs':'Limit unknown':<>Net cap {usd(r.limit)}{+r.target>r.limit&&<strong> · Above limit</strong>}</>}</span></div>)}
 <div className="links"><button className="primary" disabled={!good||changed||average<1||average>100000} onClick={()=>{apply(average);flag(true)}}>{good?'Apply '+usd(average)+' average to deck':'Enter valid rents'}</button><button onClick={schedule}><Download size={15}/> All homes CSV</button></div>
 <small role="status">{applied&&Math.abs(rent-average)<.005?'Average applied below. ':''}A blank cap means unverified. This calculation tests entered amounts only. Edits stay on this page.</small></div>}
 </div>
 <dialog ref={zoom} className="look" aria-label="Enlarged design"><button className="stretch" aria-label="Close enlarged view" onClick={()=>zoom.current?.close()}><X/></button>{view===0?<Exterior site={site}/>:<Plan home={home}/>}<small>{site.address} · {view===0?'Illustrative exterior':home.code+' · furnished concept'} · Subject to approval</small></dialog>
 <div className="planPrint"><h3>Furnished apartment studies</h3><p>{full(site)} · {site.units} homes. Proposed layouts only. Verify dimensions, zoning, rent limits and approvals before use.</p>
 {spec.types.map(([b,ba,sf],i)=><figure key={i}><Plan home={homes.find(h=>h.kind===i)!}/><figcaption>Type {letter(i)} · {counts[i]} homes · {b} bed / {ba} bath · {num(sf)} sf</figcaption></figure>)}
 <p>{spec.review}</p></div>
 </section>
}
