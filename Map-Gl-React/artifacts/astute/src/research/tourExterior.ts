import type { Layout } from './design'
import { deckStudy, openings, palette, story } from './drawing'
import type { Solid } from './tourTypes'

const mix = (a:string,b:string,t:number) => '#'+[1,3,5].map(i=>
  Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t)
    .toString(16).padStart(2,'0')).join('')

/** Coordinates are in model feet, with y increasing towards the street.
 * Nothing in the presentation base describes a surveyed lot or a neighboring property. */
export function exterior(d:Layout,block:number):Solid[]{
  const { W,depth,id,floors }=d
  const height=id===0?117+11/12:floors*10
  const course=height/floors
  const [wall,metal,oak]=palette(id)
  const fins=[2,3,8,9,14,15].includes(id)
  const masonry=[1,4,5,10,11,16,17,18,19].includes(id)
  const stone=mix(wall,'#fff6e4',masonry?.72:.39)
  const bronze=mix(metal,'#1a2024',.35)
  const reveal=mix(wall,bronze,.42)
  const pier=mix(wall,stone,id===18?.68:.28)
  const forms:Solid[]=[]
  const box=(x:number,y:number,z:number,w:number,length:number,h:number,color:string,options:Partial<Solid>={})=>
    forms.push({x,y,z,w,d:length,h,color,...options})
  const base={role:'site'}
  const roof={role:'roof'}
  const shell={role:'shell'}
  const entry={role:'entry'}
  const shop={role:'shop'}

  // Gallery plinth, sidewalk joints, two specimen trees and recessed marker lights.
  box(-6,-6,-1.15,W+12,depth+18,.98,'#8b7969',base)
  box(-5.95,-5.95,-.17,W+11.9,depth+17.9,.15,'#b8b2a3',base)
  const tiles=Math.ceil((W+11.8)/5)
  const width=(W+11.8)/tiles
  for(let i=0;i<tiles;i++){
    box(i*width-5.89,depth,-.03,width-.05,11.2,.034,'#e1d8c9',base)
  }
  box(-5.92,depth+11.28,-.05,W+11.84,.57,.06,'#f3ecdc',base)
  for(const side of [0,1]){
    const cx=side?W+3.3:-3.3,cy=depth+4.1
    const plant={role:'plant',shape:'round' as const}
    box(cx-1.9,cy-2.9,0,3.8,5.8,.82,'#a8937b',base)
    box(cx-1.72,cy-2.72,.82,3.44,5.44,.08,'#4e463f',base)
    box(cx-.22,cy-.22,.9,.44,.44,8.5,'#766047',plant)
    for(let k=0;k<55;k++){
      const r=.55+(k%5)*.116,spread=.52+Math.sin(k*.057)*1.1
      box(cx+Math.cos(2.4*k)*spread-r,cy+Math.sin(2.4*k)*spread-r,6.5+k*.098,r*2,r*2,r*1.8,
        ['#58694e','#6c7a59','#8a9466','#465e50'][k%4],plant)
    }
    for(let k=0;k<6;k++){
      box(cx+(k%2)*1.5-1.62,cy+Math.floor(k/2)*1.62-2.4,.9,1.59,1.58,.85+.16*(k%3),
        k%2?'#7b8759':'#56654a',plant)
    }
    box(cx-.23,cy+4,.01,.46,.46,2.08,bronze,base)
    box(cx-.21,cy+4.02,2.09,.42,.42,.55,stone,{...base,night:'#ffdfad',glow:.93})
    box(cx-.24,cy+3.99,2.64,.48,.48,.08,bronze,base)
  }

  for(let level=1;level<=floors;level++){
    const floor=story(d,level,block)
    const z=(level-1)*course
    const top=z+course
    const {H,homes,units,entries}=floor
    const next=level<floors?story(d,level+1,block).H:0
    box(0,.18,z,W,H-.36,course,wall,shell)
    // Side-wall relief and the same non-street openings as the 2D elevations.
    for(const right of [true,false]){
      const side=(y:number,bottom:number,length:number,h:number,projection:number,color:string,opt:Partial<Solid>)=>
        box(right?W:-projection,y,bottom,projection,length,h,color,opt)
      side(.12,top-.28,H-.24,.27,.17,metal,shell)
      for(let y=10;y<H-2;y+=10) side(y,z+.01,.13,course-.32,.07,reveal,shell)
      if(id===5){
        const y=right?18.5:17.7,length=right?4.2:6
        const unit=homes[0].code
        side(y-.22,z+2.6,length+.44,6.03,.16,bronze,{unit,role:'frame'})
        side(y,z+2.8,length,5.6,.22,'#66818a',{unit,role:'side-glass',night:'#ffd998',glow:.72})
        side(y+length/2-.065,z+2.8,.13,5.6,.28,bronze,{unit,role:'frame'})
        side(y-.36,z+2.38,length+.72,.29,.62,stone,{unit,role:'frame'})
      }else if(level===1&&![0,1,6].includes(id)){
        const y=d.spine+d.hall/2
        side(y-1.7,0,3.4,course-2.6,.14,bronze,entry)
        side(y-1.46,.02,2.92,course-2.85,.21,metal,entry)
        side(y+1.18,3,.11,1.34,.28,stone,entry)
        side(y-2.15,course-2.31,4.3,.28,1.58,bronze,entry)
      }
    }
    if(next<H){
      const length=H-next
      box(.06,next+.04,top-.035,W-.12,length-.08,.09,'#918981',roof)
      for(const x of [0,W-.27])box(x,next,top,.27,length,.33,metal,roof)
      box(-.24,H-.32,top-.03,W+.48,.63,.38,metal,roof)
      if(!next){
        box(-.24,-.31,top-.03,W+.48,.63,.38,metal,roof)
        // A restrained roof finish rather than speculative amenities or equipment.
        const seams=Math.floor(W/(id===6?2.75:9))
        for(let i=1;i<seams;i++) box(i*W/seams,.47,top+.05,.065,H-.94,.05,'#a0978d',roof)
      }
    }
    for(const front of [false,true]){
      // Offsets run outwards on either facade. The face itself is the plan edge.
      const face=(x:number,offset:number,bottom:number,w:number,length:number,h:number,color:string,opt:Partial<Solid>)=>
        box(x,front?H+offset:-offset-length,bottom,w,length,h,color,opt)
      face(-.11,-.18,top-.29,W+.22,.53,.26,metal,shell)
      if(level===1)face(0,-.18,0,W,.32,.45,reveal,shell)
      if(level===floors||front&&next<H){
        face(-.22,-.05,top-.66,W+.44,id===9?1.9:.82,.29,stone,roof)
        face(-.33,-.06,top-.36,W+.66,id===9?2.02:.96,.19,bronze,roof)
      }
      for(const home of homes){
        const glass=openings(home,front)
        if(!glass.length)continue
        const unit=home.code
        const frame={unit,role:'frame'}
        const seed=level*17+unit.charCodeAt(unit.length-1)*5+id*7+block
        const panel=seed%3===0?mix(wall,stone,.11):wall
        face(home.x,-.18,z,home.width,.18,course-.29,panel,{unit,role:'bay'})
        face(home.x+.04,-.01,z+.02,.36,.37,course-.36,pier,frame)
        face(home.x+home.width-.39,-.01,z+.02,.35,.37,course-.36,pier,frame)
        for(const [j,g] of glass.entries()){
          const {x,w,door}=g
          const bottom=z+(door?.25:2.2), h=top-1.45-bottom
          const key=(seed+j*3)%7
          const brightness=[.64,.94,.32,.72,.83,.48,.92][key]
          const warm=['#ffcd86','#ffe3aa','#ecb879','#ffd196','#ffe6be','#fdc692','#ffdb96'][key]
          face(x-.23,0,bottom-.23,w+.46,.13,h+.46,bronze,frame)
          face(x,.13,bottom,w,.052,h,['#52717b','#567984','#718888','#4b636e'][key%4],
            {unit,role:'window',night:warm,glow:brightness})
          face(x+w*.5-.08,.18,bottom,.16,.13,h,bronze,frame)
          face(x,.18,top-2.75,w,.107,.16,bronze,frame)
          face(x-.45,0,bottom-.47,w+.9,.64,.28,stone,frame)
          if(fins){
            face(front?x-.48:x+w+.02,0,bottom-.42,.39,1.19,h+.96,id===15?'#af684b':metal,frame)
          }else if(masonry){
            face(x-.37,0,top-1.24,w+.74,.39,id===10?.56:.34,stone,frame)
          }
        }
        const deck=deckStudy(home)
        if(!deck||home.front!==front)continue
        const {x,w,depth:out}=deck
        const rails={unit,role:'guard'}
        face(x,0,z-.31,w,out,.35,stone,{unit,role:'balcony'})
        for(const inset of deck.insets){
          face(x+inset-.11,0,z-.58,.22,out-.12,.27,metal,{unit,role:'connection'})
        }
        face(x,out-.16,z+3.36,w,.16,.22,bronze,rails)
        face(x,out-.13,z+.18,w,.11,.12,bronze,rails)
        for(const edge of [x,x+w-.13]){
          face(edge,0,z+3.36,.13,out-.16,.22,bronze,rails)
          face(edge,.1,z+.04,.13,.13,3.32,bronze,rails)
          face(edge,out*.5,z+.04,.13,.13,3.32,bronze,rails)
        }
        const pickets=Math.ceil(w/.45)
        for(let k=0;k<=pickets;k++){
          face(x+(w-.09)*k/pickets,out-.125,z+.04,.09,.09,3.32,bronze,rails)
        }
      }
      if(!front)continue
      for(const u of units){
        const x=u.x+.64, w=u.w-1.28, bays=Math.ceil(w/4)
        face(x,-.16,z,w,.23,course-1.5,'#47616a',{...shop,night:'#ffcd90',glow:.7})
        for(let j=0;j<=bays;j++)face(x+j*(w-.2)/bays,.07,z,.2,.24,course-1.5,bronze,shop)
        face(x,.07,top-2.12,w,.23,.62,metal,shop)
        face(x,.07,top-3.28,w,.27,.42,bronze,shop)
        face(x+.36,.08,z,3.2,.12,course-3.1,'#a37f5a',{...shop,night:'#ffe1a5',glow:.88})
        face(x+3.18,.21,z+2.8,.1,.13,1.58,stone,shop)
        face(x-.2,.35,top-1.89,w+.4,1.27,.2,metal,shop)
      }
      for(const g of entries){
        const {x,w,loading,door}=g, h=door?course-1.65:course-3.6
        const bottom=top-1.6-h
        face(x-.26,-.17,bottom-.05,w+.52,.28,h+.35,metal,entry)
        face(x,.11,bottom,w,.09,h,loading?'#403937':'#587480',loading?entry:{...entry,night:'#ffdda0',glow:.91})
        if(!loading){
          face(x,.2,top-3,w,.12,.16,bronze,entry)
          face(x+w/2-.085,.2,bottom,.17,.14,h,bronze,entry)
          if(door)face(x+w*.71,.2,z+3,.11,.24,1.2,oak,entry)
        }else if(id===8){
          for(let k=1;k<6;k++)face(x,.2,z+k*1.35,w,.09,.08,metal,entry)
        }
        if(door){
          face(x-.52,0,top-.99,w+1.04,2.8,.4,bronze,entry)
          face(x+.14,.67,top-1.07,w-.28,.15,.09,stone,{...entry,night:'#ffe8b0',glow:1})
        }
      }
    }
  }
  const facing=/brick|masonry/i.test(d.spec.finish)?'brick':/siding/.test(d.spec.finish)?'siding':'stucco'
  for(const s of forms)if((s.role==='shell'||s.role==='bay')&&s.h>4)s.finish=facing
  return forms
}
