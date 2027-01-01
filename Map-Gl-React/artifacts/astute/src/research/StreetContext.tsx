
import {useState,useEffect,useRef} from 'react'
import {ArrowUpRight,Camera,MapPin} from 'lucide-react'
import {Elevation} from './Elevation'
import {streetPoints} from './streetPoints'
import {letter,type Layout} from './design'
import {ft} from './drawing'
import {full} from './finance'
import './street.css'

const shots=[
 ['Full block','50% 50%','A level view from across the street shows the roofline, both neighbors and the full width of the sidewalk.'],
 ['Terraces','50% 26%','Recessed terraces sit between brick piers. A real design needs a door, a guard and a structural connection on every applicable floor.'],
 ['Storefront','50% 94%','A separate residential entry sits beside a glazed shop. Check the entrances, curb and accessible route on the ground-floor plan.'],
 ['Neighbors','17% 42%','Compare cornices, setbacks and daylight at the shared edge. Match these to measured site photos before presenting a proposal.']
]
const benchmark=import.meta.env.BASE_URL+'design/streetscape.webp'
export function StreetReference(){
 const [active,set]=useState(0)
 return <aside className="bench" aria-label="Rendering reference">
 <div className="streetFrame"><img src={benchmark} alt="Fictional five-story brick building with inset terraces, a neighborhood bookshop and brownstones on each side" style={{transformOrigin:shots[active][1],transform:active?'scale(2.22)':'scale(1)'}}/><span>Illustration · fictional block</span></div>
 <div className="streetIntro">
 <div className="eyebrow">Architectural reference</div><h2>At street level</h2>
 <p>This visual study explores light, materials and context. All 20 sites still need zoning and drawing checks before a site-specific rendering can be released.</p>
 <div className="links">{shots.map(([name],i)=><button key={name} aria-pressed={i===active} onClick={()=>set(i)}>{name}</button>)}</div>
 <p className="shotText" aria-live="polite">{shots[active][2]}</p>
 <a href={benchmark} target="_blank" rel="noreferrer">Open full image <ArrowUpRight size={14}/></a></div></aside>
}
export function panorama(address:string){
 const p=streetPoints[address]
 return p?'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+encodeURIComponent(p.lat+','+p.lng):null
}
export function StreetLinks({d}:{d:Layout}){
 const {site}=d,p=streetPoints[site.address],pano=panorama(site.address)
 return <div className="links">
 {pano&&<a href={pano} className="primary" target="_blank" rel="noreferrer"><MapPin size={16}/> Street View ↗</a>}
 <a className="source" target="_blank" rel="noreferrer" href={site.url}>Listing photos ↗</a>
 {p&&<a href={p.url} className="source" target="_blank" rel="noreferrer">Address source ↗</a>}
 <a className="source" href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(full(site))} target="_blank" rel="noreferrer">Map ↗</a>
 </div>
}
const fallback=[42,50,10,78]
const limits=[['Width',2,125],['Center',0,100],['Ground line',0,95],['Opacity',0,100]] as const
export function StreetContext({d,block,pick,context}:{d:Layout;block:number;pick:(block:number)=>void;context:string}){
 const [url,setURL]=useState(''),[issue,warn]=useState(''),[adjust,set]=useState(fallback),[on,show]=useState(true)
 const input=useRef<HTMLInputElement>(null)
 useEffect(()=>()=>{if(url)URL.revokeObjectURL(url)},[url])
 const [width,x,y,opacity]=adjust
 function photo(f?:File){
  if(!f)return
  if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>20*1024*1024){warn('Choose a JPEG, PNG or WebP up to 20 MB.');return}
  warn('');setURL(URL.createObjectURL(f));set(fallback);show(true)
 }
 return <div className="studyGrid">
 <div>
 {url?<div className="photoStage"><img src={url} onError={()=>{setURL('');warn('Cannot read this image. Choose another photo.')}} alt="Local street photograph for visual comparison"/>
 <div className="photoOverlay" style={{width:width+'%',left:x+'%',bottom:y+'%',opacity:on?opacity/100:0}}><Elevation d={d} block={block} isolated/></div>
 <span>{on?'Concept overlay · approximate alignment':'Original photo'}</span></div>:
 <div className="entryPhoto"><a href={import.meta.env.BASE_URL+'design/entry-'+d.id+'.webp'} target="_blank" rel="noreferrer"><img src={import.meta.env.BASE_URL+'design/entry-'+d.id+'.webp'} alt={d.spec.finish+' · illustrative street-level study'}/></a><strong>{d.spec.finish}</strong><p>Generated material study. Surroundings and openings are illustrative. Check dimensions and balconies in the coordinated drawings. Add a street photo below to compare building {letter(block)} with the actual block.</p><small>{ft(d.W)} across · {d.floors} levels · concept on hold</small></div>}
 <div className="links photoTools">
 <input type="file" hidden ref={input} accept="image/jpeg,image/png,image/webp" onChange={e=>{photo(e.currentTarget.files?.[0]);e.currentTarget.value=''}}/>
 <button onClick={()=>input.current?.click()}><Camera size={16}/> {url?'Replace photo':'Add street photo'}</button>
 {url&&<><button aria-pressed={on} onClick={()=>show(!on)}>{on?'Show original':'Show overlay'}</button><button onClick={()=>set(fallback)}>Reset</button><button onClick={()=>{warn('');setURL('')}}>Remove</button></>}
 {d.spec.blocks>1&&<select aria-label="Context building" value={block} onChange={e=>pick(+e.target.value)}>{Array.from({length:d.spec.blocks},(_,i)=><option key={i} value={i}>Building {letter(i)}</option>)}</select>}
 </div>
 {issue&&<p role="alert">{issue}</p>}
 {url&&<div className="photoAdjust">{limits.map(([label,min,max],i)=><label key={label}>{label} · {adjust[i]}%<input type="range" min={min} max={max} step={.5} value={adjust[i]} disabled={!on} onChange={e=>set(adjust.map((a,j)=>i===j?Number(e.target.value):a))}/></label>)}</div>}
 <small>Use your own front-facing photograph. The image stays in this tab. Width and height change together. Alignment is manual and cannot establish surveyed dimensions or a camera match.</small>
 </div>
 <div><div className="eyebrow">Existing street · {d.site.address}</div><h3>Check the frontage</h3>
 <StreetLinks d={d}/>
 <p>{context}</p>
 <p>{d.id===12?'No reliable point is available for the proposed split. Use the listing map and recorded parcel boundaries.':'Street View opens the nearest available panorama. Check the date, street number, and both neighbors before relying on the view.'}</p>
 <p>For a photo comparison, align the base with the sidewalk. Adjust the center and width to the frontage. Toggle the original to compare the roofline and entrances.</p>
 <small>Only the selected front elevation is shown. Recesses, depth, street slope, foreground objects and lens distortion require a measured model and camera survey.</small></div>
 </div>
}
