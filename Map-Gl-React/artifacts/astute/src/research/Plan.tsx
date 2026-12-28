import {useId} from 'react'
import type {Home} from './design'
const ink='#4a3630',linen='#fff9ee',wood='#b48962'
function Block({x,y,w,h,color=linen,r=.08}:{x:number;y:number;w:number;h:number;color?:string;r?:number}){
 return <rect x={x} y={y} width={w} height={h} rx={r} fill={color} stroke="#785c4b" strokeWidth=".045"/>
}
function Plant({x,y}:{x:number;y:number}){
 return <g transform={'translate('+x+' '+y+')'}><circle r=".57" fill="#986148"/>{Array.from({length:8},(_,i)=><ellipse key={i} cy={-.45} rx=".24" ry=".53" fill={['#45624d','#809263','#677f55'][i%3]} transform={'rotate('+45*i+')'}/>)}</g>
}
function Window({x,w}:{x:number;w:number}){
 return <g><rect x={x} width={w} y={-.28} height={.56} fill="#c5dcda" stroke={ink} strokeWidth=".08"/><path d={'M'+x+' 0h'+w+'m-'+w/2+' -.25v.5'} stroke={ink} strokeWidth=".06"/></g>
}
function Room({x,w,num,h}:{x:number;w:number;num:number;h:number}){
 return <g transform={'translate('+x+' 0)'}>
 <path d={'M'+w+' 0V'+h+'M0 '+h+' H'+(w-3.5)+'m3 0h.5'} stroke={ink} strokeWidth=".24" fill="none"/>
 <path d={'M'+(w-.5)+' '+h+'v-3a3 3 0 0 0 -3 3'} stroke={ink} strokeWidth=".06" fill="none"/>
 <Window x={w*.38} w={w*.45}/>
 <Block x={.62} y={1.35} w={7.7} h={7.3} color="#d4bda4"/>
 <Block x={.3} y={2.5} w={6.7} h={5} r={.14}/>
 <Block x={.72} y={2.78} w={1.42} h={2.04} r={.24}/><Block x={.72} y={5.18} w={1.42} h={2.04} r={.24}/>
 <Block x={2.5} y={2.5} w={3.92} h={5} color={num%2?'#d1a18b':'#a5b3ab'}/><Block x={2.6} y={2.5} w={.48} h={5} color="#eee1cf"/>
 <Block x={.35} y={.68} w={1.46} h={1.46} color={wood}/><circle cx="1.06" cy="1.4" r=".34" fill={linen}/>
 <Block x={.32} y={h-2.12} w={w-4.4} h={1.96} color="#bd9d79"/>
 <text x={w*.41} y={h-2.6}>Bed {num}</text></g>
}
function Bath({x,y}:{x:number;y:number}){
 return <g transform={'translate('+x+' '+y+')'}><rect width="5.25" height="7.2" fill="#d8dbd2"/>
 <path d="M0 0h.35m2.7 0h2.2v7.2" fill="none" stroke={ink} strokeWidth=".23"/>
 <path d="M.35 .05v2.7a2.7 2.7 0 0 0 2.7-2.7" fill="none" stroke={ink} strokeWidth=".06"/>
 <Block x={.32} y={4.3} w={4.6} h={2.54} r={.22}/><Block x={.59} y={4.53} w={4.05} h={2.04} r={.44}/>
 <Block x={3.27} y={.34} w={1.72} h={2.08}/><ellipse cx={4.14} cy={1.42} rx=".58" ry=".74" stroke={wood} strokeWidth=".06" fill="none"/>
 <ellipse cx={3.92} cy={3.34} rx=".98" ry=".67" fill={linen} stroke={ink} strokeWidth=".05"/><Block x={4.48} y={2.65} w={.55} h={1.37}/>
 <text x={1.55} y={3.83}>Bath</text></g>
}
export function geometry(home:Home){
 const {width:w,depth:d,beds,baths}=home
 const narrow=beds===2&&w<27
 const room=narrow?w/2:Math.min(11,(w-9.7)/beds)
 const living=narrow?0:room*beds,lw=narrow?10:w-living,h=Math.min(13,d*.45),k=baths*5.25
 const tableX=narrow?13.5:(w+k)/2-1,tableY=narrow?d-13:(h+d-4)/2
 return {narrow,room,living,lw,h,k,tableX,tableY}
}
export function Plan({home}:{home:Home}){
 const uid=useId(),{width:w,depth:d,beds,baths}=home
 const {narrow,room,living,lw,h,k,tableX,tableY}=geometry(home)
 return <svg className="unitDrawing" role="img" aria-label={'Concept '+home.code+', '+beds+' bedrooms, '+baths+' baths. '+home.sf+' square feet.'} viewBox={[-3,-3.5,w+6,d+7].join(' ')} xmlns="http://www.w3.org/2000/svg">
 <defs><pattern id={uid} width="6" height="1.25" patternUnits="userSpaceOnUse"><rect width="6" height="1.25" fill="#edd7bb"/><path d="M0 0H6M0 .625H6M0 0V.625M3 .625V1.25" stroke="#d4b698" strokeWidth=".036"/></pattern></defs>
 <g fontSize=".83" fontFamily="Arial,sans-serif" textAnchor="middle" fill={ink}>
 <rect width={w} height={d} fill={'url(#'+uid+')'}/>
 <path d={'M'+(w-4)+' '+d+'H0V0H'+w+'V'+d+'h-1'} stroke={ink} strokeWidth=".51" fill="none"/>
 {Array.from({length:beds},(_,i)=><Room key={i} num={i+1} x={i*room} w={room} h={h}/>)}
 <g transform={'translate('+living+' '+(narrow?h+3.5:0)+')'}>{narrow?<g transform="rotate(90)"><Window x={1.4} w={lw-2.8}/></g>:<Window x={1.4} w={lw-2.8}/>}</g>
 <g transform={'translate('+living+' '+(narrow?h+3.5:0)+')'}>
 <Block x={1.15} y={2.22} w={lw-2.2} h={7.25} color="#cab9a0" r={.1}/>
 <Block x={lw-3.27} y={2.15} w={2.85} h={7.23} r={.36}/>
 {[2.65,4.8,6.95].map(y=><Block key={y} x={lw-3.25} y={y} w={2.14} h={2.1} r={.25}/>)}
 <Block x={.48} y={3.2} w={1.22} h={5} color={wood}/><Block x={.87} y={3.7} w={.19} h={4.03} color={ink}/>
 <Block x={(lw-2.35)/2-.46} y={3.9} w={2.34} h={3.75} r={1.15} color="#fbefdd"/>
 <Plant x={1.26} y={1.35}/><text x={lw/2} y={10.61}>Living</text></g>
 {narrow&&<g transform="translate(20 17) rotate(90)"><Window x={1.5} w={5}/><Block x={.4} y={.4} w={6.7} h={2.1} color={wood}/><Block x={2.6} y={2.7} w={2} h={1.75} r={.5}/><Block x={2.65} y={.85} w={1.9} h={1.1} color="#c5cac6"/><Plant x={8.2} y={1.5}/></g>}
 {!narrow&&beds>=2&&<g transform={'translate(0 '+(h+.5)+')'}>
 <Block x={.34} y={0} w={1.92} h={4.75} color={wood}/><Block x={.61} y={1.3} w={1.17} h={2} color="#ccd4cf"/><Block x={2.35} y={1.34} w={1.66} h={1.91} r={.49} color="#a5b3ab"/><text x={2.15} y={5.86}>Desk</text></g>}
 {beds===3&&<g transform={'translate('+(k+1.05)+' '+(d-9.2)+')'}><Block x={0} y={0} w={6.1} h={2.85} color="#fff7ea"/>
 {[1.6,4.5].map(x=><circle key={x} cx={x} cy={-.5} r={.78} stroke={ink} strokeWidth=".06" fill={wood}/>)}</g>}
 {Array.from({length:baths},(_,i)=><Bath key={i} x={i*5.25} y={d-7.2}/>)}
 <g transform={'translate('+tableX+' '+tableY+')'}>
 {Array.from({length:beds===1?2:4},(_,i)=><g key={i} transform={'rotate('+((beds===1?180:90)*i)+')'}><Block x={1.3} y={-.77} w={1.47} h={1.54} color="#a46e52" r={.33}/></g>)}
 <circle r={beds===1?1.6:1.91} fill="#fcf1e1" stroke={wood} strokeWidth=".1"/><text y=".23">Dining</text></g>
 <g transform={'translate('+k+' '+(d-2.36)+')'}>
 <Block x={.15} y={0} w={w-k-4.55} h={2.1}/>
 <Block x={.14} y={-.22} w={2.53} h={2.33} color="#9b9d97"/>
 <Block x={3.53} y={.27} w={2.1} h={1.49} color="#c3cac5"/>
 <Block x={w-k-7.65} y={.14} w={2.21} h={1.79} color="#52483f"/>
 {[0,1,2,3].map(i=><circle key={i} cx={w-k-7.15+i%2*1.15} cy={.61+Math.floor(i/2)*.83} fill="none" r=".3" stroke="#fdf6ed" strokeWidth=".06"/>)}
 <text x={(w-k-4.5)/2} y={-.73}>Kitchen</text></g>
 <path d={'M'+(w-1)+' '+d+'v-3a3 3 0 0 0 -3 3'} fill="none" stroke={ink} strokeWidth=".07"/>
 <text x={w-2.5} y={d+1.6}>Entry ↑</text>
 <path d={'M0 -1V-2m0 .5H'+w+'m0 -.5v1M-1 0H-2m.5 0V'+d+'m-.5 0h1'} fill="none" stroke={ink} strokeWidth=".055"/>
 <g fontSize="1"><text x={w/2} y={-2.03}>{w} ft</text><text transform={'translate(-2 '+d/2+') rotate(-90)'}>{d.toFixed(2)} ft</text></g>
 <path stroke={ink} strokeWidth=".18" d={'M0 '+(d+1.25)+'v.5h5v-.5'}/><text x={2.5} y={d+2.86}>5 ft</text>
 </g></svg>
}
