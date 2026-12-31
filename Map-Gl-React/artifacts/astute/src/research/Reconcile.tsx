import {useEffect, useRef, useState} from 'react'
import {Download, FileSpreadsheet} from 'lucide-react'
import {defaults, keyOf, type Asset} from './finance'
import {download} from './Lab'
import {csvLimit, reconcile, template, type Reconciliation} from './reconciliation'
import './reconcile.css'

const dollars=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'})
const money=(cents:number)=>dollars.format(cents/100)
const delta=(cents:number)=>(cents>0?'+':'')+money(cents)
const differences=['Roll − leases','Rent collected − net due','Bank − receipts','Ledger − owner','Paid bills − ledger']

function Report({data,model}:{data:Reconciliation;model:number}) {
  const docIssues=data.rows.filter(r=>r.missing.length||r.creditReview)
  return <div className="rec-results">
    <div className="row"><b>Entered totals · {data.first} to {data.last}</b>
      <span className="hold">Unverified · Investment on hold</span></div>
    {data.expected!==data.last&&<p className="rec-alert">Historical period. The latest completed month is {data.expected}. Request the intervening statements.</p>}
    <dl className="rec-totals">
      <div><dt>Cash NOI from entries</dt><dd>{money(data.noi)}</dd></div>
      <div><dt>Base model year 1 NOI</dt><dd>{money(model)}</dd></div>
      <div><dt>Entries minus model</dt><dd>{delta(data.noi-model)}</dd></div>
    </dl>
    <p>Net rent due was {money(data.netDue)}. Cash NOI uses {money(data.rent)} in rent receipts plus {money(data.other)} in other income less {money(data.expenses)} in ledger expenses. Deposits less paid bills give {money(data.bankLessBills)} for comparison.</p>
    <b>{data.differences} of 12 months with differences or excess credits · {data.missing} with missing evidence flags</b>
    <p>Review every difference, including timing, arrears and reversals that cancel out over the year. Net due equals signed rent less credits. Receipts include rent and other income.</p>
    <div className="scroll" tabIndex={0} aria-label="Monthly differences in dollars" role="region">
      <table><thead><tr><th scope="col">Month</th>{differences.map(k=><th scope="col" key={k}>{k}</th>)}<th scope="col">Cash NOI</th></tr></thead>
        <tbody>{data.rows.map(r=><tr key={r.month}><th scope="row">{r.month}</th>
          {r.differences.map((v,i)=><td key={i} className={v?'rec-gap':''}>{v?delta(v):'$0'}</td>)}<td>{money(r.noi)}</td>
        </tr>)}</tbody>
        <tfoot><tr><th scope="row">Total</th>{data.totals.map((v,i)=><td key={i}>{delta(v)}</td>)}<td>{money(data.noi)}</td></tr></tfoot>
      </table>
    </div>
    {!!docIssues.length&&<div className="rec-alert"><b>Records to review</b>{docIssues.map(r=><div key={r.month}><strong>{r.month}</strong> · {r.creditReview?'Credits exceed signed rent. ':''}{r.missing.length?'Check '+r.missing.join(', ')+'.':''}</div>)}</div>}
    <p>These figures compare entries with the original model. A reviewer still needs to authenticate the documents, trace payments by unit and explain gaps. The model and hold status stay unchanged.</p>
  </div>
}

export function LocalFile({id,model}:{id:string;model:number}) {
  const input=useRef<HTMLInputElement>(null)
  const request=useRef(0)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [data,setData]=useState<Reconciliation|null>(null)
  function clear() {
    request.current++
    setData(null)
    setError('')
    setBusy(false)
  }
  useEffect(()=>{
    window.addEventListener('pagehide',clear)
    return ()=>{window.removeEventListener('pagehide',clear);request.current++}
  },[])
  async function read(file:File) {
    clear()
    const attempt=request.current
    if (!/\.csv$/i.test(file.name)||file.size>csvLimit) {
      setError('Choose a CSV file of 64 KB or less.')
      return
    }
    setBusy(true)
    try {
      const text=await file.text()
      if(attempt!==request.current) return
      try {setData(reconcile(text,id))}
      catch(e) {setError(e instanceof Error ? e.message : 'Check the template format.')}
    } catch {
      if(attempt===request.current) setError('Unable to read the file. Save a local copy as a UTF-8 CSV and try again.')
    } finally {
      if(attempt===request.current) setBusy(false)
    }
  }
  return <details className="compare rec">
    <summary><FileSpreadsheet size={17} aria-hidden/> Reconcile 12 months of rent and expenses</summary>
    <p>Fill in this property’s template with monthly totals from the original records. Use amounts only, with no tenant or account details. Astute reads the file in this tab without uploading or saving it.</p>
    <div className="buttons">
      <button type="button" onClick={()=>download('astute-'+id+'-monthly',template(id))}><Download size={15} aria-hidden/> Download CSV template</button>
      <input type="file" hidden ref={input} accept=".csv,text/csv" aria-label="Choose monthly totals CSV" onChange={e=>{
        const file=e.currentTarget.files?.[0]
        e.currentTarget.value=''
        if(file) void read(file)
      }}/>
      <button type="button" className="primary" onClick={()=>input.current?.click()}>Read CSV locally</button>
      {(busy||error||data)&&<button type="button" onClick={clear}>Clear</button>}
    </div>
    <details className="rec-guide"><summary>How to fill the template</summary>
      <p>Keep the property ID and headers. Enter 12 consecutive, completed months of nonnegative USD totals on a cash basis. Use up to two decimal places. Fill zero only when supported. A missing amount blocks the calculation.</p>
      <ol>
        <li><b>Lease due and rent roll</b> · Add signed scheduled rent and the roll independently by unit, before concessions. Enter approved credits separately as a positive amount.</li>
        <li><b>Receipts and deposits</b> · Split cash received between rent and other operating income. Enter deposits for both from bank records. Exclude security deposits, financing and transfers.</li>
        <li><b>Operating expenses</b> · Compare the owner statement, cash ledger and paid bills including tax, insurance, utilities, management, payroll and repairs. Exclude capital items, reserves, depreciation and debt service.</li>
        <li><b>Source flags</b> · Mark each column ending in <code>_seen</code> “yes” only after checking the corresponding records. Use “no” or leave it blank if unavailable.</li>
      </ol>
    </details>
    <span role="status" className="rec-status">{busy?'Reading locally…':data?'Monthly comparison ready.':''}</span>
    {error&&<div role="alert" className="rec-alert">{error}</div>}
    {data&&<Report data={data} model={model}/>}
  </details>
}

export function Reconcile({asset}:{asset:Asset}) {
  const id=keyOf(asset)
  return <LocalFile key={id} id={id} model={Math.round(defaults(asset).noi*100)}/>
}
