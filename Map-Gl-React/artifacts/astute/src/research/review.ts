import {targets,projects,bid,shifted,minimumIncome,defaults,keyOf,full,basis,type Asset,type Site} from './finance'
import {model} from './model'
import {reports} from './acquisitions'
import {zoningReview} from './zoningReview'
import {incomeEvidence} from './incomeEvidence'
import {pct} from './markets'

export const restriction='On hold · Investment recommendations suspended'
export const warning='On hold · Unverified projections only · No investment recommendation'
export const heather='2144 W Heatherbrae Dr'
export const asOf='2026-12-29'
export const exceptions:Record<string,string>={
 '2010 N EIGHTH ST':'Withdrawal reported',
 '4718 Gunter St':'Asks differ',
 '6519 CRENSHAW BLVD':'Asks differ',
 '2242 E Taylor St':'Yields differ',
 '1152 W 88th St':'Income discrepancy',
 '4905 W Adams Boulevard':'Income discrepancy',
 '10108 S Figueroa':'Expense discrepancy',
 '1103 W 64th St':'Expense discrepancy',
 '1461-1467 St Nicholas Avenue':'Anchor rollover',
 [heather]:'Conflicting rents'
}
// Public marketing, user input and calculated returns are never evidence of verified performance.
// There is deliberately no client-side decision override.
export const needs=[
 'Executed leases, amendments and dated unit rent roll',
 'Concessions, arrears and monthly receipts tied to deposits',
 'Trailing 12-month statement, expense ledger, bills and insurance',
 'Tax assessment after sale, inspection and capital budget',
 'Written lending terms, rent limits and comparable sales for exit value'
]
export const siteNeeds=[
 'Parcel IDs, survey, title and current zoning with overlays',
 'Signed approvals, conditions and matching dimensioned plan set',
 'Egress, accessibility, balcony projections, supports and engineering review',
 'Rent restrictions, utility limits, unit-specific comps and operating budget',
 'Itemized contractor bids, loan terms and construction schedule'
]
export function review(x:Asset|Site){
 const site= !('quoted' in x)
 const note=site?zoningReview[x.address]:incomeEvidence[x.address]
 const stage=exceptions[x.address]||(site?(zoningReview[x.address]?.status==='conflict'?'Site record conflict':zoningReview[x.address]?.status==='partial'?'Partial zoning record':'Zoning unconfirmed'):
 x.contingent?'Future lease':x.proxy?'Rent proxy':basis(x)==='Cap rate estimate'?'Implied income':reports[x.address]?'Published figures':'Listing only')
 const flagged=x.address==='157 W 24 St'||!!exceptions[x.address]||stage==='Site record conflict'||stage==='Future lease'
 return {flagged,hold:true as const,actualNOI:null,actualIRR:null,stage,note,requirements:site?siteNeeds:needs,
  next:note?.next||(site?'Match the legal description and survey to the city map and filed approvals.':x.note)}
}
export const register=[...targets,...projects].map(t=>({t,asset:t.asset,...review(t.asset)}))
export const stressCount=targets.filter(t=>t.stress.irr!==null&&t.stress.irr>=.07).length
export const stressPrice=(x:Asset)=>bid(shifted(defaults(x),'stress'))
export function registerRows(list:typeof register){
 return [['Source check date','ID','Address','Type','Decision','Verified NOI','Verified realized IRR','Evidence','Issue','Next check','Modeled base IRR','Modeled downside IRR (acquisitions)','Downside price at 7% (fixed assumptions)','Listing','Public source','Additional source','Required documents'],
 ...list.map(({asset:x,t,stage,note,next,requirements})=>[x.address==='352 West 52nd Street'||x.address==='204 & 210 Hunstock Ave'?'2027-01-01':asOf,keyOf(x),full(x),'quoted' in x?'Acquisition':'Development',restriction,'Unavailable','Unavailable',stage,note?.finding||x.note,next,pct(t.base.irr),'stress'in t?pct(t.stress.irr):'See project model','quoted'in x?stressPrice(x):'',x.url,note?.url||'quoted'in x&&reports[x.address]?.src||'',note?.extra||'',requirements.join(' / ')])]
}
// Recalculate scenarios with the same exit yield and underwriting terms. Repricing the
// exit cap from each alternative rent would hide the change in resale value.
export function rentCheck(x:Asset){
 if(x.address!==heather)throw Error('This rent roll belongs to Heatherbrae only')
 const a=defaults(x),report=reports[x.address],cost=report.cost
 if(cost===null||!report.gross||x.units!==6)throw Error('Review the six-unit listing inputs')
 const retained=(report.noi+cost)/report.gross
 const floor=Math.ceil((minimumIncome(a)+cost)/retained/(12*x.units))
 const rents=[850,995,report.gross/(12*x.units)]
 const rows=rents.map(rent=>{
  const annual=rent*x.units*12,noi=annual*retained-cost
  const m=model({...a,noi})
  return {rent,annual,noi,irr:m.irr,dscr:m.dscr,cash:m.flows[1]}
 })
 return {rows,cost,retained,floor}
}
