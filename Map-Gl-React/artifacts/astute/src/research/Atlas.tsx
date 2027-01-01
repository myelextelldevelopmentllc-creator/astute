import {studies as renovations} from './reuse'
import {designs} from './design'
import {commercial as targets} from './planbook'
import {useState} from 'react'
import {Link} from 'react-router-dom'
import {ArrowRight,ArrowUpRight,ChevronLeft,ChevronRight,MapPin,MoveRight} from 'lucide-react'
import {cities,states,population,census,pct,usd} from './markets'
import {projects,basis,minimumIncome,path} from './finance'
import {reports} from './acquisitions'
import {outlines,spots,mapHeight} from './geometry'

const labels:[number,number,'start'|'end'][]=[
 [859,161,'start'],[115,290,'end'],[644,159,'start'],[546,484,'start'],[265,312,'start'],
 [836,252,'start'],[413,491,'end'],[120,400,'end'],[547,354,'start'],[413,357,'end']
]
const shortLabels=['NYC','LA','CHI','HOU','PHX','PHL','SA','SD','DAL','FTW']
const stateNames=['New York','California','Illinois','Texas','Arizona','Pennsylvania','Texas','California','Texas','Texas']
const median=(arr:number[])=>{
 const a=arr.slice().sort((x,y)=>x-y),i=Math.floor(a.length/2)
 return a.length?(a[i]+a[Math.floor((a.length-1)/2)])/2:null
}
const data=cities.map((city,i)=>{
 const items=targets.filter(t=>t.asset.market===i)
 const sites=projects.filter(t=>t.asset.market===i)
 const med=(values:(number|null)[])=>median(values.filter((v):v is number=>v!==null))
 return {city,i,items,sites,base:med(items.map(t=>t.base.irr)),down:med(items.map(t=>t.stress.irr)),cap:med(items.map(t=>t.input.noi/t.input.price)),room:med(items.map(t=>1-minimumIncome(t.input)/t.input.noi)),min:Math.min(...items.map(t=>t.asset.price))}
})
const compact=(n:number)=>n>=1e6?'$'+(n/1e6).toFixed(2)+'m':usd(n)
function Atlas(){
 const [at,set]=useState(0)
 const item=data[at]
 return <article className="atlas" aria-label="Explore ten cities">
 <div className="row top"><label><MapPin size={17}/><select aria-label="Choose a market" value={at} onChange={e=>set(+e.target.value)}>{cities.map((city,i)=><option value={i} key={city}>{city}, {states[i]}</option>)}</select></label>
 <div><button aria-label="Previous city" onClick={()=>set((at+9)%10)}><ChevronLeft size={18}/></button><button aria-label="Next city" onClick={()=>set((at+1)%10)}><ChevronRight size={18}/></button></div></div>
 <svg viewBox={'-18 0 1030 '+mapHeight} className="atlasMap" role="group" aria-label="Select a city to view its commercial screens">
 <defs><pattern id="marks" width="33" height="33" patternUnits="userSpaceOnUse"><circle r="1.5" cx="2" cy="2" fill="#fff1d7" opacity=".19"/></pattern></defs>
 <rect width="1030" height={mapHeight} x="-18" fill="url(#marks)"/>
 {outlines.map(([name,d])=><path key={name} d={d} fill={name===stateNames[at]?'#a76450':stateNames.includes(name)?'#774251':'#573140'} stroke="#ad807a" strokeWidth="1.1"/>)}
 {spots.map(([x,y],i)=>{
 const [tx,ty,dir]=labels[i],end=tx+(dir==='start'?-8:8),active=i===at
 return <g key={i} role="button" aria-label={'Explore '+cities[i]} aria-pressed={active} tabIndex={0} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();set(i)}}} onClick={()=>set(i)} className={'marker'+(active?' current':'')}>
 <path d={'M'+x+' '+y+' L'+end+' '+ty} strokeWidth="1.6" stroke="currentColor" fill="none"/>
 <rect x={dir==='start'?tx-5:tx-130} y={ty-24} width="135" height="48" fill="transparent"/>
 {active&&<circle cx={x} cy={y} r="16" className="pulse"/>}
 <circle cx={x} cy={y} r={active?8:5.4} stroke="#432332" strokeWidth="2" fill="currentColor"/>
 <text textAnchor={dir} x={tx} y={ty+7} fill="currentColor"><tspan className="fullCity">{cities[i]}</tspan><tspan className="shortCity">{shortLabels[i]}</tspan></text>
 </g>})}</svg>
 <div className="atlasFoot" aria-live="polite"><div className="snapshot"><div>Projected median IRR<b>{pct(item.base)}</b></div><div>Downside median<b>{pct(item.down)}</b></div><div>Lowest ask<b>{item.items.length?compact(item.min):'N/A'}</b></div></div>
 <div className="row"><Link to={'/portfolio?city='+at}>{item.items.length} acquisitions in {item.city} <ArrowUpRight size={15}/></Link><Link to={'/development?city='+at}>{item.sites.length} sites <ArrowUpRight size={15}/></Link></div></div></article>
}
const metrics={base:'Base IRR projection',down:'Downside IRR projection',cap:'Entry yield',room:'NOI cushion'}
type Measure=keyof typeof metrics
export function Markets({home=false}:{home?:boolean}){
 const [measure,set]=useState<Measure>('base')
 const [rank,sort]=useState(false)
 const ordered=data.slice()
 if(rank)ordered.sort((a,b)=>(b[measure]??-Infinity)-(a[measure]??-Infinity))
 const best=Math.max(.00001,...data.flatMap(d=>[Math.abs(d.base??0),Math.abs(d.down??0),Math.abs(d[measure]??0)]))
 const evidence=targets.filter(t=>reports[t.asset.address])
 const contingent=targets.filter(t=>t.asset.contingent)
 const proxy=targets.filter(t=>basis(t.asset)==='Net rent proxy')
 const implied=targets.filter(t=>basis(t.asset)==='Cap rate estimate')
 const pass=targets.filter(t=>t.passes).length
 const stress=targets.filter(t=>(t.stress.irr??0)>=.07).length
 const meets=projects.filter(p=>p.base.npv>=0).length
 const closest=targets.slice().sort((a,b)=>minimumIncome(b.input)/b.input.noi-minimumIncome(a.input)/a.input.noi)[0]
 const room=closest.input.noi-minimumIncome(closest.input)
 return <section className={'pad markets'+(home?' homeMarkets':'')}>
 {!home&&<><div className="eyebrow">US markets　/　December 27, 2026</div><h1>Market comparison</h1><p>Compare the same five-year model across ten cities. Open a city to inspect individual properties and the assumptions behind their returns.</p></>}
 <div className="riskBanner"><span className="reviewFlag">0 verified returns</span><span>Commercial register and development projections only.</span><Link className="source" to="/diligence">Review outstanding evidence ↗</Link></div><div className="summary">
 <Link to="/portfolio?only=7"><small>Projected base case</small><strong>{pass} <i>of {targets.length}</i></strong><span>Model at least 7% IRR <ArrowUpRight size={15}/></span></Link>
 <Link to="/portfolio?case=stress"><small>Projected downside</small><strong>{stress} <i>of {targets.length}</i></strong><span>Still reach 7% under stress <ArrowUpRight size={15}/></span></Link>
 <Link to="/development"><small>Development projection</small><strong>{projects.length-meets} <i>of {projects.length}</i></strong><span>Fall short at starting rents <ArrowUpRight size={15}/></span></Link>
 </div>
 <div className="row"><h2>{home?'Across the markets':'City medians'}</h2><div className="tools"><select aria-label="Comparison measure" value={measure} onChange={e=>set(e.target.value as Measure)}>{Object.entries(metrics).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select><button aria-pressed={rank} onClick={()=>sort(!rank)}>Highest first</button></div></div>
 <p>Medians cover the earlier commercial register only. N/A indicates no commercial records in that city. Citywide results may differ. {measure==='room'?'The cushion measures the share of year-one income that could be lost before returns drop below 7%.':measure==='down'?'Downside cuts initial income by 10%, keeps it flat and raises the exit cap one percentage point.':measure==='cap'?'Entry yield divides initial net operating income by asking price.':'Returns assume a five-year hold and 55% financing before investor taxes.'}</p>
 <div className="directory atlasList">{ordered.map(d=><Link to={'/portfolio?city='+d.i+(measure==='down'?'&case=stress':'')} key={d.city}>
 <span className="place">{d.city} <small>{population[d.i].toLocaleString('en-US')} residents</small></span>
 <span className="range"><span className="mini"><i style={{width:Math.abs(d[measure]??0)/best*100+'%',background:(d[measure]??0)<0?'#ad583e':'#347162'}}/></span>{pct(d[measure])}</span><ArrowUpRight size={16}/></Link>)}</div>
 <div className="reading"><div><div className="eyebrow">Reading the numbers</div><h3>Which deal has the least room for error?</h3><p>At <Link to={path(closest.asset)}>{closest.asset.address}</Link>, a first-year income shortfall above {usd(room)} would put the modeled return below 7%. Check the difference against paid invoices.</p>
 <Link className="source" to="/portfolio?sort=room">Rank by income cushion <MoveRight size={14}/></Link></div>
 <div><div className="eyebrow">Research notes</div><h3>Where the income comes from</h3>
 <p>{targets.length-implied.length-proxy.length-contingent.length} screens use unverified marketing figures for net operating income (NOI) and {implied.length} use advertised cap rates. The rest depend on {proxy.length} net rent estimate and {contingent.length} proposed lease. <Link to="/portfolio?only=proof">{evidence.length} have additional operating figures.</Link> None has a verified full expense statement.</p>
 <small>July 2025 <a className="source" href={census}>Census estimates</a> · <a className="source" href="https://github.com/PublicaMundi/MappingAPI/blob/master/data/geojson/us-states.json">Map boundaries</a></small></div></div>
 </section>
}
const features=[
 {title:'Street studies',detail:'20 development concepts',images:designs.map(d=>({title:d.site.address,info:cities[d.site.market]+' · '+d.floors+' levels · '+d.site.units+' proposed homes',url:path(d.site)+'?tour=building',img:'entry-'+d.id,alt:d.spec.finish}))},
 {title:'Renovations',detail:'7 building studies',images:renovations.map(d=>({title:d.name,info:d.market+' · '+d.levels.length+' plan sheets',url:'/development/renovations?building='+d.id,img:'reuse-'+d.ref,alt:'Renovation concept for '+d.name}))}
]
function Showcase(){
 const [category,setCategory]=useState(0),[index,setIndex]=useState(0)
 const group=features[category]
 const images=group.images,at=images[index]
 const move=(n:number)=>setIndex(i=>(i+n+images.length)%images.length)
 return <div className="showcase">
 <div className="row"><div className="showChoices">{features.map((f,i)=><button key={f.title} aria-pressed={i===category} onClick={()=>{setCategory(i);setIndex(0)}}>{f.title}</button>)}</div>
 <div className="showAdvance"><button aria-label="Previous study" onClick={()=>move(-1)}><ChevronLeft size={17}/></button><span>{String(index+1).padStart(2,'0')} / {images.length}</span><button aria-label="Next study" onClick={()=>move(1)}><ChevronRight size={17}/></button></div></div>
 <Link className="showImage" to={at.url} aria-live="polite">
 <img key={at.img} src={import.meta.env.BASE_URL+'design/'+at.img+'.webp'} alt={at.alt}/>
 <span className="showTag">Illustrative concept · On hold</span>
 <div><span><strong>{at.title}</strong><small>{at.info}</small></span><b>{category?"View plans":"Explore in 3D"} <ArrowUpRight size={17}/></b></div></Link>
 </div>
}
export function Home(){
 return <><section className="hero intro"><div><div className="eyebrow"><span className="seal"/>US real estate research</div>
 <h1>Test the deal.<br/><em>See the risk.</em></h1>
 <p>Compare projected returns with downside cash flows. Inspect a building floor by floor and see what still needs verification.</p>
 <div className="buttons"><Link className="primary" to="/portfolio">Acquisitions <ArrowRight size={17}/></Link><Link to="/development">Development <ArrowUpRight size={16}/></Link></div>
 <small>December 2026 research　·　Pre-tax projections only</small></div><Showcase/></section>
 <section className="atlasShelf"><div><div className="eyebrow">Market atlas　/　10 cities</div>
 <h2>Compare markets</h2><p>Choose a city to compare commercial asking prices and modeled returns. The map covers the original commercial register. New leads, businesses and loans have separate screens.</p>
 <div className="links"><Link className="source" to="/insights">All markets ↗</Link><Link className="source" to="/portfolio">Test the 20% target ↗</Link></div></div>
 <Atlas/></section>
 <Markets home/></>
}
