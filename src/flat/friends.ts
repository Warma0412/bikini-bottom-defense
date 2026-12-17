import { bandage, fracture, rip, smoke, sweat, type Wear } from './wear'

// Native-size cels. Each pose is assembled at the feet, then animated about
// the actual shoulders, mouth, wrists and eyelids. Cache only fixed ink paths.
type Context = CanvasRenderingContext2D
const ink = '#302315', paper = '#fffef6', black = '#171519', lemon = '#fff34f'
const paths = new Map<string, Path2D>()
function brush(g: Context, wear: Wear) {
  function paint(shape: Path2D, fill: string, edge: string, width: number) {
    if (fill) { g.fillStyle = fill; g.fill(shape) }
    if (edge) { g.strokeStyle = edge; g.lineWidth = width; g.stroke(shape) }
  }
  function p(d: string, fill: string, edge = ink, width = 1.55) {
    let shape = paths.get(d)
    if (!shape) { shape = new Path2D(d); paths.set(d, shape) }
    paint(shape, fill, edge, width)
  }
  function l(d: string, edge = ink, width = 1.55) { p(d, '', edge, width) }
  function e(x: number, y: number, rx: number, ry: number, fill: string, edge = '', width = 1.5, angle = 0) {
    g.beginPath()
    g.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2)
    if (fill) { g.fillStyle = fill; g.fill() }
    if (edge) { g.lineWidth = width; g.strokeStyle = edge; g.stroke() }
  }
  function limb(d: string, fill: string, width: number, edge = ink) {
    l(d, edge, width + 2.9)
    l(d, fill, width)
  }
  function at(x: number, y: number, angle: number, draw: () => void) {
    g.save()
    g.translate(x, y)
    g.rotate(angle)
    draw()
    g.restore()
  }
  return { g, p, l, e, limb, at, wear }
}
type Brush = ReturnType<typeof brush>

function blink(t: number) {
  const moment = t % 4.35
  return Math.min(1, 0.04 + 11 * Math.abs(moment - 3.8))
}

function spongeFace(b: Brush, t: number, attack: number, fighting: boolean, hurt: number) {
  const { g, p, e, l, at, wear } = b
  const active = fighting || attack > 0.24
  for (const s of [-1, 1]) {
    at(14 + s * 15.65, -146, 0, () => {
      const open = blink(t)
      if (hurt > .36) {
        g.scale(s,1)
        l('M12 -9 L-11 0 L10 7 M13 12 L3 10', black, 3)
        return
      }
      g.scale(s, Math.max(0.3, open))
      if (open < 0.3) { l('M-14 1 Q0 -8 14 3', black, 3.7); return }
      if (wear && !active) {
        e(0, 0, 16, 16.9, paper, black, 1.47)
        const k = wear === 2 ? .67 : 1
        e(s*3, 2, 7*k, 8*k, '#68bbd6', '#2b4657', 1.1)
        e(s*3, 2, 4*k, 5*k, black)
        e(s*3-1, 0, 1.4, 1.4, paper)
        p('M-14 -9 Q-1 -27 15 -7 L16 -3 Q-4 -6 -14 -9Z',lemon,'#71581b',1.4)
        l('M-15 -12 Q-9 -10 12 -7',black,2.2)
        l('M-13 12 Q1 23 10 15','#ad7e31',1.55)
        return
      }
      if (active) {
        p('M-16 -6 L9 -15 Q18 -10 16 5 Q3 1 -16 8 Z', paper, '#4c4014')
      } else {
        l('M-8 -13 L-11 -20 M0 -16 L0 -22 M8 -13 L11 -20', black, 2.35)
        e(0, 0, 16, 16.9, paper, black, 1.47)
      }
      e(-2 + (s === -1 ? -1.5 : 0.6), active ? -0.9 : 0, 7.65, 7.83, '#68bbd6', '#2b4657', 1.07)
      e(-1 + (s === -1 ? -1.5 : 0.6), active ? -1 : 0, 4.7, 5.3, black)
      e(-3.2, -3.5, 1.63, 1.45, paper)
      if (active) {
        p('M-16 4 Q-2 -1 16 4 Q12 15 -15 10Z', lemon, '#765d1f', 1.22)
        l('M-16 -6 L10 -15', '#45341f', 2.24)
      }
    })
  }
  if (active) l('M12 -153 L13 -159 M17 -152 L18 -157', '#88701c', 1.25)
  e(-14, -132, 10.6, 8.8, '#fff66a')
  l('M-24 -130 Q-22 -141 -12 -140 Q-7 -140 -6 -136', '#bca21c', 1.4)
  for (const [x, y] of [[-19, -134], [-15, -137], [-12, -132]]) e(x, y, 1.32, 1.26, '#e07d2b')
  if (attack > 0.24 && !fighting) {
    p('M-16 -130 Q-2 -123 11 -127 Q23 -131 25 -127 Q25 -120 15 -117 Q11 -116 9 -112 Q3 -114 0 -119 Q-8 -121 -16 -130Z', '#e8cb40', '#9c8126', 1.24)
    e(16, -119, 7.7, 7.95, '#70baca', '#464836', 1.56)
    e(16, -119, 4, 4.8, '#21445b')
    e(13.9, -122.3, 1.5, 1.3, paper)
  } else if (wear || hurt > .36) {
    if (wear === 2 || hurt > .36) {
      p('M-8 -112 Q0 -133 28 -123 Q39 -119 37 -111 Q13 -118 -8 -112Z','#772a28',ink,1.8)
      p('M4 -122 L5 -115 L13 -116 L13 -125 M17 -125 L17 -116 L25 -115 L26 -123',paper,ink,1.36)
      l('M4 -108 Q12 -112 24 -108','#b98531',1.8)
    } else {
      p('M7 -120 L7 -111 L16 -112 L16 -121 M20 -121 L20 -112 L29 -112 L29 -121',paper,ink,1.4)
      l('M-7 -117 Q8 -124 36 -120 M-10 -115 L-6 -119',ink,2.1)
    }
  } else {
    p('M7 -121 L7 -111 Q10 -109 16 -111 L16 -121 M20 -121 L20 -111 Q25 -110 29 -112 L29 -123', paper, '#624623', 1.43)
    l('M-16 -131 C-5 -116 30 -115 43 -129 M-19 -129 Q-18 -133 -13 -132', '#472d15', 1.74)
    l('M6 -105 Q14 -101 21 -104 Q27 -101 32 -105', '#be9827', 1.45)
  }
  p('M17 -136 C26 -136 39 -148 44 -141 C50 -131 28 -128 19 -132', lemon, '#4d3815', 1.66)
}

function glove(b: Brush, x: number, y: number, side: number, action: number) {
  const { g, p, e, at, l } = b
  at(x, y, side * (action * 0.69 + 0.138), () => {
    g.scale(side, 1)
    p('M-14 10 L-14 20 Q-4 25 11 21 L13 11 Z', '#b52c30', '#592222')
    p('M-13 12 C-27 4 -21 -9 -14 -8 C-14 -27 15 -27 19 -11 C24 7 13 22 -13 12Z', '#ed4746', '#56202c', 1.8)
    l('M-14 -8 Q-6 -11 -5 2 M-15 14 Q-8 18 12 15', '#8e2534', 1.3)
    e(5, -14, 7, 3.3, '#ff9286', '', 1, 0.36)
  })
}

function snow(b: Brush, x: number, y: number, size: number, tilt: number) {
  const { g, at, l } = b
  at(x, y, tilt, () => {
    g.scale(size, size)
    for (let i = 0; i < 6; i++) {
      g.rotate(Math.PI / 3)
      l('M0 0 V-11 M-3 -9 L0 -6 L3 -9', '#f8feff', 2.6)
    }
  })
}

function chefHat(b: Brush) {
  b.p('M-28 -178 L-29 -196 C-46 -201 -38 -222 -22 -220 C-17 -235 9 -236 17 -224 C36 -230 48 -211 35 -201 L30 -179 Q6 -173 -28 -178Z', paper)
  b.p('M-26 -195 C-40 -202 -35 -215 -29 -216 Q-32 -203 -16 -202 L-15 -180 L-27 -180Z', '#cbdeea', '')
  b.l('M-21 -220 Q-26 -215 -20 -210 M16 -224 Q19 -221 17 -215 M-14 -205 L-12 -195 M24 -205 L21 -194', '#879da9', 1.7)
  b.p('M-29 -189 Q0 -185 34 -191 L32 -178 Q4 -173 -29 -177Z', '#ecefea')
  b.l('M-26 -182 Q2 -178 31 -184', '#ee5751', 3.1)
}

function costume(b: Brush, id: string, t: number, a: number) {
  const { g, p, e, l, at } = b
  if (id === 'spongebob_karate') {
    at(-55, -169, Math.sin(t * 5) * 0.082 + a * 0.34, () => {
      p('M3 -5 L-32 -19 L-26 -10 L-33 -6 L-8 1 L-30 17 L-19 18 L-17 24 L5 6Z', '#cf303a', '#552336')
    })
    p('M-59 -160 L-35 -185 Q6 -178 57 -184 L57 -168 Q6 -163 -35 -168 L-57 -149Z', '#ed4641', '#622336')
    l('M-34 -181 Q-1 -176 52 -180', '#ff8e71', 2.2)
    e(13, -174, 5, 5, '#fff4cf')
  } else if (id === 'spongebob_chef') {
    at(1, -177, -0.061 -.16*b.wear + Math.sin(t * 2) * 0.02, () => { g.translate(0, 177); chefHat(b) })
    p('M-25 -84 L39 -86 L41 -51 Q11 -46 -26 -49Z', '#fffcef')
    p('M-35 -82 Q-13 -77 12 -75 Q39 -81 51 -84 L49 -75 L20 -69 L28 -61 L19 -61 L11 -69 L4 -61 L-2 -64 L4 -69 L-34 -74Z', '#ea4b3a')
  } else if (id === 'spongebob_jelly') {
    p('M-57 -164 L-35 -179 Q10 -177 57 -180 L57 -172 L-36 -169 L-56 -154Z', '#d14482')
    for (const x of [-2, 30]) {
      e(x, -177, 15.3, 12.2, '#ef589c', '#6c3359', 1.7)
      e(x, -177, 10.5, 8.7, '#aeebf1', '#65719b', 1.2)
      e(x - 4, -180, 2.7, 4.8, paper, '', 1, 0.71)
    }
    if (b.wear===2) fracture(g,-2,-177,.45)
  } else if (id === 'spongebob_frost') {
    p('M-45 -177 C-42 -216 11 -230 42 -203 Q56 -195 57 -176Z', '#50b9e0', '#225679')
    if (b.wear<2) e(-6, -219, 12, 10.6, paper, '#355471')
    p('M-50 -179 Q8 -187 59 -181 L58 -167 Q14 -171 -43 -165Z', '#e6fbff', '#27495e')
    snow(b, 15, -199, 1.02, 0.18)
    p('M-46 -87 Q-6 -74 52 -88 L53 -74 Q9 -60 -42 -73 L-46 -70 L-62 -48 L-73 -58 L-54 -79Z', '#3bb3e0', '#335a74')
    l('M-39 -80 Q2 -69 47 -80 M-67 -62 L-59 -57', '#e5fdff', 3)
  }
}

function tool(b: Brush, id: string, t: number, a: number) {
  const { g, e, p, l, limb, at } = b
  const chef = id === 'spongebob_chef', frost = id === 'spongebob_frost'
  at(69 + a * 6, -69 - a * 11 + Math.sin(t * 3) * 1.6, chef ? a * -0.43 : a * 0.67, () => {
    if (chef) {
      limb('M-4 9 L10 -29', '#a35531', 5)
      p('M-10 -33 L23 -39 L36 -34 L11 -25 L5 -24Z', '#b9d5de')
      at(12 + a * 15, -36 - a * 32, a * 0.84, () => {
        e(0, 1, 18.8, 6.1, '#f2a93f', ink, 1)
        p('M-19 -5 Q-21 -1 -15 -1 Q-12 5 -5 0 Q-1 7 5 1 Q13 5 15 0 Q23 0 20 -7Z', '#8dcb40', '#4b7524', 1)
        e(0, -6, 20, 5.9, '#8c3823', '#4d2019', 1.2)
        p('M-19 -11 Q0 -15 19 -11 L11 -4 L1 -8 L-8 -4Z', '#ffcc30', '#a7631e', 0.9)
        p('M-19 -10 C-19 -28 19 -28 19 -10 Q3 -5 -19 -10Z', '#ffbf56', ink, 1.1)
        for (const x of [-9, -2, 6, 12]) e(x, -15 + x * x / 56, 1.2, 0.6, paper)
      })
    } else {
      limb('M-3 18 L9 -62', frost ? '#a2e3f7' : '#a6613a', 4.4)
      if (frost) {
        e(11, -68, 17.8, 18.3, '#51bde1', '#305779', 1.7)
        snow(b, 11, -68, 1.42, t * 0.66)
      } else {
        p('M7 -50 Q-5 -66 -5 -79 Q2 -102 31 -91 L35 -65 Q24 -42 7 -50Z', 'rgba(242,252,251,.54)', '#5b9085', 1.27)
        l('M1 -67 L25 -52 M0 -78 L33 -59 M6 -86 L34 -69 M17 -91 L35 -77 M2 -64 L23 -90 M9 -54 L31 -85 M17 -51 L33 -71', '#76a397', 1.02)
        e(13, -74, 23, 24.7, '', '#7e335a', 5.35, 0.18)
        e(13, -74, 23, 24.7, '', '#eb6395', 3.21, 0.18)
      }
    }
    e(0, 0, 8.4, 9.2, lemon, ink, 1.3)
    for (let i = 0; i < 3; i++) e(2, -4 + i * 4, 6.2, 2.8, lemon, '#654620', 0.9)
  })
  g.lineWidth = 1.5
}


function sponge(b: Brush, id: string, t: number, a: number, hurt: number) {
  const { g, p, e, l, at, limb } = b
  const karate = id === 'spongebob_karate'
  const equipped = !karate && id !== 'spongebob'
  const breath = Math.sin(t * 2.73)
  g.scale(0.984, 0.962)
  for (const x of [-14, 25]) {
    at(x, 0, 0, () => {
      limb('M0 -49 L-3 -12', lemon, 5.4)
      p('M-4 -28 L2 -28 L0 -11 L-6 -11Z', paper, '#533f28', 1.2)
      l('M-3 -24 L1 -24', '#d43835', 1.28)
      l('M-4 -21 L1 -21', '#478ec1', 1.21)
      p('M-8 -15 Q-2 -18 3 -12 C12 -5 12 -15 19 -10 C26 -3 18 2 8 -1 L0 -5 L-1 -3 L-9 -5 Q-12 -10 -8 -15Z', '#14141b', '#040407', 1.65)
      e(16, -8, 2.7, 1.45, paper, '', 1, 0.32)
      p('M-11 -54 L11 -56 L10 -43 Q1 -38 -11 -42Z', '#82522b', '#44230f')
    })
  }
  g.translate(-a * 2 + hurt * -5, breath * 1.4 + a * 3.2 + hurt * 1.9)
  g.rotate(0.034 * a - hurt * 0.064)
  if (equipped || karate) {
    const end = karate ? 61 + a * 19 : 69 + a * 6
    g.beginPath()
    g.moveTo(48, -100)
    g.quadraticCurveTo(53, -61, end, karate ? -80 - a * 17 : -69 - a * 11)
    for (const [color, width] of [[ink, 8.6], [lemon, 5.9]] as const) {
      g.strokeStyle = color; g.lineWidth = width; g.stroke()
    }
  }
  p('M42 -117 Q55 -122 61 -100 Q65 -87 46 -92Z', paper)
  p('M-44 -92 L51 -94 L50 -59 L-26 -54 L-43 -62Z', '#96572e', '#452610', 1.8)
  p('M-43 -80 L-27 -78 L-26 -55 L-44 -61Z', '#6e4029')
  p('M-47 -92 L50 -94 L51 -77 L-28 -73 L-45 -78Z', paper)
  p('M-47 -92 L-29 -88 L-28 -73 L-45 -77Z', '#d1e1dd')
  p('M-15 -89 L2 -78 L14 -88 L25 -79 L38 -91', paper, ink, 1.6)
  p('M9 -88 L20 -88 L17 -82 L21 -70 L15 -63 L8 -70 L12 -82Z', '#e42f2f')
  l('M-37 -72 L-32 -71 M-22 -68 L-11 -69 M-6 -69 L5 -70 M24 -71 L34 -72 M40 -72 L47 -73', black, 3.8)
  p('M-39 -181 Q-52 -174 -54 -171 C-69 -162 -54 -155 -58 -145 C-60 -139 -51 -136 -53 -128 C-56 -118 -46 -115 -49 -108 Q-52 -100 -43 -85 L-27 -84 L-25 -162Z', '#d4cf58', '#77621e', 1.77)
  p('M-37 -184 C-30 -188 -21 -178 -14 -182 C-9 -185 -4 -179 4 -182 C12 -185 16 -179 22 -181 Q30 -184 36 -181 Q43 -179 49 -182 Q61 -186 59 -174 C53 -164 62 -158 57 -150 C54 -143 59 -139 55 -132 Q52 -126 55 -121 C59 -116 51 -111 54 -104 Q56 -98 51 -93 Q53 -84 46 -85 Q40 -88 34 -85 Q28 -83 23 -85 Q18 -87 13 -85 Q5 -82 2 -84 Q-4 -86 -10 -84 Q-16 -82 -21 -84 Q-31 -81 -30 -92 Q-34 -99 -31 -104 C-27 -112 -38 -119 -34 -126 Q-31 -132 -36 -140 Q-39 -144 -36 -150 Q-33 -157 -40 -164 C-43 -170 -36 -172 -40 -178 Q-42 -182 -37 -184Z', lemon, '#95781a', 1.84)
  for (const [x, y, w, h] of [[-48,-157,5.3,8.6],[-47,-136,2.9,4.3],[-39,-116,3.4,5.6]]) {
    e(x, y, w, h, '#89852e', '', 1, 0.12)
  }
  for (const [x,y,w,h] of [[-26,-170,5.2,7.4],[-17,-159,2.6,3.9],[-28,-151,2.9,4.7],[-24,-119,2.3,3.4],[-20,-99,4.4,6.7],[47,-172,2.5,4.2],[44,-113,4.2,6.4],[37,-97,2.6,3.7]]) {
    e(x, y, w, h, '#c6ab28', '', 1, 0.061)
  }
  spongeFace(b, t, equipped ? 0 : a, karate, hurt)
  if (b.wear) bandage(g,-14,-108,.9,-.48)
  if (b.wear === 2) sweat(g,-45,-149,t,1.08)
  p('M54 -111 Q59 -108 61 -96 Q60 -91 52 -94', paper, ink, 1.33)
  if (karate) {
    glove(b, 59 + a * 20, -86 - a * 14, 1, a)
    limb('M-46 -94 Q-47 -60 -27 -75', lemon, 6)
    glove(b, -29 + a * 16, -84 + a * 8, -1, 1 - a)
  } else {
    for (const side of [-1, 1]) {
      if (side === 1 && equipped) continue
      at(side === 1 ? 53 : -46, -101, side * (breath * 0.047 + a * 0.089), () => {
        g.scale(-side, 1)
        p('M-3 7 L3 7 L3 23 C4 27 13 29 10 35 Q8 37 5 33 Q3 36 5 43 Q5 48 0 46 Q-6 49 -8 44 Q-14 43 -11 33 Q-10 27 -5 23Z', lemon)
        l('M-7 44 Q-9 39 -6 34 M0 46 Q-4 39 -1 35', '#533818', 1.34)
      })
    }
  }
  p('M-51 -94 Q-53 -104 -45 -116 Q-41 -121 -36 -117 Q-32 -112 -34 -94 Q-42 -90 -51 -94Z', paper)
  l('M-48 -96 L-45 -107', '#c7d4df', 1.63)
  if (id !== 'spongebob') costume(b, id, t, a)
  if (b.wear === 2) {
    if (karate) rip(g,30,-175,lemon,.84,.04)
    else if (id === 'spongebob_chef') rip(g,28,-60,'#90552c',.79)
    else rip(g,31,-71,lemon,.86)
  }
  if (equipped) tool(b, id, t, a)
}

function patrick(b: Brush, t: number, a: number, hurt: number, role:string) {
  const snow=role==='patrick_snow', band=role==='patrick_band'
  const { g, p, l, e, at, wear } = b
  const pink = '#fa9290', red = '#722f2a', berry = '#8f5044'
  g.scale(0.972, 0.95)
  g.translate(-5, 0)
  at(-5 * hurt, -2, -0.052 * hurt, () => {
    g.scale(1 + hurt * 0.028, 1 + 0.012 * Math.sin(t * 2.6) - 0.054 * hurt)
    p('M19 -131 C45 -117 70 -85 70 -66 Q69 -49 57 -54 L36 -76Z', pink, red, 1.84)
    p('M-54 -72 C-46 -99 -35 -105 -31 -118 C-28 -129 -24 -158 -15 -183 C-6 -206 12 -215 17 -193 Q21 -174 27 -148 C30 -121 42 -110 54 -87 C69 -59 49 -36 7 -26 Q-70 -7 -54 -72Z', pink, red, 1.92)
    p('M-53 -64 Q-3 -43 54 -64 Q63 -32 30 -17 C1 7 -61 -6 -53 -64Z', '#bbd43c', '#603a25', 1.74)
    l('M-53 -59 Q6 -38 54 -59', '#626b20', 1.39)
    p('M-30 -38 Q-21 -43 -16 -32 Q-17 -52 -5 -47 Q4 -42 -2 -29 Q10 -38 13 -23 L3 -13 Q-14 -11 -29 -19Z M27 -47 Q19 -59 42 -55 Q38 -43 49 -49 Q53 -40 42 -32 L27 -29 Q15 -35 27 -47Z', '#9463ae', '#7a4567', 1.32)
    p('M-7 -9 C-6 -22 4 -34 12 -33 C20 -32 35 -8 28 -4 Q21 1 -7 -9Z', pink, red, 1.67)
    p('M39 -32 Q58 -31 57 -13 Q53 -8 32 -14Z', pink, red, 1.57)
    if(snow){
      p('M-28 -169Q-12 -214 8 -214Q25 -212 27 -178L-18 -159Z','#219db1',red,1.9)
      p('M-30 -174Q-12 -184 25 -183L28 -172Q-4 -173 -27 -163Z','#f9ffff',red,1.75)
      if (wear<2) e(8,-216,10,10,paper,red,1.82)
      p('M-36 -112L-69 -123L-63 -107L-78 -100L-37 -97Z M-36 -105Q-20 -87 39 -100L46 -86 Q-9 -72 -44 -93Z','#299dbb',ink,1.85)
      l('M-24 -99L-29 -87 M-7 -94L-10 -82 M14 -94L14 -81 M30 -96L34 -84','#fffdde',4)
    }else if(band){
      p('M-38 -101 L3 -87 L36 -106 L59 -68 L51 -39 Q19 -23 -54 -45L-56 -73Z','#da2b21',red,2.2)
      p('M-28 -98L2 -87L32 -103 L16 -74L4 -85 L-13 -71Z','#ffcc40',red,1.7)
      l('M3 -85L3 -46 M-20 -67H28 M-19 -54H28','#ffdf55',3)
      p('M-20 -177 L-29 -206Q3 -220 33 -211L27 -180Z','#e02f29',ink,2)
      p('M-23 -187L28 -191L30 -181L-22 -177Z','#ffc32f',ink,1.7)
      p('M-7 -211Q-23 -232 1 -233Q24 -228 4 -213Z','#fffbd7',ink,1.7)
      e(3,-200,6.5,7.8,'#ffcc37',ink,1.24)
    }
    if(wear) rip(g,band?-19:-15,band?-60:-31,pink,1.11)
    at(-32, -113, -hurt * 0.871 - a * 0.33, () => {
      p('M0 -3 C-17 10 -32 39 -32 66 C-29 92 -12 88 -5 70 Q2 48 15 26', pink, red, 1.8)
      l('M13 30 Q16 27 18 23 M-25 43 L-23 41', berry, 1.25)
    })
    for (const [x,y] of [[-19,-145],[-9,-103],[16,-87],[43,-85],[-4,-68],[3,-187]]) e(x, y, 0.91, 1.7, '#b95152')
    l('M28 -68 Q32 -64 36 -69 M29 -64 Q35 -62 38 -67', berry, 1.48)
    at(9, -143, -0.092, () => {
      const open = blink(t + 0.9) * (1 - hurt * 0.923)
      if (open < 0.26) {
        l('M-20 -4 L-4 1 L-17 5 M18 -4 L4 1 L16 5', '#421e23', 2.36)
        return
      }
      g.scale(1, open)
      for (const side of [1, -1]) {
        e(side * 9.4, 0, side > 0 ? 9.4 : 11.1, 15.4, paper, '#321d1c', 1.56)
        e(side * 8.45 + 2.5, 0.4, wear===2?2.6:3.15, wear===2?3.1:5.21, black)
        if(wear) l(side===1?'M3 -9 L16 -4':'M-20 -5 L-3 -9',red,2.6)
      }
    })
    p('M-13 -166 L-8 -171 L-1 -172 L-4 -170 L-1 -170 L-8 -166 L-7 -168Z M16 -176 L23 -172 L21 -172 L24 -168 L18 -171 L19 -169 L15 -172Z', '#29151d', '#29151d', 0.96)
    if (wear === 2 || hurt > .3) {
      p('M-8 -111 Q6 -139 28 -113 Q32 -101 20 -107 Q4 -112 -6 -105Z','#61181f',red,2.1)
      p('M-2 -119 Q13 -128 25 -115 Q9 -118 -2 -114Z',paper,'')
      l('M-8 -124 L-1 -128 M21 -127 L26 -126',berry,1.6)
    } else if (wear) {
      l('M-6 -109 Q13 -126 27 -112 M-8 -113 Q-8 -109 -5 -106',red,2.4)
    } else {
      p('M-14 -126 Q2 -114 25 -119 Q18 -116 25 -104 Q-3 -96 -14 -126Z', '#61181f', '#461113', 1.95)
      p('M-5 -109 Q1 -114 7 -110 Q14 -112 20 -104 Q7 -100 -5 -109Z', '#f37070', '#461113', 1.15)
      l('M-15 -123 L-13 -127 M23 -104 L27 -104', red, 1.34)
    }
    if(wear===2) sweat(g,-21,-145,t,.85)
    if(wear===2) bandage(g,-20,-112,.84,-.85)
  })
  if(snow){
    at(59+18*a,-76-38*a,.23*a,()=>{
      e(0,0,32,31,'#c5ebff','#354365',1.85)
      e(-4,-5,28,25,'#fffef8')
      for(const [x,y] of [[3,7],[9,-18],[-21,-2],[-9,14],[14,12]])e(x,y,2.4,2.3,'#a8d6ec')
      p('M-26 24 Q-36 9 -25 10Q-9 29 9 28Q1 44 -26 24Z',pink,red,1.85)
    })
    for(const x of [1,23,47])e(x,x===23?-33:-21,18,18,'#f7feff','#4e6188',1.6)
    return
  }
  if(band){
    at(27,-45+3*Math.sin(t*6),-.09,()=>{
      p('M-47 -13L47 -13L45 23 Q0 41 -45 23Z','#2368a5',ink,2)
      l('M-45 -9L-29 23L-12 -4L0 27L17 -7L33 24L47 -11','#ffda54',3.7)
      e(0,-14,48,11,paper,ink,2.2)
      if (wear===2) rip(g,4,-14,'#473046',1.03,.05)
      l('M-43 22Q0 38 44 22','#feac33',5.1)
    })
    for(const side of [-1,1])at(10+side*60,-70,side*(.57+.32*Math.sin(t*5+side)+a*.86),()=>{
      g.scale(-side,1)
      b.limb('M-6 0L39 -31','#ffd479',5)
      e(39,-31,7,7,paper,ink,1.5)
      e(0,0,11,13,pink,red,1.6)
    })
    return
  }
  at(12 + hurt * 3, -4 - hurt * 8, hurt * -0.103, () => {
    p('M14 -39 L51 -46 L84 -37 L83 -9 L47 1 L14 -9Z', '#ae6b39', '#553018', 1.88)
    p('M14 -38 L47 -27 L47 1 L14 -9Z', '#8a512c', '#553018', 1.3)
    l('M18 -20 L38 -14 M21 -12 L44 -6 M51 -8 L75 -15 M69 -21 L81 -24', '#7e4728', 0.93)
    p('M13 -44 L54 -53 L85 -44 L84 -36 L47 -26 L12 -36Z', '#c88b4c', '#54301e', 1.78)
    p('M13 -44 L54 -53 L85 -44 L46 -34Z', '#e09d55', '#653716', 1.48)
    l('M47 -34 L47 -27 M28 -39 L67 -49', '#78441d', 1.06)
    p('M63 -31 L71 -33 L70 -26 Q67 -21 63 -24Z', '#edb15c', '#613318', 1.13)
    e(67, -28, 1.1, 1.7, '#613318')
    if(wear===2) l('M26 -39 L30 -31 L27 -28 L36 -20 L33 -15 L39 -7','#462421',3)
  })
}


function squid(b: Brush, conductor: boolean, t: number, a: number, hurt: number) {
  const { g, e, l, p, at, limb } = b
  const skin = '#b6ddcd', teal = '#253831', jacket = conductor ? '#294561' : '#b68929'
  const lift = Math.sin(t * 2.73) * 1.8 + 3 * hurt
  const play = conductor ? 0 : Math.min(1, a * 1.54)
  // Keep the card portrait framing, but move the hips closer to the feet.
  // The reed, wrists and cheeks share the same shortened body's transform.
  g.scale(1.24, 1.134)
  // Four staggered feet and the small violet suction cups under each toe.
  for (const s of [-1, 1]) at(0, 0, 0, () => {
    g.scale(s, 1)
    p('M4 -49 L9 -50 Q14 -34 18 -20 Q18 -15 23 -18 C32 -43 36 -5 29 -8 Q12 0 4 -11Z', '#9cc7bb', teal, 1.54)
    p('M0 -46 L7 -46 Q8 -32 10 -21 Q12 -14 25 -14 C32 -32 42 -18 42 -6 Q41 3 24 0 Q9 -2 0 -7Z', skin, teal, 1.75)
    p('M28 -1 Q26 -14 38 -18 Q43 -13 42 -5 Q39 1 28 -1Z', '#adb3cc', '#536474', 0.98)
    for (const [x,y] of [[37,-12],[32,-7],[38,-5]]) e(x, y, 1.55, 2.24, '#786895', '#635b81', 0.74)
    l('M20 -15 Q26 -14 29 -11', teal, 1.31)
  })
  g.translate(-hurt * 6, 40 + lift)
  g.rotate(a * 0.033 - hurt * 0.038)
  p('M-13 -109 C-23 -75 22 -76 17 -107Z M-4 -124 L-2 -183 L6 -183 L5 -126Z', skin, teal)
  p('M-14 -160 Q-1 -165 11 -162 Q23 -135 19 -130 L15 -128 L19 -105 Q5 -99 -17 -103 L-15 -128 L-23 -131Z', jacket, '#433118', 1.71)
  if (conductor) {
    p('M-9 -162 L12 -161 L4 -126Z', paper, teal)
    p('M0 -155 L-10 -161 L-10 -150 L1 -154 L11 -149 L11 -162Z', '#e63c44')
    l('M-14 -150 L-8 -146 L-13 -141 L2 -130 M15 -148 L10 -144 L14 -139 L6 -130', '#7c9eaf')
    e(1,-120,1.8,1.8,'#eac177')
  } else {
    p('M-12 -161 L-1 -150 L1 -157 L8 -151 L8 -160Z', '#c39026', '#61431e', 1.39)
  }
  if(b.wear) rip(g,0,-116,skin,.82)
  at(0, -208, -0.084 * play, () => {
    p('M-19 0 C-58 -12 -49 -60 -6 -61 C24 -63 48 -43 43 -19 Q40 -3 23 -3 Q22 4 27 9 Q39 16 34 24 C28 33 -9 27 -20 33 Q-33 33 -29 21 Q-27 16 -16 14Z', skin, teal, 2)
    l('M-19 -37 Q-3 -44 15 -40 M-14 -43 Q-1 -48 12 -46 M-20 -32 Q1 -37 21 -33', '#517366', 1.35)
    for (const [x,y] of [[-27,-46],[-17,-53],[-8,-51],[13,-52],[20,-48],[27,-36],[31,-30],[35,-22]]) e(x,y,1.56,1.14,'#699282')
    p('M-27 -49 L-23 -45 L-17 -44 L-19 -39 L-16 -35 L-22 -33 L-25 -28 L-29 -32 L-35 -32 L-36 -37 L-40 -40 L-35 -44 L-35 -48 L-30 -46Z', '#ae2642', '#622139', 1.27)
    l('M-31 -44 L-29 -39 L-35 -39 M-29 -39 L-27 -33 M-28 -39 L-21 -41', '#ffb3b9', 1.36)
    if (play > 0) {
      e(-15, 21, 12 + play * 5, 9 + play * 6, skin, teal, 1.48)
      e(26, 18, 9 + play * 3, 9 + play * 5, skin, teal, 1.45)
    }
    l(b.wear&&!play?'M-24 29 Q-1 13 28 24':'M-21 26 Q-3 18 28 22', '#36564c', b.wear?2.7:1.71)
    if (play > 0) e(14, 23, 5.7 * play, 6.1 * play, '#263334', teal, 1.4)
    const close = Math.max(play, hurt, b.wear===2?.66:0, 1 - blink(t + 1.53))
    l('M-11 -22 Q-1 -23 4 -29 M12 -30 Q17 -25 28 -25', teal, 1.26)
    for (const s of [1, -1]) at(11 + 10 * s, -11, 0, () => {
      e(0, 0, 10.4, 14.4, '#fff4c9', teal, 1.49)
      p('M1 -4 H6 V7 H1Z', '#7e3c2a', '#733922', 0.6)
      p('M-11 0 C-11 -19 8 -24 11 0 Q-1 -1 -11 0Z', '#92baa9', teal, 1.4)
      if (close > 0.04) {
        g.save()
        g.scale(1, close)
        p('M-10 0 Q-9 14 1 14 Q10 13 10 0 Q0 -1 -10 0Z', '#96bfaf', teal, 1.36)
        g.restore()
      }
      l('M-11 0 Q1 -1 11 0', teal, 1.55)
    })
    if(b.wear) bandage(g,-25,-18,.82)
    if(b.wear===2) sweat(g,35,-31,t,.96)
    at(13, 2, -play * 0.498, () => {
      p('M-1 -5 Q5 -4 13 5 C19 16 16 43 4 40 C-7 39 4 14 -2 3', '#b2d8c8', teal, 1.82)
      l('M8 36 Q14 32 13 23', '#89b4a3', 1.25)
    })
  })
  // The reed stays at the mouth. Wrist positions follow its exact rotation.
  const angle = 1.04 - play * 0.338 + Math.sin(t * 6.5) * 0.023
  const reedX = 18 + 15 * (1 - play), reedY = -184 + 63 * (1 - play)
  if (play > 0.02) at(reedX, reedY, angle, () => {
    g.scale(Math.min(1, 0.85 + play), Math.min(1, play * 5))
    p('M-3 -2 L18 -4 L66 -5 L66 5 L17 4 L-3 2Z', '#203547', '#12191c', 1.62)
    p('M62 -6 Q72 -6 80 -15 V15 Q71 6 62 6Z', '#16314b', '#15191d', 1.8)
    e(80, 0, 4.9, 15.6, '#2f597a', black, 1.61)
    e(81, 0, 2.41, 12.2, '#111a27')
    l('M19 -4 V4 M53 -5 V5 M63 -6 V6', '#d9d2ab', 2.1)
    for (let i = 0; i < 5; i++) e(24 + i * 6, 0, 1.6, 1.5, '#c8d9dd')
  })
  for (const s of [1, -1]) {
    const distance = s === 1 ? 25 : 46, movement = conductor ? 1 : play
    const x = conductor ? s * (33 + a * 12) : reedX + Math.cos(angle) * distance
    const y = conductor ? -137 + s * (-18 + a * 34) : reedY + Math.sin(angle) * distance
    const wristX = (1 - movement) * (17 * s + Math.sin(t * 3) * 1.6) + movement * x
    const wristY = (1 - movement) * -92 + movement * y
    g.beginPath()
    g.moveTo(15 * s, -139)
    g.quadraticCurveTo(15 * s, -107 + movement * 18, wristX, wristY)
    for (const [color, width] of [[teal,11.4], [skin,8.2]] as const) {
      g.strokeStyle = color
      g.lineWidth = width
      g.stroke()
    }
    at(wristX, wristY, s * -0.109 - movement * 0.814, () => {
      if (s === 1 && conductor) {
        at(0, 0, a * 0.94, () => {
          limb('M0 0 L55 -13', paper, 2.1, '#453449')
          l('M-6 1 L10 -2', '#864225', 5.2)
        })
      }
      p('M-4 -10 C-9 -4 -10 5 -1 13 C3 21 8 12 6 6 Q11 0 4 -10', skin, teal, 1.74)
      for (const [x,y] of [[1,1],[3,5],[1,9]]) e(x, y, 1.4, 1.9, '#8676a3')
    })
    at(s * 10, -157, s * -0.161, () => {
      p('M5 0 L8 23 Q0 25 -7 23 L-5 0', jacket, conductor ? teal : '#5d421c', 1.52)
    })
  }
}

function grill(b: Brush, t: number, a: number, hurt: number) {
  const { g, p, e, at, l } = b
  const steel = '#1d272d'
  g.translate(-2 * hurt, -3 * a)
  g.rotate(hurt * 0.036)
  for (const [x, y] of [[-58,-17],[-17,-2],[60,-13]]) {
    at(x,y,0, () => p('M-5 -16 L5 -15 V0 L0 2 L-5 -1Z','#36444d',steel))
  }
  p('M-66 -105 L-67 -139 L20 -149 L20 -119Z', '#43515a', steel, 2.3)
  l('M-62 -109 V-136 L18 -146', '#7d8e92', 2.2)
  p('M-66 -112 L-23 -92 L68 -106 L67 -25 L-22 -9 L-65 -29Z', '#516477', steel, 2.4)
  p('M-66 -111 L-23 -92 L-22 -9 L-65 -29Z', '#304354', steel, 1.94)
  l('M-18 -12 L-19 -92 L64 -103', '#7b888f', 1.42)
  if (b.wear) fracture(g,38,-55,b.wear===2?1.21:.8)
  if (b.wear===2) {
    p('M-54 -81 L-32 -66 L-35 -47 L-57 -51Z','#192532',steel,2)
    l('M-48 -65 L-32 -59 L-41 -41 L-26 -28','#ed6f48',3.2)
    smoke(g,-45,-118,t,1.5)
  }
  p('M-68 -118 L19 -128 L70 -113 L70 -104 L-23 -92 L-68 -109Z', '#38373a', steel, 1.83)
  p('M-68 -118 L19 -128 L70 -113 L-23 -100Z', '#534644', steel, 1.49)
  l('M-62 -117 L20 -126 M-48 -111 L38 -122 M-37 -107 L50 -118 M-26 -103 L60 -115', '#342d30', 1.57)
  for (let i = 0; i < 3; i++) {
    const x = i * 27.7 - 6, y = -78 - i * 3.4
    e(x, y, 6.7, 7.5, '#39454d', steel, 1.32)
    at(x, y, (i ? 0.14 : 0.71) + a * 0.38, () => p('M-2 -7 H1 V7 H-2Z', '#97a0a1', steel, 0.9))
  }
  for (const [i,[x, y]] of [[-26,-122],[12,-125],[29,-115],[-5,-111]].entries()) {
    const cycle = (t + 1.524 * i) % 6.48
    const flip = Math.min(1, cycle / 0.54)
    const rise = Math.sin(flip * Math.PI)
    at(x, y - 22 * rise - 5 * a, rise * 0.611, () => {
      g.scale(1, Math.max(0.34, Math.abs(Math.cos(flip * Math.PI))))
      e(0, 1, 15.5, 7.1, '#78381f', '#39271d', 1.45)
      e(0, -2, 15.2, 6.5, '#af5a36', '#52331f', 1.14)
      l('M-11 -3 L-5 -7 M-8 0 L1 -7 M-4 2 L6 -6 M2 3 L11 -5 M7 2 L13 -3', '#693421', 1.45)
    })
    const steam = (t * 0.51 + i * 0.23) % 1
    at(x, y - 8 - 24 * steam, 0, () => {
      g.globalAlpha *= 0.47 * Math.sin(steam * Math.PI)
      l('M0 0 C-8 -8 6 -11 0 -18', paper, 2.1)
    })
  }
}

export function drawFriend(g: Context, id: string, t: number, action: number, hurt: number, condition:Wear=0): boolean {
  const b = brush(g,condition)
  g.save()
  g.lineCap = 'round'
  g.lineJoin = 'round'
  switch (id) {
    case 'spongebob':
    case 'spongebob_chef':
    case 'spongebob_karate':
    case 'spongebob_jelly':
    case 'spongebob_frost':
      sponge(b, id, t, action, hurt)
      break
    case 'grill':
      grill(b, t, action, hurt)
      break
    case 'patrick_snow':
    case 'patrick_band':
    case 'patrick':
      patrick(b, t, action, hurt, id)
      break
    case 'squidward':
    case 'squidward_conductor':
      squid(b, id === 'squidward_conductor', t, action, hurt)
      break
    default:
      g.restore()
      return false
  }
  g.restore()
  return true
}
