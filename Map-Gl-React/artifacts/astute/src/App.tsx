import {useEffect,useState,useRef} from 'react'
import {BrowserRouter,Link,NavLink,Routes,Route,useLocation,Navigate} from 'react-router-dom'
import {ArrowUpRight,ArrowRight,Search,X} from 'lucide-react'
import Elevation from './research/Elevation'
import Lab from './research/Lab'
import {targets,projects} from './research/finance'
import {cities,states,population,census,pct} from './research/markets'
import {Desk,Detail,counts,searchItems,tally} from './research/Desk'
const nav=[['/','Overview'],['/portfolio','Acquisitions'],['/development','Development'],['/insights','Markets'],['/strategy','Model']]
function Header(){
 const dialog=useRef<HTMLDialogElement>(null),[q,set]=useState('')
 const {pathname}=useLocation()
 useEffect(()=>{dialog.current?.close();set('');window.scrollTo(0,0);document.title=(searchItems.find(([u])=>pathname===u)?.[1]||nav.find(([u])=>pathname===u)?.[1]||'Research')+' · Astute'},[pathname])
 useEffect(()=>{function key(e:KeyboardEvent){if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();dialog.current?.showModal()}}window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[])
 const hits=[...nav,...cities.map((city,i)=>['/portfolio?city='+i,city+' market']),...searchItems].filter(([,t])=>t.toLowerCase().includes(q.toLowerCase()))
 return <><a className="skip" href="#main">Skip to content</a><header><div className="wrap row"><Link className="brand" to="/">Astute</Link><nav>{nav.map(([u,t])=><NavLink key={u} to={u}>{t}</NavLink>)}</nav><button onClick={()=>dialog.current?.showModal()}><Search size={16}/> Search <kbd>⌘K</kbd></button></div></header>
 <dialog ref={dialog}><div className="row"><input autoFocus placeholder="Find a city, address or page…" aria-label="Search Astute" value={q} onChange={e=>set(e.target.value)}/><button aria-label="Close search" onClick={()=>dialog.current?.close()}><X size={18}/></button></div>{hits.map(([u,t])=><Link key={u} onClick={()=>dialog.current?.close()} to={u}>{t}</Link>)}{!hits.length&&<p>No matching records.</p>}</dialog></>
}
function Markets(){
 const [metric,set]=useState('irr')
 const [hits,stress,,n]=tally(-1)
 const positive=projects.filter(t=>t.base.npv>=0).length
 return <section className="pad">
 <div className="summary"><Link to="/portfolio?only=7"><strong>{hits}</strong><small>Acquisitions at or above 7% modeled IRR at asking price ↗</small></Link>
 <Link to="/portfolio?only=stress"><strong>{stress}</strong><small>Still at 7% with lower income, flat growth and a higher exit cap ↗</small></Link>
 <Link to="/development"><strong>{positive}/{n}</strong><small>Development concepts meeting the 7% target at starting rents ↗</small></Link></div>
 <div className="row"><h2>Market directory</h2><select aria-label="Comparison measure" value={metric} onChange={e=>set(e.target.value)}><option value="irr">Median base IRR</option><option value="stress">Median downside IRR</option><option value="cap">Median entry yield</option></select></div>
 <p>Each median covers the five selected properties in that city. These are screened examples, not citywide averages. Populations use the <a href={census}>July 2025 Census estimates</a>.</p><div className="directory">{cities.map((city,i)=>{const median=targets.filter(t=>t.asset.market===i).map(t=>metric==='irr'?t.base.irr:metric==='stress'?t.stress.irr:t.input.noi/t.asset.price).filter((n):n is number=>n!==null).sort((a,b)=>a-b)[2];return <Link key={city} to={'/portfolio?city='+i}><span className="place">{city}, {states[i]}<small>{population[i].toLocaleString('en-US')} residents</small></span><span className="range"><span className="mini"><i style={{width:Math.min(100,Math.abs(median)*500)+'%',background:median<0?'#9c3d40':undefined}}/></span>{pct(median)}</span><ArrowRight size={16}/></Link>})}</div>
 <aside className="callout"><h3>What the numbers mean</h3><p>Acquisition returns use five years of cash flow before investor taxes. Of the 50 candidates, 42 have reported net income and eight use the advertised yield to estimate it. Thirteen include a separate breakdown or comparison of income and costs. No property has independently confirmed operating expenses.</p><p>The downside cuts starting income by 10%, holds it flat and raises the exit cap by one percentage point. Development studies include construction and lease-up. The sites need zoning review, local rent comparisons and written bids.</p><Link className="source" to="/strategy">Try your own assumptions ↗</Link></aside></section>
}
function Home(){
 const [at,set]=useState(0),[sun,light]=useState(63)
 return <><section className="hero"><div><div className="eyebrow">US real estate research</div><h1>Real estate<br/><em>in focus.</em></h1><p>Explore 50 properties and 20 development sites across ten US cities. Test each deal against a 7% return target.</p><div className="buttons"><Link className="primary" to="/portfolio">Explore acquisitions <ArrowUpRight size={17}/></Link><Link to="/development">Development <ArrowRight size={16}/></Link></div></div>
 <article className="scene" style={{background:'linear-gradient('+ (sun>50?'#352130':'#915868')+',#9e6254)'}}><div className="row"><select aria-label="Choose a market" value={at} onChange={e=>set(+e.target.value)}>{cities.map((c,i)=><option key={c} value={i}>{c}, {states[i]}</option>)}</select><button onClick={()=>set((at+1)%10)} aria-label="Next city"><ArrowRight size={18}/></button></div>
 <Elevation market={at} units={8-2*(at%3)} progress={sun}/><div className="shade"><label>Day<input type="range" aria-label="Illustration lighting" value={sun} onChange={e=>light(+e.target.value)}/>Night</label><Link to={'/portfolio?city='+at}>{counts(at)} acquisitions <ArrowUpRight size={17}/></Link><small>Concept illustration · Move the light to explore</small></div></article></section><Markets/></>
}
export default function App(){return <BrowserRouter basename={import.meta.env.BASE_URL}><Header/><main className="wrap" id="main"><Routes>
<Route path="/" element={<Home/>}/><Route path="/portfolio" element={<Desk/>}/><Route path="/development" element={<Desk land/>}/><Route path="/portfolio/:id" element={<Detail/>}/><Route path="/development/:id" element={<Detail/>}/><Route path="/strategy" element={<Lab/>}/><Route path="/insights" element={<Markets/>}/><Route path="/tour" element={<Markets/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes></main>
<footer><div className="wrap row"><Link className="brand" to="/">Astute</Link><span>Independent research. All returns are scenarios. Verify terms with the seller.</span><Link to="/strategy">Model a deal</Link></div></footer></BrowserRouter>}
