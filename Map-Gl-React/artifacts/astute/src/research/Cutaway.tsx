import {useState} from 'react'
import {letter,type Layout,type Home} from './design'
import {compass,coreDepth,deckStudy,ellWing,ft,openings,palette,story} from './drawing'
import {Floor,Unit} from './Plan'
import './cutaway.css'

type Slice={d:Layout;block:number;level:number;selected?:Home;pick:(h:Home)=>void}
type Plate=ReturnType<typeof story>
const sf=(n:number)=>n.toLocaleString('en-US',{maximumFractionDigits:2})+' sf'
const xy=(x:number,y:number)=>'translate('+x+' '+y+')'
// Orthographic basis. Each face shares the same world coordinates in feet.
const a=Math.cos(Math.PI/6),b=.5,c=.57,z=Math.sqrt(1-c*c)
const matrix=(...values:number[])=>'matrix('+values.join(' ')+')'
const plane=(offset:number)=>matrix(a,b*c,-b,a*c,0,offset)
const side=(w:number,offset:number)=>matrix(-b,a*c,0,z,a*w,b*c*w+offset)
const street=(depth:number,offset:number)=>matrix(a,b*c,0,z,-b*depth,a*c*depth+offset)
const useLabel=(d:Layout,f:Plate,level:number)=>level<=d.parking?'Parking podium':f.retail?(f.homes.length?'Homes + retail':'Retail'):f.homes.length?'Residential':d.id===3?'Service area':'Lobby'

function LowerLevel({d,f,offset,height,ground}:{d:Layout;f:Plate;offset:number;height:number;ground:boolean}){
 const {H,W,homes,units,entries}=f
 const [wall,metal]=palette(d.id)
 const glass='#536466'
 return <g data-lower="floor">
  <g transform={plane(offset)}><rect width={W} height={H} fill="#c9c0ae" stroke="#726257" strokeWidth=".22"/></g>
  <g transform={side(W,offset)}>
   <rect width={H} height={height} fill={wall}/><rect width={H} height={height} fill="#302329" opacity=".35"/>
   <path d={'M0 .2H'+H} stroke={metal} strokeWidth=".4"/>
   {d.id===5&&<rect x={H-22.7} y="1.6" width="4.2" height="5.6" fill={glass} stroke={metal} strokeWidth=".2"/>}
   {ground&&![0,1,5,6].includes(d.id)&&<rect x={d.spine+d.hall/2-1.7} y="2.6" width="3.4" height={height-2.6} fill="#372e2b"/>}
  </g>
  <g transform={street(H,offset)}>
   <rect width={W} height={height} fill={wall}/>
   <rect width={W} height=".36" fill={metal}/>
   {homes.flatMap(h=>openings(h,true).map(({x,w,door},i)=>{
    const bh=height-(door?1.7:3.65)
    return <g key={h.code+i} transform={xy(x,1.45)} data-opening={h.code}>
     <rect width={w} height={bh} fill={glass} stroke={metal} strokeWidth=".28"/>
     <path d={'M.6 .3V'+bh+'M.6 .5H'+w} stroke="#c3d6d0" strokeWidth=".46" opacity=".45"/>
     <path d={'M'+w/2+' 0V'+bh+'M0 1.22H'+w} stroke={metal} strokeWidth=".17"/>
    </g>
   }))}
   {units.map(({x,w})=><g key={x} transform={xy(x+.64,1.5)}>
    <rect width={w-1.28} height={height-1.5} fill={glass}/>
    {Array.from({length:Math.ceil((w-1.28)/4)},(_,i)=><path key={i} transform={xy(i*(w-1.28)/Math.ceil((w-1.28)/4),0)} d={'M0 0V'+(height-1.5)} stroke={metal} strokeWidth=".25"/>)}
    <rect width={w-1.28} height="1.7" fill={metal}/>
   </g>)}
   {entries.map(e=><rect key={e.x} x={e.x} width={e.w} y="1.6" height={height-(e.door?1.65:3.6)} fill={e.loading?'#382e29':glass} stroke={metal} strokeWidth=".28"/>)}
  </g>
  {homes.map(h=>{
   const deck=deckStudy(h)
   if(!deck||!h.front)return null
   const {x,w,depth}=deck
   const foot=offset+height*z
   return <g key={h.code} data-ledge={h.code}>
    <g transform={plane(foot)}><rect x={x} y={H} width={w} height={depth} fill="#edd9ba" stroke={metal} strokeWidth=".22"/></g>
    <g transform={side(x+w,foot-3.58*z)}><rect y="0" x={H} width={depth} height="3.58" fill={metal} fillOpacity=".36" stroke={metal} strokeWidth=".17"/></g>
    <g transform={street(H+depth,foot-3.58*z)}><rect x={x} width={w} height="3.58" fill={metal} fillOpacity=".38" stroke={metal} strokeWidth=".2"/>
     {Array.from({length:10},(_,j)=><path key={j} d={'M'+(x+w*j/10)+' 0v3.58'} stroke={metal} strokeWidth=".13"/>)}
    </g>
   </g>
  })}
 </g>
}

function Circulation({d,f,level}:{d:Layout;f:Plate;level:number}){
 const {W,H,stairs,lift,central,retail,units,shopD,entries,homes}=f
 const hall=d.id===5?3.4:coreDepth(d,f)
 const y=central&&level>1?homes[0].depth:d.spine
 const mint='#c1d9cf'
 return <g>
  <rect width={W} height={H} fill={retail&&!central?mint:'#e4ded0'} stroke="#422e29" strokeWidth=".5"/>
  {d.id!==6&&(!retail||central)&&<rect y={y} width={W} height={hall} fill={mint}/>}
  {central&&<rect x="16.5" width={W-16.5} y={d.spine} height={(level===1?H:homes[1].y)-d.spine} fill={mint}/>}
  {units.map(({x,w,area},i)=><g key={x} data-shop={area}>
   <rect x={x} y={H-shopD} width={w} height={shopD} fill="#ddad8e" stroke="#643e2d" strokeWidth=".32"/>
   <path d={'M'+(x+.64)+' '+H+'h'+(w-1.28)} stroke="#036879" strokeWidth=".58"/>
   <text x={x+w/2} y={H-shopD/2+1} fontSize={Math.min(w/5,3)} textAnchor="middle">Retail {i+1}</text>
  </g>)}
  {!homes.length&&!retail&&<text x={W/2} y={H*.26} fontSize={Math.min(W/10,4)} textAnchor="middle">{useLabel(d,f,level)}</text>}
  {stairs.map(({x,y,angle},i)=>{
   const wing=angle===3
   const w=wing?8:8.5,deep=wing?H-y:16
   return <g data-core="stair" key={i} transform={xy(x,y)+(angle===1?' translate(16 0) rotate(90)':angle===2?' translate(8.5 16) rotate(180)':'')}>
    <rect width={w} height={deep} fill={wing?mint:'#dbc0a1'} stroke="#643e2d" strokeWidth=".23"/>
    {wing&&<rect x=".22" y="6.75" width="3.86" height={deep-6.75} fill="#dbc0a1"/>}
    {Array.from({length:wing?15:10},(_,j)=><path key={j} stroke="#936d4e" strokeWidth=".16" d={'M.22 '+(wing?6.75+j*.87:3.4+j)+'h'+(wing?3.86:8)}/>)}
    <text x={w/2} y={wing?4:9.1} stroke="#dbc0a1" strokeWidth=".68" paintOrder="stroke" fontSize="3" textAnchor="middle">S</text>
   </g>
  })}
  {lift&&<g data-core="lift" transform={xy(lift.x,lift.y)}><rect width="7.6" height="7.7" fill="#acb8bd" stroke="#514c4b" strokeWidth=".18"/><text x="3.8" y="4.8" textAnchor="middle" fontSize="3">L</text></g>}
  {level===1&&![0,1,5,6].includes(d.id)&&<path d={'M0 '+(d.spine+d.hall/2-1.7)+'v3.4M'+W+' '+(d.spine+d.hall/2-1.7)+'v3.4'} stroke="#036879" strokeWidth=".55"/>}
  {entries.map(e=><path key={e.x} d={'M'+e.x+' '+H+'h'+e.w} stroke={e.door?'#036879':'#5ab9c6'} strokeWidth=".52"/>)}
 </g>
}

export function SectionSlice({d,block,level,selected,pick}:Slice){
 const f=story(d,level,block)
 const {W,H,homes}=f
 const height=d.id===0?(117+11/12)/d.floors:10
 const gap=level===1?0:6
 const base=gap+(level-1)*height*z
 const span=a*W+b*d.depth
 const pad=Math.max(span*.055,8)
 const size=Math.max(1.4,span*.015)
 return <svg className="cut-model" role="img" aria-label={'Building '+letter(block)+' · Floor '+level+' · '+useLabel(d,f,level)+' · conceptual cutaway'} viewBox={[-b*d.depth-pad,-pad,span+pad*2,c*(b*W+a*d.depth)+base+2*pad].join(' ')}>
  <g transform={plane(base+2)}><rect x="2" y="1.5" width={W} height={d.depth} fill="#49372d" opacity=".13"/></g>
  <g transform={xy(a*W/2-b*(d.depth+8),base+c*(b*W/2+a*(d.depth+8)))+' rotate('+(Math.atan2(b*c,a)*180/Math.PI)+')'} fill="#64574b" textAnchor="middle">
   <text fontFamily="Arial,sans-serif" fontSize={size} letterSpacing={size*.16}>STREET · {compass(d.id)[2]}</text>
  </g>
  {Array.from({length:level-1},(_,i)=><LowerLevel key={i} d={d} f={story(d,i+1,block)} ground={!i} height={height} offset={gap+(level-2-i)*height*z}/>)}
  <rect transform={side(W,0)} width={H} height=".93" fill="#473f38"/>
  <rect transform={street(H,0)} width={W} height=".93" fill="#876c53"/>
  <g transform={plane(0)}>
   <Circulation d={d} f={f} level={level}/>
   {homes.map(h=>{
    const wing=h.id===6?ellWing(h):0
    const outline='M0 0H'+(h.width+(wing?4:0))+'V'+wing+'H'+h.width+'V'+h.depth+'H0Z'
    const active=h===selected
    return <g key={h.code} data-home={h.code} className="cut-choice" transform={xy(h.x,h.y)} onClick={()=>pick(h)}>
     <title>{h.code+' · '+sf(h.sf)+(h.deck?' · Balcony':'')}</title>
     <Unit h={h} compact/>
     <path transform={h.mirror?xy(h.width,0)+' scale(-1 1)':undefined} d={outline} fill={active?'#f5ad483b':'transparent'} stroke={active?'#9a3615':'transparent'} strokeWidth=".55"/>
    </g>
   })}
  </g>
  {homes.map(h=>{
   const x=h.x+h.width/2,y=h.y+h.depth*.5
   const s=Math.min(size,h.width/6)
   return <g key={h.code} transform={xy(a*x-b*y,c*(b*x+a*y))+' scale('+s+')'} pointerEvents="none">
    <rect x="-2.13" y="-.76" width="4.26" height="1.52" rx=".24" fill={h===selected?'#943b1f':'#362b2c'}/>
    <text y=".32" fontSize=".95" textAnchor="middle" fill="white">{h.code}</text>
   </g>
  })}
 </svg>
}

type Props={d:Layout;open:(h:Home)=>void}
export function Cutaway(props:Props){
 return <Explorer key={props.d.id} {...props}/>
}

function Explorer({d,open}:Props){
 const initial=d.homes.find(h=>h.deck)??d.homes[0]
 const [level,setLevel]=useState(initial?.level??1)
 const [block,setBlock]=useState(initial?.block??0)
 const [code,setCode]=useState(initial?.code)
 const [plan,setPlan]=useState(false)
 const [zoom,setZoom]=useState(1)
 const f=story(d,level,block)
 const {homes,W,H,stairs,lift}=f
 const selected=homes.find(h=>h.code===code)??homes.find(h=>h.deck)??homes[0]
 const deck=selected&&deckStudy(selected)
 const count=homes.filter(h=>h.deck).length
 const pick=(h:Home)=>setCode(h.code)
 const props={d,level,block,selected}
 const change=(next:number,b=block)=>{
  setBlock(b)
  setLevel(next)
  setCode('')
 }
 return <section className="cutaway" aria-label="Building study">
  <div className="cut-head">
   <div><strong>Concept on hold</strong> · Zoning, structure and egress unverified</div>
   <div className="cut-controls">
    <label>Building <select value={block} onChange={e=>change(level,+e.target.value)}>
     {Array.from({length:d.spec.blocks},(_,i)=><option key={i} value={i}>{letter(i)}</option>)}
    </select></label>
    <label>Floor <select value={level} onChange={e=>change(+e.target.value)}>
     {Array.from({length:d.floors},(_,i)=><option key={i} value={i+1}>{i+1} / {d.floors}</option>)}
    </select></label>
    <div className="cut-pair">
     <button type="button" aria-pressed={!plan} onClick={()=>setPlan(false)}>Cutaway</button>
     <button type="button" aria-pressed={plan} onClick={()=>setPlan(true)}>Floor plan</button>
    </div>
   </div>
  </div>
  <div className="cut-grid">
   <div className="cut-board">
    <div className="cut-title">
     <span>{letter(block)} · Level {String(level).padStart(2,'0')} / {useLabel(d,f,level)}</span>
     <div className="cut-pair">
      <button type="button" aria-label="Zoom out" disabled={zoom===1} onClick={()=>setZoom(zoom-.5)}>−</button>
      <button type="button" aria-label="Reset zoom" onClick={()=>setZoom(1)}>{zoom*100}%</button>
      <button type="button" aria-label="Zoom in" disabled={zoom===3} onClick={()=>setZoom(zoom+.5)}>+</button>
     </div>
    </div>
    <div key={level+'-'+block+'-'+plan} className="cut-scroll" tabIndex={0} aria-label="Drawing viewport">
     <div style={{width:zoom*100+'%',minWidth:zoom*310,maxHeight:zoom*540}}>
      {plan?<Floor {...props} open={pick}/>:<SectionSlice {...props} pick={pick}/>}
     </div>
    </div>
    <div className="cut-key">
     <span><i/>Circulation</span><span><i/>Stair S</span>{lift&&<span><i style={{background:'#acb8bd'}}/>Lift L</span>}
     {f.retail>0&&<span><i style={{background:'#ddad8e'}}/>Retail</span>}
     <span><i style={{background:'#e4ded0'}}/>Shared or unassigned</span>
     <span><i style={{background:'#5ab9c6'}}/>Window</span><span><i style={{background:'#036879'}}/>Glazed entry</span>
     {count>0&&<span><em/>Connection review</span>}
    </div>
   </div>
   <aside className="cut-info" aria-live="polite">
    <div className="cut-caption">Building {letter(block)} · Floor {level}</div>
    <h3>{useLabel(d,f,level)}</h3>
    <dl>
     <div><dt>Floor plate</dt><dd>{ft(W)} × {ft(H)}</dd></div>
     <div><dt>Floor to floor</dt><dd>{ft(d.id===0?(117+11/12)/d.floors:10)} · assumed</dd></div>
     <div><dt>Street edge</dt><dd>{compass(d.id)[2]} · assumed</dd></div>
     <div><dt>Stairs / lifts</dt><dd>{stairs.length} / {Number(!!lift)}</dd></div>
     <div><dt>Homes / balconies</dt><dd>{homes.length} / {count}</dd></div>
     {!!homes.length&&<div><dt>Home interiors</dt><dd>{sf(homes.reduce((sum,h)=>sum+h.sf,0))}</dd></div>}
     {f.units.map((u,i)=><div key={i}><dt>Retail {i+1}</dt><dd>{sf(u.area)}</dd></div>)}
    </dl>
    {selected?<div className="cut-home">
     <label>Inspect a home
      <select value={selected.code} onChange={e=>setCode(e.target.value)}>
       {homes.map(h=><option key={h.code} value={h.code}>{h.code} · {h.beds} bed{h.deck?' · Balcony':''}</option>)}
      </select>
     </label>
     <dl>
      <div><dt>Interior</dt><dd>{sf(selected.sf)}</dd></div>
      <div><dt>Balcony</dt><dd>{deck?sf(deck.area)+' extra':'None modeled'}</dd></div>
      {deck&&<div><dt>Width × projection</dt><dd>{ft(deck.w)} × {ft(deck.depth)}</dd></div>}
     </dl>
     <button type="button" onClick={()=>open(selected)}>Open furnished plan →</button>
    </div>:<button type="button" onClick={()=>change(d.homes.find(h=>h.block===block)?.level??1)}>Go to first residential floor ↑</button>}
    <small>{plan?'Plan dimensions use model feet.':'Levels above the cut are hidden. The gap below the cut is illustrative.'} Stair cores and entrances are schematic. Balcony supports, loads and clearances require engineering review. Areas and finishes are provisional.</small>
   </aside>
  </div>
 </section>
}
