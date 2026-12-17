// Outlines are drawn as individual silhouettes so the width of every brush
// stroke can change. Counters in 奇, 堡, 保 and 战 stay open at phone sizes.
const letters=[
  ['translate(61 39) rotate(-11 50 50) scale(.87)',`
    M12 7L30 6L29 36L46 31L47 47L29 51L28 70L47 62L49 78L18 94L8 85L11 71Z
    M54 4L72 5L68 34Q80 27 88 15L99 32Q84 48 68 52L67 71Q66 80 76 77L80 76Q84 74 85 56L100 60C99 82 95 92 78 94Q49 98 50 78Z`],
  ['translate(157 16) rotate(-2 50 50) scale(.94)',`
    M9 11L44 9L44 0L61 1L59 9L92 7L91 21L65 21Q75 27 94 30L89 41L82 40L66 36L51 27Q39 39 14 42L8 32Q25 30 35 22L9 25Z
    M3 45L98 41L97 55L88 56L90 86Q91 101 64 96L61 84L71 83L72 56L4 59Z
    M13 63L61 60L60 88L15 92Z M29 71L30 80L46 78L47 70Z`],
  ['translate(266 22) rotate(9 50 50) scale(.98 .93)',`
    M20 1L32 6L24 19L25 60L12 62L12 33L6 38L0 28Z
    M34 5L90 3L92 29L69 31L69 35L98 33L97 44L81 45L99 53L92 64Q80 61 69 50L69 62L55 63L55 52Q47 61 33 65L26 56L43 46L29 46L29 36L55 36L55 31L35 32Z
    M49 14L49 22L76 21L76 12Z
    M11 68L43 67L43 62L60 61L60 67L91 65L92 76L61 77L61 84L99 83L99 95L1 98L1 86L42 85L43 78L12 80Z`],
  ['translate(22 146) rotate(-8 50 50) scale(1.12 1.08)',`
    M22 0L37 6L26 25L27 95L10 97L12 44L4 50L-1 35Z
    M38 7L90 3L92 40L74 41L74 48L98 47L98 61L80 62Q89 73 103 79L93 93Q79 84 73 72L74 99L57 98L60 73Q50 88 35 94L28 81Q42 75 49 63L30 65L31 51L58 49L58 42L37 43Z
    M53 19L53 30L77 29L76 17Z`],
  ['translate(157 130) rotate(1 50 50) scale(1.12 1.14)',`
    M8 10Q44 6 94 8L92 53C91 67 79 70 58 64L56 49L71 50L73 25L47 25L45 76L100 74L98 92Q49 90 2 96L2 77L27 76L27 27L8 29Z`],
  ['translate(284 133) rotate(7 50 50) scale(1.14 1.1)',`
    M15 7L30 6L29 18L42 17L43 31L29 32L29 42L45 41L44 89L16 91L16 99L1 99L2 43L16 42Z M16 57L16 76L30 74L30 56Z
    M41 32L55 29L52 1L69 1L69 27L96 20L98 35L71 41L75 57L85 40L98 47Q89 65 80 72L87 81L91 67L102 73Q99 98 90 99Q78 100 68 84L51 98L44 85L62 69Q58 58 56 45L46 47Z
    M73 9L84 0L96 12L85 21Z`],
] as const

const star='M-9 -9Q-4 -45 4 -12Q5 -10 7 -9Q40 -14 13 5Q30 36 0 15Q-30 35 -15 6Q-43 -11 -9 -9Z'

export default function TitleArt() {
  return <h1 className="title-art" aria-label="比奇堡保卫战">
    <svg viewBox="0 0 414 256" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <defs>
        <filter id="gouache" x="-.1" y="-.1" width="1.2" height="1.2" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="3" result="tooth" seed="71"/>
          <feDisplacementMap in="SourceGraphic" in2="tooth" scale="1.8" xChannelSelector="R" yChannelSelector="G" result="rough"/>
          <feColorMatrix in="tooth" type="saturate" values="0"/>
          <feComponentTransfer><feFuncA type="linear" slope=".21"/></feComponentTransfer>
          <feComposite in2="rough" operator="in"/>
          <feBlend in2="rough" mode="multiply"/>
        </filter>
      </defs>
      <g filter="url(#gouache)" fillRule="evenodd">
        {letters.map(([pose,d],i)=><g key={pose} transform={pose} stroke="#213f43">
          <path d={d} transform="translate(1.5 6)" fill={i<3?'#ba6942':'#458882'} strokeWidth="4.5"/>
          <path d={d} fill={i<3?'#ffda63':'#fff5cf'} strokeWidth="3.3"/>
        </g>)}
        <path d="M70 60l1 8 M193 29L173 30 M223 28h11 M306 28L345 33" fill="none" stroke="#fff9ce" strokeWidth="2.4"/>
        <g transform="translate(34 76) rotate(-25) scale(.95)" stroke="#56382f">
          <path fill="#e4764c" strokeWidth="2.7" d={star}/>
          <path d={star} transform="scale(.62)" fill="#f5ad65" stroke="none"/>
          <path d="M-5 -5L-2 -14M-15 -4L-11 -4" stroke="#ffe1a0" strokeWidth="2.4"/>
          <circle cx="2" cy="-4" r="1.5" fill="#ffe4b1"/><circle cx="-5" cy="4" r="1.8" fill="#ffe4b1"/>
        </g>
      </g>
    </svg>
  </h1>
}
