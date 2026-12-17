import { memo, useLayoutEffect, useRef } from 'react'

// A wave crosses the cut, leaving a handful of drifting soap bubbles.
// No timer controls gameplay or input. CSS handles motion independently of the simulation clock.
export const SeaChange=memo(function SeaChange({scene}:{scene:string}){
  const ref=useRef<HTMLDivElement>(null)
  const last=useRef(scene)
  useLayoutEffect(()=>{
    const sheet=ref.current
    if(last.current===scene || !sheet)return
    last.current=scene
    sheet.classList.remove('sweep')
    if(scene==='board' || matchMedia('(prefers-reduced-motion: reduce)').matches)return
    void sheet.offsetWidth
    sheet.classList.add('sweep')
  },[scene])
  return <div className="sea-change" aria-hidden="true" ref={ref} onAnimationEnd={e=>{
      if(e.target===e.currentTarget)e.currentTarget.classList.remove('sweep')
    }}>
    <svg className="swell" viewBox="0 0 1400 980" preserveAspectRatio="none">
      <defs>
        <linearGradient id="surf-dye" x1=".4" y1=".1" x2=".7" y2="1">
          <stop stopColor="#267686"/><stop offset=".68" stopColor="#58aeb0"/><stop offset="1" stopColor="#b3dfcf"/>
        </linearGradient>
        <g id="swell-bloom" stroke="#d2e6b9" strokeWidth="4" fill="none" opacity=".35">
          <path d="M-6 -20C-57 -124 17 -136 12 -17C83 -92 155 -35 22 1C115 54 42 130 6 22C-62 121 -101 67 -16 7C-149 7 -115 -65 -6 -20Z"/>
          <ellipse rx="9" ry="11"/>
        </g>
      </defs>
      <path fill="url(#surf-dye)" d="M0 0H1400V840C1120 1019 947 777 691 864S335 995 0 863Z"/>
      <use href="#swell-bloom" transform="translate(390 427) rotate(-18) scale(2)"/>
      <use href="#swell-bloom" transform="translate(1062 669) rotate(22) scale(1.2)"/>
      <use href="#swell-bloom" transform="translate(757 163) rotate(35) scale(.7)"/>
      <path fill="#dcf4de" opacity=".68" d="M0 805C243 902 416 822 602 830S1027 931 1400 784V840C1120 1019 947 777 691 864S335 995 0 863Z"/>
      <path fill="none" stroke="#f1fae1" strokeWidth="10" d="M0 863C335 995 435 951 691 864S1120 1019 1400 840"/>
    </svg>
    {[6,22,31,43,58,67,78,93,16,51,83,37,64].map((x,i)=>
      <svg key={x} viewBox="0 0 94 94" className="foam" style={{left:(x-4)+'%',width:(4+i*7%13)+'vmin',animationDelay:(i*29%132)+'ms'}}>
        <path d="M49 5C76 5 90 27 89 49Q86 90 47 90C21 91 3 70 5 43Q9 6 49 5Z" fill="#def6f323" stroke="#f4fdea" strokeWidth="2.1"/>
        <path d="M13 44Q15 22 34 15M65 79Q74 75 78 66" stroke="#fffdf3" strokeWidth="6" strokeLinecap="round" fill="none"/>
        <path d="M10 59Q25 91 53 84M77 21Q90 39 82 57" stroke="#f7c6c5" strokeWidth="4" opacity=".78" fill="none"/>
      </svg>)}
  </div>
})
