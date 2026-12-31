import {useId} from 'react'
import type {Home,Layout} from './design'
import {deckStudy,palette,openings,ledge,story} from './drawing'

export function Elevation({d,front=true,block=0,focus,open,perspective=false,isolated=false}:{d:Layout;front?:boolean;block?:number;focus?:string;open?:(h:Home)=>void;perspective?:boolean;isolated?:boolean}){
 const uid=useId().replace(/[^a-z0-9]/gi,'')
 const ref=(s:string)=>'url(#'+uid+s+')'
 const {W,id,floors}=d,H=id===0?117+11/12:floors*10
 const [wall,metal]=palette(id)
 const brick=[1,4,5,10,11,16,17,18,19].includes(id)
 const F=H/floors
 const ax=perspective ? .33:0,ay=perspective ? .18:0
 const span=Math.max((W+ax*d.depth)*1.15,(H+ay*d.depth)*1.29),top=Math.max((H+ay*d.depth)*1.11,span*.50)
 const left=(W+ax*d.depth-span)/2
 const base=Math.max(span*.078,3)
 const pos=(x:number,w:number)=>front?x:W-w-x
 const bays=Array.from({length:floors},(_,i)=>story(d,i+1,block))
 const tree=Math.min(span*.125,16)
 const fins=[2,3,8,9,14,15].includes(id)
 const tilt=(y:number)=>'translate('+ax*y+' '+(-ay*y)+')'
 return <svg className="elevation" viewBox={(isolated?[0,-H,W,H]:[left,-top,span,top+base]).join(' ')} role="img" aria-label={d.spec.name+' · '+(front?'front':'rear')+' '+(perspective?'projection':'elevation')+' · '+floors+' levels'}>
 <defs>
 <linearGradient id={uid+'sky'} x2="0" y2="1"><stop stopColor="#b5c6cb"/><stop offset=".68" stopColor="#efe5d1"/><stop offset="1" stopColor="#f7dfb7"/></linearGradient>
 <linearGradient id={uid+'g'} x2=".4" y2="1"><stop stopColor="#253237"/><stop offset=".55" stopColor="#718583"/><stop offset="1" stopColor="#414545"/></linearGradient>
 <linearGradient id={uid+'light'} x2="1" y2="1"><stop stopColor="#86654e"/><stop offset=".65" stopColor="#f5d398"/><stop offset="1" stopColor="#b58c61"/></linearGradient>
 <linearGradient id={uid+'shade'} x2="0" y2="1"><stop stopColor="#2e211b" stopOpacity=".45"/><stop offset="1" stopColor="#271d16" stopOpacity="0"/></linearGradient>
 <linearGradient id={uid+'sun'}><stop stopColor="#fff2d0" stopOpacity=".24"/><stop offset="1" stopColor="#362418" stopOpacity=".2"/></linearGradient>
 <pattern id={uid+'wall'} patternUnits="userSpaceOnUse" width={brick?1.4:5} height={brick ? .5:2.5}>
 <rect width="6" height="3" fill={wall}/><path d={brick?'M0 0H1.4M0 .25H1.4M.7 0v.25M0 .25v.25':'M0 0H5M0 0V2.5'} stroke="#ffedd2" opacity={brick ? .32:.47} strokeWidth={brick ? .028:.055}/></pattern>
 <pattern id={uid+'rail'} width=".37" height="3.5" patternUnits="userSpaceOnUse"><path d="M0 0V3.5" stroke={metal} strokeWidth=".13"/></pattern>
 <g id={uid+'tree'}>
 <path d="M0 0l.06-1.4m-.04.65-.45-.62m.47.8.52-.94" stroke="#685843" strokeWidth=".066" fill="none"/>
 {Array.from({length:33},(_,j)=><circle key={j} cx={Math.cos(j*2.4)*Math.sqrt(j/33)*.66} cy={-1.56+Math.sin(j*2.4)*Math.sqrt(j/33)*.83} r={.23+j%4*.031} fill={['#3e5142','#5a6846','#718058','#a5a16c','#465b4c'][j%5]} opacity=".86"/>)}</g>
 </defs>
 {!isolated&&<><rect x={left} y={-top} width={span} height={top+base} fill={ref('sky')}/>
 <circle cx={left+span*.18} cy={-top*.81} r={span*.066} fill="#fff9e8" opacity=".8"/>
 <rect x={left} y={0} width={span} height={base} fill="#bda88a"/><rect x={left} y={base*.4} width={span} height={base*.6} fill="#736d63"/>
 <rect x={left} y={base*.35} width={span} height={base*.06} fill="#e0cdb0"/></>}

 {bays.map(({homes,units,entries,H:depth},i)=>{
 const row=homes.filter(h=>h.front===front||id===6)
 const offset=front?d.depth-depth:0
 return <g key={i} transform={'translate(0 '+(-F*(i+1))+') '+tilt(offset)}>
 {perspective&&<g>
 <path d={'M0 0l'+(depth*ax)+' '+(-depth*ay)+'h'+W+'l-'+(depth*ax)+' '+depth*ay+'Z'} fill="#b8a999" stroke="#8a7462" strokeWidth=".16"/>
 <polygon points={[[W,0],[W+depth*ax,-depth*ay],[W+depth*ax,F-depth*ay],[W,F]].map(a=>a.join(',')).join(' ')} fill={wall}/>
 <polygon points={[[W,0],[W+depth*ax,-depth*ay],[W+depth*ax,F-depth*ay],[W,F]].map(a=>a.join(',')).join(' ')} fill="#241a15" opacity=".36"/>
 <g transform={'matrix('+ax+' '+(-ay)+' 0 1 '+W+' 0)'}>
 <rect width={depth} height=".35" fill={metal}/>
 {id===5&&<rect x={front?depth-22.7:17.7} y="1.6" width={front?4.2:6} height="5.6" fill={ref('g')} stroke={metal} strokeWidth=".25"/>}
 {!i&&![0,1,5,6].includes(id)&&<rect x={front?depth-d.spine-d.hall/2-1.7:d.spine+d.hall/2-1.7} y="2.6" width="3.4" height={F-2.6} fill="#3e332a"/>}
 </g></g>}
 <rect width={W} height={F} fill={ref('wall')}/><rect width={W} height={F} fill={ref('sun')}/>
 {id===0&&front&&i>=6&&<rect width={W} height={F} fill="#322d27" opacity=".22"/>}
 <rect width={W} height={.28} fill={metal} opacity=".63"/>
 <rect width={W} height={1.55} fill={ref('shade')}/>
 {row.map(h=>{
 const deck=deckStudy(h),balcony=ledge(h),balconyX=pos(balcony.x,balcony.w)
 return <g key={h.code} className={open?'pickHome':''} onClick={()=>open?.(h)}><title>{h.code+' · '+h.sf+' sf'}</title>
 <rect x={pos(h.x,h.width)} width={h.width} height={F} fill={focus===h.code?'#ffce74':'transparent'} opacity=".5" stroke="#433124" strokeWidth=".085"/>
 {openings(h,front).map((g,j)=>{
 const x=pos(g.x,g.w),bh=g.door?F-1.7:F-3.65
 return <g key={j} transform={'translate('+x+' 1.45)'}>
 {fins&&<g><rect x="-.48" y="-.6" width=".46" height={bh+1.2} fill={metal}/><path d={'M0 -.6l1.9 1V'+bh+'L0 '+(bh+.6)+'Z'} fill="#1e1714" opacity=".2"/></g>}
 <rect x="-.23" y="-.23" width={g.w+.46} height={bh+.46} fill={metal}/>
 <rect width={g.w} height={bh} fill={(i+h.code.charCodeAt(h.code.length-1)+j)%4===0?ref('light'):ref('g')}/>
 <path d={'M0 0H'+g.w+'l-.87 .77H.6V'+bh+'H0Z'} fill="#211910" opacity=".38"/>
 <path d={'M.4 0h.5v'+bh+'H.4Z'} fill="#f7ebce" opacity=".27"/>
 <path d={'M'+g.w*.5+' 0v'+bh+'M0 1.22H'+g.w} stroke={metal} strokeWidth=".17"/>
 <rect x="-.45" y={bh+.17} width={g.w+.9} height=".3" fill="#e6d3b3"/>
 </g>})}
 {deck&&<g data-balcony={h.code} transform={'translate('+balconyX+' '+(F-3.58)+')'}>
 <path d={'M0 3.58l'+(-ax*h.deck)+' '+ay*h.deck+'h'+balcony.w+'l'+ax*h.deck+' '+(-ay*h.deck)+'Z'} fill="#e7d0ac"/>
 {perspective&&<path d={'M'+balcony.w+' 3.58V0l'+(-ax*h.deck)+' '+ay*h.deck+'v3.58Z'} stroke={metal} strokeWidth=".14" fill={metal} fillOpacity=".44"/>}
 {deck.insets.map(x=><g key={x} data-connection="study"><path d={'M'+x+' 3.58v.4l'+(-ax*h.deck)+' '+ay*h.deck} stroke={metal} strokeWidth=".22" fill="none"/><rect x={x-.18} y={3.55} width=".36" height=".59" fill={metal}/></g>)}
 {perspective&&<path d={'M0 3.58V0l'+(-ax*h.deck)+' '+ay*h.deck+'v3.58Z'} stroke={metal} strokeWidth=".14" fill={metal} fillOpacity=".34"/>}
 <g transform={tilt(-h.deck)}><rect width={balcony.w} height="3.52" fill={ref('rail')}/><rect width={balcony.w} height=".22" fill={metal}/>
 <rect x="-.15" y="3.36" width={balcony.w+.3} height=".44" fill="#f3dfc1"/><rect x="-.15" y="3.8" width={balcony.w+.3} height="1.8" fill={ref('shade')}/>
 </g></g>}
 {focus===h.code&&<rect x={pos(h.x,h.width)+.17} y=".16" width={h.width-.34} height={F-.34} fill="none" stroke="#d57719" strokeWidth=".41"/>}
 </g>})}
 {front&&units.map(({x:shopX,w:shopW})=><g key={shopX} transform={'translate('+(shopX+.64)+' 1.5)'}><rect width={shopW-1.28} height={F-1.5} fill={ref('g')}/>
 {Array.from({length:Math.ceil((shopW-1.28)/4)},(_,n)=><rect key={n} x={n*(shopW-1.28)/Math.ceil((shopW-1.28)/4)} width=".23" height={F-1.5} fill={metal}/>)}
 <rect width={shopW-1.28} height=".65" fill={metal}/><rect y=".65" width={shopW-1.28} height="1.7" fill={ref('shade')}/>
 <rect x=".36" width="3.2" y="1.6" height={F-3.1} fill={ref('light')} stroke={metal} strokeWidth=".19"/>
 <rect y="1.36" width={shopW-1.28} height=".42" fill={metal}/></g>)}
 {front&&entries.map(({x,w,door,loading})=><g key={x} transform={'translate('+x+' 1.6)'}>
 <rect x="-.26" y="-.3" width={w+.52} height={door?F-1.3:F-3.3} fill={metal}/>
 <rect width={w} height={door?F-1.65:F-3.6} fill={loading?'#372f2b':ref('g')}/>
 {!loading&&<><path d={'M0 1.32h'+w+'M'+w/2+' 0v'+(door?F-1.65:F-3.6)} stroke={metal} strokeWidth=".17"/>
 {door&&<rect x={w*.71} y="4.2" width=".11" height="1.2" fill="#dbc292"/>}</>}
 {door&&<rect x="-.52" y="-.72" width={w+1.04} height=".46" fill={metal}/>}
 </g>)}
 {i===floors-1&&<rect x="-.25" y="-.35" width={W+.5} height=".45" fill={metal}/>}
 </g>
 })}
 {!isolated&&[-1,1].map(dir=><use key={dir} href={'#'+uid+'tree'} transform={'translate('+(left+span/2+dir*span*.464)+' '+(base*.22)+') scale('+(dir*tree*.56)+' '+tree*.72+')'}/>)}
 </svg>
}
