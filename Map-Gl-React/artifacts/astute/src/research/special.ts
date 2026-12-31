import {annualIRR} from '../lib/cashFlow'
export const companies=[
 {name:'Philadelphia laundry',market:'Philadelphia, PA',price:820000,revenue:500000,sde:164000,url:'https://www.bizbuysell.com/business-opportunity/well-maintained-business-with-property-included/2586320/',note:'The narrative includes a 4,600 sf property. Verify title, equipment ownership, utility history and environmental exposure from dry cleaning. The seller does not allocate a separate building value.'},
 {name:'San Antonio body shop',market:'San Antonio, TX',price:997500,revenue:784300,sde:134200,url:'https://www.bizbuysell.com/business-opportunity/established-auto-repair-and-body-shop-with-real-estate-included/2577790/',note:'Seller assigns $760,000 to real estate and includes $50,000 working capital. Proposed financing covers 80% of the property portion at 6% over 15 years. No lender commitment assumed.'},
 {name:'Collin County preschool',market:'Dallas area, TX',price:6200000,revenue:2485783,sde:767384,url:'https://www.bizbuysell.com/business-opportunity/private-preschool-with-real-estate-collin-county/2573251/',note:'The listing includes a purpose-built school of over 9,500 sf on more than one acre. Verify property allocation, director compensation and enrollment by classroom.'}
]
export const notes=[
 {name:'Sarasota first mortgage',market:'Sarasota, FL',balance:2100000,rate:.04,months:52,price:null,url:'https://dealstream.com/d/financial/notes/mvjk2v',note:'Claimed performing first lien on a bayfront home. $7,000 monthly interest. Assumes a December 31, 2026 purchase and full repayment April 30, 2031. Price undisclosed. Verify servicing history, insurability and the recorded lien.'},
 {name:'Multifamily third mortgage',market:'Location undisclosed',balance:500000,rate:.12,months:60,price:500000,url:'https://dealstream.com/d/financial/notes/rhb4mx',note:'Proposed third lien behind approximately $1.15M of senior debt. The $4M appraisal is dated September 2025. $5,000 monthly interest if funded. Confirm current value, lien priority and use of cash for the affiliated business.'}
]
export function credit(n:typeof notes[number],price:number|null=n.price,fees=0){
 const cash=Array.from({length:n.months},(_,i)=>n.balance*n.rate/12+(i===n.months-1?n.balance:0))
 const stress=cash.map((p,i)=>i<12?p:i===cash.length-1?n.balance*.6:0)
 const pv=(c:number[],rate:number)=>c.reduce((s,p,i)=>s+p/(1+rate)**((i+1)/12),0)
 const irr=(c:number[])=>{const m=price?annualIRR([-price-fees,...c]):null;return m===null?null:(1+m)**12-1}
 return {base:irr(cash),down:irr(stress),cap:Math.floor(pv(cash,.2)-fees),cap7:Math.floor(pv(cash,.07)-fees),stressCap:Math.floor(pv(stress,.2)-fees),npv:price?pv(cash,.07)-price-fees:null}
}
export function operating(x:typeof companies[number],costs:number,work:number){
 const equity=x.price*1.02+work
 const flows=(annual:number,sale:number)=>[-equity,annual,annual,annual,annual,annual+x.price*sale*.96]
 const base=flows(x.sde-costs,1),down=flows(.9*x.sde-costs,.8)
 const npv=(r:number)=>base.reduce((s,v,i)=>s+v/(1+r)**i,0)
 const need=(r:number)=>Math.ceil((equity-x.price*.96/(1+r)**5)/[1,2,3,4,5].reduce((v,i)=>v+1/(1+r)**i,0))
 return {equity,base:annualIRR(base),down:annualIRR(down),npv:npv(.07),need:need(.2),need7:need(.07),net:x.sde-costs}
}
