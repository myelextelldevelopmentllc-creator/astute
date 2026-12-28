import {useId} from 'react'
import type {Layout} from './design'
import {palette,openings,ledge,story} from './drawing'

export function Elevation({d,front=true,block=0,focus}:{d:Layout;front?:boolean;block?:number;focus?:string}){
 const uid=useId().replace(/[^a-z0-9]/gi,'')
 const ref=(s:string)=>'url(#'+uid+s+')'
 const {W,id,floors}=d,H=id===0?117+11/12:floors*10
 const [wall,metal]=palette(id)
 const brick=[1,3,4,5,10,11,16,17,18,19].includes(id)
 const F=H/floors
 const span=Math.max(W*1.16,H*1.32),top=Math.max(H*1.11,span*.59)
 const left=(W-span)/2
 const base=Math.max(span*.078,3)
 const pos=(x:number,w:number)=>front?x:W-w-x
 const bays=Array.from({length:floors},(_,i)=>story(d,i+1,block))
 const tree=Math.min(span*.132,17)
 return <svg className="elevation" viewBox={[left,-top,span,top+base].join(' ')} role="img" aria-label={d.spec.name+' · '+(front?'front':'rear')+' elevation · '+floors+' levels'}>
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
 <rect x={left} y={-top} width={span} height={top+base} fill={ref('sky')}/>
 <circle cx={W*.5-span*.31} cy={-top*.81} r={span*.066} fill="#fff9e8" opacity=".8"/>
 <rect x={left} y={0} width={span} height={base} fill="#bda88a"/><rect x={left} y={base*.4} width={span} height={base*.6} fill="#736d63"/>
 <rect x={left} y={base*.35} width={span} height={base*.06} fill="#e0cdb0"/>
 <rect x={0} y={-H} width={W} height={H} fill={ref('wall')}/><rect x={0} y={-H} width={W} height={H} fill={ref('sun')}/>
 {bays.map(({homes,retail,shopW,shopX},i)=>{
 const row=homes.filter(h=>h.front===front)
 const shop=front&&!!retail
 return <g key={i} transform={'translate(0 '+(-F*(i+1))+')'}>
 {id===0&&front&&i>=6&&<rect width={W} height={F} fill="#322d27" opacity=".22"/>}
 <rect width={W} height={.28} fill={metal} opacity=".63"/>
 <rect width={W} height={1.55} fill={ref('shade')}/>
 {row.map(h=>{
 const balcony=ledge(h),ax=pos(balcony.x,balcony.w)
 return <g key={h.code}>
 <rect x={pos(h.x,h.width)} width={h.width} height={F} fill={focus===h.code?'#ffce74':'transparent'} opacity=".5" stroke="#433124" strokeWidth=".085"/>
 {openings(h).map((g,j)=>{
 const x=pos(g.x,g.w),bh=g.door?F-1.7:F-3.65
 return <g key={j} transform={'translate('+x+' 1.45)'}>
 <rect x="-.23" y="-.23" width={g.w+.46} height={bh+.46} fill={metal}/>
 <rect width={g.w} height={bh} fill={(i+h.code.charCodeAt(h.code.length-1)+j)%4===0?ref('light'):ref('g')}/>
 <path d={'M0 0H'+g.w+'l-.87 .77H.6V'+bh+'H0Z'} fill="#211910" opacity=".38"/>
 <path d={'M'+g.w*.5+' 0v'+bh+'M0 1.22H'+g.w} stroke={metal} strokeWidth=".17"/>
 <rect x="-.45" y={bh+.17} width={g.w+.9} height=".3" fill="#e6d3b3"/>
 </g>})}
 {!!h.deck&&<g transform={'translate('+ax+' '+(F-3.58)+')'}>
 <rect width={balcony.w} height="3.52" fill={ref('rail')}/><rect width={balcony.w} height=".22" fill={metal}/>
 <rect x="-.15" y="3.36" width={balcony.w+.3} height=".44" fill="#f3dfc1"/><rect x="-.15" y="3.8" width={balcony.w+.3} height="1.8" fill={ref('shade')}/>
 </g>}</g>})}
 {shop&&<g transform={'translate('+(shopX+.64)+' 1.5)'}><rect width={shopW-1.28} height={F-1.5} fill={ref('g')}/>
 {Array.from({length:Math.ceil((shopW-1.28)/4)},(_,n)=><rect key={n} x={n*(shopW-1.28)/Math.ceil((shopW-1.28)/4)} width=".23" height={F-1.5} fill={metal}/>)}
 <rect width={shopW-1.28} height=".5" fill={metal}/><rect y=".5" width={shopW-1.28} height="1.7" fill={ref('shade')}/></g>}
 {!i&&!shop&&front&&!row.length&&<rect x={W*.15} y="1.4" width={W*.7} height={F-1.4} fill={d.parking?'#3f3a35':ref('g')}/>}
 </g>
 })}
 <rect x="-.25" y={-H-.35} width={W+.5} height=".45" fill={metal}/>
 {[-1,1].map(dir=><use key={dir} href={'#'+uid+'tree'} transform={'translate('+(W/2+dir*span*.464)+' '+(base*.22)+') scale('+(dir*tree*.56)+' '+tree*.72+')'}/>)}
 </svg>
}
