import {sites} from './sites'
import type {Site} from './finance'
export const portals=[
 "https://zola.planning.nyc.gov/",
 "https://planning.lacity.gov/zoning/zoning-search",
 "https://chicago.gov/content/city/en/depts/bacp/supp_info/zoning.html",
 "https://www.houstontx.gov/planning/developregs",
 "https://www.phoenix.gov/administration/departments/pdd/tools-resources/maps/zoning-maps.html",
 "https://www.phila.gov/services/zoning-planning-development/find-location-and-zoning-information/",
 "https://www.sa.gov/Directory/Departments/DSD/Resources/Maps",
 "https://www.sandiego.gov/development-services/zoning-maps/grid-map",
 "https://dallas.gov/departments/sustainabledevelopment/DCH%20documents/presentations/2023/04262023_GIS_WebSitesPresentation.pdf#page=6",
 "https://www.fortworthtexas.gov/departments/city-manager/department-divisions/planning/data-maps"
]
type Study = {
 key:string; lot:number; width:number; blocks:number; span:number; retail:number
 types:[number,number,number][]; levels:[number,number[]][]
 name:string; finish:string; zone:string; review:string; source:string
}
export const studies:Study[]=[
{"key":"157 W 24 St","lot":2057,"width":20.83,"blocks":1,"span":20.83,"retail":421.36,"types":[[1,1,580],[1,1,510]],"levels":[[1,[1,0]],[5,[2,0]],[6,[0,2]]],"name":"Chelsea setback","finish":"Light masonry, bronze rails and a recessed shopfront","zone":"BSA 2021-40-BZ · conditional variance","review":"The April 2023 resolution describes M1-6, 23 one-bedrooms with balconies, ground-floor retail, no parking and a cellar. Height 117′11″, rear yard 15 ft and a 15 ft setback above level 6. Verify the 13 approved sheets, later zoning changes and the April 24, 2027 occupancy deadline or any extension. The rental study changes the marketed tenure.","source":"https://www.nyc.gov/assets/bsa/downloads/pdf/decisions/2021-40-BZ.pdf#page=1"},
{"key":"352 West 52nd Street","lot":2510,"width":25,"blocks":1,"span":25,"retail":0,"types":[[1,1,645]],"levels":[[1,[0]],[5,[2]]],"name":"Clinton infill","finish":"Red brick, deep window reveals and dark metal","zone":"R8 / CL · reported","review":"Test six levels with entry and services below five residential floors. The reported 25 × 100.5 ft dimensions are rounded. If §96-104 applies, two of the ten homes would need two bedrooms. The current all-one-bedroom layout would fail. Verify the district, height, yards and exceptions first.","source":"https://www.cityfeet.com/cont/listing/352-w-52nd-st-new-york-ny-10019/cs39915212"},
{"key":"257 E Vernon Avenue","lot":10308,"width":0,"blocks":1,"span":73,"retail":0,"types":[[1,1,685],[2,1,870]],"levels":[[2,[3,1]],[1,[4,1]]],"name":"Vernon court","finish":"Sand stucco, shaded openings and timber accents","zone":"R3-1 · reported","review":"The broker estimates 13 market-rate units without incentives. Exclude bonus density. Confirm lot tie, corner setbacks, parking, prior drive-through improvements and the applicable affordability rules.","source":"https://www.majorproperties.com/property/residential-land/"},
{"key":"3501 Crenshaw Blvd","lot":27982,"width":0,"blocks":2,"span":157,"retail":1300,"types":[[1,1,570],[2,2,795],[3,2,1030]],"levels":[[1,[0,0,0]],[2,[12,8,2]],[4,[13,8,2]]],"name":"Crenshaw corner","finish":"Clay-colored stucco, fiber cement and a glazed storefront","zone":"C2-2D · reported","review":"A 2023 application described a six-story court building with about 1,300 sf of retail. The later sales material quotes 136 homes with one to three bedrooms and one commercial space. Two seven-level wings test that count here. Confirm the final drawings, connections, parking, affordability conditions and height before using this scenario.","source":"https://images1.showcase.com/d2/bQn-2NKxpCJwX51FlwY98CNXEZ_tIVE6N3Pq4qjSlBY/document.pdf#page=5"},
{"key":"1123 West Thorndale Avenue","lot":15290,"width":0,"blocks":1,"span":168,"retail":0,"types":[[1,1,710],[2,2,955]],"levels":[[2,[7,3]],[4,[9,3]]],"name":"Thorndale station","finish":"Brick piers, charcoal frames and a recessed lobby","zone":"B3-5 · reported","review":"The 73,000 gross sf concept is below the broker’s 76,450 buildable sf claim. Gross and zoning area differ. Confirm the parcel address, transit eligibility, density and any affordable units.","source":""},
{"key":"6601 S Minerva Avenue","lot":7344.760399999999,"width":58.58,"blocks":2,"span":21,"retail":0,"types":[[2,1,850]],"levels":[[2,[1]]],"name":"Minerva pair","finish":"Warm brick, framed stair windows and a recessed entrance","zone":"RT-4 · reported","review":"Reported combined dimensions of 58.58 × 125.38 ft. Two buildings, one home per level in each. Verify subdivision, side yards, alley access, lot area per dwelling and separate utility service.","source":"https://www.dreamtown.com/properties/12364921/6601-s-minerva-avenue"},
{"key":"2019 Ellington St","lot":41850,"width":0,"blocks":2,"span":122,"retail":0,"types":[[2,2,851.5]],"levels":[[2,[4]]],"name":"Ellington green","finish":"Light siding, shaded porches and pitched roofs","zone":"Building A · A2.00 floor plan","review":"JMK Architects’ sheet A2.00 shows four two-bedroom, two-bath homes on each level of Building A. It lists 3,406 sf per floor and 7,250 sf covered, including entries. Houston review 21026360 is on the sheet. Confirm permit validity, the site plan and Building B separately. This study repeats A for B and divides floor area equally. The 15,800 sf budget exceeds the 14,500 sf state registration.","source":"https://mediahar.harstatic.com/422151225/supplement/422274928.pdf#page=1"},
{"key":"2203 Semmes Street","lot":30000,"width":0,"blocks":1,"span":120,"retail":0,"types":[[1,1,675],[2,2,905]],"levels":[[1,[4,2]],[2,[4,3]]],"name":"Semmes garden","finish":"Pale masonry and shaded exterior access","zone":"Single tract · MLS 81331392","review":"The listing mentions six possible duplexes on 2203 Semmes. This 20-home scenario exceeds that program and needs a separate use, plat and density review. Verify restrictions, drainage and parking without counting adjacent land.","source":""},
{"key":"338 E Willetta St","lot":25318,"width":0,"blocks":1,"span":153,"retail":0,"types":[[1,1,580],[2,2,990],[3,3,1466]],"levels":[[1,[0,7,1]],[1,[0,7,1]],[1,[1,8,0]]],"name":"Palm Skyline","finish":"Sun fins, light stucco and a shaded roof terrace","zone":"DTC-EEVER HP · marketed plan","review":"APN 111-37-041. The offering shows four levels, first-floor parking and a roof deck. The three residential floors here use the model’s entire 32,000 sf. A separate podium of about 10,667 sf is outside that area and needs its own cost check. Confirm the permit and historic review.","source":"https://images1.showcase.com/d2/X6e57osg0DhoDdtugWNg9D7GvFYEn37boZDV_Cnc7UM/document.pdf#page=15"},
{"key":"320 E Hatcher Rd","lot":38315,"width":0,"blocks":1,"span":155,"retail":0,"types":[[1,1,715],[2,2,930]],"levels":[[2,[4,6]]],"name":"Hatcher court","finish":"Warm stucco, deep eaves and garage bays","zone":"R-5 · reported","review":"Use the marketed two-story option with 20 homes. Verify ten garages and 21 surface spaces separately. The 24-unit alternative has a different mix and area. Do not transfer its plans to this scheme.","source":""},
{"key":"5700 Germantown Ave","lot":7350,"width":0,"blocks":1,"span":109,"retail":5745,"types":[[1,1,590],[2,1,850]],"levels":[[1,[0,0]],[2,[6,2]]],"name":"Vernon Hall","finish":"Retained masonry and restored shopfronts","zone":"CMX-2.5 · rehabilitation study","review":"The state funding record describes 16 affordable apartments in a historic three-story building with two ground-floor stores. The listing gives 5,745 sf of commercial space. The equal shop split is a study assumption. The two upper plates total 14,700 sf before circulation. Reconcile the 1,550 sf gap against the funding summary’s approximately 16,250 sf. Verify the existing walls, lot area, unit restrictions and restoration approvals. The rectangular test uses the entire reported lot.","source":"https://www.phfa.org/forms/phare_program_phare_fund/funding_announcements/2024_project_summaries.pdf#page=66"},
{"key":"1640 Ridge Avenue","lot":0,"width":0,"blocks":1,"span":36,"retail":1850,"types":[[1,1,595],[2,1,790]],"levels":[[1,[0,0]],[4,[2,1]]],"name":"Ridge shopfront","finish":"Brick, dark metal and recessed glazing","zone":"Parcel conflict · verify assembly","review":"The index for permit CP-2024-001333 lists 12 homes at 1638 Ridge. Confirm that it includes 1640. A standalone 1640 lot of about 2,045 sf is smaller than this study’s footprint. Verify the combined deed and project area, cellar, roof access and storefront. The 12,800 sf budget differs from the reported project.","source":"https://plannednearby.com/x/phl-1638-ridge-ave"},
{"key":"9.82 AC On Holm Rd","lot":427759.2,"width":0,"blocks":5,"span":151,"retail":0,"types":[[1,1,690],[2,2,920]],"levels":[[2,[5,4]],[1,[6,4]]],"name":"Holm village","finish":"Warm masonry and shaded breezeways","zone":"TOD · phase boundary pending","review":"Five blocks with 28 homes each. Verify the 9.82-acre split, overlay, street dedication, utility routes and stormwater capacity before placing buildings.","source":""},
{"key":"204 & 210 Hunstock Ave","lot":14374.800000000001,"width":0,"blocks":2,"span":35,"retail":0,"types":[[2,1,820]],"levels":[[2,[2]]],"name":"Hunstock porches","finish":"Light painted siding with deep window trim","zone":"TOD-TR-2.5 · recheck required","review":"Ordinance 2025-06-05-0439 replaced the MF-33 assumption. The study tests four homes on each of two lots. Check the plats and later changes. A combined eight-home lot conflicts with the city’s five-per-lot design table.","source":""},
{"key":"4904 El Cajon Blvd","lot":14385,"width":0,"blocks":1,"span":91,"retail":4000,"types":[[1,1,645],[2,2,795]],"levels":[[1,[0,0]],[1,[3,2]],[2,[4,2]]],"name":"El Cajon terraces","finish":"Light stucco, sunshades and retail glazing","zone":"Zone notation disputed","review":"The preliminary program lists 17 homes above 4,000 sf of retail. Confirm the base zone and community overlay in the city map, allowable floor area, frontage and parking. No retail rent credited.","source":""},
{"key":"5055 University Ave Unit A1","lot":0,"width":0,"blocks":1,"span":135,"retail":0,"types":[[1,1,705],[2,2,920]],"levels":[[8,[5,3]]],"name":"University infill","finish":"Pale stucco and clay-colored screens","zone":"Three parcels · boundary unresolved","review":"The listing names three parcels and four existing homes. Verify the recorded assembly. Model only 64 new homes. Eight levels are an area test. No fit determination until the assembly, height, retained homes and relocation requirements are settled.","source":"https://www.rondurrett.com/landlots-for-sale/5055-University-Ave-San-Diego-CA-92105-414413012"},
{"key":"118 E 12th St","lot":12500,"width":0,"blocks":1,"span":64,"retail":0,"types":[[1,1,700],[2,1,845]],"levels":[[3,[2,2]]],"name":"Oak Cliff walk-up","finish":"Buff brick and recessed entries","zone":"MU-1 · reported","review":"A three-level replacement concept. Confirm the applicable district and overlays, parking, demolition and environmental requirements for the former medical use.","source":""},
{"key":"Camp Wisdom Rd","lot":265280.39999999997,"width":0,"blocks":4,"span":153,"retail":0,"types":[[1,1,690],[2,2,920]],"levels":[[3,[6,4]]],"name":"Camp Wisdom greens","finish":"Brick garden courts and deep window trim","zone":"24 homes per acre · broker claim","review":"Four 30-home buildings. Check the reported density against gross and net acreage. Confirm the precise frontage, parcel ID, leaseback, possession date and utility capacity.","source":""},
{"key":"713 E Jefferson Ave","lot":33976.8,"width":0,"blocks":1,"span":154,"retail":0,"types":[[1,1,675],[2,2,920]],"levels":[[3,[6,4]]],"name":"Jefferson square","finish":"Cream and brick with covered entries","zone":"Thirty homes · broker claim","review":"The offering describes approval for 30 homes. Use 0.78 acres pending survey. Confirm stamped plans, height, unit mix, parking and service capacity. Three levels are illustrative.","source":"https://www.visioncommercial.com/listings/713-e-jefferson-ave-fort-worth-sale"},
{"key":"8932 Balch St","lot":220762.08,"width":0,"blocks":4,"span":157,"retail":0,"types":[[1,1,700],[2,2,925]],"levels":[[3,[6,4]]],"name":"Balch Street","finish":"Clay brick and planted entry courts","zone":"D · open-space review needed","review":"The 5.068-acre study shows three floors, 72 type A homes and 48 type B homes. The 2024 concept flags an open-space shortfall. Check current density, the 50 ft gas easement, building placement, access and the 227 parking spaces shown. Exclude the separate 30.99-acre phase.","source":"https://property-photos-eastwood.s3.us-east-2.amazonaws.com/propdocs/1260801_c2cc8488-e8e4-47fe-937d-737ff2c4d8c6.pdf#page=5"}
]
// Cross-section, rear and street room schedules for a typical full floor.
const bands:Record<number,[number,number,number[],number[]]>={"2":[8.5,0,[1,1],[3,0]],"3":[16.5,8.5,[1,3,1],[6,1,0]],"4":[16.5,8.5,[5,1],[4,2]],"7":[16.5,8.5,[1,2],[3,1]],"8":[16.5,8.5,[0,4,0],[1,4,0]],"9":[8.5,8.5,[2,3],[2,3]],"10":[8.5,8.5,[3,1],[3,1]],"11":[0,8.5,[2,0],[0,1]],"12":[8.5,8.5,[3,2],[3,2]],"13":[8.5,0,[1],[1]],"14":[8.5,8.5,[3,0],[1,2]],"15":[16.5,8.5,[3,1],[2,2]],"16":[8.5,0,[1,1],[1,1]],"17":[8.5,8.5,[3,2],[3,2]],"18":[8.5,8.5,[3,2],[3,2]],"19":[8.5,8.5,[3,2],[3,2]]}
export type Home={code:string;level:number;block:number;kind:number;beds:number;baths:number;sf:number;width:number;depth:number;x:number;y:number;front:boolean;id:number;mirror:boolean;split:boolean;deck:number;style:number}
export const letter=(n:number)=>String.fromCharCode(65+n)
export function layout(site:Site){
 const id=studies.findIndex(x=>x.key===site.address),spec=studies[id]
 if(!spec)throw Error('Missing design '+site.address)
 const homes:Home[]=[]
 const levels=spec.levels.flatMap(([n,mix])=>Array.from({length:n},()=>mix))
 const parking=id===8?1:0
 const floors=levels.length+parking
 const footprint=id===6?122*(30+7/12)*spec.blocks:id===0?20.83*(98.75-15):site.area/levels.length
 const W=spec.span, depth=footprint/W/spec.blocks
 const [left,right,rear,street]=bands[id]||[0,0,[],[]]
 const area=(mix:number[])=>mix.reduce((t,n,k)=>t+n*spec.types[k][2],0)
 const backD=area(rear)/(W-left),frontD=area(street)/(W-right)
 const tower=id===0||id===1
 const spine=tower?spec.types[0][2]/W:id===5?850/W:backD
 const hall=tower?depth-2*spine:id===5?depth-spine:depth-frontD-backD
 for(let block=0;block<spec.blocks;block++)levels.forEach((mix,i)=>{
  let door=1
  const level=i+1+parking
  const reduced=id===0&&level>6
  const wall=depth-(reduced?15:0)
  if(id===6){
   // A2.00 gives overall dimensions and total area, not separately measured unit areas.
   for(let k=0;k<4;k++){
    const [beds,baths,sf]=spec.types[0]
    const x=[0,34.5,61,95.5][k]
    homes.push({id,block,kind:0,beds,baths,sf,level,width:26.5,depth,code:letter(block)+'-'+level+'0'+k,front:true,x,y:0,mirror:k%2===1,split:true,deck:0,style:0})
   }
   return
  }
  const row=(front:boolean,source:number[])=>{
   let x=front?0:left
   const list=source.flatMap((n,kind)=>Array.from({length:n},()=>kind))
   if((id+block+(front?1:0))%2)list.reverse()
   if(id%3===1&&list.length>=3)list.splice(1,0,list.pop()!)
   list.forEach((kind,pos)=>{
    const [beds,baths,sf]=spec.types[kind]
    const length=tower||id===5?sf/W:front?frontD:backD
    const width=sf/length
    const code=letter(block)+'-'+level+String(door++).padStart(2,'0')
    const mirror=[0,1,5].includes(id)?false:!!((pos+id+block+(front?1:0))%2)
    const split=beds>1&&id!==5&&!!((id+pos+block+Number(front))%3)
    const deck=level===1||[1,5,10,11,13].includes(id)?0:id===0||id===8?4:(pos+id+block+Number(front))%3===1?0:3.5
    homes.push({id,block,kind,beds,baths,sf,level,width,depth:length,code,front,x,y:front?wall-length:0,mirror,split,deck,style:(id+block+pos+Number(front))%3})
    x+=width
   })
  }
  if(!area(mix))return
  if(tower||id===5){
   row(false,mix.map(n=>Math.min(1,n)));row(true,mix.map(n=>Math.max(0,n-1)))
  }else{
   const actual=id===3?mix.map((n,j)=>block?Math.floor(n/2):Math.ceil(n/2)):mix
   const b=actual.map((n,j)=>Math.min(rear[j],n))
   if(id===8&&actual[2]){b[0]=0;b[1]=4}
   if(id===7&&actual[1]===2){b[0]=1;b[1]=2}
   row(false,b);row(true,actual.map((n,j)=>n-b[j]))
  }
 })
 const net=homes.reduce((s,h)=>s+h.sf,0)
 const counts=spec.types.map((_,i)=>homes.filter(h=>h.kind===i).length)
 const landDepth=spec.width?(id===0?98.75:id===1?100.5:125.38):0
 const balance=site.area-spec.retail-net
 return {W,left,right,spine,hall,frontD,site,spec,id,homes,floors,counts,net,footprint,depth,landDepth,balance,parking}
}
export type Layout=ReturnType<typeof layout>
export const designs=sites.map(layout)
export const designFor=(x:Site)=>designs.find(d=>d.site.address===x.address)!
