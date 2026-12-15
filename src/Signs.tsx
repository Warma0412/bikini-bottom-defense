// Hand-drawn grain and uneven cuts keep these small navigation signs legible at any scale.
export function Sign({sea=false}:{sea?:boolean}){
  const edge=sea?'#124057':'#61301d'
  return <svg className="wood" viewBox="0 0 380 88" preserveAspectRatio="none" aria-hidden="true" strokeLinejoin="round" strokeLinecap="round">
    <path d="M6 9L83 6L85 10L88 6L333 4L376 40L370 49L375 52L333 83L266 80L262 75L260 80L8 84L4 61L14 54L5 53Z" stroke={edge} fill={sea?'#126878':'#9b512e'} strokeWidth="6"/>
    <path d="M7 9L83 6L85 10L88 6L333 4L374 40L331 74L96 75L10 78L7 62L27 52L7 53Z" fill={sea?'#2faeae':'#e69644'} stroke={edge} strokeWidth="3"/>
    <path d="M11 12L81 9L84 16L91 9L331 7L368 39L331 15L283 13L215 19L159 14L10 20Z" fill={sea?'#86e7c8':'#ffe28a'}/>
    <path d="M11 59L94 60L126 65L255 60L279 63L339 55L323 68L12 74Z" fill={sea?'#107784':'#b46133'} opacity=".75"/>
    <g fill="none" stroke={edge} strokeWidth="2" opacity=".56">
      <path d="M12 29Q35 22 46 28T96 34M61 17L154 21M8 47C66 48 55 30 81 37S162 40 183 40M23 67Q61 61 101 68M287 29Q322 22 351 37M265 55C302 57 312 35 328 38L353 43M185 67L267 66"/>
      <ellipse cx="324" cy="46" rx="12" ry="5"/><ellipse cx="322" cy="46" rx="4" ry="2"/>
    </g>
    {[25,306].map(x=><g key={x}><circle cx={x} cy="43" r="6.6" fill={edge}/><circle cx={x-1} cy="41" r="4.7" fill="#bac3ab"/><circle cx={x-2} cy="39" r="2" fill="white"/></g>)}
  </svg>
}
