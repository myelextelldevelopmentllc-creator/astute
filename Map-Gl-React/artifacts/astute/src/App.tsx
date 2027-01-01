import {Suspense,lazy,useEffect,useState,useRef} from 'react'
import {BrowserRouter,Link,NavLink,Routes,Route,useLocation,Navigate} from 'react-router-dom'
import {Search,X} from 'lucide-react'
import {Home,Markets} from './research/Atlas'
import {Notice,Diligence} from './research/Diligence'
import Lab from './research/Lab'
import {cities} from './research/markets'
import {Desk,Detail,searchItems} from './research/Desk'
const Renovations=lazy(()=>import('./research/Renovations'))
const nav=[['/','Overview'],['/portfolio','Acquisitions'],['/development','Development'],['/insights','Markets'],['/strategy','Model'],['/diligence','Diligence']]
function Header(){
 const dialog=useRef<HTMLDialogElement>(null),[q,set]=useState('')
 const {pathname}=useLocation()
 useEffect(()=>{dialog.current?.close();set('');window.scrollTo(0,0);document.title=(searchItems.find(([u])=>pathname===u)?.[1]||nav.find(([u])=>pathname===u)?.[1]||'Research')+' · Astute'},[pathname])
 useEffect(()=>{function key(e:KeyboardEvent){if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();dialog.current?.showModal()}}window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[])
 const hits=[...nav,...cities.map((city,i)=>['/portfolio?city='+i,city+' market']),...searchItems].filter(([,t])=>t.toLowerCase().includes(q.trim().toLowerCase()))
 return <><a className="skip" href="#main">Skip to content</a><header><div className="wrap row"><Link className="brand" to="/">Astute</Link><nav>{nav.map(([u,t])=><NavLink key={u} to={u}>{t}</NavLink>)}</nav><button onClick={()=>dialog.current?.showModal()}><Search size={16}/> Search <kbd>⌘K</kbd></button></div></header>
 <dialog ref={dialog} aria-label="Search pages and deals" onClose={()=>set("")}><div className="row"><input autoFocus placeholder="Find a city, address or page…" aria-label="Search Astute" value={q} onChange={e=>set(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&hits.length){e.preventDefault();dialog.current?.querySelector("a")?.click()}}}/><button aria-label="Close search" onClick={()=>dialog.current?.close()}><X size={18}/></button></div>{hits.map(([u,t])=><Link key={u} onClick={()=>dialog.current?.close()} to={u}>{t}</Link>)}{!hits.length&&<p>No matching records.</p>}</dialog></>
}
export default function App(){return <BrowserRouter basename={import.meta.env.BASE_URL}><Header/><Notice/><main className="wrap" id="main"><Routes>
<Route path="/diligence" element={<Diligence/>}/><Route path="/" element={<Home/>}/><Route path="/portfolio" element={<Desk/>}/><Route path="/development" element={<Desk land/>}/><Route path="/portfolio/:id" element={<Detail/>}/><Route path="/development/renovations" element={<Suspense fallback={<p role="status">Loading renovation studies…</p>}><Renovations/></Suspense>}/><Route path="/development/:id" element={<Detail/>}/><Route path="/strategy" element={<Lab/>}/><Route path="/insights" element={<Markets/>}/><Route path="/tour" element={<Markets/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes></main>
<footer><div className="wrap row"><Link className="brand" to="/">Astute</Link><span>Investment decisions on hold. All returns are projections.</span><Link to="/strategy">Model a deal</Link></div></footer></BrowserRouter>}
