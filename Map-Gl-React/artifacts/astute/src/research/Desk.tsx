import {Link,Navigate} from 'react-router-dom'
export const counts=(_i:number)=>0
export const searchItems:string[][]=[]
export function Detail(){return <Navigate to="/portfolio" replace/>}
export function Desk({land=false}:{land?:boolean}){return <section className="pad"><h1>{land?'Development':'Acquisitions'}</h1><p>No published records. New research is under review.</p><Link className="primary" to="/strategy">Test a scenario</Link></section>}
