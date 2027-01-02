import type {Solid} from './tourTypes'

// Material scans provide variation in luminance. The building palette still defines color.
let tiles:Float32Array[][]=[]
let size=0
export function installScans(pixels:Uint8ClampedArray,width:number){
 size=width>>1
 tiles=[]
 for(let tile=0;tile<4;tile++){
  const base=new Float32Array(size*size)
  let total=0
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const j=4*((y+(tile>>1)*size)*width+x+(tile%2)*size)
   total+=base[y*size+x]=pixels[j]*.3+pixels[j+1]*.6+pixels[j+2]*.1
  }
  for(let i=0;i<base.length;i++)base[i]=base[i]/(total/base.length)-1
  const mip=[base]
  for(let n=size/2;n>=12;n/=2){
   const next=new Float32Array(n*n),prev=mip[mip.length-1]
   for(let j=0;j<n*n;j++){
    const i=Math.floor(j/n)*4*n+(j%n)*2
    next[j]=(prev[i]+prev[i+1]+prev[i+n*2]+prev[i+n*2+1])*.25
   }
   mip.push(next)
  }
  tiles.push(mip)
 }
}
const fabric=new Set(['chair','duvet','sofa','pillow','linen','bed','cushion','headboard','rug','carpet'])
const timber=new Set(['finish','cabinet','wardrobe','media','balcony','base','desk'])
const stone=new Set(['site','roof','quartz','table','dining','bath','partition','tub','shell','bay'])
export function material(s:Solid,scale:number){
 if(!tiles.length)return
 const role=s.role||''
 const t=s.finish==='brick'?1:fabric.has(role)?3:timber.has(role)?0:stone.has(role)?2:-1
 if(t<0)return
 const feet=t===0?6.2:t===1?5.3:t===2?5:role==='rug'?1.65:.85
 const level=Math.min(tiles[t].length-1,Math.max(0,Math.floor(Math.log2(size/(feet*scale)))))
 const n=size>>level,tex=tiles[t][level]
 const strength=t===1?1.22:t===3?.77:t===0?.69:role==='roof'?1.1:s.finish?1.05:.83
 return {tex,n,wood:t===0,feet,strength,siding:s.finish==='siding',rug:role==='rug',tile:role==='bath'}
}
export function grain(m:NonNullable<ReturnType<typeof material>>,u:number,v:number){
 const {n,tex,feet,strength}=m
 if(m.wood){
  const row=Math.floor(v/.62)
  u=u*.71+(row*1.743)%feet
  v=v*.93
 }
 const x=(u/feet+2048)%1*(n-3)+1,y=(v/feet+2048)%1*(n-3)+1
 const i=(y|0)*n+(x|0),a=x%1,b=y%1
 let value=1+strength*((1-b)*(tex[i]*(1-a)+tex[i+1]*a)+b*(tex[i+n]*(1-a)+tex[i+n+1]*a))
 if(m.siding&&(v+2048)%.56<.04)value*=.73
 if(m.tile&&((u+512)%1<.025||(v+512)%1<.025))value*=.76
 if(m.rug)value*=.92+.085*Math.cos(5*u+Math.abs(v%2-1)*3.14)
 return Math.min(1.56,Math.max(.43,value))
}
