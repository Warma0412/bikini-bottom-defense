import { useId } from 'react'

/** Twin twisted cords continue off the top of the screen. */
function Cord({x,y,angle}:{x:number;y:number;angle:number}) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`} stroke="#563f2a" strokeWidth="1.65" fill="none">
    <path d="M-3 -96 L-3 -6 Q-3 3 1 2 Q4 2 4 -4 L4 -96" fill="#ca9353"/>
    {Array.from({length:14},(_,i)=><g key={i} transform={`translate(0 ${-5-i*6.8})`}>
      <path d="M-4 2 Q-3 -4 4 -6" />
      <path d="M-2 2 Q0 -2 3 -3" stroke="#ffdf97" strokeWidth="1.5"/>
    </g>)}
    <path d="M5 -32 Q-6 -44 -14 -53 L-13 -46 L-18 -48 L-14 -41 Q-6 -40 -2 -33" fill="#d4a162"/>
    <path d="M-10 -46 L-3 -40 M-11 -41 L-9 -44"/>
    <path d="M-7 -23 L-7 -39 Q-5 -44 5 -43 L9 -40 L8 -22 Q3 -18 -7 -23Z" fill="#ac733e"/>
    {[0,1,2,3].map(j=><g key={j} transform={`translate(0 ${-38+j*4.45})`}>
      <path d="M-8 2 Q-5 -4 6 -4 Q12 -3 8 1 Q0 -1 -6 4Z" fill="#d59b51"/>
      <path d="M-6 1 Q-3 -2 5 -3" stroke="#ffe2a3" strokeWidth="1.2"/>
    </g>)}
  </g>
}

export function MenuSign() {
  const k=useId()
  return <svg width="100%" height="100%" viewBox="0 0 264 250" fill="none" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <defs>
      <linearGradient id={k+'oak'} x1=".08" y1=".04" x2=".8" y2="1">
        <stop stopColor="#f3d39e"/><stop offset=".45" stopColor="#fff0ce"/><stop offset=".76" stopColor="#f7dfb3"/><stop offset="1" stopColor="#dcac7c"/>
      </linearGradient>
      <linearGradient id={k+'rail'} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#90c8dc"/><stop offset=".46" stopColor="#629cc1"/><stop offset="1" stopColor="#386788"/>
      </linearGradient>
      <linearGradient id={k+'iron'} x1="0" x2="1">
        <stop stopColor="#41586b"/><stop offset=".43" stopColor="#c3d1ce"/><stop offset="1" stopColor="#708896"/>
      </linearGradient>
    </defs>
    <path d="M42 73 L253 90 Q247 164 221 194 L84 198 Q44 195 23 115Z" fill="#2a3246" opacity=".2"/>
    <g stroke="#262f40" strokeWidth="2.4">
      <path d="M24 54 L8 65 9 86 27 82 M13 85 Q20 138 57 174 L80 186 L44 74Z" fill="#4a7897"/>
      <path d="M18 88 Q27 134 60 170 L73 176 L44 81Z" fill="#d5ae81"/>
      <path d="M35 67 L249 75 L246 103 243 106 245 108 Q243 148 231 177 L73 185 Q40 137 35 67Z" stroke="#674b32" fill={`url(#${k}oak)`}/>
      <path d="M45 81 L246 91 L248 79 L40 68Z" stroke="none" fill="#a67c53" opacity=".46"/>
      <path d="M46 102 Q91 103 137 108 L244 110 M54 130 Q88 130 113 133 T197 135 L241 133 M62 156 Q165 158 234 157" stroke="#8f724f" strokeWidth="1.45"/>
      <path d="M45 105 Q121 110 241 113 M55 133 L101 135 M157 138 Q212 139 239 136 M69 159 L136 160" stroke="#fff8df" strokeWidth="1.8"/>
      <path d="M52 90 Q75 94 90 91 M55 94 L79 96 M57 115 L74 116 M195 97 Q208 101 231 97 M64 146 Q89 147 103 145 M69 149 L93 149 M197 147 Q224 146 235 142 M214 121 Q222 126 242 124 M230 151 L218 152" stroke="#996238" strokeWidth="1.15" opacity=".72"/>
      <path d="M30 51 L101 56 110 62 114 58 Q192 58 252 65 L252 86 Q153 79 33 77Z" fill={`url(#${k}rail)`}/>
      <path d="M65 163 Q121 168 174 164 L219 163 239 162 232 182 Q157 191 79 184Z" fill={`url(#${k}rail)`}/>
      <path d="M32 74 L94 76 Q213 80 251 85 M82 184 Q151 190 232 181" stroke="#264961" strokeWidth="4"/>
      <path d="M38 56 Q70 58 101 60 M118 61 Q188 63 241 68 M82 167 Q117 172 168 168 M181 167 L231 165" stroke="#b1d6dc" strokeWidth="2.4"/>
      <path d="M89 67 L134 69 M78 70 L120 71 M197 73 L225 75 M156 175 Q167 174 192 176 M108 180 L140 180" stroke="#325c7a" strokeWidth="1.35"/>
      <path d="M18 43 L30 38 44 42 Q50 135 91 190 L75 189 58 182 Q27 128 18 43Z" fill="#396782"/>
      <path d="M30 38 Q38 146 76 188 L90 190 Q52 130 44 42Z" fill={`url(#${k}rail)`}/>
      <path d="M33 43 Q37 118 68 170 M21 46 L25 76" stroke="#9ad4df" strokeWidth="2"/>
      <path d="M39 54 L43 95 M61 141 L76 174 M46 117 L51 132" stroke="#345671" strokeWidth="1.3"/>
      {[[71,62],[208,70],[189,178]].map(([x,y])=><g key={x}>
        <ellipse cx={x} cy={y} rx="6" ry="6.7" fill="#b6b9a5"/><ellipse cx={x} cy={y} rx="3.6" ry="4.3" fill="#352a25"/>
      </g>)}
    </g>
    <g transform="rotate(1.3 146 120)" textAnchor="middle" fontWeight="900" fontFamily="'STKaiti','KaiTi','Noto Serif SC','Microsoft YaHei',serif">
      <text x="149" y="134" fill="#c69763" fontSize="47" letterSpacing="4">菜单</text>
      <text x="147" y="131" fill="#713918" stroke="#522f1b" strokeWidth=".95" fontSize="47" letterSpacing="4">菜单</text>
      <text x="146" y="157" fontFamily="Georgia,serif" fontSize="20" fill="#693616" letterSpacing="1">MENU</text>
    </g>
    <Cord x={71} y={63} angle={-3}/>
    <Cord x={208} y={70} angle={1}/>
    <g transform="translate(192 198) rotate(-9)" stroke="#394451" strokeWidth="1.9">
      <circle cy="6" r="7.8" fill={`url(#${k}iron)`}/>
      <circle cy="6" r="3.5" fill="#33556c"/>
      <path d="M-3 13 L-3 17 L-15 17 -15 22 -3 22 -3 39 Q-13 37 -18 30 L-14 29 -26 23 -25 37 -22 34 Q-16 43 0 50 Q13 44 22 33 L26 36 27 23 14 29 18 30 Q14 36 3 39 L3 22 15 22 15 17 3 17 3 13" fill={`url(#${k}iron)`}/>
      <path d="M-1 25 V39 M6 41 Q12 39 15 36" stroke="#e1eae2" strokeWidth="1.5"/>
      <path d="M-1 -20 Q7 -15 1 3" stroke="#352719" strokeWidth="5.5"/>
      <path d="M-1 -20 Q7 -15 1 3" stroke="#d6a560" strokeWidth="2.3"/>
    </g>
  </svg>
}


function Lash({flip=false}:{flip?:boolean}) {
  return <g transform={flip?'translate(720 0) scale(-1 1)':undefined} stroke="#593417" strokeWidth="1.8">
    <path d="M19 72 Q14 92 21 122 L36 125 Q31 97 35 70Z" fill="#a66636"/>
    {[18,23,28].map(x=><g key={x} transform={`translate(${x} 0)`}>
      <path d="M-2 70 Q-10 99 -1 122 Q5 126 4 120 Q-4 95 3 71 Q0 65 -2 70Z" fill="#d79f57"/>
      <path d="M0 72 Q-6 94 0 116" stroke="#ffe3a8" strokeWidth="1.55"/>
    </g>)}
    <path d="M13 119 Q31 80 39 72 M19 120 Q34 91 40 73" strokeWidth="6.4"/>
    <path d="M13 119 Q31 80 39 72 M19 120 Q34 91 40 73" stroke="#ebbc77" strokeWidth="3.1"/>
    <path d="M16 76 Q20 104 36 120" strokeWidth="6.5"/>
    <path d="M16 76 Q20 104 36 120" stroke="#c1853b" strokeWidth="2.9"/>
  </g>
}

export function Tide({progress}:{progress:number}) {
  const k=useId()
  const start=684-628*Math.max(0,Math.min(1,progress))
  return <svg width="100%" height="100%" viewBox="0 0 720 130" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <defs>
      <linearGradient id={k+'sea'} x1="0" x2="0" y1="0" y2="1">
        <stop stopColor="#0c7da7"/><stop offset=".3" stopColor="#44c7e5"/><stop offset=".7" stopColor="#27a4c8"/><stop offset="1" stopColor="#126e98"/>
      </linearGradient>
      <linearGradient id={k+'bamboo'} x1="0" x2=".01" y1="0" y2="1">
        <stop stopColor="#9e5f1f"/><stop offset=".23" stopColor="#ecd08a"/><stop offset=".52" stopColor="#fcd58a"/><stop offset=".88" stopColor="#ce9248"/><stop offset="1" stopColor="#834523"/>
      </linearGradient>
      <linearGradient id={k+'shell'} x1="0" y1="0" x2="1" y2=".5">
        <stop stopColor="#b676a4"/><stop offset=".66" stopColor="#f2c6e2"/><stop offset="1" stopColor="#c682ba"/>
      </linearGradient>
      <clipPath id={k+'tank'}><rect x="38" y="79" width="644" height="32" rx="8"/></clipPath>
      <clipPath id={k+'flow'}><rect x={start} y="77" width={684-start} height="37"/></clipPath>
      <g id={k+'bar'} stroke="#613e1d" strokeWidth="2.2">
        <path d="M5 0 Q27 -2 75 1 Q180 4 269 1 Q343 2 428 1 Q522 -1 647 2 Q680 3 713 0 Q719 6 713 13 L604 12 Q580 14 506 12 Q454 14 372 12 Q265 14 173 12 L5 13 Q0 7 5 0Z" fill={`url(#${k}bamboo)`}/>
        {[68,147,216,296,372,451,524,602,670].map((x,i)=><g key={x} transform={`translate(${x} 1) scale(${i%2?-1:1} 1)`}>
          <path d="M-2 -1 Q-6 3 -2 12 L2 12 Q-2 6 3 -1Z" fill="#cb8a38" strokeWidth="1.25"/>
          <path d="M-3 2 L-3 6 M4 3 L38 3 M19 5 L51 5" strokeWidth="1.6" stroke="#ffebaf"/>
          <path d="M6 9 Q17 9 24 8 M-26 9 L-7 10" strokeWidth="1" stroke="#a66932"/>
        </g>)}
        <ellipse cx="6" cy="6" rx="2.8" ry="5.5" fill="#ae723d" strokeWidth="1.1"/>
      </g>
    </defs>
    <g transform="translate(667 85) rotate(-16)" stroke="#6e435e" strokeWidth="1.5">
      {[-3,3,-2,2,-1,1,0].map(i=><g key={i} transform={`rotate(${i*17}) scale(1 ${1-.05*Math.abs(i)})`}>
        <path d="M-4 1 Q-19 -48 -3 -46 Q14 -49 4 1Z" fill={`url(#${k}shell)`}/>
        <path d="M-5 -37 Q-6 -23 -1 -7" stroke="#fff3fd"/>
      </g>)}
    </g>
    <path d="M19 81 L702 80 697 121 Q628 130 35 125 Z" fill="#462b20" opacity=".28"/>
    <path d="M20 76 H699 L691 116 H24Z" fill="#634534" stroke="#2c251c" strokeWidth="2.4"/>
    <g clipPath={`url(#${k}tank)`}>
      <path d="M30 76 H694 V115 H30Z" fill="#956339"/>
      <path d="M35 99 Q161 94 306 99 T696 96 M68 89 L493 91" stroke="#512d1d" strokeWidth="2.5" opacity=".35"/>
      <g clipPath={`url(#${k}flow)`}>
        <rect x="32" y="77" width="658" height="37" fill={`url(#${k}sea)`}/>
        <path d="M34 84 Q65 90 108 84 T198 85 T310 83 T406 86 T578 83 T695 83" stroke="#98f4f9" strokeWidth="4"/>
        <path d="M74 103 Q114 107 142 101 M124 91 L144 91 M201 104 L228 103 M357 93 Q402 95 408 92 M529 105 Q616 99 633 103" stroke="#a6e8ee" strokeWidth="2.7" opacity=".61"/>
        {Array.from({length:32},(_,i)=>{
          const x=64+(i*139+i*i*7)%619, y=82+((i*19+i*i*2)%28), r=1.6+((i*7)%13)*.58
          return <g key={i}>
            <circle cx={x} cy={y} r={r} stroke="#b3fcff" fill="#aff8ff" fillOpacity=".22" strokeWidth="1.2"/>
            <ellipse cx={x-r*.32} cy={y-r*.49} rx={r*.35} ry={r*.19} fill="#fff"/>
          </g>
        })}
      </g>
      {progress>0 && <path d={`M${start+2} 77 q-6 17 0 39`} stroke="#d5ffff" strokeWidth="3.6"/>}
    </g>
    <use href={`#${k}bar`} transform="translate(0 70)"/>
    <use href={`#${k}bar`} transform="translate(720 121) rotate(180)"/>
    <Lash/><Lash flip/>
    <g stroke="#563822" strokeWidth="2.3">
      <path d="M62 91 L57 6 Q58 0 65 4 L72 91Z" fill="#dba057"/>
      <path d="M60 12 L65 66" stroke="#ffe3aa"/>
      <path d="M62 8 Q80 1 98 10 Q106 14 119 9 Q115 21 123 37 Q106 46 92 39 Q77 34 64 43Z" fill="#e85c72" stroke="#98323b"/>
      <path d="M66 13 Q75 9 86 11 M93 34 Q101 39 115 35" stroke="#ff9c99" strokeWidth="2"/>
      <g transform="translate(92 24) rotate(9)" stroke="#ffeaa6" strokeWidth="1.5">
        {[0,72,144,216,288].map(a=><path key={a} d="M-2 4 C-9 16 10 14 2 4" transform={`rotate(${a})`}/>)}
        <circle r="1.7"/>
      </g>
      <path d="M58 7 L68 10 M60 41 L68 39" stroke="#996235" strokeWidth="4"/>
      <path d="M57 7 L67 8 M59 40 L68 38" stroke="#ffdc88" strokeWidth="2"/>
    </g>
    <g stroke="#2f454d" strokeWidth="2">
      <path d="M34 78 L37 118 Q51 124 75 121 L79 81 Q73 73 34 78Z" fill="#476976"/>
      <path d="M34 80 L69 82 L65 119 L37 118Z" fill="#64949c"/>
      <path d="M38 86 L41 105 M48 82 L65 84" stroke="#9ac0ba"/>
      <path d="M37 77 Q36 68 45 67 L46 58 Q45 49 53 48 L62 49 63 60 53 61 52 76" fill="#355788"/>
      <path d="M41 74 L45 69 M49 58 L60 55 M50 52 L58 51" stroke="#6884c5" strokeWidth="2.8"/>
    </g>
  </svg>
}
