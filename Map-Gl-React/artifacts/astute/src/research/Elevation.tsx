export default function Elevation({units, market, progress}:{units:number; market:number; progress:number}) {
  const floors = units / 2;
  const height = 208 / floors;
  return <svg className="street" viewBox="0 0 640 290" aria-hidden="true">
    <defs>
      <pattern id="brick" width="14" height="8" patternUnits="userSpaceOnUse">
        <path d="M0 0H14 M0 4H14 M7 0V4 M0 4V8" stroke="#fff3d5" strokeWidth=".6" opacity=".28"/>
      </pattern>
      <pattern id="lines" width="4" height="4" patternUnits="userSpaceOnUse">
        <path d="M0 4L4 0" stroke="#fbe9c8" opacity=".4"/>
      </pattern>
    </defs>
    <circle cx={490-progress*3.2} cy="86" r="61" fill="#efba82"/>
    <g stroke="#e3cdb6" strokeWidth=".8" fill="#452632">
    {Array.from({length:10},(_,i)=>{
      const y=76+((i*43+market*37)%89);
      return <g key={i} transform={`translate(${i*69-22} ${y})`}>
        <path d="M0 260V0H67V260 M-3 4H70 M4 9H63 M10 0V-16H18V0"/>
        {Array.from({length:18},(_,j)=><rect key={j} x={8+j%3*20} y={18+Math.floor(j/3)*36} width="11" height="22" fill="url(#lines)"/>)}
      </g>
    })}
    </g>
    <g stroke="#f4dec1" fill="#542e39" strokeWidth="1.3">
      <rect x="189" y="44" width="262" height="228"/>
      <rect x="189" y="44" width="262" height="228" fill="url(#brick)"/>
      <path d="M182 44V30H458V44Z M178 30V25H462V30Z M186 44H454V50H186Z M198 50V268 M442 50V268"/>
      {Array.from({length:22},(_,i)=><rect key={i} x={190+i*12} y="33" width="6" height="7" fill="url(#lines)"/>)}
      {Array.from({length:floors},(_,i)=><g key={i} transform={`translate(0 ${52+i*height})`}>
        <path d={`M188 ${height-2}h264v4H188Z`}/>
        {[0,1].map(side=><g key={side}>
          {[0,1,2].map(j=><g key={j} transform={`translate(${208+side*130+j*33} 10)`}>
            <rect width="23" height={height-19} fill="#2c202b"/>
            <rect width="23" height={height-19} fill="#ffda91" opacity={Math.max(.04, Math.min(1,(progress-(floors-1-i)*20-side*10-j*3)/16))}/>
            <path d={`M11.5 0V${height-19} M0 ${height/2-10}h23 M-3 -3h29v3H-3Z M-3 ${height-19}h29v3H-3Z`} fill="none"/>
          </g>)}
        </g>)}
      </g>)}
      <path d="M304 269V222Q320 202 336 222V269Z M310 268V228H330V268 M320 228V268 M299 268H341V273H299Z M0 273H640V290H0Z"/>
      <path d="M0 280H640 M0 285H640"/>
    </g>
  </svg>
}
