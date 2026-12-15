// Original charts for the island band. One bar is eight eighth-notes.
// Each chord gives the bass root and four strings in re-entrant ukulele order.
const chords = {
  C6: [36, 67, 60, 64, 69], C7: [36, 67, 60, 64, 70], C: [36, 67, 60, 64, 72],
  Dm: [38, 69, 62, 65, 72], D7: [38, 69, 62, 66, 72],
  Em: [40, 67, 62, 64, 71], E7: [40, 68, 62, 64, 71],
  F: [41, 69, 60, 65, 72], Fm6: [41, 68, 62, 65, 72], F6: [41, 69, 62, 65, 72],
  Gm: [43, 67, 62, 65, 70], G7: [43, 67, 62, 65, 71], G9: [43, 69, 62, 65, 71],
  Am: [45, 67, 60, 64, 69], A7: [45, 67, 61, 64, 69],
  Bb: [34, 67, 62, 65, 70], Bbm: [34, 67, 61, 65, 70],
}

type Melody = [start: number, midi: number, length?: number, slideFrom?: number][]
type Bar = [chord: keyof typeof chords, notes: Melody]

// 贝壳小夜曲 · a sliding call with an unanswered beat for the wood mallets.
const pier: Bar[] = [
  ['C6', [[0, 76, 2, -3], [3, 79], [4, 81, 2], [6, 79]]],
  ['A7', [[0, 76, 3, 2], [5, 73], [6, 76], [7, 79]]],
  ['Dm', [[0, 77, 2, -2], [3, 74], [4, 69, 2], [7, 72]]],
  ['G9', [[0, 71, 3, 1], [6, 74], [7, 77]]],
  ['C6', [[0, 76, 3, -2], [3, 79], [4, 81], [5, 79], [7, 76]]],
  ['D7', [[0, 74, 2], [2, 78], [3, 81, 3, -2]]],
  ['Dm', [[1, 77], [2, 81], [3, 84, 2], [5, 81], [6, 77]]],
  ['G7', [[0, 79, 4, -3], [5, 77], [6, 74], [7, 71]]],
  ['C7', [[0, 72, 3, -1], [3, 76], [4, 79], [5, 82, 2, -2]]],
  ['F', [[0, 81, 3], [4, 77, 3, 2]]],
  ['Fm6', [[0, 80, 2, 1], [3, 77], [4, 74], [5, 72], [7, 68]]],
  ['C6', [[0, 67, 4], [5, 72], [6, 76], [7, 79]]],
  ['A7', [[0, 81, 2, -2], [3, 79], [4, 76], [6, 73]]],
  ['Dm', [[0, 74, 3, -1], [4, 77], [5, 76], [6, 74]]],
  ['G9', [[1, 71], [2, 74], [3, 79, 2], [6, 77], [7, 74]]],
  ['C', [[0, 72, 4, -2], [6, 67], [7, 72]]],
]

// 浪花快递 · a four-bar steel guitar hook, marimba reply and minor bridge.
const surf: Bar[] = [
  ['F6', [[0, 72], [1, 77, 2, -2], [4, 76], [5, 77], [6, 81]]],
  ['Dm', [[0, 81, 2], [3, 84], [4, 81], [5, 77, 2]]],
  ['Gm', [[1, 74], [2, 77], [3, 79, 2, -2], [5, 82], [7, 79]]],
  ['C7', [[0, 76, 3, 1], [4, 72], [6, 70], [7, 67]]],
  ['F6', [[0, 69], [1, 72, 2], [4, 69], [5, 72], [6, 77]]],
  ['A7', [[0, 76, 2], [3, 79], [4, 76], [5, 73, 2]]],
  ['Dm', [[0, 74], [1, 77], [2, 81], [4, 84, 2, -1], [6, 81]]],
  ['C7', [[0, 79, 2], [3, 76], [4, 72, 2], [6, 79], [7, 81]]],
  ['Bb', [[0, 82, 3, -1], [3, 77], [5, 74], [7, 77]]],
  ['Bbm', [[0, 80, 2, 2], [3, 77], [4, 73, 2], [7, 70]]],
  ['F', [[0, 69], [1, 72], [2, 77], [3, 81, 2], [6, 77]]],
  ['D7', [[1, 78, 2, -1], [4, 74, 2], [6, 72], [7, 69]]],
  ['Gm', [[0, 70], [1, 74, 2], [4, 77], [5, 79], [6, 82]]],
  ['C7', [[0, 84, 2], [3, 82], [4, 79], [5, 76, 2]]],
  ['F', [[0, 77, 4, -2], [5, 72], [6, 69], [7, 65]]],
  ['A7', [[1, 69], [2, 73], [3, 76, 2], [5, 79], [7, 81]]],
  ['Dm', [[0, 77, 3], [3, 74], [4, 69], [6, 72]]],
  ['G7', [[0, 71], [2, 74], [3, 77, 3, -1]]],
  ['C6', [[1, 76], [3, 79], [4, 84, 2], [6, 81], [7, 79]]],
  ['C7', [[0, 82, 3, -3], [4, 79], [6, 76], [7, 72]]],
  ['Bb', [[0, 74, 2], [3, 77], [4, 82], [5, 81], [6, 79]]],
  ['C7', [[0, 76, 2], [3, 79], [4, 84, 3, -2]]],
  ['F6', [[0, 81], [1, 79], [2, 77, 3, -1], [6, 72]]],
  ['C7', [[0, 70], [1, 67], [2, 64, 2], [5, 67], [6, 70], [7, 72]]],
]

// 急流大游行 · minor-key chase with a high, descending turnaround.
const rush: Bar[] = [
  ['Am', [[0, 81, 2, -5], [2, 76], [3, 72], [5, 76], [6, 81]]],
  ['E7', [[0, 80, 2], [2, 76], [3, 71], [5, 74], [6, 80]]],
  ['Am', [[0, 81], [1, 84], [3, 81], [4, 76], [5, 72], [6, 69]]],
  ['A7', [[0, 73, 2, -1], [3, 76], [4, 79, 2], [6, 76], [7, 73]]],
  ['Dm', [[0, 74], [1, 77], [2, 81], [3, 84, 2], [6, 81]]],
  ['G7', [[0, 83], [1, 79], [2, 77], [4, 74], [5, 77], [6, 79]]],
  ['C6', [[0, 84, 3, -2], [3, 79], [4, 76], [6, 72]]],
  ['E7', [[0, 71, 2], [2, 68], [4, 71], [5, 74], [6, 76], [7, 80]]],
  ['Am', [[0, 81], [2, 76], [3, 81], [4, 84, 2, -1], [6, 81]]],
  ['F', [[0, 77, 3], [3, 76], [4, 77], [5, 81], [7, 77]]],
  ['D7', [[0, 78], [2, 81], [3, 78], [4, 74], [6, 72]]],
  ['E7', [[0, 71, 3, -2], [4, 68], [6, 71], [7, 76]]],
  ['Dm', [[0, 77], [1, 74], [2, 77], [3, 81, 2], [6, 77]]],
  ['Am', [[0, 76, 2], [2, 72], [3, 76], [4, 81], [5, 84], [7, 81]]],
  ['E7', [[0, 80, 2, 1], [2, 76], [4, 74], [5, 71], [6, 68]]],
  ['Am', [[0, 69, 3], [4, 72], [5, 76], [6, 81], [7, 84]]],
]

const charts = { menu: pier, battle: surf, final: rush }
export type Track = keyof typeof charts
export type Voice = 'steel' | 'marimba' | 'uke' | 'bass' | 'shaker' | 'kick' | 'rim' | 'conga'
export const bpm = { menu: 104, battle: 120, final: 140 }

export type PlayNote = (voice: Voice, start: number, pitch: number, volume: number, hold: number, slide: number) => void

// All times in this callback are seconds relative to the beginning of the bar.
export function performBar(track: Track, index: number, play: PlayNote) {
  const bars = charts[track]
  const [name, melody] = bars[index % bars.length]
  const [root, ...strings] = chords[name]
  const next = chords[bars[(index + 1) % bars.length][0]][0]
  const eighth = 30 / bpm[track]
  const soft = track === 'menu', fast = track === 'final'
  const swing = soft ? .13 : fast ? .035 : .07
  function note(voice: Voice, at: number, pitch: number, gain: number, length = 1, bend = 0, offset = 0) {
    play(voice, (at + (at % 2 === 1 ? swing : 0)) * eighth + offset, pitch, gain, length * eighth, bend)
  }

  // Swap the lead with the mallets during each response. Add a second
  // steel string underneath the long notes, tuned to a chord tone.
  const answer = index % 8 >= 4 && index % 8 < 6
  const mallets = Math.floor(index / bars.length) % 2 === 0 ? answer : !answer
  for (const [at, pitch, length = 1, bend = 0] of melody) {
    const accent = at % 2 === 0 ? 1 : .88
    if (mallets) note('marimba', at, pitch, .15 * accent, length + .4)
    else {
      note('steel', at, pitch, .127 * accent, length - .06, bend, .009)
      if (length >= 2) {
        const harmony = Math.max(...strings.map(n => n + 12 * Math.floor((pitch - 3 - n) / 12)))
        note('steel', at, harmony, .054, length - .1, bend, .016)
      }
    }
  }
  if (index % 2 === 1) {
    note(mallets ? 'steel' : 'marimba', 0, strings[2] + 12, .056, 1.6, -1)
    note('marimba', 1, strings[0] + 12, .043, 1.6)
  }

  // A downstroke takes 26 ms across four strings. Alternate clipped
  // backbeats with ringing upstrokes, letting open strings overlap.
  const strums = soft ? [0, 2, 3, 5, 6] : fast ? [0, 1, 3, 4, 5, 7] : [0, 1, 3, 5, 7]
  for (const at of strums) {
    const up = at % 2 === 1, muted = soft ? at === 2 || at === 6 : !up
    const level = muted ? .055 : at === 3 || at === 7 ? .038 : .049
    strings.forEach((pitch, i) => {
      note('uke', at, pitch + (i - 1.5) * .025, level, muted ? .36 : 1.57, 0, up ? (3 - i) * .007 : i * .009)
    })
  }

  const fifth = root + (root > 39 ? -5 : 7)
  note('bass', 0, root, .15, soft ? 2.6 : 2.1)
  if (!soft) note('bass', 3, root + 12, .083, .7)
  note('bass', 4, fifth, .119, soft ? 1.95 : 1.5)
  if (fast || index % 2 === 1) note('bass', 6, root, .116, .85)
  if (index % 2 === 1) note('bass', 7, next - 1, .088, .78)

  note('kick', 0, 0, soft ? .066 : .115)
  note('kick', 4, 0, soft ? .048 : .085)
  if (fast) note('kick', 3, 0, .07)
  for (let i = 0; i < 8; i++) {
    note('shaker', i, (index + i) % 3, (i % 2 ? .04 : .021) * (soft ? .7 : 1), 1, 0, .013)
  }
  note('rim', 2, 0, .071)
  note('rim', 6, -1, .081)
  if (!soft || index % 2) {
    note('conga', 3, 2, .085)
    note('conga', 7, -2, .09)
  }
  if (index % 4 === 3) {
    note('conga', 5, 5, .073)
    note('conga', 6.5, 2, .053)
    note('conga', 7.5, -3, .056)
  }
}
