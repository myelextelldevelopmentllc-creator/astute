import {Tour} from './Tour'
import {useSearchParams} from 'react-router-dom'
import {Cutaway} from './Cutaway'
import {useState,useRef,useEffect} from 'react'
import {ArrowRight,ArrowLeft,Download,Expand,Printer,X} from 'lucide-react'
import {designFor,letter,portals,type Layout} from './design'
import {type Site,full,keyOf} from './finance'
import {usd,pct} from './markets'
import {research} from './sites'
import {download} from './Lab'
import {Plan,Floor,Sheet} from './Plan'
import type {Home} from './design'
import {Finish} from './Materials'
import {StreetContext,StreetLinks} from './StreetContext'
import {Plot,Balcony,bedLabel} from './Sheets'
import {Elevation} from './Elevation'
import {ft,coreDepth,geometry,story,compass,openings,ellWing} from './drawing'

const num=(v:number)=>v.toLocaleString('en-US',{maximumFractionDigits:1})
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

 const count=d.homes.filter(h=>h.level===i+1&&h.block===0).length
 return <g key={i}><rect x={off} y={y} width={depth-off} height={dy} stroke="#f4f0e6" strokeWidth={max/450} fill={i===0&&spec.retail?'#8c4938':i<parking?'#70675c':i%2?'#b89576':'#c5a180'}/>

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
 const shell=floor===1?spec.retail:0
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
 <small>The volumes show the proposed areas. Verify the layout and structure with an architect. {spec.blocks>1?'Figures refer to building A.':''}</small>
 {selected.length>0&&<div className="calcList">{spec.types.map(([b,,sf],i)=>{
 const group=selected.filter(h=>h.kind===i)
 return group.length?<button key={i} onClick={()=>open(homes.indexOf(group[0]))}><span>{group.length} × {b} bed · {num(sf)} sf</span><strong>Plan {letter(i)} <ArrowRight size={15}/></strong></button>:null
 })}</div>}</div></div>
}
function Evidence({d}:{d:Layout}){
 const {spec,id,site,net,footprint,depth,landDepth,balance}=d
 return <div className="studyGrid">
 <div className="scaleBoard">
 <SiteStudy d={d}/><div className="eyebrow">Side view · one building</div>
 <Section d={d}/>
 <small>Numbers show homes per level. The diagram shows one building. {id===0?'The section uses the variance height and setback.':'The section assumes 10 ft per level.'}</small>
 <div className="calcList">{[
 ['Reported land',spec.lot?num(spec.lot)+' sf':'Unresolved'],
 ['Study footprint',num(footprint)+' sf'],
 ['Site coverage',spec.lot?pct(footprint/spec.lot):'Unknown'],
 ['Gross area / land',spec.lot?(site.area/spec.lot).toFixed(2)+'×':'Unknown'],
 ['Per building',num(spec.span)+' × '+num(depth)+' ft']
 ].map(([k,v])=><div key={k}>{k}<strong>{v}</strong></div>)}</div>
 </div><div><div className="eyebrow">Site review · {id===1||id===13?"January 1, 2027":"December 29, 2026"}</div><h3>{spec.zone}</h3>
 <p>{spec.review}</p>
 {id===6&&<a href="https://www.tdlr.texas.gov/TABS/Search/Print/TABS2023026634" className="source" target="_blank" rel="noreferrer">Texas registration ↗</a>}
 {id===3&&<a href="https://la.urbanize.city/post/sola-impact-plans-136-apartments-and-retail-3501-s-crenshaw-boulevard" target="_blank" rel="noreferrer" className="source">Earlier street view and program ↗</a>}
 {id===0&&<p>The decision describes 18,500 sf of zoning area and a 421.36 sf commercial space. The broker quotes 20,552 gross sf. Reconcile the cellar and exemptions against the filed drawings.</p>}
 <p>{landDepth?'Approximate reported parcel dimensions of '+spec.width+' × '+landDepth+' ft. ':'Parcel geometry is unverified. '}The rectangle tests area only. {id===0?'The study uses the full width and deducts 15 ft from the depth for a rear yard. No projections into required yards are assumed permissible.':id===6?'Study envelope dimensions are approximate. The real lot outline and separation remain unresolved.':'Plate sizes divide the area equally. The study reserves space for circulation and uses proposed unit areas where no schedule is available.'} Verify actual boundaries, setbacks, access, parking, fire egress and open space. Gross area divided by land is a comparison ratio, separate from zoning FAR.</p>
 <div className="calcList">{[['Budgeted building area',site.area],['Apartment targets',net],['Commercial allowance',spec.retail],['Unassigned gross area',balance]].map(([k,v])=><div key={k}>{k}<strong>{num(+v)} sf</strong></div>)}</div>
 <small>Unassigned area must accommodate walls, circulation, structure, services and any additional program. A positive balance alone cannot confirm fit.</small>
 <div className="links">{[[site.url,'Listing'],[spec.source,id===6?'Building A plan':id===19?'A1.0 concept':id===0?'Board resolution':id===10?'PHFA proposal':'Additional source'],[portals[site.market],'City planning'],[research[site.market].cityUrl,'Permit process']].filter(([url])=>url).map(([url,t])=><a key={t} className="source" href={url} target="_blank" rel="noreferrer">{t} ↗</a>)}</div>
 </div></div>
}

const streets=[
 "The lot faces West 24th between Sixth and Seventh. The BSA record puts it on the north side. Check the street wall and the upper setback against the filed sheets.",
 "The West 52nd frontage is about 25 feet. Check the heights and openings of the adjoining buildings before setting the side walls.",
 "The broker places the lot at the northwest corner of Vernon and San Pedro. The study faces Vernon. Verify curb cuts and the second street edge.",
 "The point uses 3519 within the marketed three-address assembly. The earlier application puts the building at the northwest corner of Crenshaw and 36th. The long elevation faces Crenshaw. The final courtyard and the connection between the two wings need drawings.",
 "Check the Thorndale street number and transit frontage against the deed. No specific adjoining buildings have been assumed.",
 "The combined parcel has about 58.58 ft of frontage. The space between buildings and the alley connection are provisional.",
 "The architectural sheet identifies the entry side. The distance from Ellington Street, orientation of the second block and drive aisle are unknown.",
 "This model excludes the adjacent 2109 tract. Verify the Semmes Street frontage and utility access independently.",
 "The map point uses 1414 N 5th, also identified as 338 E Willetta in the city record. The public material describes a downtown podium and rooftop terrace. The layout illustrates opening positions. Check the approved elevations and historic review for this frontage.",
 "The 20-home sales package includes garages and surface parking. Driveways and garage locations are unresolved.",
 "This is a historic rehabilitation at Germantown and Chelten. Verify the real masonry openings. The study tests two shopfronts and residential floors within a rectangular envelope.",
 "The permit index lists 1638 Ridge. Verify whether the project includes 1640 and identify the shared property line.",
 "This is part of a larger tract. Use the listing map to identify the proposed split. A road search alone cannot locate the building pads.",
 "Check both 204 and 210. Verify existing homes, yard lines and access before assuming replacement is feasible.",
 "The lower shop is oriented toward El Cajon Boulevard. The final frontage, curb access and neighboring heights remain open.",
 "Confirm the number of parcels and locate the four existing homes. The illustration shows only the proposed new apartments.",
 "The principal frontage is on 12th Street. The potential route to the interstate service road needs an easement check.",
 "The 7100 W Camp Wisdom address is a proxy from a similar listing. The ZIP codes differ and the street number remains unconfirmed. Match the tract to the broker map and recorded boundaries before comparing the street scene.",
 "The listing locates this tract near I-35W and the hospital district. Check the plan set for actual curb cuts and adjacent development.",
 "Compare the 5.068-acre multifamily parcel on the Balch Street plan with the larger tract across the road. The townhouse phase is excluded."
]
function Key({d}:{d:Layout}){
 return <div className="sheetKey"><span><b>W</b> Light blue window</span><span><b>SD</b> Teal slider, entry or shopfront</span><span><b>S</b> Stairs</span><span><b>L</b> Lift where shown</span><span><i/> Common circulation</span><span><i/> Shop</span><span><i/> Unassigned</span><span>Arcs show door swings</span><span className="connKey">Red dashes · possible balcony connections</span><small>Dimensions in feet. Study front at bottom. Structural supports and permitted projections are unverified. {d.id===0?'West 24th is south of the lot. The street grid is angled.':'Bearings are provisional. Verify the street edge and true north.'}</small></div>
}
function SiteStudy({d}:{d:Layout}){
 const {landDepth,spec,W,depth,id}=d
 const width=spec.width||W,length=landDepth||depth
 const gap=(width-spec.blocks*W)/(spec.blocks+1)
 return <div className="scaleBoard">
 <div className="eyebrow">{landDepth?'Reported lot dimensions':'Footprint only · no surveyed outline'}</div>
 <Sheet id={id} w={width} h={length} label="Building footprint and available lot dimensions">
 {landDepth>0&&<rect width={width} height={length} fill="#d4e1c9" stroke="#53705a" strokeWidth=".32"/>}
 {Array.from({length:landDepth?spec.blocks:1},(_,i)=>{
 const x=landDepth?gap+(gap+W)*i:0
 return <g key={i}><rect x={x} y={length-depth} width={W} height={depth} fill="#c69170" stroke="#694434" strokeWidth=".23"/>
 {id===0&&<path d={'M0 '+(length-15)+'h'+W} stroke="white" strokeWidth=".35" strokeDasharray="1 1"/>}
 <text x={x+W/2} y={length-depth/2} textAnchor="middle" fontSize={W*.095} fill="white">{letter(i)}</text></g>
 })}
 </Sheet><small>{landDepth?'Green indicates the residual site. Placement is assumed.':'One representative building. An acreage figure cannot establish boundaries or setbacks.'} Study front at bottom. {id===0?'Dashed line marks the 15 ft upper setback.':''}</small></div>
}

export default function Studio({site,changed,apply,rent}:{site:Site;changed:boolean;apply:(n:number)=>void;rent:number}){
 const d=designFor(site),{homes,id,spec,counts}=d, m=research[site.market]
 const [query]=useSearchParams()
 const tour=query.get('tour'),start=homes.findIndex(h=>h.code===(tour==='building'?query.get('unit'):tour))
 const [view,show]=useState(tour?9:2),[at,choose]=useState(start>=0?start:Math.max(0,homes.findIndex(h=>h.front&&!h.block))),[values,set]=useState<Record<string,string>>({})
 const home=homes[at],zoom=useRef<HTMLDialogElement>(null),root=useRef<HTMLElement>(null)
 useEffect(()=>{
  if(!tour)return
  const frame=requestAnimationFrame(()=>root.current?.querySelector('.studioTabs')?.scrollIntoView({block:'start'}))
  return ()=>cancelAnimationFrame(frame)
 },[tour])
 const reveal=()=>requestAnimationFrame(()=>{
  const tabs=root.current?.querySelector('.studioTabs')
  if(tabs&&tabs.getBoundingClientRect().top<0)tabs.scrollIntoView({block:'start'})
 })
 const [applied,flag]=useState(false)
 const options=['Elevations','Furnished plans','Site & zoning','Finishes','Rent check','Building levels','Floor plans','Street context','Cutaway','3D tour']
 const [projected,project]=useState(true)
 const [block,setBlock]=useState(home.block),[level,setLevel]=useState(start>=0?home.level:1),[front,face]=useState(start<0||home.front)
 const [inside,enter]=useState(start>=0&&tour!=='building'),[dark,night]=useState(query.get('light')==='night')
 function selectHome(h:Home){choose(homes.indexOf(h));setBlock(h.block);setLevel(h.level);face(h.front)}
 const floor=story(d,level,block)
 const g=geometry(home)
 function changeFloor(b:number,l:number){
  setBlock(b);setLevel(l)
  const k=homes.findIndex(h=>h.block===b&&h.level===l)
  if(k>=0)choose(k)
 }
 function goHome(h:Home){selectHome(h);enter(true);show(1);zoom.current?.close();reveal()}
 function changeView(i:number){
  if(view===1){setBlock(home.block);setLevel(home.level);face(home.front)}
  show(i);reveal()
 }
 const floorArt=<Floor d={d} block={block} level={level} selected={home} open={goHome}/>
 const focus=home.block===block&&home.level===level&&(home.front===front||id===6)
 const exterior=<Elevation d={d} perspective={projected} open={goHome} front={front} block={block} focus={focus?home.code:undefined}/>


 const schedules=spec.types.map((_,i)=>{
  const target=values['t'+i]??'',gross=values['g'+i]??'',utility=values['u'+i]??''
  const valid=(v:string)=>v!==''&&Number.isFinite(+v)&&+v>=0&&+v<=100000
  const limit=valid(gross)&&valid(utility)&&+gross>=+utility?+gross-+utility:null
  const acceptable=valid(target)&&+target>0&&((gross===''&&utility==='')||(limit!==null&&+target<=limit))
  return {target,gross,utility,acceptable,limit}
 })
 const average=schedules.reduce((sum,r,i)=>sum+Number(r.target)*counts[i],0)/homes.length
 const good=schedules.every(s=>s.acceptable)
 const schedule=()=>download('homes-'+keyOf(site),[[full(site),'On hold · schematic study only · verify against approved drawings'],['Study unit','Block','Floor','Type','Beds','Baths','Proposed sf','Study width ft','Study depth ft','Plan note','Orientation basis','Study exposure','Window / door widths ft','Balcony width ft','Balcony depth ft','Balcony area sf','Projection and structure','Modeled beds (inches)','User rent','User gross cap','User utility deduction','Net ceiling','Basis'],...homes.map(h=>{
  const r=schedules[h.kind]
  return [h.code,letter(h.block),h.level,letter(h.kind),h.beds,h.baths,h.sf,+h.width.toFixed(3),+h.depth.toFixed(3),id===6?'Width excludes 4 ft closet extension. Area is the floor average.':'Concept rectangle. Verify against approved drawings.',id===0?'Street grid approx.':'Assumed',id===6?'Front + rear':compass(id)[h.front?2:0],(id===6?'Front 3.5 / 6 and rear 3.5':openings(h).map(k=>ft(k.w)).join(' / ')+(id===5?' and sides 6 / 4.2':'')),h.deck?+geometry(h).balcony.toFixed(3):0,h.deck,+(geometry(h).balcony*h.deck).toFixed(2),h.deck?'Unverified · engineer review required':id===0?'Ground-floor condition unresolved':'None shown',Array.from({length:h.beds},(_,i)=>bedLabel(h,i)).join(' / '),r.target,r.gross,r.utility,r.limit??'Unverified',spec.source||site.url]
 })])
 return <section ref={root} className="studio" aria-label="Architectural study">
 <div className="studioTabs">{[9,2,7,0,6,8,1,5,3,4].map(i=><button key={i} aria-pressed={view===i} onClick={()=>changeView(i)}>{options[i]}</button>)}</div>
 {(id===1||id===13)&&<p className="discrepancy"><strong>Design hold.</strong> {id===1?'The study has ten one-bedroom apartments. If Clinton §96-104 applies, two must have two bedrooms.':'The eight-home study assumes two distinct lots. Review the five-home limit per platted lot before relying on the layout.'}</p>}
 {id===19&&<p className="discrepancy"><strong>Open space needs review.</strong> The <a className="source" target="_blank" rel="noreferrer" href={spec.source}>A1.0 concept ↗</a> lists 2.28 acres required and about 1.27 provided. Resolve this 1.01-acre difference with the city before relying on the 120-home plan.</p>}
 {id===6&&<p className="discrepancy"><a className="source" target="_blank" rel="noreferrer" href={spec.source}>Building A · A2.00 ↗</a> informs the floor study. The second building, furniture, window details and unit areas remain assumptions.</p>}
 {changed&&<p className="discrepancy">The model size or home count has changed. Drawings remain tied to the original {site.units} homes and {num(site.area)} gross sf.</p>}
 {id===0&&<p className="discrepancy"><b>Balcony count unresolved.</b> The applicant described 23 homes with balconies. The plans show 22 on levels 2–12. Confirm the ground-floor condition on the approved sheets.</p>}
 <div className="studioBody">
 {view===9&&<Tour d={d} home={home} pick={selectHome} inside={inside} enter={enter} dark={dark} night={night} open={goHome} floor={()=>{selectHome(home);changeView(6)}} street={()=>changeView(7)}/>}
 <div hidden={view!==7}>{<StreetContext d={d} block={block} pick={b=>changeFloor(b,level)} context={streets[id]}/>}</div>
 {view===6&&<div className="buildingSheet">
 <div className="planTop"><div><div className="eyebrow">Building {letter(block)}　/　Level {level}</div><h2>{floor.homes.length?floor.homes.length+' '+(floor.homes.length===1?'home':'homes')+(floor.retail?' + retail':''):floor.retail?'Retail & access':level<=d.parking?'Parking podium':'Entry & services'}</h2></div>
 <div className="links">
 {spec.blocks>1&&<select aria-label="Select building" value={block} onChange={e=>changeFloor(+e.target.value,level)}>{Array.from({length:spec.blocks},(_,i)=><option key={i} value={i}>Building {letter(i)}</option>)}</select>}
 <select aria-label="Floor level" value={level} onChange={e=>changeFloor(block,+e.target.value)}>{Array.from({length:d.floors},(_,i)=><option key={i} value={i+1}>Level {i+1} of {d.floors}</option>)}</select><button onClick={()=>zoom.current?.showModal()}><Expand size={16}/> Enlarge floor</button></div></div>
 <div className="drawingField">{floorArt}</div>
 <div className="links"><Plot d={d} block={block} level={level}/><Plot d={d} block={block} level={level} all/><button onClick={schedule}><Download size={15}/> Home schedule</button></div>
 <p className="plotText">Open the downloaded sheets in a browser. Print on 36 × 24 in paper at 100% with headers off. Check the scale bar.</p>
 <Key d={d}/>
 {floor.homes.length>0&&<><p>Choose a home to see its furniture, windows and dimensions.</p><div className="doors">{floor.homes.map(h=><button key={h.code} aria-pressed={h===home} onClick={()=>goHome(h)}>{h.code} · {h.beds}BR · {h.sf} sf</button>)}</div></>}
 <div className="calcList">
 <div>Floor envelope<strong>{ft(floor.W)} × {ft(floor.H)}</strong></div>
 {floor.units.map(({w,area},i)=><div key={i}>Shop {i+1} · width × depth<strong>{ft(w)} × {ft(floor.shopD)} · {area} sf</strong></div>)}
 <div>Balconies on this level<strong>{floor.homes.filter(h=>h.deck).length} · {num(floor.homes.reduce((s,h)=>s+geometry(h).balcony*h.deck,0))} exterior sf</strong></div>
 <div>Stair allowances<strong>{id===6?'2 paired entries · 8′ each':floor.stairs.length+' × 8.5′ × 16′'}</strong></div>
 {floor.homes.length>0&&id!==6&&<div>{id===0||id===1||id===5?'Core zone depth':'Shared hall and service band'}<strong>{ft(coreDepth(d,floor))}</strong></div>}
 <div>Area outside apartments and shops, including cores<strong>{num(floor.W*floor.H-floor.retail-floor.homes.reduce((v,h)=>v+h.sf,0))} sf</strong></div></div>
 {id===6&&<p><a href={spec.source} target="_blank" rel="noreferrer" className="source">JMK · Building A drawing A2.00 ↗</a> reports 3,406 sf per floor. Entrances are paired along the front. The recess dimensions and the division into four homes are approximate. {block?'Building B assumes the same arrangement.':''}</p>}
 {id===10&&level===1&&<p>The two stores follow the <a href="https://www.phfa.org/forms/crfp/2024_crfp_awarded_project_summaries.pdf#page=4" className="source" target="_blank" rel="noreferrer">state funding summary ↗</a>. Their equal share of the space is assumed.</p>}
 <small>Study diagram only. Core footprints repeat vertically. Allow for partitions, shafts, landings, accessible routes, exit separation and discharge. Stair symbols do not establish tread counts or compliant egress. {floor.stairs.length===1?'Single-stair feasibility needs specific code review. ':''}{id===3?'The two bars require a daylight court and connections. The ground-floor commercial area is in A. ':''}{!floor.homes.length?'Service, parking and tenant fit-out are unresolved. ':''}Area checks do not establish buildability.</small>
 </div>}
 {view===0&&<div className="studyGrid">
 <div><div className="printVisual">{exterior}<button className="stretch" onClick={()=>zoom.current?.showModal()} aria-label="Enlarge exterior"><Expand size={18}/></button></div>
 <div className="links"><button aria-pressed={front} onClick={()=>face(true)}>Front</button><button aria-pressed={!front} onClick={()=>face(false)}>Rear</button><button onClick={()=>project(!projected)}>{projected?'Flat elevation':'3D view'}</button>
 {spec.blocks>1&&<select aria-label="Elevation building" value={block} onChange={e=>changeFloor(+e.target.value,level)}>{Array.from({length:spec.blocks},(_,i)=><option key={i} value={i}>Building {letter(i)}</option>)}</select>}
 </div>
 <p className="caption">Building {letter(block)} · {front?'Front':'Rear'} · {ft(d.W)} wide. {focus?'Gold marks '+home.code+'. ':''}{id===5&&front?'This side shows the shared entrance. Open Rear to select an apartment.':'Select an apartment window to open its plan.'} Lighting and trees are illustrative.</p>
 <details className="contextBox" open><summary>Compare the real street</summary>
 <p>{streets[id]}</p>
 <StreetLinks d={d}/><div className="links"><button onClick={()=>changeView(7)}>Compare a street photo</button>
 {spec.source&&<a href={spec.source} className="source" target="_blank" rel="noreferrer">{id===6?'Plan A2.00':id===19?'Site plan':id===0?'Board record':'Project source'} ↗</a>}</div>
 <small>Street View may show a nearby panorama. Adjacent buildings and camera alignment are unverified and omitted from the drawing.</small></details></div>
 <div><div className="eyebrow">Exterior concept　/　{String(id+1).padStart(2,'0')}</div><h2>{spec.name}</h2>
 <p>{spec.finish}. {spec.blocks>1?spec.blocks+' buildings, each with '+d.floors+' levels.':d.floors+' levels in the study.'}</p>
 <div className="studyStats"><span><b>{site.units}</b>Homes</span><span><b>{num(site.area)}</b>Gross sf</span><span><b>{num(d.net)}</b>Apartment sf</span></div>
 <div className="calcList">{spec.types.map(([beds,baths,sf],i)=><button key={i} onClick={()=>goHome(homes.find(h=>h.kind===i)!)}><span>{counts[i]} × {beds} bed · {baths} bath</span><strong>{num(sf)} sf <ArrowRight size={15}/></strong></button>)}</div>
 <p className="caption">{id===6?'A2.00 informs Building A. B repeats its arrangement by assumption.':id===8?'Unit sizes and counts follow the offering.':id===0||id===10?'Bedroom mix follows the published proposal. Apartment sizes are illustrative.':'Apartment types and areas are proposed.'} Windows and balconies follow the study plans. Dimensions, placement and finishes require independent review. {id===3?'A and B are two unverified wings of one development.':''}</p>
 <button className="primary" onClick={()=>changeView(6)}>View floor plans <ArrowRight size={15}/></button></div></div>}
 {view===1&&<div className="studyGrid"><div className="printVisual furnishedBoard"><Plan home={home}/><button className="stretch" aria-label="Enlarge plan" onClick={()=>zoom.current?.showModal()}><Expand size={18}/></button></div>
 <div><div className="eyebrow">Furnished study　/　{at+1} of {homes.length}</div><h2>Home {home.code}</h2>
 <div className="unitSwitch"><button disabled={!at} aria-label="Previous apartment" onClick={()=>goHome(homes[at-1])}><ArrowLeft size={16}/></button>
 <select aria-label="Choose an apartment" value={at} onChange={e=>goHome(homes[+e.target.value])}>{homes.map((h,i)=><option key={h.code} value={i}>{h.code} · {h.beds} bed · {h.sf} sf</option>)}</select>
 <button aria-label="Next apartment" disabled={at===homes.length-1} onClick={()=>goHome(homes[at+1])}><ArrowRight size={16}/></button></div>
 <div className="studyStats"><span><b>{num(home.sf)}</b>Interior sf</span><span><b>{home.beds}</b>Bedrooms</span><span><b>{home.baths}</b>Baths</span></div>
 <p>Building {letter(home.block)} · Level {home.level} · {id===6?'Front and rear':home.front?'Front':'Rear'} · {compass(id)[home.front?2:0]} {id===0?'approx.':'assumed'}. {id===6?'Area is one quarter of the reported floor total.':id===8?'Unit area from the offering.':'Proposed area.'} Exterior dimensions exclude balconies.</p>
 <div className="links"><button className="primary" onClick={()=>changeView(6)}>Locate on floor</button><button onClick={()=>{enter(true);changeView(9)}}>Explore in 3D</button><button onClick={()=>changeView(0)}>See elevation</button></div>
 <div className="calcList">
 {id===6?<><div>Main bay<strong>26.5′ × {ft(home.depth)}</strong></div><div>Rear extension<strong>4′ × {ft(ellWing(home))}</strong></div><div>Bedrooms · approximate<strong>14′ × 12.4′ / 10.6′ × 12.7′</strong></div><div>Windows · front / rear<strong>3.5′ + 6′ / 3.5′</strong></div><div>Entry<strong>Paired stair landing</strong></div></>:<><div>Apartment<strong>{ft(home.width)} × {ft(home.depth)}</strong></div>
 <div>Each bedroom bay<strong>{ft(g.room)} × {ft(g.rh)}</strong></div>
 <div>Living zone width<strong>{ft(g.lw)}</strong></div>
 <div>Each bath<strong>5.25′ × 7.2′</strong></div>
 <div>Glazing widths<strong>{openings(home).map(k=>ft(k.w)).join(' / ')}{g.narrow?' / 6′ / 4.2′':''}</strong></div>
 <div>Balcony<strong>{home.deck?ft(g.balcony)+' × '+ft(home.deck):'None shown'}</strong></div></>}
 </div><Key d={d}/>
 <p className="caption">Drawn in feet. Beds in room order (inches) · {Array.from({length:home.beds},(_,i)=>bedLabel(home,i)).join(' / ')}. Sofa 84 × 36 in. {id!==6?'The dining table is about 39 in across. ':''}Entry doors are 36 in wide. Verify clearances, partitions, actual openings and balcony permissions.</p>
 <Balcony home={home}/><p className="plotText">The unit sheet prints on 36 × 24 in paper at 100% with browser headers off. Check the scale bar.</p>
 <div className="links"><Plot d={d} block={block} level={level} home={home}/><button onClick={()=>changeView(3)}>See finishes</button><button onClick={schedule}><Download size={15}/> All homes CSV</button><button onClick={()=>window.print()}><Printer size={15}/> Print with deck</button></div>
 </div></div>}
 {view===8&&<Cutaway d={d} open={goHome}/>}
 {view===5&&<Massing d={d} open={n=>goHome(homes[n])}/>}
 {view===2&&<Evidence d={d}/>}
 {view===3&&<Finish d={d} home={home}/>}
 {view===4&&<div className="rentPanel"><div className="eyebrow">Monthly rent per home</div><h2>Check the rent schedule</h2>
 <p>The financial model uses {usd(rent)} per home. The starting reference is a <a href={m.rentUrl} target="_blank" rel="noreferrer">{usd(m.rent)} citywide one-bedroom average</a> from {m.date}. No verified property rent limit is on file. {id===3?'The reported 15 restricted homes require a separate schedule. The model applies an average without a verified restriction adjustment.':id===10?'Vernon Hall was proposed as affordable housing. Obtain the regulatory agreement and income bands.':''}</p>
 <p>Enter proposed rent by type. If a gross ceiling applies, enter that ceiling and the required monthly utility deduction, including zero if applicable. Use only where all homes of that type follow the same terms. Verify program rules, set-asides and other deductions separately.</p>
 {schedules.map((r,i)=><div key={i} className="rentLine"><b>{counts[i]} × {spec.types[i][0]} bed<small>Type {letter(i)} · {spec.types[i][2]} sf</small></b>
 {['Proposed rent','Gross ceiling','Utility deduction'].map((label,j)=>{const key='tgu'[j]+i;return <label key={key}>{label}<input type="number" min="0" max="100000" step=".01" placeholder={j?'Unknown':'Enter USD'} value={values[key]??''} onChange={e=>{flag(false);set({...values,[key]:e.target.value})}}/></label>})}
 <span aria-live="polite">{r.limit===null?r.gross||r.utility?'Check limit inputs':'Limit unknown':<>Net cap {usd(r.limit)}{+r.target>r.limit&&<strong> · Above limit</strong>}</>}</span></div>)}
 <div className="links"><button className="primary" disabled={!good||changed||average<1||average>100000} onClick={()=>{apply(average);flag(true)}}>{good?'Apply '+usd(average)+' average to deck':'Enter valid rents'}</button><button onClick={schedule}><Download size={15}/> All homes CSV</button></div>
 <small role="status">{applied&&Math.abs(rent-average)<.005?'Average applied below. ':''}A blank cap means unverified. This calculation tests entered amounts only. Edits stay on this page.</small></div>}
 </div>
 <dialog ref={zoom} className={view===6?"look wideLook":"look"} aria-label="Enlarged design"><button className="stretch" aria-label="Close enlarged view" onClick={()=>zoom.current?.close()}><X/></button><div className="zoomScroll">{view===0?exterior:view===6?floorArt:<Plan home={home}/>}</div><small>{site.address} · {view===0?'Concept elevation':view===6?'Level '+level:home.code+' · furnished concept'} · Subject to approval</small></dialog>
 <div className="planPrint"><h3>Furnished apartment studies</h3><p>{full(site)} · {site.units} homes. Proposed layouts only. Verify dimensions, zoning, rent limits and approvals before use.</p>
 <figure><Elevation d={d} block={home.block} front={home.front} focus={home.code}/><figcaption>{home.front?'Front':'Rear'} · Building {letter(home.block)} · conceptual</figcaption></figure>
 <figure><Plan home={home}/><figcaption>Selected · {home.code} · {home.sf} sf</figcaption></figure>
 <div className="printFloor"><Floor d={d} block={view===1?home.block:block} level={view===1?home.level:level} selected={home}/><Key d={d}/></div>
 {spec.types.map(([b,ba,sf],i)=><figure key={i}><Plan home={homes.find(h=>h.kind===i)!}/><figcaption>Example {letter(i)} · {counts[i]} homes · {b} bed / {ba} bath · {num(sf)} sf</figcaption></figure>)}
 <p>{spec.review}</p></div>
 </section>
}
