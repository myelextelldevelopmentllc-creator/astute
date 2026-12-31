import {useId} from 'react'
import {type Home,type Layout} from './design'
import {bedSize,deckStudy,compass,ellWing,ft,geometry,localX,palette,story} from './drawing'
const ink='#46372e',linen='#fffcf2',wood='#bb8e67',blue='#5ab9c6'
function Box({x,y,w,h,c=linen,r=.08}:{x:number;y:number;w:number;h:number;c?:string;r?:number}){
 return <rect x={x} y={y} width={w} height={h} rx={r} fill={c} stroke="#725b4b" strokeWidth=".055"/>
}
function Window({x,w,door=false}:{x:number;w:number;door?:boolean}){
 return <g><rect x={x} width={w} y={-.22} height={.44} fill={door?'#036879':blue} stroke={ink} strokeWidth=".052"/><path d={'M'+x+' 0h'+w+'m-'+w/2+' -.21v.42'} stroke="white" strokeWidth=".07"/></g>
}
function Bed({size='queen',flip}:{size?:'twin'|'full'|'queen';flip:boolean}){
 const twin=size==='twin'
 const b=twin?3.25:size==='full'?4.5:5, l=size==='queen'?80/12:6.25
 return <g transform={'translate(0 '+((5-b)/2)+')'}>
 <Box x={0} y={0} w={l} h={b} r={.16}/>
 {[0,1].map(i=>!twin||!i?<Box key={i} x={.21} y={.16+i*b/2} w={1.36} h={twin?2.85:b/2-.32} r={.21}/>:null)}
 <Box x={1.93} y={0} w={l-1.93} h={b} c={flip?'#cab0a6':'#92ada2'}/><Box x={1.9} y={0} w={.48} h={b} c="#f0e5d8"/>
 <Box x={.04} y={-1.58} w={1.32} h={1.36} c={wood}/><circle cx=".69" cy="-.91" r=".36" fill={linen}/></g>
}
function Bath({x,y}:{x:number;y:number}){
 return <g transform={'translate('+x+' '+y+')'}>
 <rect width="5.25" height="7.2" fill="#d0d8d4"/>
 <path d="M0 1.2h5.25M0 2.4h5.25M0 3.6h5.25M0 4.8h5.25M0 6h5.25M1.05 0v7.2M2.1 0v7.2M3.15 0v7.2M4.2 0v7.2" stroke="white" opacity=".66" strokeWidth=".028"/>
 <path d="M0 0h.35m2.75 0h2.15v7.2" stroke={ink} strokeWidth=".21" fill="none"/>
 <path d="M.35 .05v2.75a2.75 2.75 0 0 0 2.75-2.75" stroke={ink} strokeWidth=".06" fill="none"/>
 <Box x={.15} y={4.4} w={4.95} h={2.5}/><Box x={.38} y={4.6} w={4.45} h={2.04} r={.5}/>
 <circle cx="4.39" cy="5.65" r=".15" fill="#b8ac9d"/><path d="M5 5.65h-.31" stroke="#746453" strokeWidth=".1"/>
 <Box x={3.25} y={.22} w={1.78} h={1.93}/><ellipse cx={4.14} cy={1.22} rx=".55" ry=".72" fill="none" stroke={wood} strokeWidth=".07"/>
 <ellipse cx={3.88} cy={3.29} rx="1.03" ry=".68" fill={linen} stroke={ink} strokeWidth=".05"/><Box x={4.51} y={2.58} w={.5} h={1.4}/></g>
}
function transform(h:Home){
 return 'translate('+(h.mirror?h.width:0)+' '+(h.front?h.depth:0)+') scale('+(h.mirror?-1:1)+' '+(h.front?-1:1)+')'
}
function Ellington({h,compact}:{h:Home;compact:boolean}){
 const w=h.width,depth=h.depth,wing=ellWing(h)
 const tx=(x:number)=>h.mirror?w-x:x
 const tags:[number,number,string][]=[[7.8,11.25,'Bed 1'],[5,29.3,'Bed 2'],[16.2,4.6,'Bath 1'],[6,15.6,'Bath 2'],[19.4,11.8,'Kitchen'],[19.4,28.75,'Living'],[26,5.8,'Closet'],[12.31,22.6,'W/D'],[12.35,14.4,'Hall']]
 return <g>
 <g transform={h.mirror?'translate('+w+' 0) scale(-1 1)':undefined}>
 <path d={'M0 0H30.5V'+wing+'H26.5V'+depth+'H0Z'} fill="#e5dfcf"/>
 <path d={'M0 0h14v12.4H0Zm0 17.9h10.6v6.6H14V'+depth+'H0Z'} fill="#d4b99a"/>
 <path fill="#cee0d8" d="M14 0h8.6v8.1H14ZM0 12.4h10.6v5.5H0Z"/>
 <path stroke={ink} strokeWidth=".22" fill="none" d="M14 0v3m0 3v3m0 3v.4H0M10.6 12.4v.4m0 2.7v2.4H0m10.6 0v.38m0 3v3.22h3.4v-4.25m0-4V12.4M10.6 21.5h3.4M14 8.1h8.6V5m0-3V0M14 24.3v6.2M10.6 24.5v.5m0 3v2.4"/>
 <path d="M14 3h3a3 3 0 0 1-3 3M14 9h-3a3 3 0 0 0 3 3M10.6 18.28h-3a3 3 0 0 0 3 3M10.6 12.8H7.9a2.7 2.7 0 0 0 2.7 2.7M22.6 2h3a3 3 0 0 1-3 3" stroke={ink} fill="none" strokeWidth=".07"/>
 <Box x={1} y={1.8} w={8.8} h={7.8} c="#e9dcc3"/><g transform="translate(.3 3.4)"><Bed flip/></g>
 <g transform="translate(.28 20.9)"><Bed flip={false}/></g>
 <Box x={14.23} y={.22} w={5} h={2.5} r={.25}/><Box x={.23} y={12.65} w={2.5} h={5} r={.25}/>
 <Box x={15.84} y={6.1} w={6.48} h={1.82}/><Box x={5.4} y={16} w={4.9} h={1.7}/>
 {[17.5,20.6].map(x=><ellipse key={x} cx={x} cy="7" rx=".97" ry=".61" stroke={wood} fill="none" strokeWidth=".06"/>)}
 <ellipse cx="8" cy="16.9" rx=".97" ry=".61" stroke={wood} fill="none" strokeWidth=".06"/>
 <ellipse cx="20.8" cy="1.5" rx=".66" ry="1.11" fill={linen}/><ellipse cx="4.1" cy="16.4" rx=".66" ry="1.11" fill={linen}/>
 <Box x={11.05} y={21.65} w={2.55} h={2.57} c="#c1c1ba"/><Box x={23.1} y={.3} w={6.75} h={1.89} c={wood}/>
 <Box x={14.28} y={8.26} w={9.5} h={2.03}/><Box x={18.52} y={8.29} w={2.5} h={1.97} c="#594c42"/>
 <Box x={23.85} y={7.18} w={2.46} h={2.98} c="#aaada4"/>
 <Box x={14.25} y={13.65} w={8} h={2.45}/><Box x={17.35} y={13.86} w={2.18} h={1.68} c="#c0d1cd"/>
 {[16.2,19,21.4].map(x=><circle cx={x} cy="16.76" key={x} r=".68" fill={wood}/>)}
 <Box x={15.5} y={20.45} w={9.5} h={7.5} c="#d4bd9f"/>
 <Box x={14.25} y={20.5} w={3} h={7} r={.38}/>
 {[20.8,23,25.2].map(y=><Box key={y} x={15} y={y} w={2} h={2} r={.23}/>)}
 <Box x={19} y={22} w={2.12} h={4} r={.65}/><Box x={24.8} y={20.85} w={1.35} h={6} c={wood}/>
 <path d={'M26.5 13.66V'+wing+'H30.5V0H0V'+depth+'H26.5V16.66'} stroke={ink} strokeWidth=".34" fill="none"/>
 <path d="M26.5 13.66h-3a3 3 0 0 0 3 3" stroke={ink} strokeWidth=".07" fill="none"/>
 <Window x={9.8} w={3.5}/><g transform={'translate(0 '+depth+')'}><Window x={5.5} w={3.5}/><Window x={17.2} w={6}/></g>
 </g>
 {!compact&&tags.map(([x,y,t])=><text key={t} paintOrder="stroke" stroke="#fff9eb" strokeWidth=".23" strokeLinejoin="round" fontWeight="600" x={tx(x)} y={y} textAnchor="middle" fontSize=".72" fill={ink}>{t}</text>)}</g>
}
export function Unit({h,compact=false}:{h:Home;compact?:boolean}){
 if(h.id===6)return <Ellington h={h} compact={compact}/>
 const {width:w,depth:d}=h
 const {bathsAt,separate,island,tableX,tableY,room,rh,living,lw,rooms,center,glass,balcony,service,entry,run,runWidth,narrow}=geometry(h)
 const [wall,metal,oak]=palette(h.id),deck=deckStudy(h)
 const offset=narrow?16.4:0
 const secondary=h.beds>1&&w-service>15
 const labels:[number,number,string][]=[]
 rooms.forEach((x,i)=>labels.push([x+room*.43,rh-2.58,'Bed '+(i+1)]))
 labels.push([center,offset+10.72,'Living'],[tableX,tableY+.24,'Dining'],[run+runWidth/2,d-3.16,'Kitchen'])
 for(let j=0;j<h.baths;j++)labels.push([1.55+bathsAt[j],d-3.38,'Bath'])
 if(h.deck)labels.push([center,-h.deck/2+.22,ft(balcony)+' × '+ft(h.deck)])
 return <g>
 <g transform={transform(h)}>
 <rect width={w} height={d} fill={oak}/>
 {!compact&&Array.from({length:Math.floor(d/.62)},(_,i)=><path key={i} d={'M0 '+(i+1)*.62+'h'+w+Array.from({length:Math.floor((w-i%4*1.48)/6)},(_,k)=>'M'+(i%4*1.48+6*k+.05)+' '+i*.62+'v.62').join('')} stroke="#5b462c" opacity=".2" strokeWidth=".032"/>)}
 {deck&&<g data-balcony={h.code}><rect x={center-balcony/2} width={balcony} y={-h.deck} height={h.deck} fill="#ede4cf" stroke={metal} strokeWidth=".18"/>
 <path d={'M'+(center-balcony/2+.23)+' 0v-'+(h.deck-.25)+'h'+(balcony-.46)+'V0'} stroke={metal} strokeWidth=".06" fill="none"/>
 {Array.from({length:Math.floor(h.deck/.45)},(_,k)=><path key={k} d={'M'+(center-balcony/2+.25)+' '+(-.32-k*.43)+'h'+(balcony-.5)} stroke={metal} strokeWidth=".04" opacity=".55"/>)}
 {deck.insets.map(x=><path key={x} data-connection="study" d={'M'+(center-deck.w/2+x)+' .33V-'+(h.deck-.14)} stroke="#984021" strokeWidth=".145" strokeDasharray=".27 .12"/>)}
 <circle cx={center-balcony/2+1.38} cy={-h.deck/2} r=".6" fill="#617858"/></g>}
 {rooms.map((x,i)=>{
 const flip=!!((i+h.style)%2)
 return <g key={i} transform={'translate('+x+' 0)'}>
 <path d={'M0 0V'+rh+'h'+(room-3.42)+'m3 0h.42V0'} stroke={ink} strokeWidth=".18" fill="none"/>
 <path d={'M'+(room-.42)+' '+rh+'v-3a3 3 0 0 0 -3 3'} stroke={ink} strokeWidth=".06" fill="none"/>
 <Box x={.45} y={1.24} w={room-1} h={7.15} c="#e1cdb4"/>
 <g transform={flip?'translate('+(room-.25)+' 2.5) scale(-1 1)':'translate(.25 2.5)'}><Bed size={bedSize(h,i)} flip={flip}/></g>
 <Box x={.22} y={rh-2.05} w={room-4.13} h={1.92} c={wood}/>
 <path d={'M.27 '+(rh-1.97)+'h'+(room-4.26)+'M'+(room/2-1.85)+' '+(rh-1.97)+'v1.77'} fill="none" stroke={ink} strokeWidth=".06"/>
 {!compact&&Array.from({length:Math.floor((room-4.5)/.4)},(_,j)=><path key={j} d={'M'+(.51+j*.4)+' '+(rh-.45)+'l.13-1.1'} stroke={linen} strokeWidth=".16" opacity=".77"/>) }
 </g>})}
 <g transform={'translate('+living+' '+offset+')'}>
 <Box x={.95} y={2.52} w={lw-1.96} h={7.26} c="#e3d5c2" r={.1}/>
 <Box x={lw-3.26} y={2.92} w={3} h={7} r={.32}/>
 {[3.3,5.43,7.56].map(y=><Box key={y} x={lw-3.2} y={y} w={2.22} h={2.02} r={.19}/>)}
 <Box x={.31} y={3.45} w={1.26} h={5.4} c={wood}/><Box x={.73} y={3.96} w={.22} h={4.32} c={ink}/>
 <Box x={lw<9.5?(lw-1.5)/2-.83:(lw-2)/2-.72} y={4.33} w={lw<9.5?1.5:2} h={3.75} r={h.style===2 ? .2 : .97}/>
 {!h.deck&&<circle cx={1.2} cy={1.25} r=".72" fill="#607653"/>}
 </g>
 {narrow&&<g><g transform="rotate(90)"><Window x={17.7} w={6}/></g><g transform={'translate('+w+' 0) rotate(90)'}><Window x={18.5} w={4.2}/><Box x={17} y={.3} w={6.7} h={2.08} c={wood}/><Box x={19.2} y={2.5} w={2} h={1.75} r={.45}/></g></g>}
 {bathsAt.map((x,i)=><Bath key={i} x={x} y={d-7.2}/>)}
 {separate&&<path stroke={ink} strokeWidth=".2" d={'M'+(w-5.25)+' '+d+'v-7.2'}/>}
 <g transform={'translate('+tableX+' '+tableY+')'}>
 {Array.from({length:secondary?4:2},(_,i)=><g key={i} transform={'rotate('+((secondary?90:180)*i)+')'}><Box x={1.25} y={-.73} w={1.5} h={1.46} c={wall} r={.32}/></g>)}
 <Box x={-1.63} y={-1.63} w={3.26} h={3.26} c="#fff7e9" r={h.style===1 ? .16 : 1.62}/></g>
 <g transform={'translate('+run+' '+(d-2.25)+')'}>
 <Box x={0} y={0} w={runWidth} h={2.08} c="#f9f7ed"/>
 <Box x={.06} y={-.36} w={2.5} h={2.44} c="#9b9d97"/>
 <Box x={2.94} y={.3} w={2.04} h={1.44} c="#b7c1c3"/>
 <Box x={runWidth-2.8} y={.16} w={2.34} h={1.72} c="#413d36"/>
 {[0,1,2,3].map(i=><circle key={i} cx={runWidth-2.22+i%2*1.15} cy={.61+Math.floor(i/2)*.83} fill="none" r=".31" stroke="#fdf6ed" strokeWidth=".06"/>)}</g>
 {island&&<g transform={'translate('+(service+.55)+' '+(d-8.75)+')'}>
 <Box x={0} y={0} w={5.45} h={2.63} c="#fff8eb" r={.14}/>
 {[1.5,3.94].map(x=><circle key={x} cx={x} cy={-.41} r={.62} fill={wood} stroke="#786356" strokeWidth=".06"/>)}</g>}
 {h.beds>1&&!narrow&&d-rh>13.5&&<g transform={'translate(0 '+(rh+.35)+')'}><Box x={.16} y={0} w={2} h={4.5} c={wood}/><Box x={2.3} y={1.24} w={1.6} h={1.85} r={.42} c="#88988b"/></g>}
 <path d={'M'+entry+' '+d+'H0V0H'+w+'V'+d+'H'+(entry+3)} stroke={ink} strokeWidth=".33" fill="none"/>
 <path d={'M'+(entry+3)+' '+d+'v-3a3 3 0 0 0 -3 3'} stroke={ink} strokeWidth=".07" fill="none"/>
 {glass.map((g,i)=><Window key={i} {...g}/>)}
 </g>
 {!compact&&<g fontSize=".76" fontFamily="Arial,sans-serif" textAnchor="middle" fill="#36211b">
 {labels.map(([x,y,s],i)=><text key={i} paintOrder="stroke" stroke="#fff9eb" strokeWidth=".23" strokeLinejoin="round" fontWeight="600" x={h.mirror?w-x:x} y={h.front?d-y+.42:y}>{s}</text>)}
 <text x={localX(h,entry,3)-h.x+1.5} y={h.front?-1:d+1.55}>{h.front?'Entry ↓':'Entry ↑'}</text></g>}
 </g>
}
export function Sheet({id,w,h,extra=0,label,children}:{id:number;w:number;h:number;extra?:number;label:string;children:React.ReactNode}){
 const uid=useId().replace(/[^a-z0-9]/gi,'')
 const [n,e,s,a]=compass(id),u=Math.max(1,Math.max(w,h)/47)
 const bar=u>2?20:5
 const xx=w+3.8*u,yy=-extra-2.85*u
 return <svg className="unitDrawing" role="img" aria-label={label} viewBox={[-4.2*u,-extra-6.8*u,w+12*u,h+2*extra+14.2*u].join(' ')}>
 <defs><pattern id={uid+'bar'} patternUnits="userSpaceOnUse" width={bar/2} height={u}><rect width={bar/4} height={u} fill={ink}/></pattern></defs>
 {children}
 <g fontSize={u*1.11} fill={ink} fontFamily="Arial,sans-serif" textAnchor="middle">
 <g transform={'translate('+xx+' '+yy+') scale('+u+')'}>
 <path d="M-1.4 0h2.8M0 -1.4V1.4" fill="none" stroke={ink} strokeWidth=".1"/>
 {[[0,-2],[2.17,.41],[0,2.74],[-2.17,.41]].map(([x,y],i)=><text key={i} x={x} y={y} fontWeight="bold" fontSize="1.2" fill={[n,e,s,a][i]==='N'?'#ac411e':ink}>{[n,e,s,a][i]}</text>)}</g>
 <path stroke={ink} strokeWidth={u*.075} d={'M0 '+(-extra-2.8*u)+'v'+1.5*u+'m0 '+(-u*.75)+'h'+w+'m0 '+(-u*.75)+'v'+1.5*u+'M'+(-u*2.66)+' 0h'+1.5*u+'m'+(-u*.75)+' 0v'+h+'m'+(-u*.75)+' 0h'+1.5*u} fill="none"/>
 {[[0,-extra-2.05*u],[w,-extra-2.05*u],[-1.91*u,0],[-1.91*u,h]].map(([x,y],i)=><path key={i} d={'M'+(x-u*.41)+' '+(y+u*.41)+'l'+u*.82+' -'+u*.82} stroke={ink} strokeWidth={u*.14}/>)}
 <text x={w/2} y={-extra-2.73*u}>{ft(w)}</text>
 <text transform={'translate('+(-2.58*u)+' '+h/2+') rotate(-90)'}>{ft(h)}</text>
 <g transform={'translate(0 '+(h+extra+3.4*u)+')'}><rect width={bar} height={u*.56} fill={'url(#'+uid+'bar)'} stroke={ink} strokeWidth={u*.065}/><text x={0} y={u*1.93} fontSize={u*.9}>0</text><text x={bar} y={u*1.93} fontSize={u*.9}>{bar} ft</text></g>
 <text x={w} y={h+extra+6*u} fontSize={u*.84} textAnchor="end">{id===0?'Street south · approx.':'Assumed bearings'}</text>
 </g></svg>
}
export function Plan({home:h}:{home:Home}){
 if(h.id===6)return <Sheet id={h.id} w={h.width+4} h={h.depth} label={h.code+' · 2 bed · 2 bath · through layout'}><g transform={h.mirror?'translate(4 0)':undefined}><Unit h={h}/></g></Sheet>
 return <Sheet id={h.id} w={h.width} h={h.depth} extra={h.deck} label={h.code+' · '+h.beds+' bed · '+h.baths+' bath · '+h.sf+' sf'}><Unit h={h}/></Sheet>
}
function Stairs({x,y,angle,central=false,groundLobby=false}:{x:number;y:number;angle:number;central?:boolean;groundLobby?:boolean}){
 return <g transform={'translate('+x+' '+y+') '+(angle===1?'translate(16 0) rotate(90)':angle===2?'translate(8.5 16) rotate(180)':'')}>
 <rect width="8.5" height="16" fill="#dbc0a1" stroke={ink} strokeWidth=".19"/>
 {Array.from({length:10},(_,i)=><path key={i} d={'M.25 '+(3.4+i)+'H8.25'} stroke="#856147" strokeWidth=".1"/>)}
 <path d="M2 14V1.5h4.5V14m-1-1 1 1 1-1M4.25 3v10" stroke="#653d2c" strokeWidth=".22" fill="none"/>
 <path d={angle===1?'M0 .35v3.35':central?'M8.5 11.85v3.65':'M.3 16h3.65'} stroke="#efe6d4" strokeWidth=".42"/>
 {groundLobby&&<g data-lobby="stair"><path d="M2.7 0H6" stroke="#c1d9cf" strokeWidth=".43"/><path d="M2.7 0v3.3A3.3 3.3 0 0 0 6 0" stroke={ink} strokeWidth=".1" fill="none"/></g>}
 <text x="4.25" y="8.9" stroke="#dbc0a1" paintOrder="stroke" strokeWidth=".74" fontSize="2.5" fontWeight="bold" textAnchor="middle">S</text></g>
}
export function Floor({d,block,level,selected,open}:{d:Layout;block:number;level:number;selected?:Home;open?:(h:Home)=>void}){
 const {homes,H,W,retail,units,shopD,stairs,lift,central,entries}=story(d,level,block)
 const u=Math.max(1,W/65)
 const extra=homes.some(h=>h.deck)?4:0
 const podium=level<=d.parking
 const shop=!!retail
 const hall=d.id===5?3.4:d.hall
 return <Sheet id={d.id} w={W} h={H} extra={extra} label={'Floor '+level+' · '+homes.length+' homes · '+stairs.length+' stair cores'+(shop?' and retail':'')}>
 <rect width={W} height={H} fill="#e4ded0" stroke={ink} strokeWidth=".35"/>
 {d.id!==6&&(!shop||central)&&(!central||level===1)&&<rect x={0} width={W} y={d.spine} height={hall} fill="#c1d9cf"/>}
 {central&&level>1&&<rect x={0} width={W} y={homes[0].depth} height={homes[1].y-homes[0].depth} fill="#c1d9cf"/>}
 {central&&<rect x={16.5} y={d.spine} width={W-16.5} height={level===1?H-d.spine:Math.max(...homes.map(h=>h.y))-d.spine} fill="#c1d9cf"/>}
 {!central&&d.id!==5&&d.id!==6&&!shop&&<path d={'M0 '+(d.spine+hall*.5)+'h'+W} stroke="#42685e" strokeWidth=".2" strokeDasharray=".7 .65"/>}
 {shop&&!central&&<rect x={0} width={W} height={H} fill="#c1d9cf"/>}
 {d.id===5&&<rect x={16} y={d.spine} width={5} height={hall} fill="#c1d9cf"/>}
 {units.map(({x,w,area},i)=><g key={i}>
 <rect x={x} y={H-shopD} width={w} height={shopD} fill="#ddad8e" stroke={ink} strokeWidth=".22"/>
 <g transform={'translate('+x+' '+H+')'}><Window x={.64} w={w-1.28} door/>
 <path d="M1 0v-3.2A3.2 3.2 0 0 1 4.2 0" fill="none" stroke={ink} strokeWidth=".15"/></g>
 <text x={x+w/2} y={H-shopD/2} fontSize={u*1.7} textAnchor="middle" fill={ink}>Retail {units.length>1?i+1:''}</text>
 <text x={x+w/2} y={H-shopD/2+u*2.4} fontSize={u*1.37} textAnchor="middle" fill={ink}>{+area.toFixed(2)} sf</text>
 </g>)}
 {!homes.length&&!shop&&<text x={W/2} y={H*.3} textAnchor="middle" fontSize={Math.min(W/13,u*2.1)} fill={ink}>{podium?'Parking podium':d.id===3?'Service area':'Lobby'}</text>}
 {stairs.map((st,i)=>st.angle===3?<g key={i} transform={'translate('+st.x+' '+st.y+')'}>
 <rect width="8" height={H-st.y} fill="#c1d9cf"/><rect y="6.75" x=".22" width="3.86" height={H-st.y-6.75} fill="#dbc0a1"/>
 {Array.from({length:15},(_,k)=><path key={k} stroke={ink} strokeWidth=".09" d={'M.2 '+(6.75+k*.87)+'h3.9'}/>)}
 <path d="M2 19V7.1m-1 1l1-1 1 1" fill="none" stroke={ink} strokeWidth=".24"/><text x="3.3" y="3.4" fontSize="2.45">S</text>
 </g>:<Stairs key={i} {...st} central={central} groundLobby={shop&&st.angle===2}/>)}
 {entries.map((e,i)=><g key={i} transform={'translate('+e.x+' '+H+')'}><Window x={0} w={e.w} door={e.door}/>
 {e.door&&!e.loading&&<path d="M0 0v-3a3 3 0 0 1 3 3" stroke={ink} strokeWidth=".12" fill="none"/>}
 </g>)}
 {d.id!==6&&!central&&d.id!==5&&level===1&&<path d={'M0 '+(d.spine+hall*.5-1.7)+'v3.4M'+W+' '+(d.spine+hall*.5-1.7)+'v3.4'} stroke="#036879" strokeWidth=".55"/>}
 {lift&&<g transform={'translate('+lift.x+' '+lift.y+')'}><rect width="7.6" height="7.7" fill="#acb8bd" stroke={ink} strokeWidth=".15"/><text x="3.8" y="4.65" fontSize="2.25" textAnchor="middle">L</text></g>}
 {homes.map(h=>{
 const active=h===selected
 const f=Math.min(h.width/4.6,Math.max(1.28,u*1.28)),mid=h.front?h.depth*.48:h.depth*.55
 const key=h.code
 return <g key={key} className={open?'floorPick':''} transform={'translate('+h.x+' '+h.y+')'} onClick={()=>open?.(h)}>
 <title>{h.code+' · '+h.sf+' sf'}</title><Unit h={h} compact/>
 <rect className="pickFrame" x={.46} y={.46} width={h.width-.92} height={h.depth-.92} stroke={active?'#984021':'transparent'} fill={active?'#f38b3821':'transparent'} strokeWidth=".55"/>
 <rect x={h.width/2-2.13*f} y={mid-f} width={4.26*f} height={f*1.55} rx=".29" fill={active?'#873419':'#38272d'}/>
 <text x={h.width/2} y={mid+f*.12} textAnchor="middle" fontSize={f} fill="white">{key}</text>
 </g>
 })}
 </Sheet>
}
