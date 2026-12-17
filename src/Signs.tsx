// A painted off-cut from the boat, tied at both ends.
export function Sign() {
  return <svg viewBox="0 0 540 122" aria-hidden="true" stroke="#493f33" strokeWidth="2.5" strokeLinejoin="round">
    <path d="M14 21L511 17L525 22L523 61L519 66L525 72L525 110L511 114L27 115L13 107Z" fill="#5d5442"/>
    <path d="M9 17L170 11L182 14L186 10L370 11L514 15L514 49L511 54L516 59L515 104L342 100L160 106L58 103L55 98L48 104L12 101L15 87L11 83Z" fill="#437168"/>
    <path d="M15 22L167 17L185 20L193 15L366 16L504 20M20 96L47 97M286 95L460 96" stroke="#afbe99" strokeWidth="3" fill="none"/>
    <path d="M54 37L124 33M78 84L96 84M402 74L471 79M407 37L497 42" stroke="#34594f" fill="none"/>
    {[40,484].map(x=><g key={x} transform={'translate('+x+' 0)'}>
      <path d="M-10 110L-14 17Q-10 2 -2 12L7 106Q0 116 -10 110Z" fill="#dbb27c"/>
      <path d="M11 110L17 13Q9 3 4 12L0 108Q6 115 11 110Z" fill="#e7bd80"/>
      <path d="M-12 26L-3 21M-11 50L0 43M-10 71L1 65M-8 91L4 85M4 91L12 83M6 68L15 60M6 48L15 40M7 27L16 20" stroke="#7c6244" strokeWidth="2" fill="none"/>
    </g>)}
  </svg>
}
