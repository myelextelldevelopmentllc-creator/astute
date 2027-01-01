import type {Part,Plate} from './reuse'
const ink='#383630',sage='#d9e5dc',wax='#fffaf0',oak='#eddac1',frost='#9ad0d8',rust='#974b31'
const each=(n:number,f:(i:number)=>React.ReactNode)=>Array.from({length:n},(_,i)=><g key={i}>{f(i)}</g>)
const xy=(x:number,y:number)=>'translate('+x+' '+y+')'
function Box({x,y,w,h,color=oak,r=.1}:{x:number;y:number;w:number;h:number;color?:string;r?:number}){
 return <rect x={x} y={y} width={w} height={h} fill={color} rx={r} strokeWidth=".095"/>
}
function caption(x:number,y:number,label:string,s=1.25){
 return <text x={x} y={y} fontSize={s} fontWeight="bold" fill={ink} stroke={wax} strokeWidth={.3*s} paintOrder="stroke" textAnchor="middle" dominantBaseline="middle">{label}</text>
}
function glass(x:number,y:number,w:number){
 return <g transform={xy(x,y)}><rect x={-w/2} y="-.24" width={w} height=".48" strokeWidth=".065" fill={frost}/><path d={'M'+(-w/2)+' 0h'+w+'M0 -.24v.48'} strokeWidth=".07"/></g>
}
function door(x:number,y:number,angle=0,wide=3){
 return <g transform={xy(x,y)+' rotate('+angle+')'}><path d={'M'+(-wide/2)+' 0h'+wide} stroke={wax} strokeWidth=".61"/>
 <path d={'M'+(-wide/2)+' 0v'+(-wide)+'a'+wide+' '+wide+' 0 0 1 '+wide+' '+wide} fill="none" stroke={rust} strokeWidth=".11"/></g>
}
function bed(x:number,y:number){
 return <g transform={xy(x,y)}><Box x={0} y={0} w={5} h={80/12} color="#fcfbf5"/><Box x={.22} y={.25} w={2.1} h={1.2} color="#ebe5d7" r={.23}/><Box x={2.65} y={.25} w={2.1} h={1.2} color="#ebe5d7" r={.23}/><Box x={0} y={1.75} w={5} h={4.44} color={sage}/><path d="M0 2.3h5M.15 5.8h4.7" strokeWidth=".06"/></g>
}
function dining(x:number,y:number){
 return <g transform={xy(x,y)}>{each(4,i=><g transform={'rotate('+i*90+')'}><Box x={-.8} y={1.5} w={1.6} h={1.5} color={sage} r={.32}/></g>)}<circle r="1.85" fill={oak} strokeWidth=".12"/></g>
}
function sofa(x:number,y:number){
 return <g transform={xy(x,y)}><Box x={0} y={0} w={7} h={3} color={sage} r={.4}/>{each(3,i=><Box x={.4+i*2.08} y={.7} w={2.04} h={2.1} r={.14} color={wax}/>)}<Box x={1.5} y={4.7} w={4} h={1.8} r={.4}/></g>
}
function wet(x:number,y:number){
 return <g transform={xy(x,y)}><rect width="6" height="8" strokeWidth=".23" fill="#e6eee9"/><Box x={.36} y={5.25} w={5.28} h={2.42} r={.37} color={wax}/><Box x={.3} y={.3} w={2.25} h={1.85} color="white"/><ellipse cx={1.48} cy={1.2} rx=".72" ry=".53" strokeWidth=".08" fill={sage}/><ellipse cx={1.42} cy={3.66} rx="1.03" ry=".76" strokeWidth=".12" fill={wax}/>{door(4.1,0,180,2.7)}</g>
}
function galley(x:number,y:number){
 return <g transform={xy(x,y)}><Box x={0} y={0} w={9} h={2.25}/><Box x={3.6} y={.35} w={2.4} h={1.52} color={sage} r={.21}/>{each(4,i=><circle cx={.65+(i%2)*.92} cy={.68+Math.floor(i/2)*.9} r=".32" fill="#736d63" strokeWidth=".06"/>)}</g>
}
function Flat({p}:{p:Part}){
 const {w,h,n,label}=p, bedrooms=n||1,baths=n>=3?2:1,run=n<=1?11.4:w/bedrooms
 const suite=!n
 return <>
 {each(bedrooms,i=><g transform={xy(i*run,0)}>
 <rect width={run} height="11.6" fill="#f6ebda" strokeWidth=".22"/>{bed(run/2-2.5,1)}
 <Box x={.36} y={8.9} w={run-4.6} h={2.35} color="#e0cbb1"/>{door(run-2.15,11.6,0,2.85)}
 {glass(run/2,0,4.1)}{!suite&&caption(run/2,8.35,'BR '+(i+1),.91)}</g>)}
 {n<=1&&<>{glass(w-5,0,4.8)}{sofa(12.6,2)}</>}
 {each(baths,i=>wet(.15+i*6,h-8.14))}
 {!suite&&galley(w-9.35,h-2.45)}
 {n>1&&<>{sofa(w-14,16.5)}{dining(baths===2?15.85:12,20.2)}</>}
 {n<=1&&dining(w-6.45,17.95)}
 <g transform={suite&&p.door==='N'?'rotate(180 '+w/2+' 13.85)':undefined}>{caption(w/2,13.85,label+(suite?' · suite':' · '+n+'BR / '+baths+'BA'),1.15)}</g>
 {!suite&&p.door!=='S'&&glass(w*.54,h,4.5)}
 </>
}
function Fit({p}:{p:Part}){
 const {w,h,label,use,door:side}=p
 if(use==='flat'||use==='suite')return <Flat p={p}/>
 if(use==='hall')return <>{caption(w/2,h/2,label,1.7)}<path d={'M5 2H'+(w-5)} stroke="#948169" strokeDasharray=".85 1" strokeWidth=".15"/></>
 if(use==='stair')return <>{each(10,i=><path strokeWidth=".1" d={'M.55 '+(1+i*.91)+'h'+(w-1.1)}/>)}<path d={'M'+w/2+' 1v8.2l-1-1m1 1 1-1'} strokeWidth=".18" fill="none"/>{caption(w/2,h>22?h-5:h-2,'S · '+label)}{h>22&&glass(w/2,0,w-2)}</>
 if(use==='retail'||use==='salon')return <>
 <rect width={w} height="12" strokeWidth=".22" fill="#e6eae3"/><g transform="translate(6.2 8.2) rotate(180)">{wet(0,0)}</g>{caption(15,5,'Service')}{door(15,12)}
 {each(3,i=><g transform={xy(0,15+8*i)}>{each(2,j=>use==='salon'?<><Box x={j?w-2.3:.3} y={0} w={2} h={5}/><Box x={j?w-7:4} y={1} w={2.6} h={2.6} color={sage} r={.62}/></>:<Box x={j?w-5:1} y={0} w={4} h={6}/>)}</g>)}
 {caption(w/2,h-7,label,1.55)}{glass(5,h,8.5)}{glass(w-5,h,8.5)}</>
 if(use==='wash')return <>{each(2,j=>each(25,i=><g transform={xy(2.6+i*2.5,13+13*j)}><Box x={0} y={0} w={2.44} h={2.9} color="#d2ddda"/><circle cx="1.22" cy="1.45" r=".82" strokeWidth=".13" fill="#f7f5ec"/></g>))}
 {each(15,i=><Box x={14+2.65*i} y={.6} w={2.55} h={3.1} color="#c7d2d7"/>)}
 {caption(34,6.9,'15 double dryers',1.7)}{caption(34,21,'2 × 25 washers',1.7)}
 {each(4,i=><Box x={5+15.3*i} y={34} w={10} h={3.3}/>)}{glass(16,h,27)}{glass(51,h,26)}{caption(34,42,label,1.8)}</>
 if(use==='lift')return <>{each(2,j=><Box x={j?17:6} y={19} w={1.4} h={8} color="#6d98a6"/>)}<Box x={9} y={15} w={6.7} h={16} r={1.5} color="#fff"/>
 <Box x={9.35} y={18.4} w={6} h={2.5} color={frost} r={.5}/><Box x={9.35} y={25.5} w={6} h={1.75} color={frost} r={.55}/>
 {caption(w/2,h*.72,label,1.9)}</>
 if(use==='lane')return <><path d="M10 47V10l-2 3m2-3 2 3" stroke={rust} strokeWidth=".32" fill="none" strokeDasharray="1 .5"/>{caption(w/2,32,label,1.8)}</>
 if(use==='class')return <>{each(2,i=>each(2,j=>dining(w*(i?.72:.26),j?25:9)))}
 <Box x={.4} y={2} w={1.7} h={11}/>{sofa(w/2-3.5,13.8)}{glass(w/2,side==='N'?h:0,w*.61)}{caption(w/2,30,label,1.45)}</>
 if(use==='lounge'||use==='dining')return <>{sofa(4,6)}{dining(w-6,h-7)}{glass(side==='N'&&label==='Reception'?6:w/2,side==='S'?0:h,7)}{caption(w/2,h*.56,label,1.55)}</>
 if(use==='kitchen')return <>{galley(1,h-3)}{galley(w-10,h-3)}<Box x={4} y={7} w={w-8} h={4}/>{caption(w/2,h*.6,label,1.6)}</>
 if(use==='booth')return <><Box x={5} y={4} w={20} h={26} color={sage}/>{caption(w/2,h/2,label,1.7)}</>
 return <>{each(3,i=><Box x={1+i*(w-2)/3} y={2} w={(w-4)/3} h={4}/>)}{caption(w/2,h*.58,label,1.5)}</>
}
function Zone({p}:{p:Part}){
 const {x,y,w,h,use}=p
 return <g transform={xy(x,y)}><rect width={w} height={h} strokeWidth=".42" fill={use==='stair'||use==='hall'?'#ebd9bf':use==='utility'?'#e4e5df':'#fffaf0'}/>
 <g transform={use==='suite'&&p.door==='N'?'translate('+w+' '+h+') rotate(180)':undefined}><Fit p={p}/></g>
 </g>
}
function Access({p}:{p:Part}){
 const {x,y,w,h,use,door:side}=p, vehicle=['lift','booth','lane'].includes(use)
 const pos=use==='flat'?h*.61:use==='stair'?h-2:h/2
 const center=p.entryX??w/2
 return <g transform={xy(x,y)}>
 {vehicle?<path strokeWidth=".6" d={use==='booth'?'M0 10v14':'M'+(w/2-6)+' '+h+'h12'+(use==='lane'?'M4 0h12':'')} stroke={wax}/>:
 side==='S'?door(center,h):side==='N'?door(center,0,180):side==='W'?door(0,pos,90):side==='E'?door(w,pos,-90):null}
 {p.exit&&door(side==='E'?0:w,pos,side==='E'?90:-90)}
 {use==='lounge'&&p.label==='Reception'&&side==='N'&&door(w/2,h)}
 {use==='lounge'&&p.label==='Shared lounge'&&door(w,h/2,-90)}
 </g>
}
const feet=(n:number)=>n+'′'
export function ReusePlan({floor,name}:{floor:Plate;name:string}){
 const {w,h,parts}=floor
 const scale=Math.max(1,w/96)
 return <svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label={name+' · '+floor.title+' · illustrative floor plan'} viewBox={[-13,-14,w+26,h+32].join(' ')} style={{fontFamily:'Arial, sans-serif',background:'#fcf9f1'}} stroke={ink} strokeLinejoin="round">
 <rect x="-13" y="-14" width={w+26} height={h+32} stroke="none" fill="#fcf9f1"/>
 {caption(w/2,-10.5,name+'   /   '+floor.title,1.62*scale)}
 <path d={'M0 -2v-5m0 2H'+w+'m0 -2v5M-2 0h-5m2 0v'+h+'m-2 0h5'} fill="none" strokeWidth=".09"/>
 {caption(w/2,-5,feet(w),1.7*scale)}<g transform={'translate(-5 '+h/2+') rotate(-90)'}>{caption(0,0,feet(h),1.7*scale)}</g>
 {parts.map((p,i)=><Zone key={i} p={p}/>)}
 {parts.map((p,i)=><Access key={i} p={p}/>)}
 <g transform={xy(w+6,h/2)}>{caption(0,-5.6,'N')}{caption(0,5.6,'S')}{caption(4,0,'E')}{caption(-4,0,'W')}<path d="M0 -4l1 5-1-.8-1 .8Z" fill={ink} stroke="none"/><path d="M-2 0h4M0 0v3.6" strokeWidth=".12"/></g>
 <g transform={xy(0,h+5)}><path d="M0 0h10v.85H0Z" strokeWidth=".1" fill="white"/><rect width="5" height=".85" stroke="none" fill={ink}/>{caption(0,2.6,'0')}{caption(5,2.6,'5')}{caption(10,2.6,'10 ft')}</g>
 {caption(w*.69,h+6,'Plan north assumed',1.38*scale)}
 {caption(w/2,h+13,'Concept on hold · No field measurements',1.42*scale)}
 </svg>
}
