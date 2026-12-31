import type {Home,Layout} from './design'
export const ft=(v:number)=>Number(v.toFixed(2))+'′'
export const dirs=['N','E','S','W']
export const streetSide=(id:number)=>[2,0,2,1,2,1,2,1,0,0,3,1,0,3,0,0,2,0,2,1][id]
export const compass=(id:number)=>[2,3,0,1].map(delta=>dirs[(streetSide(id)+delta)%4])
export const schemes=[
 ['#c6ae8f','#805d43','#e6caaa','Natural oak','Bronze','Ivory'],
 ['#984d37','#462f27','#c69f78','Smoked oak','Graphite','Sand'],
 ['#e4c7a4','#856347','#edd7b6','Blond oak','Champagne','Pearl'],
 ['#ae6b50','#514339','#dfbc96','Honey oak','Umber','Clay'],
 ['#825340','#363631','#c99b72','Walnut','Matte black','Warm gray'],
 ['#d4cfc0','#524f40','#d6b48d','White oak','Satin nickel','Limestone']
]
export const palette=(id:number)=>schemes[[0,1,2,3,4,1,5,0,2,2,4,1,3,5,2,0,3,1,0,4][id]]
export const ellWing=(h:Home)=>(h.sf-h.width*h.depth)/4
export function geometry(h:Home){
 const {width:w,depth:d,beds,baths}=h
 const narrow=h.id===5
 const room=narrow?w/2:Math.min(11.75,w/(beds+1))
 const middle=h.split?beds-1:beds
 const living=narrow?0:room*middle,lw=narrow?10:w-beds*room
 const rh=narrow?13:Math.min(13.5,Math.max(11.5,d*.44))
 const rooms=Array.from({length:beds},(_,i)=>i*room+(i>=middle?lw:0))
 const glass=rooms.map(x=>({x:x+room*.31,w:Math.min(room*.53,5.5),door:false}))
 if(h.id===6)glass.splice(0,glass.length,{x:5.5,w:3.5,door:false},{x:17.2,w:6,door:false})
 const size=h.deck?6:Math.min(7,lw*.6)
 const center=living+lw/2
 if(!narrow&&h.id!==6)glass.push({x:center-size/2,w:size,door:!!h.deck})
 const balcony=Math.min(10,lw-.65)
 const separate=h.style===1&&baths>=2&&h.id!==6
 const service=(baths-Number(separate))*5.25
 const bathsAt=Array.from({length:baths},(_,j)=>separate&&j===baths-1?w-5.25:j*5.25)
 const leftEntry=![0,1,5].includes(h.id)&&h.style===1&&w-service>=12.8
 const entry=leftEntry?service+.55:w-3.95
 const run=leftEntry?service+4.2:service+.15
 const runWidth=w-baths*5.25-4.6
 const island=h.style!==1&&d-rh>=15.5&&w-service>=17.25&&h.id!==6&&!narrow
 const tableX=narrow?13.5:island?service+10.5:service+(w-baths*5.25)*.5+(leftEntry?1.25:-1.25)
 const tableY=narrow?29.5:island?d-10:rh+(d-rh-2.2)*.5
 return {separate,bathsAt,island,tableX,tableY,room,rh,living,lw,rooms,glass,center,balcony,entry,run,runWidth,service,narrow,leftEntry}
}
export const localX=(h:Home,x:number,w:number)=>h.x+(h.mirror?h.width-x-w:x)
export function openings(h:Home,front=h.front){
 if(h.id===6&&!front)return [{x:localX(h,9.8,3.5),w:3.5,door:false}]
 if(front!==h.front)return []
 return geometry(h).glass.map(g=>({...g,x:localX(h,g.x,g.w)}))
}
export function ledge(h:Home){
 const {center,balcony}=geometry(h)
 return {x:localX(h,center-balcony/2,balcony),w:balcony}
}
export function story(d:Layout,level:number,block:number){
 const {id,depth,spec,W,spine,hall}=d
 const homes=d.homes.filter(h=>h.level===level&&h.block===block)
 const H=depth-(id===0&&level>6?15:0)
 const retail=level===1&&block===0?spec.retail:0
 const shopX=id===0?0:d.left
 const shopW=id===0?W-6:id===3?52:W-d.left-d.right
 const shops=retail?(id===10?2:1):0
 const units=Array.from({length:shops},(_,i)=>({x:shopX+shopW/shops*i,w:shopW/shops,area:retail/shops}))
 const shopD=retail/shopW
 const central=id===0||id===1
 const base=central?spec.types[0][2]/W:spine
 const stairs:{x:number;y:number;angle:number}[]=[]
 if(id===6){for(const x of [26.5,87.5])stairs.push({x,y:ellWing(homes[0]),angle:3})}
 else if(central)stairs.push({x:0,y:base+.12,angle:0})
 else if(id===5)stairs.push({x:0,y:spine+hall-8.5,angle:1})
 else{
 if(d.left)stairs.push({x:0,y:spine-16,angle:0})
 if(d.right)stairs.push({x:W-8.5,y:spine+hall,angle:2})
 }
 const lift=central?{x:8.6,y:base+.12}:d.left>12?{x:8.65,y:spine-8}:null
 const entries:{x:number;w:number;door:boolean;loading?:boolean}[]=[]
 if(id===5){
  entries.push({x:2.7,w:4.6,door:false},{x:9,w:4.75,door:false})
  entries.push(level===1?{x:16.65,w:3.65,door:true}:{x:16.85,w:3.25,door:false})
 }else if(id===6){
  for(const x of [26.5,87.5])entries.push({x,w:8,door:true,loading:true})
 }else if(level===1){
  if(central)entries.push({x:W-4.8,w:3.8,door:true})
  if(id===1)entries.push({x:2,w:6,door:false},{x:10,w:6,door:false})
  if(!central&&(!homes.length||retail)){
   if(id===8)entries.push({x:W*.22,w:23,door:true,loading:true},{x:W*.52,w:23,door:true,loading:true})
   entries.push({x:W-6.5,w:4.5,door:true})
  }
 }
 return {homes,H,W,retail,shopX,shopW,shopD,stairs,lift,central,entries,units}
}

// Dimensions are model feet. The two dashed strips mark areas for connection
// review only. No support member, anchorage or loading is sized here.
export function deckStudy(h:Home){
 if(!h.deck)return null
 const {x,w}=ledge(h)
 return {x,w,depth:h.deck,area:w*h.deck,insets:[.62,w-.62],clearance:'Unverified'}
}
export function bedSize(h:Home,index:number){
 const room=geometry(h).room
 if(h.id===6)return 'queen'
 if(index>0&&room<10.6)return 'twin'
 return room-.25-.165-80/12<2.5?'full':'queen'
}
export function coreDepth(d:Layout,floor:ReturnType<typeof story>){
 return floor.central&&floor.homes.length===2?floor.homes[1].y-floor.homes[0].depth:d.hall
}
