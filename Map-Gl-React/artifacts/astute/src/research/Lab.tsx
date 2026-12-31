import {warning} from './review'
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
type Identity={name:string;url:string;id:string;date?:string}
function Matrix({a,change}:{a:Inputs;change:(noi:number,exit:number)=>void}){
 const [pick,set]=useState([0,0])
 const bumps=[-1,-.5,0,.5,1],shifts=[10,5,0,-5,-10]
 const income=(n:number)=>n===0?a.noi:Math.round(a.noi*(100+n))/100
 const test=(n:number,p:number)=>({...a,noi:income(n),exit:a.exit+p})
 const proposal=test(pick[0],pick[1]),preview=model(proposal)
 const isCurrent=pick[0]===0&&pick[1]===0
 if(a.noi<=0)return <p>A positive net income is required for the sensitivity table.</p>
 return <div className="matrix">
 <h3>What changes the return?</h3><p>Pick a cell to preview another case. Rows adjust first-year NOI. Columns change the exit cap rate. Shaded cells mark model thresholds. All outcomes are hypothetical.</p>
 <div className="scroll" tabIndex={0}><table aria-label="Equity IRR by income change and exit cap">
 <thead><tr><th>NOI ↓</th>{bumps.map(p=><th key={p} scope="col">{a.exit+p<.1||a.exit+p>30?'—':(a.exit+p).toFixed(2)+'%'}</th>)}</tr></thead>
 <tbody>{shifts.map(n=><tr key={n}><th scope="row">{n>0?'+':''}{n}%</th>{bumps.map(p=>{
 const inputs=test(n,p),ok=inputs.exit>=.1&&inputs.exit<=30&&inputs.noi<=1e9
 const irr=ok?model(inputs).irr:null
 return <td key={p}><button disabled={!ok} aria-pressed={pick[0]===n&&pick[1]===p}
 aria-label={'NOI '+n+'%, exit cap '+inputs.exit.toFixed(2)+'%, IRR '+pct(irr)}
 className={irr===null?'':irr>=.07?'reaches':irr<0?'loss':'short'} onClick={()=>set([n,p])}>{ok?pct(irr):'—'}</button></td>
 })}</tr>)}</tbody></table></div>
 <div className="row testResult"><div aria-live="polite"><b>{pct(preview.irr)} modeled IRR · {usd(preview.npv)} NPV</b><small>{usd(proposal.noi)} NOI · {proposal.exit.toFixed(2)}% exit cap</small></div>
 <button disabled={isCurrent} onClick={()=>change(proposal.noi,proposal.exit)}>{isCurrent?'Current case':'Apply case'}</button></div></div>
}
export function Flows({a,identity,change}:{a:Inputs;identity?:Identity;change:(noi:number,exit:number)=>void}){
 const m=model(a),stress=downside(a)
 const rows=[['Year','NOI','Reserve','Debt service','Balance','Net sale','Equity flow'],[0,0,0,0,m.debt,0,-m.equity],...m.rows.map(r=>Object.values(r))]
 return <><div className="metrics">{[['Modeled IRR',pct(m.irr)],['Further stress IRR',pct(stress.irr)],['Initial equity',usd(m.equity)],['Year 1 DSCR',m.dscr===null?'No debt':m.dscr.toFixed(2)+'×'],['NPV at 7%',usd(m.npv)],['Equity multiple',m.multiple.toFixed(2)+'×']].map(([k,v])=><div key={k}>{k}<strong>{v}</strong></div>)}</div>
 <Matrix key={JSON.stringify(a)} a={a} change={change}/>
 <h3>Projected annual cash flow</h3><div className="scroll" tabIndex={0}><table><thead><tr>{rows[0].map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>{rows.slice(1).map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{j?usd(+v):v}</td>)}</tr>)}</tbody></table></div>
 <p>Gross sale {usd(m.resale)} from year {a.years+1} NOI of {usd(m.forward)} at {a.exit.toFixed(2)}%. Net sale deducts selling costs and outstanding principal.</p>
 <p>Further stress applies to the displayed inputs. It cuts income by 10% of its magnitude, preserves any worsening trend, removes positive recovery and raises the exit cap by one point. IRR displays N/A for ambiguous or absent returns.</p>
 <button onClick={()=>download('astute-'+(identity?.id||'cash-flow'),[[identity?.name||'Hypothetical scenario','Modeled USD',warning],['Listing',identity?.url||'None'],['Screen review',identity?identity.date||'2026-12-27':'Custom inputs'],...fields.map(([k,l])=>[l,a[k]]),['Projected annual pre-tax equity IRR',pct(m.irr)],['NPV at 7%',m.npv],['Stress IRR with NOI reduced by 10% of magnitude, no improvement, exit cap +1 point',pct(stress.irr)],...rows])}><Download size={16}/> Export model CSV</button></>
}
export default function Lab({start=sample,title='Hypothetical acquisition',identity}:{start?:Inputs;title?:string;identity?:Identity}){
 const [values,set]=useState<Record<string,string>>({})
 const a={...start}
 const invalid=fields.filter(([k,,lo,hi])=>{const v=values[k]??String(start[k]);a[k]=Number(v);return !v||!Number.isFinite(a[k])||a[k]<lo||a[k]>hi||(['amort','years'].includes(k)&&!Number.isInteger(a[k]))})
 return <section className="pad lab"><div className="row">{identity?<h2>{title}</h2>:<h1>{title}</h1>}<button onClick={()=>set({})}><RotateCcw size={15}/> Reset</button></div>
 <p>Enter annual income after vacancy, management, taxes, insurance, repairs, utilities and other operating costs. Exclude debt and reserves from NOI. All inputs and results are scenarios. Edits cannot verify returns or change investment holds.</p>
 <div className="split"><div className="fields">{fields.map(([k,l,lo,hi,step])=><label key={k}>{l}<input type="number" aria-invalid={invalid.some(f=>f[0]===k)} min={lo} max={hi} step={k==='years'||k==='amort'?step:'any'} value={values[k]??(k==="exit"?Number(start[k].toFixed(4)):start[k])} onChange={e=>set({...values,[k]:e.target.value})}/></label>)}</div>
 <div>{invalid.length?<p role="alert">Check {invalid[0][1]} ({invalid[0][2]} to {invalid[0][3]}). Use whole years.</p>:<Flows a={a} identity={identity} change={(noi,exit)=>set({...values,noi:String(noi),exit:String(Number(exit.toFixed(8)))})}/>}</div></div>
 <p>Monthly fixed-rate amortization. Annual year-end cash flows before investor taxes. Reserves rise 3% annually. Debt coverage uses NOI divided by scheduled annual payments. The starting exit cap displays up to four decimals. Calculations keep the full input precision. Reset restores the starting values. Edits clear when you leave the page.</p></section>
}
