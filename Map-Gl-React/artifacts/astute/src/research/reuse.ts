import {leads} from './leads'
import {companies} from './special'

// Geometry in feet. Areas describe the diagram, never rentable area or approval.
export type Part={x:number,y:number,w:number,h:number,label:string,use:string,n:number,door:string,exit?:boolean,entryX?:number}
export type Plate={title:string,parts:Part[],w:number,h:number,area:number}
const z=(x:number,y:number,w:number,h:number,label:string,use:string,n=0,door='S'):Part=>({x,y,w,h,label,use,n,door})
const plate=(title:string,parts:Part[]):Plate=>({title,parts,w:Math.max(...parts.map(t=>t.x+t.w)),h:Math.max(...parts.map(t=>t.y+t.h)),area:parts.reduce((s,p)=>s+p.w*p.h,0)})
function garfield(level:number){
 const top=level===2, tag=['G','1','2'][level]
 return plate(['Garden level','Main floor','Upper floor'][level],[
 z(0,0,35,32,tag+'A','flat',top?3:2,'E'),z(35,0,8,32,'A','stair',0,level===1?'S':''),
 top?z(43,0,39,32,'Shared lounge','lounge',0,'W'):z(43,0,39,32,tag+'B','flat',3,'W'),
 z(82,0,8,32,'B','stair',0,level===1?'S':''), z(90,0,35,32,tag+'C','flat',top?4:2,'W')])
}
function cooper(level:number){
 const units=level===3, b=level===0
 return plate(['Main · basement','Main · lower','Main · upper','Rear · duplex'][level],units?
 [z(0,0,21,26,'D1','flat',1),z(21,0,21,26,'D2','flat',1)]:[
 z(0,0,22,28,b?'Service':level+'A',b?'utility':'flat',b?0:1,'E'),z(22,0,8,28,'C','stair',0,level===1?'S':''),
 z(30,0,22,28,b?'Storage':level+'B',b?'utility':'flat',b?0:1,'W')])
}
function gaston(i:number){
 const block=i<2?'A':'B',level=1+i%2
 const rooms=Array.from({length:10},(_,j)=>{
  const x=j%5*22,y=j<5?0:42,common=level===1&&j===(block==='A'?7:2)
  return {...z(x,y,22,28,common?(block==='A'?'Lounge':'Dining'):block+level+String(j+1).padStart(2,'0'),common?(block==='A'?'lounge':'dining'):'suite',0,y?'N':'S'),entryX:x===0?13.5:x===88?8.5:11}
 })
 return plate('Building '+block+' · '+level,[...rooms,{...z(0,28,10,14,'L','stair',0,'E'),exit:level===1},z(10,28,90,14,level===2?'Shared access gallery':'Common passage','hall',0,''),{...z(100,28,10,14,'R','stair',0,'W'),exit:level===1}])
}
const shops=plate('Street level',[z(0,0,24,48,'Barber','salon'),z(24,0,24,48,'Retail','retail'),z(48,0,24,48,'Salon','salon'),z(72,0,24,57,'Showroom','retail')])
const laundry=plate('Shop floor',[z(0,0,68,50,'Self service','wash'),z(68,0,24,18,'Plant','utility',0,'W'),z(68,18,24,32,'Wash & fold','fold',0,'W')])
const shop=plate('Shop floor',[z(0,0,20,60,'Through lane','lane'),z(20,0,25,60,'Lift 1','lift'),z(45,0,25,60,'Lift 2','lift'),z(70,0,30,34,'Paint booth','booth',0,'W'),z(70,34,30,26,'Reception','lounge')])
const school=plate('Ground floor',[...Array.from({length:4},(_,i)=>z(i*30,0,30,36,'Class '+(i+1),'class')),
 z(0,36,120,8,'Shared hall','hall',0,'W'),z(0,44,32,36,'Class 5','class',0,'N'),z(32,44,23,36,'Kitchen','kitchen',0,'N'),
 z(55,44,29,36,'Reception','lounge',0,'N'),z(84,44,36,36,'Activity','class',0,'N')])

type Detail={id:string,ref:number,levels:Plate[],basis:string,scope:string,check:string,cityUrl?:string,photo?:string}
const records:Detail[]=[
 {id:'garfield',ref:0,levels:[garfield(1),garfield(2),garfield(0)],
 basis:'The current listing describes 12,000 sf with four two-bedroom, three three-bedroom and one four-bedroom homes. An older record describes duplexes and a different mix.',
 scope:'Restore limestone trim, preserve the two entrances and test a granite and stainless kitchen. Three equal plates and the garden apartments are assumptions. The lower windows need an egress check.',
 check:'Resolve the R4 and RT-4 descriptions, legal unit count, lot dimensions and lower-level occupancy. Confirm both stairs and daylight with a survey.',
 cityUrl:'https://gisapps.chicago.gov/ZoningMapWeb/',photo:'https://www.redfin.com/IL/Chicago/1524-W-Garfield-Blvd-60609/home/13953849'},
 {id:'cooper',ref:1,levels:[cooper(1),cooper(2),cooper(0),cooper(3)],
 basis:'A two-story fourplex and separate duplex are marketed together. The reported 2,822 sf may only cover the main building. No reliable combined floor area is available.',
 scope:'Refresh the siding and porch rails. Test two one-bedroom homes on each occupied level and separate basement service space. The rear building is shown separately. Deck dimensions are unknown.',
 check:'Reconcile both structures to the lot, rental certificates, service meters and current zoning. Inspect any decks before assuming use.',
 cityUrl:'https://cityofjackson.org/162/Zoning-Map',photo:leads[1].extra},
 {id:'gaston',ref:2,levels:[0,1,2,3].map(gaston),
 basis:'The offering describes two buildings, two stories, 30,800 sf overall and 38 units. The upper walkway in the exterior reference is shared access.',
 scope:'Repair the screen block and shared guardrails. Test four equal plates with 19 suites per building. A room symbol represents a suite, without assigning licensed beds. The straightened diagram omits recesses.',
 check:'Confirm PD 362, use conditions, operator licensing, accessibility, fire separation, exits and permitted occupancy. Do not infer patient capacity.',
 cityUrl:'https://dallas.gov/departments/pnv/Pages/Zoning-Resources.aspx',photo:leads[2].url},
 {id:'kirk',ref:3,levels:[shops],
 basis:'The single-story strip is marketed as 4,824 sf across four bays. Parcel acreage and address ranges need reconciliation.',
 scope:'Preserve the brick screen and restore the shopfronts. Test a projecting end bay and three recessed bays. Tenant positions, back rooms and dimensions are illustrative.',
 check:'Match 707–713 to title, check C-3NA and allowed tenant uses, then confirm parking, occupancy certificates and each lease exhibit.',
 cityUrl:'https://www.sa.gov/Directory/Departments/DSD/Constructing/Land-Development/Zoning',photo:leads[3].url},
 {id:'laundry',ref:4,levels:[laundry],
 basis:'The seller describes 4,600 sf, 50 washers, 30 dryers and wash-and-fold service. The address is withheld.',
 scope:'Test two 25-machine banks, 15 double dryer positions, maple folding counters and a dedicated service counter. Dry cleaning needs separate environmental review.',
 check:'Obtain the address, floor survey, utility capacities, ventilation, equipment schedule and solvent history before testing a permit.'},
 {id:'shop',ref:5,levels:[shop],
 basis:'The description includes lifts, a drive-through garage and paint booth. Building dimensions, bay count and address are undisclosed.',
 scope:'Test a 6,000 sf example with a clear through lane, two service lifts, an enclosed paint area and reception. Verify slab loads, vehicle turning, booth air supply and drainage.',
 check:'Check legal use, repair and paint permits, fire separation, hazardous materials and environmental records for the actual property.'},
 {id:'school',ref:6,levels:[school],
 basis:'The seller describes a purpose-built, single-story school exceeding 9,500 sf, a kitchen and shaded play space. The exact address is private.',
 scope:'Test 9,600 sf with low birch storage, washable flooring, small group tables and light from the play side. Rooms illustrate activities only. No enrollment capacity is assumed.',
 check:'Verify child-care licensing, room ratios, plumbing, accessible exits, outdoor area and site zoning against the operator’s measured plans.'}
]
export const studies=records.map(r=>{
 const x=r.ref<4?leads[r.ref]:companies[r.ref-4]
 const [name,market,tab]='address' in x?[x.address,x.city,x.proxy?'property':'housing']:[x.name,x.market,'business']
 return {...r,name,market,listing:x.url,href:'/portfolio?tab='+tab+'&lead='+name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),total:r.levels.reduce((a,l)=>a+l.area,0)}
})
export type ReuseStudy=typeof studies[number]
