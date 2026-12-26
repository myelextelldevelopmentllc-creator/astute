import {useEffect,useState,useRef} from 'react'
import {BrowserRouter,Link,NavLink,Routes,Route,useLocation,Navigate} from 'react-router-dom'
import {ArrowUpRight,ArrowRight,Search,X} from 'lucide-react'
import Elevation from './research/Elevation'
import Lab from './research/Lab'
import {cities,states,population,census} from './research/markets'
import {Desk,Detail,counts,searchItems} from './research/Desk'
const nav=[['/','Overview'],['/portfolio','Acquisitions'],['/development','Development'],['/insights','Markets'],['/strategy','Model']]
function Header(){
 const dialog=useRef<HTMLDialogElement>(null),[q,set]=useState('')
 const {pathname}=useLocation()
 useEffect(()=>{dialog.current?.close();set('');window.scrollTo(0,0)},[pathname])
 useEffect(()=>{function key(e:KeyboardEvent){if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();dialog.current?.showModal()}}window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[])
 const hits=[...nav,...searchItems].filter(([,t])=>t.toLowerCase().includes(q.toLowerCase()))
 return <><a className="skip" href="#main">Skip to content</a><header><div className="wrap row"><Link className="brand" to="/">Astute</Link><nav>{nav.map(([u,t])=><NavLink key={u} to={u}>{t}</NavLink>)}</nav><button onClick={()=>dialog.current?.showModal()}><Search size={16}/> Search <kbd>⌘K</kbd></button></div></header>
 <dialog ref={dialog}><div className="row"><input autoFocus placeholder="Find a city, address or page…" aria-label="Search Astute" value={q} onChange={e=>set(e.target.value)}/><button aria-label="Close search" onClick={()=>dialog.current?.close()}><X size={18}/></button></div>{hits.map(([u,t])=><Link key={u} onClick={()=>dialog.current?.close()} to={u}>{t}</Link>)}{!hits.length&&<p>No matching records.</p>}</dialog></>
}
function Markets(){
 return <section className="pad"><h2>Market directory</h2><p>City populations on July 1, 2025, from the <a href={census}>US Census Bureau</a>. Select a city to open its research.</p><div className="directory">{cities.map((city,i)=><Link key={city} to={'/portfolio?city='+i}><span>{city}, {states[i]}</span><small>{population[i].toLocaleString('en-US')}</small><ArrowRight size={16}/></Link>)}</div></section>
}
function Home(){
 const [at,set]=useState(0),[sun,light]=useState(63)
 return <><section className="hero"><div><div className="eyebrow">US real estate research</div><h1>Real estate<br/><em>in focus.</em></h1><p>Compare asking prices and operating income across ten cities. Test how financing and resale assumptions change your return.</p><div className="buttons"><Link className="primary" to="/portfolio">Explore acquisitions <ArrowUpRight size={17}/></Link><Link to="/development">Development <ArrowRight size={16}/></Link></div></div>
 <article className="scene" style={{background:'linear-gradient('+ (sun>50?'#352130':'#915868')+',#9e6254)'}}><div className="row"><select aria-label="Choose a market" value={at} onChange={e=>set(+e.target.value)}>{cities.map((c,i)=><option key={c} value={i}>{c}, {states[i]}</option>)}</select><button onClick={()=>set((at+1)%10)} aria-label="Next city"><ArrowRight size={18}/></button></div>
 <Elevation market={at} units={8-2*(at%3)} progress={sun}/><div className="shade"><label>Day<input type="range" aria-label="Illustration lighting" value={sun} onChange={e=>light(+e.target.value)}/>Night</label><Link to={'/portfolio?city='+at}>{counts(at)} research records <ArrowUpRight size={17}/></Link><small>Concept illustration</small></div></article></section><Markets/></>
}
export default function App(){return <BrowserRouter basename={import.meta.env.BASE_URL}><Header/><main className="wrap" id="main"><Routes>
<Route path="/" element={<Home/>}/><Route path="/portfolio" element={<Desk/>}/><Route path="/development" element={<Desk land/>}/><Route path="/portfolio/:id" element={<Detail/>}/><Route path="/development/:id" element={<Detail/>}/><Route path="/strategy" element={<Lab/>}/><Route path="/insights" element={<Markets/>}/><Route path="/tour" element={<Markets/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes></main>
<footer><div className="wrap row"><Link className="brand" to="/">Astute</Link><span>Independent research. All returns are scenarios. Verify terms with the seller.</span><Link to="/strategy">Model a deal</Link></div></footer></BrowserRouter>}
