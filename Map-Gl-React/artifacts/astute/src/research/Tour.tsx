import {useEffect,useMemo,useRef,useState,type PointerEvent} from 'react'
import {ArrowRight,ChevronLeft,ChevronRight,Copy,Maximize2,Minimize2,Minus,Moon,Plus,RotateCcw,Sun,Tags} from 'lucide-react'
import {review} from './review'
import {letter,type Layout,type Home} from './design'
import {ft,geometry} from './drawing'
import {exterior} from './tourExterior'
import {interior} from './tourInterior'
import {Model,type View} from './tourRender'
import './tour.css'
import {installScans} from './surfaces'
let scans:Promise<void>|undefined
function textures(){
 return scans??=new Promise<void>(resolve=>{
  const img=new Image()
  img.onload=()=>{
   const surface=document.createElement('canvas')
   surface.width=img.naturalWidth;surface.height=img.naturalHeight
   const ctx=surface.getContext('2d')
   if(ctx){
    ctx.drawImage(img,0,0)
    installScans(ctx.getImageData(0,0,surface.width,surface.height).data,surface.width)
   }
   resolve()
  }
  img.onerror=()=>{scans=undefined;resolve()}
  img.src=new URL('./surfaces.webp',import.meta.url).href
 })
}

type Props={
 d:Layout; home:Home; pick:(h:Home)=>void; open:(h:Home)=>void; floor:()=>void;street:()=>void
 inside:boolean; enter:(inside:boolean)=>void; dark:boolean;night:(dark:boolean)=>void
}
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v))
const start=(inside:boolean,rear=false):View=>({yaw:inside?-.14:rear?Math.PI+.34:.34,pitch:inside?1.15:.32,zoom:.91})
const names:Record<string,string>={bed:'Bedroom',sofa:'Living',wc:'Bath',dining:'Dining',cooktop:'Kitchen',balcony:'Balcony'}
type Tag={label:string;x:number;y:number}
const ease=(t:number)=>t*t*(3-2*t)

export function Tour({d,home,pick,open,floor,street,inside,enter,dark,night}:Props){
 const {homes,spec}=d
 const record=review(d.site)
 const group=homes.filter(h=>h.block===home.block),row=group.filter(h=>h.level===home.level)
 const levels=[...new Set(group.map(h=>h.level))]
 const [photo,see]=useState(false),[labels,label]=useState(false),[wide,expand]=useState(false)
 const [link,copied]=useState(''),[hint,setHint]=useState<Tag>(),[tags,setTags]=useState<Tag[]>([])
 const canvas=useRef<HTMLCanvasElement>(null)
 const outer=useMemo(()=>new Model(exterior(d,home.block)),[d,home.block])
 const room=useMemo(()=>{
  if(!inside)return
  const objects=interior(home)
  return {model:new Model(objects),anchors:objects.filter(s=>names[s.role||''])}
 },[inside,home])
 const model=room?.model||outer
 const view=useRef<View>(start(inside,!home.front)),previous=useRef({inside,outer,dark,home})
 const drag=useRef<{id:number;x:number;y:number;moved:boolean;from:View} | null>(null)
 const refresh=useRef<(quick?:boolean)=>void>(()=>{})
 const lit=Number(dark)
 useEffect(()=>{
  let live=true
  textures().then(()=>{if(live&&!drag.current)refresh.current()})
  return ()=>{live=false}
 },[])
 const selected=hint&&group.find(h=>h.code===hint.label)
 const info=home
 const change=(h:Home)=>{setTags([]);setHint(undefined);see(false);pick(h);enter(true)}
 const step=(n:number)=>change(row[(row.indexOf(home)+n+row.length)%row.length])
 const choose=(h:Home)=>{pick(h);see(false);setHint(undefined);if(!inside)reset(start(false,!h.front))}
 useEffect(()=>{
  if(!wide)return
  const old=document.body.style.overflow
  document.body.style.overflow='hidden'
  const exit=(e:KeyboardEvent)=>{if(e.key==='Escape')expand(false)}
  window.addEventListener('keydown',exit)
  return ()=>{document.body.style.overflow=old;window.removeEventListener('keydown',exit)}
 },[wide])
 useEffect(()=>{
  const el=canvas.current,ctx=el?.getContext('2d')
  if(!el||!ctx||photo)return
  let frame=0,ending=0
  const prev=previous.current
  previous.current={inside,outer,dark,home}
  const before=view.current
  if(prev.inside!==inside||prev.outer!==outer||inside&&prev.home!==home)view.current=start(inside,!home.front)
  function paint(obj:Model,v:View,tone:number,quick=false){
   const W=el!.clientWidth,H=el!.clientHeight
   if(!W||!H)return
   const scale=quick?Math.min(1,520/Math.max(W,H)):Math.min(2,1580/W,1160/H)
   const w=Math.max(1,Math.round(W*scale)),h=Math.max(1,Math.round(H*scale))
   if(el!.width!==w||el!.height!==h){el!.width=w;el!.height=h}
   const pixels=obj.draw(w,h,v,tone,inside?undefined:home.code,quick)
   const im=ctx!.createImageData(w,h)
   im.data.set(pixels);ctx!.putImageData(im,0,0)
   if(!quick&&labels&&room){
    const visible:Tag[]=[]
    for(const s of room.anchors){
     const [x,y]=obj.screen([s.x+s.w/2,s.y+s.d/2,s.z+s.h])
     if(x*W<35||(1-x)*W<35||y*H<14||(1-y)*H<14||visible.some(t=>Math.abs(x-t.x)*W<74&&Math.abs(y-t.y)*H<26))continue
     visible.push({x,y,label:names[s.role!]})
    }
    setTags(visible)
   }
  }
  const stop=()=>{cancelAnimationFrame(frame);clearTimeout(ending)}
  const draw=(quick=false)=>{
   stop()
   frame=requestAnimationFrame(()=>paint(model,view.current,lit,quick))
   if(quick)ending=window.setTimeout(()=>draw(),130)
  }
  refresh.current=draw
  const center=outer.center()
  const flying=inside&&!prev.inside&&prev.outer===outer&&(d.id===6||home.front===(Math.cos(before.yaw)>0))&&center
  const duration=flying?870:prev.dark!==dark?420:0
  if(duration&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   let first=-1
   const animate=(now:number)=>{
    if(first<0)first=now
    const t=clamp((now-first)/duration,0,1)
    if(t===1){paint(model,view.current,lit);return}
    if(flying&&t<.48){
     const p=ease(t/.48)
     const target=[home.x+home.width/2,home.front?home.y+home.depth:home.y,(home.level-.5)*(d.id===0?(117+11/12)/12:10)]
     const focus=center.map((v,i)=>v+(target[i]-v)*p) as [number,number,number]
     paint(outer,{...before,focus,zoom:before.zoom+(3.7-before.zoom)*p,panX:(before.panX||0)*(1-p),panY:(before.panY||0)*(1-p)},lit,true)
    }else if(flying){
     const p=1-ease((t-.48)/.52)
     paint(model,{yaw:-.14+p*.36,pitch:1.15-p*.62,zoom:.91+p*.53},lit,true)
    }else paint(model,view.current,Number(prev.dark)+(lit-Number(prev.dark))*ease(t),true)
    frame=requestAnimationFrame(animate)
   }
   frame=requestAnimationFrame(animate)
  }else draw()
  let w=el.clientWidth,h=el.clientHeight
  const observer=new ResizeObserver(()=>{
   if(w!==el.clientWidth||h!==el.clientHeight){w=el.clientWidth;h=el.clientHeight;draw()}
  })
  observer.observe(el)
  return ()=>{stop();observer.disconnect()}
 },[model,outer,lit,inside,home,dark,labels,photo,d.id])
 function reset(next:View){setHint(undefined);setTags([]);view.current=next;refresh.current()}
 function zoom(factor:number){const v=view.current;reset({...v,zoom:clamp(v.zoom*factor,.6,3.5)})}
 function locate(e:PointerEvent<HTMLCanvasElement>){
  const rect=e.currentTarget.getBoundingClientRect()
  const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height
  const code=model.pick(x,y)
  return code?{label:code,x,y}:undefined
 }
 function move(e:PointerEvent<HTMLCanvasElement>){
  const pointer=drag.current
  if(!pointer){if(!inside&&e.pointerType==='mouse')setHint(locate(e));return}
  if(e.pointerId!==pointer.id)return
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y,v=pointer.from
  if(!pointer.moved&&Math.hypot(dx,dy)<5)return
  pointer.moved=true
  setTags([]);setHint(undefined)
  view.current=v.zoom>1.1&&!e.shiftKey?
   {...v,panX:clamp((v.panX||0)+dx/e.currentTarget.clientWidth,-1.35,1.35),panY:clamp((v.panY||0)+dy/e.currentTarget.clientHeight,-1.35,1.35)}:
   {...v,yaw:v.yaw-dx*.009,pitch:clamp(v.pitch+dy*.006,.045,Math.PI/2)}
  refresh.current(true)
 }
 function finish(e:PointerEvent<HTMLCanvasElement>){
  const p=drag.current
  if(!p||p.id!==e.pointerId)return
  drag.current=null
  if(p.moved){refresh.current();return}
  const item=locate(e),target=group.find(h=>h.code===item?.label)
  if(!inside&&target)change(target)
 }
 async function share(){
  const url=new URL(window.location.href)
  url.search='';url.hash=''
  url.searchParams.set('tour',inside?home.code:'building')
  if(!inside)url.searchParams.set('unit',home.code)
  if(dark)url.searchParams.set('light','night')
  try{await navigator.clipboard.writeText(url.href);copied('Copied')}catch{copied(url.href)}
 }
 useEffect(()=>{copied('')},[inside,home,dark,photo])
 const ex=()=>{enter(false);see(false);setHint(undefined)}
 return <section className={'walk'+(dark?' dusk':'')+(wide?' walkWide':'')} aria-label="Interactive apartment tour">
 <div className="walkNav">
 <div className="walkGroup">
 <button aria-pressed={!inside&&!photo} onClick={ex}>Building</button>
 <button aria-pressed={inside&&!photo} onClick={()=>change(home)}>Apartment</button>
 <button aria-pressed={photo} onClick={()=>{see(true);setHint(undefined)}}>Street</button>
 </div>
 <div className="walkGroup">
 {!photo&&<><button aria-label="Day" title="Day" aria-pressed={!dark} onClick={()=>night(false)}><Sun size={17}/></button>
 <button aria-label="Night" title="Night" aria-pressed={dark} onClick={()=>night(true)}><Moon size={17}/></button></>}
 <button aria-label={wide?'Exit expanded view':'Expand tour'} title={wide?'Close':'Expand'} onClick={()=>expand(!wide)}>{wide?<Minimize2 size={17}/>:<Maximize2 size={17}/>}</button>
 </div></div>
 <div className="walkBody">
 <div className="walkScene">
 {photo?<img src={import.meta.env.BASE_URL+'design/entry-'+d.id+'.webp'} alt={'Illustrative entrance for '+d.site.address}/>:<>
 <canvas ref={canvas} tabIndex={0} aria-label={inside?'Furnished plan '+home.code+'. Use arrow keys to rotate.':'Building '+letter(home.block)+'. Select a window or choose an apartment below. Arrow keys rotate.'}
 style={{cursor:hint?'pointer':'grab'}}
 onKeyDown={e=>{
  const v=view.current
  if(e.key.startsWith('Arrow')){
   e.preventDefault()
   reset({...v,yaw:v.yaw+(e.key==='ArrowLeft'?-.2:e.key==='ArrowRight'?.2:0),pitch:clamp(v.pitch+(e.key==='ArrowUp'?.12:e.key==='ArrowDown'?-.12:0),.045,Math.PI/2)})
  }else if(e.key==='+'||e.key==='=')zoom(1.2)
  else if(e.key==='-')zoom(1/1.2)
  else if(e.key==='Enter'&&!inside)change(home)
 }}
 onPointerDown={e=>{if(!e.isPrimary||e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,from:view.current,moved:false}}}
 onPointerMove={move} onPointerUp={finish} onPointerLeave={()=>setHint(undefined)} onPointerCancel={()=>{drag.current=null;refresh.current()}}/>
 {hint&&selected&&!inside&&<span className="walkTag tip" style={{left:clamp(hint.x*100,18,82)+'%',top:hint.y*100+'%'}}>{selected.code} · {selected.sf} sf ↗</span>}
 {inside&&labels&&tags.map((t,i)=><span className="walkTag" key={i} style={{left:t.x*100+'%',top:t.y*100+'%'}}>{t.label}</span>)}
 </>}
 </div>
 <div className="walkRail">
 <small>{photo?'Street concept':inside?'Apartment '+info.code:'Building '+letter(home.block)+' · '+d.floors+' levels'}　/　On hold</small>
 <h3>{d.site.address}</h3>
 {photo?<><p>{spec.finish}.</p><p>Illustrative street scene. Building details and neighboring properties may differ from the model and actual site.</p>
 <button className="walkMain" onClick={()=>{expand(false);street()}}>Compare street photos <ArrowRight size={16}/></button></>:<>
 <div className="walkSelectors">
 {spec.blocks>1&&<select aria-label="Tour building" value={home.block} onChange={e=>choose(homes.find(h=>h.block===+e.target.value)!)}>{Array.from({length:spec.blocks},(_,b)=><option value={b} key={b}>Building {letter(b)}</option>)}</select>}
 <select aria-label="Tour level" value={home.level} onChange={e=>choose(group.find(h=>h.level===+e.target.value)!)}>{levels.map(l=><option key={l} value={l}>Level {l}</option>)}</select>
 </div>
 <div className="walkSwitch">
 <button aria-label="Previous home on level" disabled={row.length===1} onClick={()=>step(-1)}><ChevronLeft size={18}/></button>
 <select aria-label="Tour home" value={home.code} onChange={e=>change(row.find(h=>h.code===e.target.value)!)}>{row.map(h=><option key={h.code} value={h.code}>{h.code} · {h.sf} sf</option>)}</select>
 <button aria-label="Next home on level" disabled={row.length===1} onClick={()=>step(1)}><ChevronRight size={18}/></button></div>
 <div className="walkStats" aria-live="polite"><strong>{info.beds?info.beds+' bed':'Studio'} · {info.baths} bath</strong><span>{info.sf} sf</span></div>
 <div className="walkStats"><span>{info.id===6?'Through':info.front?'Front':'Rear'} · {info.code}</span><span>{info.deck?Math.round(geometry(info).balcony*info.deck)+' sf balcony':'No balcony shown'}</span></div>
 <div className="walkStats"><span>{info.id===6?'Main bay':'Study size'}</span><span>{ft(info.width)} × {ft(info.depth)}</span></div>
 <button className="walkMain" onClick={()=>inside?open(home):change(home)}>{inside?'Dimensioned plan':'Enter '+home.code}<ArrowRight size={16}/></button>
 <div className="walkActions"><button onClick={floor}>Full floor</button><button onClick={share}><Copy size={14}/>{link==='Copied'?link:'Copy link'}</button></div>
 {link.startsWith('http')&&<input aria-label="Tour link" readOnly value={link} onFocus={e=>e.currentTarget.select()}/>}
 </>}
 </div></div>
 {!photo&&<div className="walkFoot">
 <span>{inside?'Drag to orbit':'Select a window · Drag to orbit'} · Zoom in to pan</span>
 <div className="walkGroup">
 {inside?<><button onClick={()=>reset({yaw:0,pitch:Math.PI/2,zoom:.94})}>Overhead</button>
 <button aria-pressed={labels} onClick={()=>label(!labels)} title="Room labels" aria-label="Room labels"><Tags size={17}/></button></>:<>
 <button onClick={()=>reset(start(false))}>Front</button><button onClick={()=>reset(start(false,true))}>Rear</button></>}
 <button aria-label="Zoom out" onClick={()=>zoom(1/1.25)}><Minus size={16}/></button>
 <button aria-label="Zoom in" onClick={()=>zoom(1.25)}><Plus size={16}/></button>
 <button aria-label="Reset camera" title="Reset camera" onClick={()=>reset(start(inside,!home.front))}><RotateCcw size={16}/></button>
 </div></div>}
 <div className="walkNote">
 <div><b>{record.stage} · </b>{record.note?.finding||d.spec.review} {record.note&&<a className="walkSource" target="_blank" rel="noreferrer" href={record.note.url}>Source ↗</a>}</div>
 Concept only. Zoning, dimensions, openings and balcony supports require review. Lighting and finishes are illustrative.</div>
 </section>
}
