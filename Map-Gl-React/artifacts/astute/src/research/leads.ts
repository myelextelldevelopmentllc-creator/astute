import {commercial} from './planbook'
import {model,downside,sample,type Inputs} from './model'
import {full} from './finance'
import {pct} from './markets'
type Lead={address:string;city:string;type:string;units:number;price:number;noi:number;growth:number;basis:string;note:string;url:string;extra?:string;net?:boolean;outside?:boolean;proxy?:boolean}
export const leads:Lead[]=[
 {address:'1524 W Garfield Blvd',city:'Chicago, IL',type:'8 apartments',units:8,price:750000,noi:96145,growth:2,basis:'Advertised in-place NOI',note:'The broker separately projects $109,958. We use $96,145. Obtain all eight leases, vacancy history, actual utilities, tax reassessment and building inspection. Gross income and expense detail are missing.',url:'https://www.showcase.com/1524-w-garfield-blvd-chicago-il-60609/42842143/'},
 {address:'551 Cooper St',city:'Jackson, MI',type:'6 apartments · two buildings',outside:true,units:6,price:279900,noi:39186,growth:2,basis:'Lower of reported yield and income',note:'Listing gross of $64,440 less $21,980 expenses gives $42,460. The text says about $42,000. Its 14% cap implies only $39,186 at this ask. We use that lower figure. Verify shared gas, water heaters, current certifications, vacancy allowance, management and taxes after sale.',url:'https://www.c21northland.com/property/15-26050747-551-cooper-street-jackson-MI-49201',extra:'https://www.redfin.com/MI/Jackson/551-Cooper-St-49201/home/176655403'},
 {address:'4712 Gaston Ave',city:'Dallas, TX',type:'Healthcare · single tenant',units:1,price:7833333,noi:939360,growth:3,net:true,proxy:true,basis:'Contract rent proxy',note:'Crexi lists $7.6M and $939,360 annual rent with 3% increases. We test the higher Showcase price and use rent as a proxy for net income under the advertised absolute net lease. Confirm standalone pricing, parent guaranty, license, expense carve-outs and collections. A default could eliminate the entire rent.',url:'https://www.crexi.com/properties/2688185/texas-residential-behavioral-healthcare-portfolio',extra:'https://www.showcase.com/4712-gaston-ave-dallas-tx-75246/42219797/'},
 {address:'711 Kirk Pl',city:'San Antonio, TX',type:'Retail',units:4,price:480000,noi:59280,growth:1.5,proxy:true,basis:'Capitalization rate proxy',note:'The advertised 12.35% cap implies $59,280. Gross income and paid expenses are absent. Match title to the 707–713 address range and check lease expirations, recoveries, occupancy, insurance and re-leasing costs.',url:'https://www.showcase.com/707-713-w-kirk-pl-san-antonio-tx-78226/37937772/'}
]
export const inRange=(r:number|null)=>r!==null&&r>=.18&&r<=.22
export function assumptionsFor(x:Lead):Inputs{
 const {price,noi,growth,units,net}=x
 return {...sample,price,noi,growth,exit:noi/price*100,rehab:Math.round(price*(net?.005:.01)),capex:Math.round(Math.max(units*450,price*(net?.0015:.004)))}
}
export const valueAt20=(a:Inputs)=>model(a).flows.reduce((v,f,i)=>v+f/1.2**i,0)
export function priceAt20(a:Inputs){
 const start=valueAt20({...a,price:0}),delta=start-valueAt20({...a,price:1e6})
 return Math.max(0,Math.floor(start*1e6/delta))
}
export function screen(a:Inputs){
 const base=model(a),stress=downside(a)
 return {base,stress,breakEven:priceAt20(a),match:inRange(base.irr),stressedMatch:inRange(stress.irr),unlevered:model({...a,ltv:0}).irr}
}
export const scans=leads.map(x=>{const a=assumptionsFor(x);return {x,a,...screen(a)}})
export const original=commercial.map(t=>({...t,breakEven:priceAt20(t.input)})).sort((a,b)=>(b.base.irr??-Infinity)-(a.base.irr??-Infinity))
export function twentyRows(){
 const row=(name:string,group:string,basis:string,a:Inputs,link:string,note:string,extra='')=>{
 const {base,stress,breakEven,unlevered}=screen(a)
 return [name,group,'On hold','Unavailable',basis,a.price,a.noi,a.capex,a.rehab,a.ltv,a.rate,a.amort,a.fees,a.points,a.selling,a.growth,a.exit,base.equity,pct(unlevered),pct(base.irr),pct(stress.irr),breakEven,...base.flows,...stress.flows,link,extra,note]}
 return [['Address','Group','Status','Verified return','Income basis','Price','Modeled NOI','Y1 reserve','Upfront work','LTV %','Rate %','Amortization years','Closing %','Loan fee %','Selling %','Growth %','Exit cap %','Equity','Modeled unlevered IRR','Projected equity IRR','Downside IRR','Price at 20% fixed exit assumptions',...['Base','Downside'].flatMap(k=>Array.from({length:6},(_,i)=>k+' year '+i)),'Source','Additional source','Caution'],
 ...scans.map(({x,a})=>row(x.address+', '+x.city,x.outside?'Additional market':'New lead',x.basis,a,x.url,x.note,x.extra)),
 ...original.map(t=>row(full(t.asset),'Commercial register','See acquisition review',t.input,t.asset.url,t.asset.note))]
}
