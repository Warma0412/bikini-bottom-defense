import { memo, useId } from 'react'

// The board and the ticket are painted separately so their edges never quite line up.
export const OrderPad = memo(function OrderPad({clip}:{clip:boolean}){
  const uid = useId().replace(/:/g,'')
  return <div className="order-pad" aria-hidden="true">
    <svg className="order-paper" viewBox="0 0 500 550" preserveAspectRatio="none" strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id={uid+'rim'} x2=".45" y2="1">
          <stop stopColor="#82aba4"/><stop offset=".37" stopColor="#477977"/><stop offset="1" stopColor="#527874"/>
        </linearGradient>
        <radialGradient id={uid+'fibre'} r=".76">
          <stop stopColor="#fff9de"/><stop offset=".68" stopColor="#f9efcf"/><stop offset="1" stopColor="#ead3a6"/>
        </radialGradient>
        <filter id={uid+'rag'} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".42 .28" numOctaves="3" seed="8" result="speck"/>
          <feColorMatrix in="speck" type="saturate" values="0" result="grain"/>
          <feComposite in="grain" in2="SourceGraphic" operator="in"/>
        </filter>
      </defs>
      <path d="M11 31Q8 12 27 12L178 8L357 10L477 7Q491 7 492 24L490 234L496 523Q497 540 482 540L159 545L18 542Q5 540 5 524L9 231Z" fill="#39524c" stroke="#333d38" strokeWidth="3"/>
      <path d="M8 24Q8 10 22 9L312 6L475 7Q489 6 489 25L487 165L491 405L490 517Q491 532 478 534L291 532L24 537Q6 538 6 520L10 318L6 159Z" fill={'url(#'+uid+'rim)'} stroke="#2e413f" strokeWidth="2.6"/>
      <path d="M11 76L13 26Q13 14 28 14L113 12M163 11L219 12M352 10L473 11Q485 12 484 33M11 429L12 491" stroke="#bbd5b5" fill="none" strokeWidth="2.6"/>
      <path d="M14 527L72 526M290 527L462 527M485 512L482 361" stroke="#35494b" fill="none" strokeWidth="2"/>
      <path d="M22 28Q272 15 479 24L481 465L474 521L226 523L18 521L23 396L20 265Z" fill="#393526" opacity=".41"/>
      <path d="M20 19L471 23L476 211L472 516L266 512L26 520L20 263Z" fill="#e3c694" stroke="#665138" strokeWidth="1.7"/>
      <path d="M25 25Q156 27 273 22L472 18L474 208L472 479L440 507L371 510L364 507L36 513L26 510L28 326L25 259L28 243Z" fill={'url(#'+uid+'fibre)'} stroke="#70553c" strokeWidth="1.8"/>
      <path d="M30 29L123 30M359 25L467 22L468 104M36 407L35 489" fill="none" stroke="#fffce5" strokeWidth="3"/>
      <path d="M437 508Q450 499 443 480Q460 485 472 478Q462 498 437 508Z" fill="#f4dfb6" stroke="#83694b" strokeWidth="1.6"/>
      <path d="M443 482L440 503L425 505" fill="#ac835e" opacity=".37"/>
      <rect x="7" y="10" width="482" height="520" opacity=".12" filter={'url(#'+uid+'rag)'}/>
      <path d="M16 112l5 -12M13 98l5 -8M481 416l4 2M481 296l-1 45M351 522l8 2M53 19l11 -3" stroke="#c4cfa9" strokeWidth="2" opacity=".65"/>
      {clip&&<>
        <path d="M47 151Q255 147 452 151M48 155L299 153L451 154M48 439Q237 444 451 438M49 444L139 445L451 442" stroke="#b44f38" strokeWidth="1.4" fill="none" opacity=".75"/>
        {[226,297,368].map((y,i)=><path key={y} d={'M51 '+y+'q196 '+(i%2?-3:3)+' 397 -2'} stroke="#688d88" strokeWidth="1.18" strokeDasharray="2 4" fill="none" opacity=".61"/>)}
        <path d="M58 166L61 426" fill="none" stroke="#bd735b" strokeWidth="1.3" opacity=".45"/>
        <path d="M68 166L69 425" fill="none" stroke="#bd735b" strokeWidth=".86" opacity=".5"/>
      </>}
    </svg>
    {clip && <svg className="order-clip" viewBox="0 0 222 85" stroke="#344241" strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round">
      <path fill="#674624" opacity=".27" stroke="none" d="M11 49Q112 47 216 54L217 80Q110 85 16 79Z"/>
      <path fill="#688387" d="M13 63L17 36Q17 25 28 25L75 25C83 -5 136 -4 146 23L192 22Q207 22 207 35L211 62Z"/>
      <path fill="#b8c4ac" d="M16 59L23 31L82 30C91 0 130 -1 140 29L199 28L207 54Z"/>
      <circle cx="111" cy="19" r="7" fill="#3f554f"/>
      <path fill="#8fa5a4" d="M8 50Q114 46 210 48L213 67L11 70Z"/>
      <path d="M12 53Q86 49 208 51L209 59L13 62Z" fill="#d7d9bc" stroke="none"/>
      <path d="M18 54L83 52M107 52L136 52M34 31L80 31M86 29Q87 16 100 12" stroke="#fff9d5" fill="none" strokeWidth="3"/>
      <path d="M9 64Q96 62 214 61L215 70L9 73Z" fill="#4a6569"/>
      <path d="M28 67L80 66M145 65L204 64" stroke="#95aba0" strokeWidth="2"/>
      {[34,186].map(x=><g key={x}><circle cx={x} cy="40" r="4" fill="#617477"/><path d={'M'+(x-2)+' 41l4 -3'} stroke="#fff9db" strokeWidth="1.2"/></g>)}
    </svg>}
  </div>
})

export function Paddle({back=false}:{back?:boolean}){
  return <svg className={'ink-paddle'+(back?' reverse':'')} viewBox="0 0 122 76" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 31Q7 26 25 27L64 27L63 10Q61 3 67 4L117 34Q122 37 116 41L66 72Q60 74 61 68L62 52L15 54Q5 55 5 47Z" fill="#814933" stroke="#41352e" strokeWidth="3"/>
    <path d="M5 29L66 26L65 5L116 35L64 66L65 47L7 50Z" fill="#db7246" stroke="#48352d" strokeWidth="2.5"/>
    <path d="M9 32L64 29L69 27L68 12L90 24" fill="none" stroke="#ffe2ac" strokeWidth="3"/>
    <path d="M16 44L42 43M56 36L87 35M72 55L92 42" stroke="#af512d" strokeWidth="1.6"/>
  </svg>
}

export function TurnSpatula(){
  return <svg viewBox="0 0 136 64" aria-hidden="true" className="turn-spatula" fill="none" stroke="#403734" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path fill="#cbd3c9" d="M36 28L78 27Q88 19 93 9L125 8L128 52L90 55L74 36L36 36Z"/>
    <path d="M71 30L83 28L95 12L121 11" stroke="#fff9dd" strokeWidth="3"/>
    <path d="M80 40L91 51L125 49L125 41L91 44Z" fill="#7d9898" stroke="none"/>
    <path d="M97 19L116 18M93 29L116 28M96 39L117 37" strokeWidth="4"/>
    <path d="M6 24Q22 20 57 23L56 40Q20 45 6 41Q1 34 6 24Z" fill="#bf583f"/>
    <path d="M8 26L48 25" stroke="#ecac70" strokeWidth="2.3"/>
    <circle cx="15" cy="33" r="3.1" fill="#f4e5bd"/>
  </svg>
}
