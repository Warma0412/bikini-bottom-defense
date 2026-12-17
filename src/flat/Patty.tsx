import { memo, useId } from 'react'
import './patty.css'

type PattyProps = { level: number; open: boolean; locked: boolean; done: boolean }
const seeds = [
  [56,92,-35],[82,81,-18],[111,78,24],[146,82,9],[171,97,28],
  [136,100,-15],[102,98,41],[67,109,27],[122,118,-17],[159,112,42],[42,111,18],
]

function Pickle({x,y,a}:{x:number;y:number;a:number}) {
  return <g transform={`translate(${x} ${y}) rotate(${a})`} stroke="#4d4d2e" strokeWidth="1.85">
    <path d="M-23 -1 C-27 9 -14 14 -2 14 Q25 15 23 -1" fill="#70823c"/>
    <path d="M-23 -1 C-20 -12 10 -12 21 -5 Q29 1 18 6 C6 13 -24 9 -23 -1Z" fill="#bbc95b"/>
    <path d="M-15 -2 Q-8 -7 10 -4 M-6 4l3 -2M5 1l5 2" fill="none" stroke="#efde7c" strokeWidth="3"/>
    <path d="M-13 8l1 4 M14 8l1 3" strokeWidth="1.35"/>
  </g>
}

// A hinged sesame crown. The cut surface only becomes visible as the back lifts.
function Crown({level,toast}:{level:number;toast:string}) {
  return <g className="patty-crown">
    <path fill={toast} d="M21 111 C23 80 60 66 96 65 C120 64 135 62 158 70 C184 78 200 94 198 114 Q197 125 170 130 C124 141 83 137 45 130 Q19 125 21 111Z"/>
    <g stroke="none">
      <path fill="#ffdb8e" opacity=".59" d="M27 101 Q38 79 73 71 Q86 69 107 67 Q160 63 183 89 Q169 79 148 78 L153 81 Q121 73 110 77 L95 76 C69 78 47 90 43 92 L46 88Z"/>
      <path fill="#f4c069" d="M24 115 Q36 121 67 124 L60 122 Q120 132 166 123 L157 126 Q184 122 195 113 Q191 128 157 131 Q110 138 66 132 Q28 128 24 115Z"/>
      <path fill="#a24b2f" opacity=".42" d="M185 92 Q199 109 191 115 L193 111 Q181 123 155 127 Q94 136 51 125 L54 130 Q176 149 197 117 Q200 106 185 92Z"/>
      <path fill="#ac5030" opacity=".24" d="M26 106 Q29 113 39 114 Q35 116 30 114 L34 119 Q25 117 26 106 M78 117 Q92 120 97 118 Q90 124 78 117 M151 92 Q165 91 167 98 Q162 94 151 92"/>
      <path fill="#ffe8a7" d="M43 88 Q57 76 75 75 Q65 77 56 83 L57 81 Q52 86 43 88 M36 94 Q35 90 40 89 Q39 93 36 94 M86 71 Q98 68 107 70 Q89 75 86 71"/>
      <path fill="#a35e32" opacity=".55" d="M37 103l4 -2 1 2 -4 2 M57 115l2 -1 1 2 -3 1 M79 98l4 -1 1 2 -4 1 M86 94l2 -1 1 2 -3 1 M96 109l3 1 -1 2 -3 -1 M116 91l2 1 -1 2 -3 -1 M116 85l3 1 -1 2 -2 -1 M174 108l3 2 -2 2 -2 -1 M169 111l2 1 -1 1 -2 -1 M145 117l3 -2 1 2 -3 2 M155 91l3 -1v2l-3 1 M73 82l2 -1 1 2 -3 1"/>
    </g>
    {seeds.map(([x,y,a],i)=>{
      const angle=level*(i+1)*2.4
      return <g key={i} transform={`translate(${x+Math.sin(angle)*4} ${y+Math.cos(angle)*3}) rotate(${a+Math.cos(angle)*22})`}>
        <path d="M-6 1 Q-4 -3 2 -2 Q7 -1 6 2 Q2 6 -6 1" fill="#ad5929" opacity=".75" stroke="none"/>
        <path d="M-6 0 C-3 -3 5 -4 5 -1 C5 2 1 3 -6 0Z" fill="#fff1bf" stroke="#a96032" strokeWidth=".91"/>
      </g>
    })}
    <g className="patty-underside" strokeWidth="2.3" stroke="#6c3a25">
      <path d="M22 112 Q27 96 108 95 C165 94 191 102 198 113 Q192 138 108 137 Q27 137 22 112Z" fill="#c7703a"/>
      <path d="M31 111 Q46 99 111 100 Q172 99 188 113 Q179 129 108 131 Q37 130 31 111Z" fill="#ffdf96" stroke="#904929" strokeWidth="1.5"/>
      <path d="M40 110 Q94 96 159 105 L148 106 Q107 102 78 108 L67 107 L56 111Z M105 126 Q143 118 173 114 Q150 126 105 126" fill="#eda858" stroke="none"/>
      <path d="M56 118l6 -1 M85 110l4 1 M73 122l2 1 M152 113l5 -1 M119 110l2 -1 M100 116l3 1 M134 117l2 1" strokeWidth="2.6" stroke="#c98948"/>
    </g>
  </g>
}

function Bottom({base}:{base:string}){
  return <g>
    <path fill={base} d="M24 150 C21 163 28 182 42 187 Q64 197 109 196 Q167 198 186 182 Q198 174 195 149Z"/>
    <path stroke="none" fill="#faad54" d="M29 169 Q51 179 76 179 L73 181 Q122 190 177 177 L169 179 Q175 180 189 172 Q179 188 146 188 L151 186 Q83 197 49 186 Q35 183 29 169"/>
    <path stroke="none" fill="#ffdd92" d="M38 178 Q45 186 65 187 Q58 183 38 178 M80 188 Q118 193 131 188 Q86 188 80 188 M164 182l10 -2 -4 3 -7 2Z"/>
    <path d="M61 186l3 .5 M76 182l1 .5 M106 187l4 -.4 M117 189l1 -.4 M156 184l3 -1" stroke="#a25a2f" strokeWidth="1.8"/>
    <path fill="#753d2a" d="M18 143 Q14 155 21 161 Q20 168 35 171 L38 170 C47 176 52 177 66 177 Q76 182 91 179 C96 182 111 180 118 181 Q126 181 135 178 Q155 180 164 174 Q174 174 180 170 Q207 167 202 149 Q202 139 180 134 L29 132Z"/>
    <path fill="#4e3028" stroke="none" d="M19 149Q62 154 130 148L192 141L200 149L199 156L172 155L168 166L154 163L139 177L124 169L107 175L76 172L58 176L53 171L49 173L33 166L23 162Z"/>
    <path fill="#ac5c39" stroke="none" d="M26 154L39 159L43 158L49 162L56 161L76 169L57 167L54 169L39 164L37 162L30 163Z M85 169L97 166L109 169L102 174L91 172L86 174L77 170Z M152 166L174 157L184 161L175 164L172 162L161 169Z"/>
    <path d="M29 164l4 2 6 -1 M68 170l4 2 M106 174l3 -1 M159 170l6 -4 M185 164l6 -6" stroke="#d38a53" strokeWidth="2.2" fill="none"/>
    <path fill="#f3aa30" d="M19 139L45 130Q102 128 193 135L201 143Q205 153 193 155Q179 158 170 155Q162 154 160 160Q157 167 149 166L138 175Q136 177 129 172L106 160L89 164L73 161Q57 170 45 157L33 152Q13 157 19 139Z"/>
    <path fill="#ffe076" stroke="none" d="M39 149Q60 156 83 155L97 157L70 158Q57 165 52 158Z M114 159L146 159L158 153L153 162L148 161L137 173L134 172L138 168Z M174 150L196 146L187 154L178 153Z"/>
    <path d="M61 149L45 157M139 174Q143 168 143 164 M176 154L168 153" fill="none" stroke="#9b5026" strokeWidth="1.9"/>
  </g>
}

function Salad(){
  return <g>
    <path fill="#a73e30" d="M22 130 Q39 109 175 109 Q208 121 195 143 Q165 158 110 156 C70 157 29 153 22 143Z"/>
    <path d="M25 136 Q69 150 109 147 Q159 148 196 135 L193 143 Q148 157 110 154 Q50 154 25 143Z" fill="#ea6947" stroke="none"/>
    <path d="M105 146L107 155 M44 146l13 2 M120 151L135 150 M171 145l9 -2" fill="none" stroke="#ffb27e" strokeWidth="2"/>
    <path d="M23 117 C6 120 3 129 17 130 Q17 143 35 138 Q39 147 49 141 Q53 150 68 146 Q76 154 89 146 Q100 153 115 146 Q122 158 139 146 Q152 150 159 142 Q175 148 181 139 Q197 142 199 134 C220 131 208 117 197 117 C195 110 176 106 169 109 L60 103Z" fill="#8fb940" stroke="#3a4626" strokeWidth="2.7"/>
    <path d="M15 124 Q17 129 27 126 Q25 136 44 132 Q50 141 61 135 Q65 143 78 139 Q84 142 93 136 Q101 143 119 139 Q132 147 144 137 L153 137 L169 131 L175 135 Q179 130 191 127 L200 128 L209 124 Q206 128 197 131 Q192 137 183 136 Q171 135 167 141 Q155 136 150 144 L138 143 Q125 153 117 143 Q100 149 92 142 Q77 153 71 142 Q50 147 52 139 Q41 142 36 136 Q15 143 19 128Z" fill="#bed872" stroke="none"/>
    <path d="M17 130L25 131L29 127M35 138L33 133M50 142Q56 138 58 142M74 143L79 140 M88 146L90 143L86 140M115 146L114 141M139 146L142 140L149 142M158 142L160 139L157 137M181 139L179 134M199 134L193 131" stroke="#536529" strokeWidth="1.94" fill="none"/>
    <path d="M18 123 Q17 115 35 112 Q31 107 43 104 Q45 96 59 100 Q73 91 92 96 Q104 92 114 96 Q139 89 146 99 Q160 94 169 102 Q185 100 185 110 Q206 110 202 121 Q193 133 161 134 Q137 148 64 138 Q43 138 39 132 Q22 133 18 123Z" fill="#6e923c" stroke="#4a5428" strokeWidth="2"/>
    <Pickle x={55} y={102} a={-11}/>
    <Pickle x={160} y={104} a={11}/>
    <path fill="#ce5032" d="M29 118 Q32 105 60 108 Q70 96 105 100 Q131 94 144 104 Q168 103 189 114 Q200 130 166 132 Q143 145 116 141 C75 142 29 135 29 118Z"/>
    <path d="M36 121 Q59 128 91 130 Q146 132 185 119 Q180 132 125 135 Q43 136 36 121" fill="#f38952" stroke="none"/>
    <path d="M32 119 Q41 98 102 99 Q153 97 184 112 Q196 128 155 133 Q113 143 69 134 Q33 132 32 119" fill="#a4412e" stroke="#772e25" strokeWidth="2.2"/>
  </g>
}

function Pennant(){
  return <g className="patty-pennant" strokeWidth="2.3">
    <path d="M147 91 L155 27" strokeWidth="4"/>
    <path d="M147 91 L155 27" strokeWidth="1.4" stroke="#f4cea1"/>
    <path fill="#c94a3c" d="M154 30Q163 24 170 30T194 30L183 40L193 48Q182 55 168 49Q160 46 152 50Z"/>
    <path d="M156 33 Q163 29 168 32 M175 35 Q180 38 187 35" stroke="#f18d6f" fill="none" strokeWidth="2"/>
    <path d="M160 38L166 43L175 35" stroke="#fff2bb" fill="none" strokeWidth="3.6"/>
    <circle r="3.3" cx="155" cy="26" fill="#ffc65a"/>
  </g>
}

function Clasp() {
  return <g className="patty-clasp" strokeWidth="2.35" transform="translate(167 181) rotate(-10)">
    <path d="M-7 -4V-11C-7 -22 7 -22 7 -11V-5" fill="none" strokeWidth="5.8"/>
    <path d="M-7 -4V-11C-7 -22 7 -22 7 -11V-5" stroke="#dac99d" strokeWidth="2.3" fill="none"/>
    <path d="M-10 -9Q-15 -9 -14 1L-13 9Q-13 14 -2 14Q13 14 13 10L14 -2Q15 -10 9 -9Z" fill="#cca467"/>
    <path d="M-11 -4L-10 8M-8 -6l15 -1" fill="none" stroke="#ffe4a2" strokeWidth="2"/>
    <path d="M-1 3Q-6 -2 0 -3Q6 -2 2 3L3 8H-3Z" fill="#533b2a" strokeWidth="1.1"/>
  </g>
}

export const Patty=memo(function Patty({level,open,locked,done}:PattyProps){
  const id=useId()
  return <svg className={'level-patty'+(open?' is-open':'')+(locked?' is-locked':'')} viewBox="0 0 220 215" aria-hidden="true" focusable="false"
    fill="none" strokeWidth="2.8" stroke="#4d322b" strokeLinecap="round" strokeLinejoin="round">
    <defs>
      <linearGradient id={id+'crown'} x1=".27" y1=".1" x2=".45" y2=".95">
        <stop stopColor="#f8c573"/><stop offset=".56" stopColor="#eda14a"/><stop offset="1" stopColor="#ce672e"/>
      </linearGradient>
      <linearGradient id={id+'heel'} x2="0" y2="1">
        <stop stopColor="#a95635"/><stop offset="1" stopColor="#da803a"/>
      </linearGradient>
    </defs>
    <g stroke="none">
      <path fill="#324345" opacity=".18" d="M4 184Q23 162 91 161L179 167L198 172Q211 181 208 192L202 195Q192 199 175 197Q147 209 109 205Q72 209 46 201Q12 200 4 184Z"/>
      <path fill="#403a30" opacity=".35" d="M22 177 Q66 152 178 171L191 178Q201 188 182 193Q158 200 130 199L92 201L74 199Q13 196 22 177"/>
    </g>
    <g className="patty-paint" transform={`rotate(${Math.sin(level*8)*1.7} 110 176)`}>
      <Bottom base={'url(#'+id+'heel)'}/>
      <Salad/>
      <text x="110" y="130" textAnchor="middle" className="patty-caption" fill="#fff6d6" stroke="#482728" strokeWidth="4.5" paintOrder="stroke fill">第 {level} 关</text>
      <Crown level={level} toast={'url(#'+id+'crown)'}/>
      {done&&<Pennant/>}
      {locked&&<Clasp/>}
    </g>
  </svg>
})
