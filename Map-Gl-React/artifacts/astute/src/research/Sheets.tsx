import {useState,useEffect,useRef} from 'react'
import {Download} from 'lucide-react'
import {Floor,Plan} from './Plan'
import {letter,type Home,type Layout} from './design'
import {story,ft,deckStudy,bedSize} from './drawing'
import {full,keyOf} from './finance'
import {review} from './review'

// The SVG viewBox uses a foot for each user unit. Set BOTH physical dimensions
// from that viewBox, including margins. There is no fit-to-page transform.
export function plotSize(w:number,h:number,unit:boolean){
 const n=unit?4:8
 return {width:w/n,height:h/n,denominator:n}
}
const paper=`@page{size:36in 24in;margin:0}*{box-sizing:border-box}
body{margin:0;background:#d4d4d4;font-family:Arial,sans-serif;color:#31222b}
article{width:36in;height:24in;display:grid;grid-template-columns:1fr 5.75in;border:.5in solid white;background:white;page-break-after:always}
article:last-child{page-break-after:auto}section{display:grid;place-items:center;border:1.6pt solid #38232b}
aside{display:flex;flex-direction:column;border:1.6pt solid #38232b;border-left:0;padding:.36in}
h1{font:normal 36pt Georgia,serif;margin:0 0 .16in}h2{font:normal 23pt Georgia,serif;margin:0 0 .18in}
strong{font-size:14pt;letter-spacing:1.1pt;text-transform:uppercase;color:#8d3e25;display:block}
p{font-size:14pt;line-height:1.45;margin:.09in 0 .22in}
small{margin-top:auto;font-size:13pt;line-height:1.55;border-top:1pt solid;padding-top:.18in}
svg{font-family:Arial,sans-serif;display:block}
@media screen{article{margin:.3in auto}body{width:max-content}}
@media print{body{background:white}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}}`
export function PlotPage({d,b,l,h}:{d:Layout;b:number;l:number;h?:Home}){
 const f=story(d,l,b),homes=h?[h]:f.homes
 const decks=homes.filter(x=>x.deck>0)
 const r=review(d.site)
 const note=homes.length+' '+(homes.length===1?'home':'homes')+' · '+homes.reduce((v,u)=>v+u.sf,0).toLocaleString('en-US')+' sf modeled interior'+(f.retail&&!h?' · '+f.retail+' sf commercial':'')
 return <article><section>{h?<Plan home={h}/>:<Floor d={d} level={l} block={b}/>}</section>
 <aside><h1>Astute</h1><strong>Concept · On hold</strong><p>{full(d.site)}</p>
 <h2>{h?'Apartment '+h.code:'Floor plan'}<br/>Building {letter(b)} · Level {l}</h2>
 <p>{note}</p>
 <strong>{r.stage}</strong><p>{r.note?.finding}</p>
 <strong>Before release</strong><p>{r.next}</p>
 <strong>Drawing key</strong>
 <p>Light blue indicates windows. Teal shows sliding doors, storefronts and entry openings. Arcs indicate door swings. Green identifies circulation, clay identifies retail and gray identifies unassigned areas. S indicates stairs and L indicates lifts where drawn.</p>
 {h&&<p>Beds used here, in inches, in bedroom order<br/>{Array.from({length:h.beds},(_,i)=>bedLabel(h,i)).join(' · ')}<br/>Sofa 84 × 36 in · entry 36 in</p>}
 <strong>Exterior areas</strong><p>{decks.length?decks.length+' balcony'+(decks.length===1?'':' areas')+' · '+Number(decks.reduce((s,x)=>s+deckStudy(x)!.area,0).toFixed(1))+' sf outside apartment area. Dashed lines indicate possible connection locations only. Structural review and projection permission are pending.':'No balconies shown on this sheet. Confirm against the filed plans.'}</p>
 <strong>Assumptions</strong><p>{d.spec.finish}. Dimensions and orientation are approximate. Check the survey, clearances, supports, egress and accessible route with the project team. This study cannot be used for permitting or construction.</p>
 <small>ASTUTE　/　{letter(b)} · {l}{h?'　/　'+h.code:''}<br/>{h?'¼':'⅛'} inch = 1 foot　/　36 × 24 in　/　100%<br/>Disable page fitting and headers. Check the scale bar.<br/>29 DEC 2026　/　REVIEW COPY</small></aside></article>
}
export function Plot({d,home,block,level,all=false}:{d:Layout;home?:Home;block:number;level:number;all?:boolean}){
 const [busy,set]=useState(false),[issue,warn]=useState(''),wrap=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  if(!busy||!wrap.current)return
  const nodes=Array.from(wrap.current.querySelectorAll<SVGSVGElement>('svg.unitDrawing'))
  if(nodes.length!==(all?d.floors*d.spec.blocks:1)){warn('A sheet is missing. Please reopen this study.');set(false);return}
  for(const svg of nodes){
   const v=svg.viewBox.baseVal
   const {width,height}=plotSize(v.width,v.height,!!home)
   if(!(width>0&&width<=29&&height>0&&height<=22.9)){warn('Drawing exceeds sheet size. Export stopped.');set(false);return}
   svg.setAttribute('width',width+'in');svg.setAttribute('height',height+'in')
  }
  const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Astute · scaled concept sheets · 36 by 24 inches</title><style>'+paper+'</style></head><body>'+wrap.current.innerHTML+'</body></html>'
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}))
  a.download='Astute-'+keyOf(d.site)+'-'+(all?'all-floors':home?.code||letter(block)+'-floor-'+level)+'.html'
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  set(false)
 },[busy,all,d,home,block,level])
 return <><button disabled={busy} onClick={()=>{warn('');set(true)}}><Download size={15}/>{busy?'Preparing…':all?'All floors · ⅛″ scale':home?'Unit sheet · ¼″ scale':'Floor sheet · ⅛″ scale'}</button>
 {issue&&<small role="alert">{issue}</small>}
 {busy&&<div hidden ref={wrap}>{all?Array.from({length:d.spec.blocks},(_,b)=>Array.from({length:d.floors},(_,i)=><PlotPage key={b+'-'+i} d={d} b={b} l={i+1}/>)):<PlotPage d={d} b={home?.block??block} l={home?.level??level} h={home}/>}</div>}</>
}
export function bedLabel(h:Home,i:number){
 const size=bedSize(h,i)
 return size==='queen'?'Queen 60 × 80':size==='twin'?'Twin 39 × 75':'Full 54 × 75'
}
export function Balcony({home:h}:{home:Home}){
 const deck=deckStudy(h)
 if(!deck)return null
 return <div className="connection">
 <div className="eyebrow">Balcony · connection study</div>
 <svg viewBox="-5 -5 11 7" role="img" aria-label={'Diagram of '+ft(deck.depth)+' projection at floor edge. Support detail pending engineering.'}>
 <path d="M-4.5 0H0V.38H-4.5M-.36.38V1.6H0V.38" fill="#887567"/>
 <path d={'M0 0h'+deck.depth+'v.38H0Z'} fill="#c79466"/>
 <path d={'M'+deck.depth+' 0v-3.5h-.22M-.18 0v-4'} stroke="#306166" strokeWidth=".115" fill="none"/>
 <path d={'M0 -4.1h'+deck.depth+'m0-.19v.38M0-4.29v.38'} stroke="#4c3430" strokeWidth=".045" fill="none"/>
 <path d="M-1.35 .19H1.25" stroke="#833f25" strokeDasharray=".18 .09" strokeWidth=".17"/>
 <g fontSize=".36" fontFamily="Arial" textAnchor="middle" fill="#492620">
 <text x={deck.depth/2} y="-4.37">{ft(deck.depth)}</text><text x="-2.6" y="-.6">Interior</text><text x={deck.depth+.84} y="-2">Guard</text><text x="2.45" y="1.12">Connection pending</text>
 <path d="M.6 .19L1 .73h1.8" stroke="#833f25" strokeWidth=".048" fill="none"/></g></svg>
 <p>{+deck.area.toFixed(1)} sf outside the unit. The six-foot slider aligns with the balcony. Red dashes mark areas for review at the slab edge. An engineer must confirm the support system, loads, anchors and guard. Check waterproofing, threshold and permitted projection separately.</p>
 </div>
}
