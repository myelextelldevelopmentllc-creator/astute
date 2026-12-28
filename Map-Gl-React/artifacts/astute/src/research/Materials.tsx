import {useId} from 'react'
import type {Home,Layout} from './design'
import {palette,ft,geometry} from './drawing'
import {Elevation} from './Elevation'

function Kitchen({home}:{home:Home}){
 const uid=useId().replace(/[^a-z0-9]/gi,'')
 const url=(key:string)=>'url(#'+uid+key+')'
 const [face,trim,oak]=palette(home.id)
 const houston=home.id===6
 const w=houston?12.05:geometry(home).runWidth
 const fridge=houston?w-2.45:.06, stove=houston?4.24:w-2.8
 const start=houston?0:2.6
 const mirror=home.mirror!==home.front
 const count=Math.floor((w-2.6)/1.54)
 const panel=(w-2.6)/count
 return <svg viewBox={[-1.1,-.88,w+2.2,11.5].join(' ')} className="joinery" role="img" aria-label={'Proposed kitchen wall, '+ft(w)+' with '+(home.id===8?'shaker':'slab')+' doors'}>
 <defs>
 <linearGradient id={uid+'steel'}><stop stopColor="#a19e95"/><stop offset=".14" stopColor="#dddddb"/><stop offset=".72" stopColor="#b5b5af"/><stop offset="1" stopColor="#8c8f8e"/></linearGradient>
 <linearGradient id={uid+'wash'} x2=".3" y2="1"><stop stopColor="#675033" stopOpacity=".36"/><stop offset=".5" stopColor="#ffedc1" stopOpacity=".15"/><stop offset="1" stopColor="#725039" stopOpacity=".09"/></linearGradient>
 <pattern width=".5" height=".5" patternUnits="userSpaceOnUse" id={uid+'tile'}><rect width=".5" height=".5" fill="#e7e5db"/><path d="M0 0h.5M0 .25h.5M0 0v.25M.25 .25V.5" stroke="#bab2a2" strokeWidth=".022"/></pattern>
 <pattern width=".48" height="3" patternUnits="userSpaceOnUse" id={uid+'grain'}><rect width=".48" height="3" fill={oak}/><path d="M.08 0Q.1 2 .075 3M.16 0V3M.32 0Q.37 1 .32 3M.44 0V3" stroke={trim} strokeWidth=".014" opacity=".24"/></pattern>
 </defs>
 <rect x="-1.1" y="-.88" width={w+2.2} height="11.5" fill="#f4efe4"/>
 <g transform={mirror?'translate('+w+' 0) scale(-1 1)':undefined}>
 <rect y=".12" width={w} height="8.4" fill="#e9dfcd"/>
 <rect y="8" width={w} height=".48" fill={trim}/>
 <rect y="3.78" width={w} height="1.72" fill={home.id===8?url('tile'):'#f9f6ef'}/>
 {[.6,5.48].map((y,j)=><g key={y}>
 {Array.from({length:count},(_,k)=>{
 const x=start+k*panel,h=j?2.65:3.23
 return <g key={k}>
 <rect x={x} y={y} width={panel-.013} height={h} fill={url('grain')} stroke="#654a37" strokeWidth=".029"/>
 {home.id===8&&<rect x={x+.16} y={y+.16} width={panel-.32} height={h-.32} fill="#7f573414" stroke="#896546" strokeWidth=".03"/>}
 <rect x={x+(k%2 ? .13:panel-.19)} y={y+(j ? .29:2.36)} width=".046" height=".59" rx=".015" fill={trim}/></g>
 })}
 </g>)}
 <rect y="3.83" width={w} height="1.56" fill={url('wash')}/>
 <rect y="5.34" width={w} height=".16" fill="#fffdf7" stroke="#c7baa6" strokeWidth=".02"/>
 <rect x={fridge} y="1.63" width="2.45" height="6.83" fill={url('steel')} stroke="#625e55" strokeWidth=".052"/>
 <path d={'M'+fridge+' 6.25h2.45m-1.23-4.6V6.2'} stroke="#282621" strokeWidth=".042"/>
 <path d={'M'+(fridge+1.07)+' 4v1.55m.3 0V4'} stroke="#575451" strokeWidth=".085"/>
 <rect x={stove} y="5.17" width="2.4" height="3.27" fill={url('steel')} stroke="#615b54" strokeWidth=".04"/>
 <rect x={stove+.15} y="6" width="2.1" height="1.75" rx=".08" fill="#413e38"/>
 <rect x={stove+.21} y="6.25" width="1.98" height=".11" fill="#ddd7d0"/>
 {[.3,.9,1.5,2.1].map(n=><circle key={n} cx={stove+n} cy="5.6" r=".12" fill={trim}/>)}
 <rect x={stove-.03} y="3.14" width="2.5" height=".86" fill={url('steel')}/>
 {!houston&&<g><path d="M3.74 5.34v-.84q0-.52.34-.52t.34.49" fill="none" stroke={trim} strokeWidth=".085"/><rect x="2.95" y="5.28" width="2.04" height=".07" fill="#858982"/></g>}
 <rect width={w} height="8.48" fill={url('wash')} opacity=".39"/>
 <path d={'M0 8.51H'+w} stroke={face} strokeWidth=".08"/>
 </g>
 <path d={'M0 9v.45m0-.21H'+w+'m0-.24v.45'} stroke="#604b3b" strokeWidth=".035" fill="none"/>
 <text x={w/2} y="10.05" fontSize=".45" fill="#4a3931" textAnchor="middle">{ft(w)} · main cabinet run</text>
 </svg>
}
export function Finish({d,home}:{d:Layout;home:Home}){
 const {spec,id}=d
 const [face,trim,oak,timber,metal,tile]=palette(id)
 const ell=id===6
 return <div className="studyGrid">
 <div><Kitchen home={home}/><p className="caption">Home {home.code} · cabinet study. Width follows the main counter and appliance wall. Returns, clearances and panel sizes need a cabinet maker’s drawings.</p>
 <Elevation d={d} front={home.front} block={home.block} focus={home.code} perspective/></div>
 <div><div className="eyebrow">Proposed finish schedule · {spec.name}</div><h2>{timber} &amp; {metal.toLowerCase()}</h2>
 <div className="materials">{[[face,spec.finish,'Facade reference'],[trim,metal,'Frames and hardware'],[oak,timber+(id===8?' shaker':' flat panel'),'Kitchen cabinet finish'],[ell?'#d4b99a':oak,ell?'Sand carpet':timber+' plank',ell?'Bedrooms':'Living rooms and bedrooms'],['#eee7da',tile+' tile',ell?'Family room, kitchen and baths':'Bathrooms'],['#f9f6ef','Warm white quartz','Kitchen counters']].map(([color,label,room])=><div key={label}><i style={{background:color}}/><span>{label}<small>{room}</small></span></div>)}</div>
 {ell?<p><a className="source" href={spec.source} target="_blank" rel="noreferrer">Sheet A2.00 ↗</a> calls for carpet in the bedrooms and tile in the family room, kitchen and bathrooms. The kitchen sink faces the family room. Confirm finish grades against specifications.</p>:id===8?<p>The <a className="source" href={spec.source} target="_blank" rel="noreferrer">Phoenix offering ↗</a> describes plank flooring, shaker cabinetry, quartz, subway tile, stainless appliances and laundry in each home. Confirm hookups.</p>:<p>The proposed package uses flat panels and quartz counters. No approved specifications were available.</p>}
 <small>Colors, products and installed prices remain subject to approval. Appliances and fittings are indicative.</small>
 </div></div>
}
