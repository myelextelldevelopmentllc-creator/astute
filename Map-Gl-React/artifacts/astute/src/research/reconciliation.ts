// Cash basis, in integer cents. Never accept or return free text from a user's file.
const amounts = ['lease_due','rent_roll','credits','rent_collected','other_collected',
  'bank_deposits','owner_expenses','ledger_expenses','paid_bills'] as const
const evidence = {
  leases_seen:'signed leases',
  roll_seen:'rent roll',
  receipts_seen:'collections ledger',
  bank_seen:'bank records',
  statement_seen:'owner statement',
  ledger_seen:'expense ledger',
  bills_seen:'paid bills'
}
const flags = Object.keys(evidence) as (keyof typeof evidence)[]
const fields = ['property_id','year','month',...amounts,...flags]
export const csvLimit = 65536
const serial = (date:Date) => date.getFullYear()*12 + date.getMonth()
const period = (n:number) => Math.floor(n/12)+'-'+String(1+n%12).padStart(2,'0')

export function template(id:string, date=new Date()) {
  if (!/^[a-z0-9_-]+$/i.test(id)) throw new Error('Invalid listing ID.')
  return [[...fields], ...Array.from({length:12}, (_,i) => {
    const n=serial(date)-12+i
    return ['astute-'+id, String(Math.floor(n/12)), String(n%12+1), ...Array<string>(fields.length-3).fill('')]
  })]
}

// The template contains one line per month, with no multiline or free-text fields.
function cells(line:string, number:number) {
  const result:string[]=[]
  let start=0, quoted=false
  for (let i=0;i<=line.length;i++){
    if(line[i]==='"') quoted=!quoted
    if((!quoted&&line[i]===',')||i===line.length){
      const raw=line.slice(start,i).trim()
      const val=raw.startsWith('"')&&raw.endsWith('"')?raw.slice(1,-1).trim():raw
      if(quoted||val.includes('"')||result.length>=fields.length) throw new Error('Check the commas and quotes on row '+number+'.')
      result.push(val)
      start=i+1
    }
  }
  if(result.length!==fields.length) throw new Error('Row '+number+' needs all '+fields.length+' template columns.')
  return result
}

function cents(s:string, row:number, field:string) {
  if(!s) throw new Error('Row '+row+' is missing '+field+'. Use zero only for a documented zero.')
  const value=/^\$?([0-9]{1,10}|[0-9]{1,3}(?:,[0-9]{3}){1,3})(?:\.([0-9]{1,2}))?$/.exec(s)
  if(!value || value[1].replaceAll(',','').length>10)
    throw new Error('Check '+field+' on row '+row+'. Use a nonnegative USD amount with at most ten digits before the decimal and two after it.')
  return Number(value[1].replaceAll(',',''))*100 + Number((value[2]??'').padEnd(2,'0'))
}

export function reconcile(csv:string,id:string,date=new Date()) {
  if(csv.length>csvLimit) throw new Error('Use a single property CSV of 64 KB or less.')
  const lines=csv.replace(/^\uFEFF/,'').trimEnd().split(/\r\n|\n|\r/)
  if(lines.length!==13) throw new Error('Include the header and exactly 12 monthly rows. Remove any extra totals or blank rows.')
  if(cells(lines[0],1).some((column,i)=>column!==fields[i])) throw new Error('Keep the template headers in their original order.')
  const current=serial(date)
  const months=new Set<number>()
  const rows=lines.slice(1).map((line,i)=>{
    const row=i+2, [property,year,month,...values]=cells(line,row)
    if(property!=='astute-'+id) throw new Error('Property mismatch on row '+row+'. Use the template for this listing.')
    if(!/^[1-9]\d{3}$/.test(year)||!/^(0?[1-9]|1[0-2])$/.test(month)) throw new Error('Enter a four-digit year and month 1–12 on row '+row+'.')
    const n=Number(year)*12+Number(month)-1
    if(n>=current) throw new Error('Use completed months only. Check row '+row+'.')
    if(months.has(n)) throw new Error('Duplicate month on row '+row+'. Include each month once.')
    months.add(n)
    const [due,roll,credits,rent,other,bank,owner,ledger,bills]=amounts.map((field,j)=>cents(values[j],row,field))
    const missing=flags.filter((field,j)=>{
      const flag=values[amounts.length+j].toLowerCase()
      if(['yes','y','1','true'].includes(flag)) return false
      if(['no','n','0','false',''].includes(flag)) return true
      throw new Error('Enter yes, no or a blank for '+field+' on row '+row+'.')
    }).map(field=>evidence[field])
    const netDue=due-credits
    const differences=[roll-due,rent-netDue,bank-rent-other,ledger-owner,bills-ledger]
    return {n,month:period(n),missing,differences,creditReview:netDue<0,
      due,credits,rent,other,bank,ledger,bills,noi:rent+other-ledger}
  }).sort((a,b)=>a.n-b.n)
  if(rows[11].n-rows[0].n!==11) throw new Error('Fill every month in a consecutive 12-month period. There is a gap in these dates.')
  const sum=(field:'due'|'credits'|'rent'|'other'|'bank'|'ledger'|'bills'|'noi')=>rows.reduce((s,r)=>s+r[field],0)
  return {
    rows,first:rows[0].month,last:rows[11].month,expected:period(current-1),
    missing:rows.filter(r=>r.missing.length).length,
    differences:rows.filter(r=>r.creditReview||r.differences.some(v=>v!==0)).length,
    totals:rows[0].differences.map((_,j)=>rows.reduce((s,r)=>s+r.differences[j],0)),
    netDue:sum('due')-sum('credits'), rent:sum('rent'), other:sum('other'),
    expenses:sum('ledger'), noi:sum('noi'), bankLessBills:sum('bank')-sum('bills')
  }
}
export type Reconciliation = ReturnType<typeof reconcile>
