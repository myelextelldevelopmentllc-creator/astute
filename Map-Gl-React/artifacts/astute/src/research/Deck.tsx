import {review,warning} from './review'
import {SourceNote} from './Diligence'
import Studio from './Studio'
import {useState, useRef, type ReactNode} from 'react'
import {ArrowRight,ArrowLeft,Printer,Download,FileText} from 'lucide-react'
import {assumptions,build,full,keyOf,costLimit,neededRent,type Plan,type Site} from './finance'
import {research} from './sites'
import {usd,pct,cities} from './markets'
import {download} from './Lab'

const fields:[keyof Plan,string,number,number][]=[
 ['price','Land ($)',1,1e10],['units','Rental homes',1,10000],['area','Gross area (sf)',100,1e7],['hard','Hard cost ($/sf)',1,3000],
 ['soft','Soft costs (%)',0,100],['cont','Contingency (%)',0,100],['build','Years to deliver',1,6],['rent','Rent / month ($)',1,100000],
 ['vacancy','Vacancy (%)',0,90],['tax','Property tax (%)',0,80],['insurance','Insurance (%)',0,80],['manage','Management (%)',0,80],
 ['maint','Other expenses (%)',0,80],['reserve','Reserve / unit ($)',0,1e5],['ltc','Max loan / cost (%)',0,90],['construction','Build rate (%)',0,30],
 ['permanent','Term rate (%)',0,30],['exit','Valuation cap (%)',1,25],['growth','NOI growth (%)',-10,20]]
type Pairs=[string,string][]
function Lines({items}:{items:Pairs}){return <dl>{items.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
function Source({to,children}:{to:string;children:ReactNode}){return <a target="_blank" rel="noreferrer" className="source" href={to}>{children} ↗</a>}
function txt(id:string,content:string){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));a.download=id+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function Stack({items}:{items:[string,number][]}){
 const max=Math.max(...items.map(x=>x[1]),1)
 return <div className="bars">{items.map(([k,v])=><div key={k}><div className="row"><span>{k}</span><strong>{usd(v)}</strong></div><i style={{width:100*v/max+'%'}}/></div>)}</div>
}
export default function Deck({asset:x}:{asset:Site}){
 const [edit,set]=useState<Record<string,string>>({}),[page,go]=useState(0)
 const panel=useRef<HTMLDivElement>(null)
 const a=assumptions(x),m=research[x.market]
 const invalid=fields.filter(([k,,lo,hi])=>{const v=edit[k]??String(a[k]);a[k]=Number(v);return !v||!Number.isFinite(a[k])||a[k]<lo||a[k]>hi||(['units','build','area'].includes(k)&&!Number.isInteger(a[k]))})
 const ok=!invalid.length&&a.tax+a.insurance+a.manage+a.maint<100
 const form=<details className="compare controls" ><summary>Adjust program, costs and financing</summary>
 <p>Enter costs as percentages of hard cost for soft costs and contingency. Operating ratios apply to income after vacancy. Changes recalculate the deck and exports for this visit.</p>
 <div className="fields budget">{fields.map(([k,l,min,max])=><label key={k}>{l}<input aria-invalid={invalid.some(f=>f[0]===k)} min={min} max={max} type="number" step="any" value={edit[k]??a[k]} onChange={e=>set({...edit,[k]:e.target.value})}/></label>)}</div>
 <button onClick={()=>set({})}>Reset assumptions</button></details>
 const flags=review(x)
 const record=[warning,flags.stage,flags.note?.finding||x.note,flags.next,flags.note?.url||x.url,flags.note?.extra||'']
 const drawings=<><section className="reviewPane"><div className="row"><span className="reviewFlag">On hold · {flags.stage}</span><small>Verified operating results unavailable</small></div><SourceNote asset={x}/></section><Studio site={x} rent={Number.isFinite(a.rent)&&a.rent>0?a.rent:m.rent} changed={x.area!==a.area||x.units!==a.units} apply={value=>set({...edit,rent:String(value)})}/></>
 if(!ok)return <>{drawings}{form}<p role="alert">{invalid.length?'Check '+invalid[0][1]+' ('+invalid[0][2]+' to '+invalid[0][3]+'). Use whole homes, square feet and years.':'Operating ratios must total less than 100%.'}</p></>
 const b=build(a),down=build({...a,hard:a.hard*1.15,exit:a.exit+1,rent:a.rent*.9,build:a.build+1}),hurdle=neededRent(a),ceiling=costLimit(a)
 const id=keyOf(x),name=full(x),area=a.area.toLocaleString('en-US'),hold=a.build+5
 const status=b.npv<0?'Negative NPV at 7%':'Nonnegative NPV at 7%'
 const scope='Study '+a.units+' rental homes in '+area+' gross square feet at '+name+'. Allow '+a.build+' years for planning and construction and one year for lease-up.'
 const risk='Confirm title and survey, geotechnical and environmental conditions, utility capacity, access, fire protection, accessibility and the required parking. Resolve displacement and affordability requirements.'
 const filing=[
 'ASTUTE   /   PRE-APPLICATION DRAFT   /   DEC 27, 2026',name,...record,'Concept only. No filing has been made. Obtain local professional review before use.',
 'Proposed scope',scope,'Listing basis',x.url,x.zone,x.note,'Review sequence',m.path,m.cityUrl,
 'Information still required','Owner, authorized applicant, parcel IDs and legal description, proof of control, survey, zoning opinion, existing uses, occupancy classification, site and building plans, code analysis, professional seals, fee schedule and signatures.',
 'Proposed exhibits','A. Site plan, setbacks, access, unit count and area schedule.','B. Elevations, floor plans, egress, fire access and accessibility.','C. Grading, drainage, utilities, traffic and public improvements.','D. Environmental review, demolition and relocation plan where applicable.','E. Structural, mechanical, electrical, plumbing and energy documents.','F. Permit history, outstanding conditions, public notices and inspection plan.',risk,
 'Open questions for the agency','Which approvals attach to the parcel? Which plan revisions trigger a new review? Which fees, public hearings, affordability covenants or off-site improvements apply?'
 ].join('\n\n')
 const request=[
 'ASTUTE   /   REQUEST FOR PRELIMINARY PRICING   /   DRAFT ONLY',name,...record,'Potential bidder for qualification — '+m.gc+'  '+m.gcUrl,scope,x.zone,x.note,
 'Please confirm licensing, insurance, bonding capacity, relevant local projects, conflicts, availability and design documents needed to price this site.',
 'Please separate site work, remediation, utility extensions, off-site work, foundations, structure, enclosure, interiors, MEP, elevators, fire protection, parking, general conditions, overhead, profit, bond, insurance, taxes and escalation. Identify exclusions, alternates, assumptions and allowances. Include a per-square-foot price and unit price.',
 'Include expected start, critical path, long-lead procurement, monthly draws, retainage, warranty, price validity, proposed contract structure and steps to a guaranteed maximum price.',
 'No award or authority to proceed. The owner, procurement timetable, drawing set and contract terms are unresolved.',x.url
 ].join('\n\n')
 const uses:[string,number][]=[['Land',a.price],['Closing',b.closing],['Building and site',b.hard],['Soft costs',b.soft],['Contingency',b.contingency],['Interest reserve',b.interest],['Loan fee',b.fee]]
 const operating:[string,number][]=[['Scheduled rent',b.gross],['Vacancy',b.gross-b.egi],['Property tax',b.tax],['Insurance',b.insurance],['Management',b.management],['Other expenses',b.upkeep],['Stabilized NOI',b.noi]]
 const cash=[['Year','Stage','NOI','Reserve','Debt service','Net sale','Equity flow'],[0,'Commitment',0,0,0,0,-b.equity],...b.rows.map(r=>[r.year,r.stage,r.income,r.reserve,r.service,r.sale,r.flow])]
 function exportModel(){download('astute-development-'+id,[[name,'Projected scenario · USD',warning],['Site review',...record.slice(1)],['Source',x.url],['Review date','2026-12-27'],['Rent proxy',m.rentUrl],['Benchmark month',m.date],['Cost context',m.benchUrl],...fields.map(([k,l])=>[l,a[k]]),['Uses'],...uses,['Total uses',b.cost],['Debt',b.debt],['Equity at close',b.equity],['Additional calls',b.extra],['Operating deductions shown positive'],...operating,['Projected equity IRR',pct(b.irr)],['NPV at 7%',b.npv],['Stress IRR',pct(down.irr)],['Rent at 7% NPV',hurdle??'Outside range'],['Maximum hard cost per gross sf at 7%',ceiling??'Infeasible even at zero'],['Build year','Opening principal','Closing principal','Interest funded from equity'],...b.draws.map(r=>[r.year,r.start,r.end,r.interest]),...cash])}
 const slides:[string,ReactNode][]=[
 ['Development scenario',<><div className="feature"><h2>{x.address}</h2><p>{scope}</p></div>
 <Lines items={[[status,pct(b.irr)+' projected equity IRR'],['Total development cost',usd(b.cost)],['Initial equity',usd(b.equity)],['NPV at 7%',usd(b.npv)]]}/>
 <p>{b.npv<0?'At the modeled rent and cost, projected cash flows fall short of the required return.':'Confirm area, achievable rents, expenses and hard bids before further consideration.'} No site control, entitlements, financing or builder commitments have been verified.</p></>],
 ['Site and proposed scope',<><h2>{a.units} rental homes in {cities[x.market]}</h2>
 <Lines items={[[ 'Land price snapshot',usd(x.price)],['Broker description',x.zone],['Study area',area+' gross sf'],['Land basis per home',usd(a.price/a.units)]]}/>
 <p><b>{flags.stage}.</b> {flags.note?.finding} {flags.next}</p><p>{x.note}</p><p>Unit count and floor area describe a test program. Confirm allowable floor area, current plans, site control and any restrictions before design.</p>
 {x.address==='2019 Ellington St'&&<p>A <a href="https://www.buildzoom.com/contractor/jg-hollins-investment">public permit index</a> lists two July 2025 permits, 21026360 and 22089365, each valued at $695,000. Confirm both with the city. These are permit values, not bids.</p>}
 <Source to={x.url}>Land listing</Source>{x.evidence&&<> · <Source to={x.evidence}>Broker’s unit estimate</Source></>}</>],
 ['Rent and operating case',<><h2>{usd(b.noi)} in projected stabilized income</h2><p>{usd(a.rent)} monthly per home with {a.vacancy}% vacancy. The starting proxy is the citywide one-bedroom average of {usd(m.rent)} on {m.date}. It does not establish rent at this site. {x.address==='3501 Crenshaw Blvd'?'The 15 reported restricted homes have no individual limits priced into this average. Obtain the covenant and rent schedule.':x.address==='5700 Germantown Ave'?'The 16 proposed affordable rents still require the regulatory agreement and utility allowances.':''}</p>
 <Lines items={operating.map(([k,v])=>[k,usd(v)])}/><p>Expense allowances use income after vacancy. Other expenses include utilities, payroll, administration and repairs. Separately reserve {usd(b.reserve)} annually at stabilization. Verify local tax assessment, premiums and comparable signed leases.</p><Source to={m.rentUrl}>Zillow rental trends</Source></>],
 ['Construction budget',<><h2>{usd(b.cost/a.units)} per home</h2><p>Test {usd(a.hard)} per gross sf for building and site work, with {a.soft}% for design, permitting, development fees and other soft costs, plus {a.cont}% contingency. Closing costs are 2% of land basis.</p>
 <Lines items={[...uses.map(([k,v])=>[k,usd(v)] as [string,string]),['Total uses',usd(b.cost)]]}/><p>{m.bench} This comparison gives context only. The modeled price is an allowance, pending a site-specific bid.</p><Source to={m.benchUrl}>Cost reference</Source></>],
 ['Financing and capital stack',<><h2>{b.constraint} limits the loan</h2><p>The smallest of three ceilings sets the convertible construction loan. All rates and terms are illustrative.</p>
 <Stack items={[[a.ltc+'% of cost before financing',b.byCost],['65% of stabilized value',b.byValue],['1.25× coverage after reserves',b.byCoverage]]}/>
 <Lines items={[[ 'Loan proceeds',usd(b.debt)],['Initial equity',usd(b.equity)],['Subsequent cash calls',usd(b.extra)],['Total equity calls',usd(b.equity+b.extra)],['Annual debt service',usd(b.service)],['Stabilized coverage',b.dscr===null?'No loan':b.dscr.toFixed(2)+'×']]}/>
 <p>{a.construction}% construction rate on 55% average utilization. Draw 10% at closing and the rest evenly. Equity funds interest and a 1.5% loan fee. Test conversion at completion to a {a.permanent}% fixed loan amortized over 30 years. Verify terms and recourse.</p></>],
 ['Equity cash flow',<><h2>{pct(b.irr)} projected annualized IRR over {hold} years</h2><p>All initial equity is funded at inception. Lease-up collects 60% of stabilized effective income with full expenses. After stabilization, NOI grows {a.growth}% and reserves grow 3% annually.</p>
 <div className="scroll" tabIndex={0}><table><thead><tr>{cash[0].map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>{cash.slice(1).map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{j<2?v:usd(+v)}</td>)}</tr>)}</tbody></table></div>
 <p>Sale at a {a.exit}% cap on {usd(b.forward)} forward NOI gives {usd(b.salePrice)} before 4% selling costs and {usd(b.rows[b.rows.length-1].balance)} debt payoff. Cash flows are before investor taxes and promote.</p></>],
 ['Stress test',<><h2>{status}</h2><p>{hurdle?'Monthly rent of '+usd(hurdle)+' per home is the lowest whole-dollar rent that meets the 7% target after resizing debt.':'No break-even rent was found within the model range.'} {hurdle&&hurdle>a.rent?' That is '+pct(hurdle/a.rent-1)+' above the modeled rent.':''}</p>
 <Lines items={[['Max. hard cost per gross sf at 7%',ceiling===null?'Below target even at $0':usd(ceiling)],['Yield on cost',pct(b.yieldCost)],['Stabilized value',usd(b.value)],['Value less total cost',usd(b.value-b.cost)],['Base IRR',pct(b.irr)],['Downside IRR',pct(down.irr)],['Downside equity at close',usd(down.equity)],['Downside NPV at 7%',usd(down.npv)]]}/>
 <p>The hard cost limit keeps rent fixed, resizes debt and rounds down to whole dollars. Stress assumes 15% higher hard costs, 10% lower rent, one extra construction year and a one-point cap increase. Loan capacity is recalculated. N/A indicates no unique conventional IRR.</p><p>Obtain site-specific rent comparisons, two independent estimates, a tax review and lender terms. Reprice the land or revise the program if the economics still fall short.</p></>],
 ['Permit preparation',<><h2>Proposed filing brief</h2><p>{name} · {a.units} homes · {area} gross sf</p><p>{m.path}</p>
 <h3>Required diligence</h3><p>{risk}</p><p>Prepare the site survey, plans, elevations, drainage, utility and life-safety sets. Local counsel and licensed designers must determine the final submission and applicable fees.</p>
 <Source to={m.cityUrl}>City review guidance</Source><p className="flag">Draft only. Owner authority, legal description, signatures and sealed drawings remain outstanding. No application submitted.</p>
 <button onClick={()=>txt('filing-brief-'+id,filing)}><FileText size={16}/> Save filing brief</button></>],
 ['Procurement and sources',<><h2>{m.gc}</h2><p>Potential general contractor for preliminary pricing. Confirm availability, project size, licensing, bonding and insurance. There is no bid or contractor relationship.</p>
 <p>Request separate site, structural, envelope, mechanical, electrical, plumbing, parking and finish pricing. Require a schedule, exclusions, escalation, fees and draw plan. Compare written bids against the {usd(b.hard)} allowance.</p>
 <button onClick={()=>txt('pricing-request-'+id,request)}><FileText size={16}/> Save draft pricing request</button>
 <h3>Source register</h3><div className="refs">{[[flags.note?.url||x.url,'Planning review'],[x.url,'Land and indicative zoning'],[m.rentUrl,'Rent benchmark'],[m.benchUrl,'Construction context'],[m.cityUrl,'Permit process'],[m.gcUrl,'Contractor background']].map(([u,t])=><Source key={u} to={u}>{t}<span className="printurl">{u}</span></Source>)}</div>
 <p>Prepared December 27, 2026. This is a research scenario. Verify all terms before any commitment.</p></>]
 ]
 function move(n:number){go(n);panel.current?.querySelectorAll('.tabs button')[n]?.scrollIntoView({block:'nearest',inline:'nearest'});panel.current?.scrollIntoView({block:'start'})}
 return <>{drawings}<div className="snapshot projectSnapshot" aria-live="polite"><div>Projected IRR<b>{pct(b.irr)}</b></div><div>Modeled rent<b>{usd(a.rent)}</b></div><div>Rent at 7%<b>{hurdle?usd(hurdle):'Outside range'}</b></div></div>{form}<div className="buttons tools"><button className="primary" onClick={()=>window.print()}><Printer size={16}/> Print deck / Save PDF</button>
 <button onClick={exportModel}><Download size={16}/> Model CSV</button><button onClick={()=>txt('filing-brief-'+id,filing)}>Filing brief</button><button onClick={()=>txt('pricing-request-'+id,request)}>Pricing request</button></div>
 <div ref={panel} className="reader"><div className="tabs tools" aria-label="Investment deck">{slides.map(([t],i)=><button key={t} aria-pressed={i===page} onClick={()=>go(i)}>{i+1} · {t}</button>)}</div>
 <div className="pages" aria-live="polite">{slides.map(([t,body],i)=><article key={t} className={page===i?'slide open':'slide'}><div className="row eyebrow"><span>Astute　/　{t}</span><span>0{i+1} / 09</span></div>{body}
 <div className="folio">{name}　·　On hold　·　Unverified projections　·　December 2026</div></article>)}
 <div className="row tools pager"><button disabled={!page} onClick={()=>move(page-1)}><ArrowLeft size={16}/> Back</button><small aria-live="polite">{page+1} of 9</small><button className="primary" onClick={()=>move((page+1)%slides.length)}>{page===8?'Cover':'Next'}<ArrowRight size={16}/></button></div></div></div></>
}
