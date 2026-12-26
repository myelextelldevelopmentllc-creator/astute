import {useState} from 'react'
import {sample,model,downside,type Inputs} from './model'
import {usd,pct} from './markets'
import {RotateCcw,Download} from 'lucide-react'
const fields:[keyof Inputs,string,number,number,number][]=[
 ['price','Price ($)',1,1e10,1000],['noi','Year 1 NOI ($)',-1e9,1e9,1000],['capex','Annual reserves ($)',0,1e9,100],['rehab','Upfront work ($)',0,1e9,1000],['fees','Closing costs (%)',0,30,.25],['ltv','Loan to value (%)',0,95,1],['rate','Interest (%)',0,30,.25],['points','Loan fee (%)',0,10,.25],['amort','Amortization (years)',1,50,1],['years','Hold (years)',1,20,1],['growth','NOI growth (%)',-20,20,.25],['exit','Exit cap (%)',.1,30,.25],['selling','Sale costs (%)',0,30,.5]]
export function download(name:string,rows:(string|number)[][]){
 const blob=new Blob([rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv'})
 const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=name+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
export function Flows({a}:{a:Inputs}){
 const m=model(a),stress=downside(a)
 const rows=[['Year','NOI','Reserve','Debt service','Balance','Net sale','Equity flow'],[0,0,0,0,m.debt,0,-m.equity],...m.rows.map(r=>Object.values(r))]
 return <><div className="metrics">{[['Equity IRR',pct(m.irr)],['Downside IRR',pct(stress.irr)],['Initial equity',usd(m.equity)],['Year 1 DSCR',m.dscr===null?'No debt':m.dscr.toFixed(2)+'×'],['NPV at 7%',usd(m.npv)],['Equity multiple',m.multiple.toFixed(2)+'×']].map(([k,v])=><div key={k}>{k}<strong>{v}</strong></div>)}</div>
 <h3>Annual cash flow</h3><div className="scroll" tabIndex={0}><table><thead><tr>{rows[0].map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>{rows.slice(1).map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{j?usd(+v):v}</td>)}</tr>)}</tbody></table></div>
 <p>Gross sale {usd(m.resale)} from year {a.years+1} NOI of {usd(m.forward)} at {a.exit.toFixed(2)}%. Net sale deducts selling costs and outstanding principal.</p>
 <p>Downside assumes 10% less initial net operating income, flat income thereafter and a 1 percentage point higher exit cap. IRR displays N/A for ambiguous or absent returns.</p>
 <button onClick={()=>download('astute-cash-flow',[...fields.map(([k,l])=>[l,a[k]]),['Annual pre-tax equity IRR',pct(m.irr)],...rows])}><Download size={16}/> Export model CSV</button></>
}
export default function Lab({start=sample,title='Hypothetical acquisition'}:{start?:Inputs;title?:string}){
 const [values,set]=useState<Record<string,string>>({})
 const a={...start}
 const invalid=fields.filter(([k,,lo,hi])=>{const v=values[k]??String(start[k]);a[k]=Number(v);return !v||!Number.isFinite(a[k])||a[k]<lo||a[k]>hi||(['amort','years'].includes(k)&&!Number.isInteger(a[k]))})
 return <section className="pad"><div className="row"><h2>{title}</h2><button onClick={()=>set({})}><RotateCcw size={15}/> Reset</button></div>
 <p>Enter annual income after vacancy, management, taxes, insurance, repairs, utilities and other operating costs. Exclude debt and reserves from NOI. All inputs are scenarios.</p>
 <div className="split"><div className="fields">{fields.map(([k,l,lo,hi,step])=><label key={k}>{l}<input type="number" aria-invalid={invalid.some(f=>f[0]===k)} min={lo} max={hi} step={k==='years'||k==='amort'?step:'any'} value={values[k]??start[k]} onChange={e=>set({...values,[k]:e.target.value})}/></label>)}</div>
 <div>{invalid.length?<p role="alert">Check {invalid[0][1]} ({invalid[0][2]} to {invalid[0][3]}). Use whole years.</p>:<Flows a={a}/>}</div></div>
 <p>Monthly fixed-rate amortization. Annual year-end cash flows before investor taxes. Reserves rise 3% annually. Debt coverage uses NOI divided by scheduled annual payments. Changes stay in this session.</p></section>
}
