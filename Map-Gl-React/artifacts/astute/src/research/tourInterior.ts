import type {Home} from './design'
import {bedSize,deckStudy,ellWing,geometry,palette} from './drawing'
import type {Solid} from './tourTypes'

const warm='#f8f1e5', stone='#f9f6ef', white='#fffdf7', porcelain='#eee7da'
const brass='#ae824a', walnut='#916448', steel='#9ba5a7', iron='#363939'
const greens=['#506853','#798969','#91a381']
function tone(color:string,n:number){
 return '#'+[1,3,5].map(i=>Math.min(255,Math.max(0,parseInt(color.slice(i,i+2),16)+n)).toString(16).padStart(2,'0')).join('')
}

// Dimensions are in model feet. Use the same local coordinates and reflections as
// Unit in Plan.tsx. Sill heights, cut heights and individual furnishings are illustrative.
export function interior(h:Home):Solid[]{
 const out:Solid[]=[]
 const {width:W,depth:D,id,style}=h,through=id===6
 const [face,metal,oak]=palette(id)
 const {room,rh,rooms,glass,center,balcony,entry,narrow,bathsAt,run,runWidth,tableX,tableY,island,service,living,lw}=geometry(h)
 const accent=['#647e77','#ab6950','#6d7b91'][style]
 const cut=4.12
 function block(x:number,y:number,z:number,w:number,d:number,height:number,color:string,role?:string,extras?:Partial<Solid>){
  const X=h.x+(h.mirror?W-x-w:x)
  const Y=h.y+(h.front&&!through?D-y-d:y)
  out.push({x:X,y:Y,z,w,d,h:height,color,role,...extras})
 }
 const circle=(x:number,y:number,z:number,r:number,height:number,c:string,glow=0)=>
  block(x-r,y-r,z,2*r,2*r,height,c,glow?'light':'detail',glow?{shape:'round',night:'#ffcb80',glow}:{shape:'round'})
 function plant(x:number,y:number,z:number,r:number){
  circle(x,y,z,r*.63,r*1.12,'#c38e74')
  circle(x,y,z+r*1.12,r*.52,.07,'#634739')
  for(let j=0;j<5;j++)circle(x+Math.sin(j*2.4)*r*.43,y+Math.cos(j*2.4)*r*.43,z+1.2*r,r*.49,r*(j+3)/3,greens[j%3])
 }
 function floor(x:number,y:number,w:number,d:number){
  block(x,y,-.44,w,d,.44,through?'#e0d6c7':tone(oak,-18),'floor')
  const n=Math.ceil(d/(through?1.64:.62))
  for(let j=0;j<n;j++){
   const timber=through?porcelain:tone(oak,((j*3+id)%7-3)*2)
   block(x,y+d*j/n,0,w,d/n-.022,.014,timber,'finish',{night:through?'#d3ab78':tone(timber,-19)})
  }
 }
 function wall(x:number,y:number,w:number,d:number){
  if(w<.01||d<.01)return
  block(x,y,.014,w,d,cut-.10,warm,'partition',{night:'#e7bf86'})
  block(x,y,cut-.086,w,d,.086,'#5c5046','cap')
 }
 // Make discrete jambs and sills, with actual gaps in the walls.
 function pane(x:number,y:number,w:number,slider=false,vertical=false){
  const place=(a:number,b:number,z:number,l:number,t:number,height:number,color:string,role:string,extra?:Partial<Solid>)=>
   vertical?block(x+b,y+a,z,t,l,height,color,role,extra):block(x+a,y+b,z,l,t,height,color,role,extra)
  const sill=slider?.06:1.83
  place(0,0,0,w,.27,sill,slider?metal:warm,'sill')
  place(0,.09,sill,w,.09,cut-sill-.12,'#9cc7d4',slider?'slider':'window',{night:'#ffc578',glow:.84})
  for(const pos of [0,w/2-.046,w-.092])place(pos,0,sill,.092,.22,cut-sill,metal,'mullion')
  place(0,0,cut-.12,w,.22,.12,metal,'frame')
  place(0,0,sill,w,.22,.08,metal,'frame')
 }
 function frontWall(y:number,end:number,windows:{x:number,w:number,door?:boolean}[]){
  let x=0
  for(const a of windows.slice().sort((a,b)=>a.x-b.x)){
   wall(x,y,a.x-x,.27)
   pane(a.x,y,a.w,a.door)
   x=a.x+a.w
  }
  wall(x,y,end-x,.27)
 }
 function bed(x:number,y:number,i:number,flip:boolean){
  const size=bedSize(h,i)
  const w=size==='queen'?80/12:6.25,d=size==='queen'?5:size==='full'?4.5:3.25
  const cloth=(i+style)%2?'#ba8c73':accent
  const make=(a:number,b:number,z:number,s:number,t:number,H:number,c:string,k?:string)=>
   block(x+(flip?-a-s:a),y+(5-d)/2+b,z,s,t,H,c,k)
  make(.06,.06,.06,w-.12,d-.12,.89,walnut,'base')
  make(0,0,.95,w,d,.77,white,'bed')
  make(0,0,1.72,.17,d,1.36,tone(cloth,-25),'headboard')
  make(1.93,.01,1.72,w-1.93,d-.02,.18,cloth,'duvet')
  make(1.93,.01,1.90,.46,d-.02,.066,warm,'linen')
  make(w-1.42,.01,1.90,.84,d-.02,.054,tone(cloth,-14))
  const n=size==='twin'?1:2
  for(let j=0;j<n;j++)make(.24,.14+j*d/n,1.72,1.35,d/n-.28,.29,white,'pillow')
  make(.04,-1.58,.03,1.32,1.36,1.72,walnut)
  const cx=x+(flip?-.70:.70),cy=y+(5-d)/2-.91
  circle(cx,cy,1.75,.20,.07,brass)
  circle(cx,cy,1.82,.045,.47,brass)
  circle(cx,cy,2.29,.37,.51,'#fff4cf',1)
 }
 function sofa(x:number,y:number,left:boolean){
  const cx=x+(left?.81:2.16),cy=y-1.10
  circle(cx,cy,.04,.42,.12,metal)
  circle(cx,cy,.16,.05,3,brass)
  circle(cx,cy,3.16,.56,.89,'#fff6db',1)
  const fabric=style===2?'#c9c6b6':'#ded5c1'
  block(x,y,.10,3,7,.85,tone(fabric,-26),'sofa')
  block(x+(left?.02:2.46),y,.95,.52,7,1.79,fabric,'cushion')
  for(const pos of [y,y+6.62])block(x,pos,.95,3,.38,1.15,fabric,'cushion')
  for(let j=0;j<3;j++){
   block(x+(left?.52:.04),y+.41+2.08*j,.95,2.4,2.02,.56,warm,'cushion')
   block(x+(left?.54:1.95),y+.41+2.08*j,1.51,.5,2.02,1.31,fabric,'cushion')
  }
  for(const j of [0,1])block(x+(left?1.06:1.19),y+.50+4.75*j,1.51,.74,1.26,.94,j?accent:'#bd855e','pillow')
 }
 function consoleAt(x:number,y:number,w:number,d:number){
  block(x,y,.14,w,d,1.10,walnut,'media')
  block(x+.42,y+.51,1.24,.29,d-1.02,.34,iron)
  block(x+.48,y+.51,1.58,.16,d-1.02,2.28,'#252b31','screen',{night:'#557a8f',glow:.36})
 }
 function coffee(x:number,y:number,w:number,d:number){
  block(x+.22,y+.22,.1,w-.44,d-.44,1.06,walnut)
  block(x,y,1.16,w,d,.14,stone,'table')
  block(x+.19,y+.37,1.30,1.03,.8,.11,accent)
  block(x+.25,y+.4,1.41,.89,.7,.06,white)
  plant(x+w/2,y+d-.8,1.30,.42)
  circle(x+w*.51,y+d*.47,1.30,.19,.05,brass)
  circle(x+w*.51,y+d*.47,1.35,.14,.22,white)
  circle(x+w*.51,y+d*.47,1.57,.116,.008,'#67432e')
 }
 function bench(x:number,y:number,w:number,d:number){
  block(x+.10,y+.10,.04,w-.20,d-.2,.27,metal)
  block(x+.03,y+.04,.31,w-.06,d-.08,2.53,tone(oak,-30),'cabinet')
  const panels=Math.max(2,Math.floor(w/1.65))
  for(let j=0;j<panels;j++){
   block(x+.03+j*w/panels,y,.32,w/panels-.06,.07,2.51,oak)
   block(x+.32+j*w/panels,y-.04,2.52,.56,.08,.063,metal)
  }
  block(x,y,2.84,w,d,.16,stone,'quartz')
 }
 function taskLight(x:number,y:number,w:number){
  block(x,y,3.53,w,.10,.08,'#fff4cf','light',{night:'#ffe2aa',glow:.94})
 }
 function basin(x:number,y:number,w:number=2.04,d:number=1.44){
  block(x,y,3,w,d,.06,steel,'sink')
  block(x+.1,y+.1,3.06,w-.2,d-.2,.04,'#708184')
  circle(x+w/2,y+d-.05,3.10,.068,.79,steel)
  block(x+w/2-.06,y+d-.56,3.83,.12,.56,.09,steel)
 }
 function cooktop(x:number,y:number){
  block(x,y,3,2.34,1.72,.05,iron,'cooktop')
  for(const a of [x+.58,x+1.74])for(const b of [y+.45,y+1.25]){
   circle(a,b,3.05,.30,.025,'#b7b4ac')
   circle(a,b,3.075,.25,.024,'#383b38')
  }
 }
 function fridge(x:number,y:number,w:number,d:number){
  block(x,y,.04,w,d,3.88,steel,'fridge')
  block(x+.05,y+.10,3.92,w-.10,d-.19,.08,'#b7bfbe')
  for(const p of [x+w*.45,x+w*.55])block(p,y-.09,1.07,.063,.1,2.17,iron)
 }
 function stool(x:number,y:number){
  circle(x,y,.02,.45,.12,metal)
  circle(x,y,.14,.097,1.78,metal)
  circle(x,y,1.92,.62,.18,walnut)
 }
 function bath(x:number,y:number){
  block(x,y,.014,5.25,7.2,.04,'#b9c9c4','bath')
  wall(x,y,.35,.21)
  wall(x+3.10,y,2.15,.21)
  wall(x+5.04,y+.21,.21,6.99)
  block(x+.16,y+4.4,.054,4.82,2.49,1.78,white,'tub')
  block(x+.42,y+4.66,1.834,4.30,1.97,.026,'#b2cccb')
  circle(x+4.3,y+5.61,1.86,.11,.06,steel)
  block(x+3.25,y+.24,.48,1.78,1.92,2.20,oak)
  block(x+3.25,y+.24,2.68,1.78,1.92,.16,white)
  circle(x+4.12,y+1.2,2.84,.61,.06,steel)
  block(x+2.86,y+2.60,.20,1.96,1.34,1.14,white,'wc',{shape:'round'})
  block(x+4.51,y+2.58,1.34,.50,1.40,1.14,white)
 }
 function terrace(){
  const deck=deckStudy(h)
  if(!deck)return
  const x=center-balcony/2,d=deck.depth,w=deck.w
  block(x,-d,-.39,w,d,.35,'#bcaa94','balcony')
  const n=Math.floor(d/.45)
  for(let i=0;i<n;i++)block(x,-d+i*d/n,-.04,w,d/n-.04,.05,'#cfb493')
  const edge=-d+.25
  for(const z of [.20,3.36]){
   block(x+.23,edge,z,w-.46,.09,.11,metal)
   for(const a of [x+.23,x+w-.32])block(a,edge,z,.09,d-.25,.11,metal)
  }
  const count=Math.ceil((w-.56)/.52)
  for(let i=0;i<=count;i++)block(x+.23+i*(w-.55)/count,edge,.01,.09,.09,3.35,metal)
  for(const a of [x+.23,x+w-.32])for(let j=1;j<Math.floor(d/.52);j++)block(a,edge+j*.52,.01,.085,.085,3.35,metal)
  plant(x+1.38,-d/2,.01,.65)
 }
 floor(0,0,W,D)
 if(through){
  // Ellington A2.00 uses a through-unit, a four-foot return and a side entrance.
  const wing=ellWing(h)
  floor(W,0,4,wing)
  frontWall(0,W+4,[{x:9.8,w:3.5}])
  frontWall(D-.27,W,[{x:5.5,w:3.5},{x:17.2,w:6}])
  wall(0,.27,.27,D-.54)
  wall(W+3.73,.27,.27,wing-.27)
  wall(W,wing-.27,3.73,.27)
  wall(W-.21,wing-.27,.21,13.93-wing)
  wall(W-.21,16.66,.21,D-.27-16.66)
  block(W-.29,13.66,.02,.29,3,.06,walnut,'entry')
  for(const [x,y,w,d] of [[0,0,14,12.4],[0,17.9,10.6,6.6],[0,24.5,14,D-24.5]]){
   block(x,y,.015,w,d,.025,'#d4b99a','carpet')
  }
  for(const [x,y,w,d] of [[14,0,.22,3],[14,6,.22,3],[14,12,.22,.4],[0,12.30,14,.20],
   [10.5,12.4,.2,.4],[10.5,15.5,.2,2.4],[0,17.8,10.6,.2],[10.5,17.9,.2,.38],
   [10.5,21.28,.2,3.22],[10.6,24.4,3.4,.2],[13.9,20.25,.2,4.25],[13.9,12.4,.2,3.85],
   [10.6,21.4,3.4,.2],[14,8,8.6,.2],[22.5,5,.2,3.1],[22.5,0,.2,2],[13.9,24.3,.2,D-24.3],
   [10.5,24.5,.2,.5],[10.5,28,.2,D-28]]){
   wall(x,y,w,d)
  }
  block(1,1.8,.04,8.8,7.8,.045,'#e9dcc3','rug')
  bed(.30,3.4,0,false)
  bed(.28,20.9,1,false)
  block(14.23,.28,.02,5,2.44,1.8,white,'tub')
  block(14.47,.52,1.82,4.52,1.96,.03,'#b2cccb')
  block(.28,12.65,.02,2.45,5,1.8,white,'tub')
  block(.51,12.88,1.82,1.99,4.54,.03,'#b2cccb')
  bench(15.84,6.10,6.48,1.82)
  bench(5.4,16,4.9,1.7)
  for(const [x,y] of [[17.5,7],[20.6,7],[8,16.9]])block(x-.92,y-.55,3,1.84,1.1,.08,steel,'sink',{shape:'round'})
  for(const [x,y] of [[20.8,1.5],[4.1,16.4]])block(x-.66,y-1.05,.10,1.32,2.10,1.32,white,'wc',{shape:'round'})
  block(11.05,21.65,.06,2.55,2.57,3,steel,'laundry')
  block(23.1,.3,.03,6.75,1.89,3.68,oak,'wardrobe')
  bench(14.28,8.26,9.5,2.03)
  taskLight(15.08,8.22,3.08)
  cooktop(18.60,8.40)
  fridge(23.85,7.18,2.38,2.98)
  bench(14.25,13.65,8,2.45)
  basin(17.35,13.86,2.18,1.68)
  for(const s of [16.2,19,21.4])stool(s,16.76)
  block(15.5,20.45,.025,9.5,7.5,.04,'#d4bd9f','rug')
  sofa(14.25,20.5,true)
  coffee(19,22,2.12,4)
  consoleAt(24.8,20.85,1.35,6)
  plant(25.2,28.34,.02,.82)
  return out
 }

 frontWall(0,W,glass)
 if(narrow){
  // Side windows along the two long walls of the Minerva flats.
  for(const [x,y,d] of [[0,17.7,6],[W-.27,18.5,4.2]]){
   wall(x,.27,.27,y-.27)
   pane(x,y,d,false,true)
   wall(x,y+d,.27,D-.27-y-d)
  }
  block(W-2.38,17,.14,2.08,6.7,2.44,walnut,'desk')
  block(W-4.25,19.2,.12,1.75,2,1.40,accent)
 }else{
  for(const x of [0,W-.27])wall(x,.27,.27,D-.54)
 }
 wall(0,D-.27,entry,.27)
 wall(entry+3,D-.27,W-entry-3,.27)
 block(entry,D-.33,.015,3,.33,.07,walnut,'entry')
 terrace()
 const partitions=new Set<number>()
 rooms.forEach((x,i)=>{
  for(const a of [x,x+room])if(a>.30&&a<W-.30&&!partitions.has(a)){
   wall(a-.10,.27,.20,rh-.17)
   partitions.add(a)
  }
  wall(x,rh-.10,room-3.42,.20)
  wall(x+room-.42,rh-.10,.42,.20)
  block(x+.45,1.24,.014,room-1,7.15,.044,'#e1cdb4','rug')
  const flip=!!((i+style)%2)
  bed(x+(flip?room-.25:.25),2.5,i,flip)
  const L=room-4.13
  block(x+.22,rh-2.05,.014,L,1.92,3.36,walnut,'wardrobe')
  for(let j=0;j<2;j++){
   block(x+.25+j*L/2,rh-2.08,.19,L/2-.06,.07,3.12,oak)
   block(x+.25+L/2+(j? .14:-.20),rh-2.14,1.71,.055,.08,.75,metal)
  }
 })
 const y=narrow?16.4:0
 block(living+.95,y+2.52,.014,lw-1.96,7.26,.043,'#e3d5c2','rug')
 sofa(living+lw-3.26,y+2.92,false)
 consoleAt(living+.31,y+3.45,1.26,5.4)
 const cw=lw<9.5?1.5:2
 coffee(living+(lw-cw)/2-(lw<9.5?.83:.72),y+4.33,cw,3.75)
 if(!h.deck)plant(living+1.2,y+1.25,.02,.72)
 for(const x of bathsAt)bath(x,D-7.2)
 if(bathsAt.at(-1)===W-5.25)wall(W-5.35,D-7.2,.2,7.2)
 // In plan the short axis of each dining chair is always tangential.
 const chairs=h.beds>1&&W-service>15?4:2
 for(let j=0;j<chairs;j++){
  const dx=[1,-1,0,0][j],dy=[0,0,1,-1][j],x=tableX+2*dx,y=tableY+2*dy
  block(x-.44,y-.44,.02,.88,.88,1.28,walnut)
  block(x-.73,y-.73,1.3,1.46,1.46,.22,face,'chair')
  block(x+.67*dx-(dx?.06:.73),y+.67*dy-(dy?.06:.73),1.52,dx?.12:1.46,dy?.12:1.46,1.24,face)
 }
 circle(tableX,tableY,.03,.50,2.33,walnut)
 block(tableX-1.63,tableY-1.63,2.36,3.26,3.26,.16,stone,'dining',{shape:style===1?'box':'round'})
 plant(tableX,tableY,2.52,.36)
  for(let j=0;j<chairs;j++){
   const x=tableX+[1,-1,0,0][j],y=tableY+[0,0,1,-1][j]
   circle(x,y,2.52,.49,.014,walnut)
   circle(x,y,2.54,.42,.056,white)
   circle(x,y,2.60,.33,.012,porcelain)
   block(x-.11,y-.26,2.62,.22,.52,.045,accent)
  }
 bench(run+2.56,D-2.25,runWidth-2.56,1.98)
 fridge(run+.06,D-2.61,2.50,2.34)
 taskLight(run+2.86,D-.37,2.42)
 basin(run+2.94,D-1.95)
 cooktop(run+runWidth-2.80,D-2.09)
 if(island){
  bench(service+.55,D-8.75,5.45,2.63)
  for(const a of [1.5,3.94])stool(service+.55+a,D-9.16)
 }
 if(h.beds>1&&!narrow&&D-rh>13.5){
  block(.25,rh+.35,.16,1.91,4.5,2.4,walnut,'desk')
  block(2.3,rh+1.59,.15,1.60,1.85,1.40,accent)
 }
 return out
}
