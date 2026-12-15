// Six individually lettered, rounded glyphs with a common cut-out border.
const letters = [
  ['translate(40 29) rotate(-11 50 50)', 18, 'M15 12L12 87L40 78 M17 43L38 40 M60 10L57 75Q55 88 70 88L81 87Q92 86 92 66 M60 48Q78 40 90 27'],
  ['translate(151 15) rotate(-3 50 50)', 13, 'M12 17L87 15 M51 6Q48 32 17 39 M51 24L82 38 M7 51L94 49 M80 51V89Q80 94 67 92 M22 66L55 65L54 84L22 86Z'],
  ['translate(259 22) rotate(8 50 50)', 12, 'M23 6L7 29 M16 22L16 59 M41 10L85 9L86 27L41 28Z M34 42L95 40 M62 34L62 60 M56 44L33 59 M70 43L92 57 M19 74L83 71 M51 64L51 87 M6 92L94 89'],
  ['translate(28 136) rotate(-8 50 50) scale(1.04)', 14.5, 'M26 8Q18 26 4 40 M18 28L16 91 M43 12L87 10L87 36L42 38Z M35 57L95 55 M63 42L62 93 M58 58Q49 74 32 85 M69 59L91 82'],
  ['translate(150 131) rotate(2 50 50)', 18, 'M10 16Q51 11 86 13L85 53Q85 64 66 61 M36 16L33 83 M6 90L94 87'],
  ['translate(258 131) rotate(6 50 50) scale(1.045)', 14, 'M23 8L21 49 M25 26L40 24 M8 51L39 49L39 84L8 87Z M49 39L91 32 M60 6Q60 71 80 87Q89 95 93 73 M81 9L86 15 M86 51Q76 72 50 89'],
] as const

export default function TitleArt() {
  return <h1 className="title-art" aria-label="比奇堡保卫战">
    <svg viewBox="0 0 394 266" fill="none" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <defs>
        <linearGradient id="banana" x2="0" y2="1"><stop stopColor="#fff976"/><stop offset=".54" stopColor="#ffe638"/><stop offset="1" stopColor="#ffac16"/></linearGradient>
        <linearGradient id="pearl" x2="0" y2="1"><stop stopColor="#fffdee"/><stop offset=".54" stopColor="#fff"/><stop offset="1" stopColor="#8ff9ff"/></linearGradient>
        <linearGradient id="star" x2=".3" y2="1"><stop stopColor="#ffb532"/><stop offset=".9" stopColor="#ff5d28"/></linearGradient>
      </defs>
      {['#074e88','#fffdeb','#072f62','#07529b','#073568','side','shine','face'].map((layer,n)=>
        <g key={layer} transform={'translate(0 '+[10,6,7,3,0,3,-1,1][n]+')'}>
          {letters.map(([transform,width,path],i)=>{
            const front = ['url(#banana)','url(#pearl)'][+(i>=3)]
            const paint = n===7 ? front : n===6 ? '#ffffed' : n===5 ? (i>=3?'#22c1e6':'#fa7739') : layer
            return <path key={i} d={path} transform={transform} strokeWidth={width+[26,24,18,15,10,1,0,-.4][n]} stroke={paint}/>
          })}
        </g>)}
      <g transform="translate(38 33) rotate(-22)" stroke="#113b68" strokeWidth="4">
        <path fill="url(#star)" d="M-7 -9 Q0 -39 8 -10 Q38 -11 13 6 Q23 37 0 16 Q-27 33 -14 6 Q-38 -12 -7 -9Z"/>
        <path stroke="#ffef91" strokeWidth="3" d="M-5 -6L-1 -14M-13 -3L-16 -3"/>
      </g>
      <path stroke="#fff" strokeWidth="3" fill="#fff8a2" d="M365 106Q368 121 378 123Q367 126 365 138Q362 126 352 123Q363 121 365 106Z"/>
      <path fill="#fff" d="M116 1Q118 12 128 14Q118 16 116 26Q114 16 104 14Q114 12 116 1ZM13 116Q14 125 23 127Q15 129 13 139Q11 129 3 127Q11 125 13 116Z"/>
      <g fill="white" opacity=".75">
        <ellipse cx="68" cy="48" rx="4" ry="2.4" transform="rotate(-15 68 48)"/>
        <ellipse cx="230" cy="30" rx="5" ry="2"/><circle cx="220" cy="31" r="1.7"/>
      </g>
    </svg>
  </h1>
}
