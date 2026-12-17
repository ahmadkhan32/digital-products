export default function Chip(){
  return <svg className="ucChip" viewBox="0 0 640 470" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="core" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#0c8cef"/><stop offset=".45" stopColor="#083574"/><stop offset="1" stopColor="#01091e"/>
      </linearGradient>
      <linearGradient id="edge"><stop stopColor="#109dff"/><stop offset=".28" stopColor="#031f58"/><stop offset=".49" stopColor="#1050ad"/><stop offset=".51" stopColor="#00daff"/><stop offset=".6" stopColor="#04427e"/><stop offset="1" stopColor="#03102f"/></linearGradient>
      <linearGradient id="beam"><stop stopColor="#1476ee"/><stop offset=".5" stopColor="#afffff"/><stop offset="1" stopColor="#00b0ff"/></linearGradient>
      <filter id="halo" x="-60%" y="-90%" width="220%" height="280%"><feGaussianBlur stdDeviation="9"/></filter>
      <filter id="fog" x="-70%" y="-100%" width="240%" height="300%"><feGaussianBlur stdDeviation="30"/></filter>
      <path id="plate" d="M303 39Q320 30 337 39L499 123Q519 134 499 145L337 230Q320 239 303 230L141 145Q121 134 141 123Z"/>
      <g id="board">
        <path d="M131 134V153Q131 160 141 165L303 250Q320 259 337 250L499 165Q509 160 509 153V134" fill="url(#edge)" stroke="#1071d7"/>
        <use href="#plate" fill="url(#core)" stroke="url(#beam)" strokeWidth="2"/>
        <use href="#plate" transform="translate(16 6.75) scale(.95)" stroke="#46deff" strokeOpacity=".55"/>
      </g>
      <g id="lanes" stroke="#258dff" strokeWidth="1.2">
        {Array.from({length:11},(_,i)=><g key={i} transform={'translate('+(-i*13)+' '+i*6.8+')'}>
          <path d={'M475 274 l'+(i%3===0?'42 22 h48 l70 37':i%3===1?'59 31 h45 l75 40':'92 48 v15 l75 40')} opacity={i%3===0?.8:.33}/>
          <circle cx={i%3===0?565:567} cy={i%3===0?296:322} r={i%3===0?3:1.5} fill="#92faff"/>
        </g>)}
      </g>
    </defs>
    <ellipse cx="315" cy="251" rx="185" ry="123" fill="#0373ff" opacity=".48" filter="url(#fog)"/>
    <use href="#lanes"/><use href="#lanes" transform="translate(640 0) scale(-1 1)"/>
    <use href="#lanes" transform="translate(0 503) scale(1 -1)"/><use href="#lanes" transform="translate(640 503) scale(-1 -1)"/>
    {[147,97,47].map((y,i)=><g transform={'translate(0 '+y+')'} key={y}>
      <use href="#plate" transform="translate(0 20)" fill="#008aff" stroke="#00ecff" strokeWidth="7" filter="url(#halo)"/>
      <use href="#board"/>
      {Array.from({length:7},(_,j)=><circle key={j} cx={457+j*5} cy={179-j*2.65} r="1.4" fill="#89fcff"/>)}
      {i===2&&<>
      <use href="#plate" transform="translate(38.4 16.2) scale(.88)" stroke="#69d8ff" strokeDasharray="2 6"/>
      <g transform="matrix(1 .52 -1 .52 319 135)" stroke="#f2ffff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="12">
        <path d="M-32 -23L-57 0L-32 23M32 -23L57 0L32 23M13 -42L-13 42" stroke="#00edff" strokeWidth="24" filter="url(#halo)"/>
        <path d="M-32 -23L-57 0L-32 23M32 -23L57 0L32 23M13 -42L-13 42"/>
      </g></>}
    </g>)}
    {[[97,143],[178,76],[432,60],[544,174],[128,325],[490,356],[305,41],[561,285]].map(([x,y],i)=><g transform={'translate('+x+' '+y+')'} key={x}>
      <path d="M0 0V52" stroke="#17d4ff" strokeDasharray="2 5" opacity=".6"/>
      <circle r={i%2?7:11} fill="#00bdff" filter="url(#halo)"/><circle r={i%2?2:3} fill="#83f8ff"/>
    </g>)}
  </svg>
}
