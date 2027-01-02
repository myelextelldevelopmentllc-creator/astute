import {material,grain} from './surfaces'
import type {Solid} from './tourTypes'

// Parallel projection in model feet. The same depth test draws both the
// visible surfaces and the apartment picking buffer, including small devices
// on which WebGL is unavailable. No canvas data leaves the browser.
type Point=[number,number,number]
type Surface={item:Solid;nx:number;ny:number;nz:number;day:number;night:number;glow:number}
type Tri={a:number;b:number;c:number;s:number}
export type View={yaw:number;pitch:number;zoom:number;focus?:Point;panX?:number;panY?:number}
type Scene=ReturnType<typeof mesh>
const clamp01=(n:number)=>Math.min(1,Math.max(0,n))
const hex=(s:string)=>parseInt(s.slice(1),16)
const dot=(a:Point,b:Point)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
function mesh(boxes:Solid[]){
 const points:Point[]=[],faces:Surface[]=[],tris:Tri[]=[]
 for(const item of boxes){
  const {x,y,z,w,d,h,color,night,glow}=item
  const day=hex(color)
  function face(nx:number,ny:number,nz:number){
   return faces.push({item,nx,ny,nz,day,night:night?hex(night):day,glow:glow||0})-1
  }
  if(['cushion','duvet','pillow','bed','chair','linen'].includes(item.role||'')){
   // Rounded upholstery with a raised crown, parameterized inside the plan box.
   const r=Math.min(w*.22,d*.22,h*.48,.24),n=16
   const profile=[[.88,0],[.99,.36],[1,.68],[.9,.91],[.56,1]]
   let prior=0
   for(const [rad,t] of profile){
    const base=points.length
    for(let i=0;i<n;i++){
     const q=i>>2,a=(q+(i%4)/3)*Math.PI/2
     points.push([x+(q===0||q===3?w-r:r)+r*rad*Math.cos(a),y+(q<2?d-r:r)+r*rad*Math.sin(a),z+t*h])
    }
    if(t>0)for(let i=0;i<n;i++){
     const j=(i+1)%n,a=prior+i,b=prior+j,c=base+j,d1=base+i
     const A=points[a],B=points[b],C=points[c]
     const u=B[0]-A[0],v=B[1]-A[1],rise=C[2]-A[2]
     const nx=v*rise,ny=-u*rise,nz=u*(C[1]-A[1])-v*(C[0]-A[0]),len=Math.hypot(nx,ny,nz)||1
     const s=face(nx/len,ny/len,nz/len)
     tris.push({a,b,c,s},{a,b:c,c:d1,s})
    }
    prior=base
   }
   const s=face(0,0,1)
   for(let i=1;i<n-1;i++)tris.push({a:prior,b:prior+i,c:prior+i+1,s})
   continue
  }
  const base=points.length, round=item.shape==='round',n=round?12:4
  for(let i=0;i<n;i++){
   const px=x+w*(round?.5+.5*Math.cos(i*2*Math.PI/n):Number(i===1||i===2))
   const py=y+d*(round?.5+.5*Math.sin(i*2*Math.PI/n):Number(i>1))
   points.push([px,py,z],[px,py,z+h])
  }
  const top=face(0,0,1)
  for(let i=0;i<n;i++){
   const a=base+i*2,b=base+((i+1)%n)*2
   const dx=points[b][0]-points[a][0],dy=points[b][1]-points[a][1],len=Math.hypot(dx,dy)||1
   const s=face(dy/len,-dx/len,0)
   tris.push({a,b,c:b+1,s},{a,b:b+1,c:a+1,s})
   if(i>0&&i<n-1)tris.push({a:base+1,b:a+1,c:b+1,s:top})
  }
 }
 return {points,faces,tris}
}
function basis(yaw:number,pitch:number):Point[]{
 const c=Math.cos(yaw),s=Math.sin(yaw),p=Math.sin(pitch),q=Math.cos(pitch)
 return [[c,-s,0],[s*p,c*p,-q],[s*q,c*q,p]]
}
function project(scene:Scene,w:number,h:number,view:View){
 const [right,down,near]=basis(view.yaw,view.pitch)
 let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity
 const pts=new Float64Array(scene.points.length*3)
 let k=0
 for(const v of scene.points){
  const x=dot(right,v),y=dot(down,v)
  x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)
  pts[k++]=x;pts[k++]=y;pts[k++]=dot(near,v)
 }
 const scale=Math.min(w/(x1-x0||1),h/(y1-y0||1))*view.zoom
 const cx=(x0+x1)/2,cy=(y0+y1)/2
 const ox=w*(.5+(view.panX||0))-scale*(view.focus?dot(right,view.focus):cx)
 const oy=h*(.5+(view.panY||0))-scale*(view.focus?dot(down,view.focus):cy)
 for(let i=0;i<pts.length;i+=3){
  pts[i]=pts[i]*scale+ox;pts[i+1]=pts[i+1]*scale+oy;pts[i+2]*=scale
 }
 return {pts,ox,oy,right,down,near,scale,w,h,cx,cy}
}
type Lens=ReturnType<typeof project>
function raster(scene:Scene,l:Lens,z:Float32Array,id?:Int32Array){
 z.fill(-Infinity);id?.fill(-1)
 const {pts,w,h,near}=l
 for(const t of scene.tris){
  const f=scene.faces[t.s]
  if(f.nx*near[0]+f.ny*near[1]+f.nz*near[2]<=.00001)continue
  let a=t.a*3,b=t.b*3,c=t.c*3,tmp
  if(pts[a+1]>pts[b+1]){tmp=a;a=b;b=tmp}
  if(pts[b+1]>pts[c+1]){tmp=c;c=b;b=tmp}
  if(pts[a+1]>pts[b+1]){tmp=a;a=b;b=tmp}
  const ax=pts[a],ay=pts[a+1],az=pts[a+2],bx=pts[b],by=pts[b+1],cx=pts[c],cy=pts[c+1]
  if(cy<.5||ay>=h||Math.min(ax,bx,cx)>=w||Math.max(ax,bx,cx)<.5)continue
  const dx=bx-ax,dy=by-ay,ex=cx-ax,ey=cy-ay,dz=pts[b+2]-az,ez=pts[c+2]-az,area=dx*ey-ex*dy
  if(Math.abs(area)<1e-8)continue
  const zx=(dz*ey-ez*dy)/area,zy=(dx*ez-ex*dz)/area
  const end=Math.min(h,Math.ceil(cy-.5))
  for(let y=Math.max(0,Math.ceil(ay-.5));y<end;y++){
   const Y=y+.5,one=ax+(Y-ay)*ex/ey,two=Y<by?ax+(Y-ay)*dx/dy:bx+(Y-by)*(cx-bx)/(cy-by)
   const x0=Math.max(0,Math.ceil(Math.min(one,two)-.5)),x1=Math.min(w,Math.ceil(Math.max(one,two)-.5))
   let depth=az+(Y-ay)*zy+(x0+.5-ax)*zx
   for(let i=y*w+x0,stop=y*w+x1;i<stop;i++,depth+=zx){
    if(depth>z[i]){z[i]=depth;if(id)id[i]=t.s}
   }
  }
 }
}
function shadowAxis(axis:Point,camera:Lens,sun:Lens,offset:number){
 const scale=sun.scale/camera.scale
 const a=dot(axis,camera.right)*scale,b=dot(axis,camera.down)*scale,c=dot(axis,camera.near)*scale
 return [a,b,c,offset+a*(.5-camera.ox)+b*(.5-camera.oy)]
}
const light={yaw:-.69,pitch:.96,zoom:.99}
export class Model{
 private lamps:Point[]
 private edge:number
 private scene:Scene
 private sun:Lens
 private depthMap:Float32Array
 private depth=new Float32Array(0)
 private ids=new Int32Array(0)
 private width=0
 private height=0
 private current?:Lens
 private output?:Uint8ClampedArray
 constructor(solids:Solid[]){
  this.scene=mesh(solids)
  this.edge=solids.find(s=>s.role==='window')?.y??0
  this.lamps=solids.filter(s=>['light','dining','tub'].includes(s.role||'')).map(s=>[s.x+s.w*.5,s.y+s.d*.5,s.role==='light'?s.z+1:5.6])
  const size=solids.length>600?1280:896
  this.sun=project(this.scene,size,size,light)
  this.depthMap=new Float32Array(size*size)
  raster(this.scene,this.sun,this.depthMap)
 }
 pick(x:number,y:number){
  if(x<0||x>=1||y<0||y>=1)return
  const k=Math.floor(x*this.width)+Math.floor(y*this.height)*this.width
  return this.scene.faces[this.ids[k]]?.item.unit
 }
 screen(point:Point){
  const l=this.current!
  return [(dot(l.right,point)*l.scale+l.ox)/l.w,(dot(l.down,point)*l.scale+l.oy)/l.h]
 }
 center():Point|undefined{
  const l=this.current
  if(!l)return
  return [0,1,2].map(i=>l.right[i]*l.cx+l.down[i]*l.cy) as Point
 }
 draw(w:number,h:number,view:View,night:number,active:string|undefined,quick=false){
  const scene=this.scene,l=this.current=project(scene,w,h,view),sun=this.sun
  if(this.width!==w||this.height!==h||!this.output){
   this.width=w;this.height=h
   this.ids=new Int32Array(w*h);this.depth=new Float32Array(w*h)
   this.output=new Uint8ClampedArray(w*h*4)
  }
  const data=this.output,depth=this.depth,ids=this.ids
  raster(scene,l,depth,ids)
  const X=shadowAxis(sun.right,l,sun,sun.ox),Y=shadowAxis(sun.down,l,sun,sun.oy),Z=shadowAxis(sun.near,l,sun,0)
  const map=this.depthMap,size=sun.w
  const lamps=night?this.lamps.map(pos=>[dot(l.right,pos)*l.scale+l.ox,dot(l.down,pos)*l.scale+l.oy,dot(l.near,pos)*l.scale]):[]
  const reach=1/(22*l.scale*l.scale)
  const colors=scene.faces.map(f=>{
   const {nx,ny,nz,day,night:alt,glow}=f
   const luma=Math.max(0,nx*sun.near[0]+ny*sun.near[1]+nz*sun.near[2])
   const ambience=.7+nz*.2-.06*nx+.04*ny
   const emit=glow*night
   const on=active&&active===f.item.unit
   const ambient=ambience*(1-night*.57)+emit*.69
   const direct=luma*.29*(1-night*.9)
   const chan=(shift:number)=>((day>>shift)&255)*(1-night)+((alt>>shift)&255)*night
   const r=chan(16),g=chan(8),b=chan(0)
   const glass=f.item.role==='window'||f.item.role==='side-glass'||f.item.role==='slider'||(!!glow&&(f.item.role==='shop'||f.item.role==='entry'))
   const tex=quick?undefined:material(f.item,l.scale)
   return {r,g,b,ambient,direct,emit,on,glass,tex,bias:Math.min(7,.85/Math.max(.09,luma))}
  })
  const radius=Math.max(2,Math.min(15,Math.round(l.scale*.65))),outer=radius*2
  for(let y=0,i=0;y<h;y++){
   for(let x=0;x<w;x++,i++){
    const target=i*4,k=ids[i]
    if(k<0){data[target+3]=0;continue}
    const f=colors[k],z=depth[i]
    let sunlit=1
    if(f.direct>.015){
     const sx=Math.floor(x*X[0]+y*X[1]+z*X[2]+X[3]),sy=Math.floor(x*Y[0]+y*Y[1]+z*Y[2]+Y[3])
     const sz=x*Z[0]+y*Z[1]+z*Z[2]+Z[3]+f.bias,j=sy*size+sx
     if(quick)sunlit=map[j]>sz?0:1
     else sunlit=1-(Number(map[j]>sz)+Number(map[j+1]>sz)+Number(map[j+size]>sz)+Number(map[j+size+1]>sz))*.25
    }
    let shade=1
    if(!quick&&x>outer&&x<w-outer&&y>outer&&y<h-outer){
     for(let p=1;p<=outer;p=p===1?radius:p*2){
      const weight=p===1?.052:p===radius?.061:.032
      const xy=p*w
      // Concave edges have closer neighbours on more than one side.
      const dl=depth[i-p]-z,dr=depth[i+p]-z,du=depth[i-xy]-z,dd=depth[i+xy]-z
      const threshold=p*.4
      if(dl>threshold&&dr>-threshold)shade-=weight
      if(dr>threshold&&dl>-threshold)shade-=weight
      if(du>threshold&&dd>-threshold)shade-=weight
      if(dd>threshold&&du>-threshold)shade-=weight
      if(p===1&&(dl>2||dr>2||du>2||dd>2))shade-=.065
     }
    }
    const face=scene.faces[k],o=face.item
    const px=(x+.5-l.ox)/l.scale,py=(y+.5-l.oy)/l.scale,pz=z/l.scale
    const wx=px*l.right[0]+py*l.down[0]+pz*l.near[0]
    const wy=px*l.right[1]+py*l.down[1]+pz*l.near[1]
    const wz=py*l.down[2]+pz*l.near[2]
    if(f.tex)shade*=grain(f.tex,Math.abs(face.nx)>.7?wy:wx,face.nz>.7?wy:wz)
    if(!quick&&face.nz>.95&&o.role==='finish'){
     // Floorboards receive more daylight near exposed glazing.
     const falloff=Math.min(1,Math.abs(wy-this.edge)/18)
     shade*=1+(.15-.26*falloff)*(1-night)
    }
    const exposure=(f.ambient+f.direct*sunlit)*shade
    let r=f.r*exposure+night*(4+f.emit*5),g=f.g*exposure+night*10,b=f.b*exposure+night*26*(1-f.emit)
    if(lamps.length){
     let warm=0
     for(let a=0;a<lamps.length;a++){
      const v=lamps[a],dx=x-v[0],dy=y-v[1],dz=z-v[2]
      const fall=1+reach*(dx*dx+dy*dy+dz*dz)
      warm+=1/(fall*fall)
     }
     const glow=night*shade*(.13+Math.min(1.02,warm))
     r+=glow*(f.r*.84+22);g+=glow*(f.g*.55+12);b+=glow*(f.b*.26+3)
    }
    if(f.glass&&!quick){
     const low=clamp01((wz-o.z)/o.h)
     const along=o.w>o.d?wx-o.x:wy-o.y
     const width=Math.max(o.w,o.d)
     const u=clamp01(along/width)
     const edge=Math.min(u,1-u)
     const variant=(o.x*2.425+o.z*1.17)%1
     const slit=clamp01((edge-.04-.135*variant)*14)
     const pleat=Math.cos(along*15)*.12
     const sky=clamp01(.05+.27*low+.12*Math.cos(px*.24+low*.9)+.15*variant)
     const tint=(1-night)*sky
     const glow=(.42+f.emit*.86)*(.57+.43*Math.sin(low*Math.PI))
     const curtain=(1-slit)*(.56+pleat)
     const shadeLine=(low>.58+variant*.37?.76:1)*(.83+.27*variant)
     r=(r*(.49+curtain)+146*tint+night*38*glow)*shadeLine
     g=(g*(.55+curtain)+167*tint+night*23*glow)*shadeLine
     b=(b*(.61+curtain)+178*tint+night*12*glow)*shadeLine
     const lamp=clamp01(1-((u-.34-.36*variant)**2*23+(low-.55)**2*18))
     const spill=night*(lamp*glow+.24*slit)
     r+=spill*113;g+=spill*75;b+=spill*30
    }
    if(!quick&&o.role==='plant'&&o.w>.5){
     const fleck=.88+.24*Math.sin(wx*31+wy*13)*Math.cos(wz*37+wy*27)
     r*=fleck;g*=fleck;b*=fleck
    }
    if(f.on){
     const edge=colors[ids[i-1]]?.on&&colors[ids[i+1]]?.on&&colors[ids[i+w]]?.on&&colors[ids[i-w]]?.on
     if(!edge){r=255;g=219;b=155}
     else{r=r*.66+83;g=g*.67+56;b=b*.65+22}
    }
    data[target]=r;data[target+1]=g;data[target+2]=b;data[target+3]=255
   }
  }
  if(!quick&&night>.01)bloom(data,w,h,night)
  return data
 }
}

// Diffuse the brightest warm highlights in a reduced buffer without changing
// the identification buffer, the silhouettes or the geometry underneath.
function bloom(data:Uint8ClampedArray,w:number,h:number,amount:number){
 const cols=Math.ceil(w/5),rows=Math.ceil(h/5)
 let src=new Float32Array(cols*rows),dst=new Float32Array(cols*rows)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const p=(y*w+x)*4
  if(data[p+3]&&data[p]>168)src[(y/5|0)*cols+(x/5|0)]+=Math.max(0,data[p]+data[p+1]-311)/25
 }
 for(let pass=0;pass<5;pass++){
  for(let y=1;y<rows-1;y++)for(let x=1;x<cols-1;x++){
   const i=y*cols+x
   dst[i]=(src[i]*4+src[i-1]+src[i+1]+src[i-cols]+src[i+cols]+.5*(src[i-cols-1]+src[i-cols+1]+src[i+cols-1]+src[i+cols+1]))*.1
  }
  const swap=src;src=dst;dst=swap
 }
 for(let y=0;y<h-5;y++)for(let x=0;x<w-5;x++){
  const p=(y*w+x)*4
  if(!data[p+3])continue
  const i=(y/5|0)*cols+(x/5|0),a=x%5/5,b=y%5/5
  const light=amount*.52*((1-b)*(src[i]*(1-a)+src[i+1]*a)+b*(src[i+cols]*(1-a)+src[i+cols+1]*a))
  data[p]+=light;data[p+1]+=light*.58;data[p+2]+=light*.21
 }
}
