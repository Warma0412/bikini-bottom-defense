import { bpm, performBar } from './islandScore'
import type { Track, Voice } from './islandScore'

// Cache one original, pitched sample per instrument. Each partial has
// its own decay, so even a short stroke loses brightness as it rings.
function makeSample(ctx: BaseAudioContext, voice: Voice) {
  const rate = 24000
  const seconds = { steel: 2.4, uke: 1.25, bass: 1.75, marimba: 1.5, kick: .3, shaker: .115, rim: .13, conga: .38 }[voice]
  const buffer = ctx.createBuffer(1, Math.ceil(rate * seconds), rate)
  const pcm = buffer.getChannelData(0)
  function mode(hz: number, level: number, decay: number) {
    // A damped digital resonator excited by a single impulse.
    const angle = hz * 2 * Math.PI / rate, loss = Math.exp(-1 / (rate * decay))
    const a = 2 * Math.cos(angle) * loss, b = loss * loss
    let prev = 0, cur = level * Math.sin(angle)
    const count = Math.min(pcm.length, rate * decay * 7)
    for (let i = 0; i < count; i++) {
      pcm[i] += cur
      const next = cur * a - prev * b
      prev = cur
      cur = next
    }
  }
  if (voice === 'uke' || voice === 'steel' || voice === 'bass') {
    const steel = voice === 'steel', bass = voice === 'bass'
    const base = steel ? 659.26 : bass ? 98 : 369.99
    const decay = steel ? .87 : bass ? .37 : .26
    for (let h = 1; h <= (bass ? 24 : 13); h++) {
      const weight = Math.sin((steel ? .41 : bass ? .86 : .64) * h) / Math.pow(h, steel ? 1.5 : 1.29)
      const pitch = h * base * (1 + h * h * .000021)
      mode(pitch, weight, decay / (1 + (h - 1) * (steel ? .55 : .98)))
      if (steel && h <= 4) mode(pitch * .9975, weight * .31, decay * .77 / h)
    }
    if (!steel) {
      mode(bass ? 82 : 294, .28, .047)
      mode(bass ? 414 : 564, .19, .019)
    }
  } else if (voice === 'marimba') {
    mode(659.26, 1, .26)
    mode(2639, .36, .038)
    mode(6510, .19, .014)
    mode(658, .22, .17)
  } else if (voice === 'rim') {
    mode(984, 1, .014)
    mode(1568, .45, .022)
    mode(2319, .33, .007)
  } else if (voice === 'conga') {
    mode(195, 1, .064)
    mode(303, .6, .04)
    mode(412, .46, .037)
  }

  // Reproducible pick noise and a high-passed seed shaker.
  let seed = 711, previous = 0, peak = 0
  const attack = voice === 'steel' ? .012 : voice === 'shaker' ? .014 : .002
  const grain = { steel: .028, uke: .25, bass: .11, marimba: .08, kick: .036, shaker: 1, rim: .93, conga: .37 }[voice]
  const fade = Math.exp(-1 / (rate * (voice === 'shaker' ? .027 : .007)))
  let amplitude = grain
  for (let i = 0; i < pcm.length; i++) {
    const t = i / rate
    if (voice === 'kick') pcm[i] = Math.sin(2 * Math.PI * (54 * t + 1.7 * (1 - Math.exp(-t * 77)))) * Math.exp(-17 * t)
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    const noise = seed / 2147483648 - 1
    pcm[i] += (noise - previous) * amplitude
    previous = noise
    amplitude *= fade
    pcm[i] *= Math.min(1, t / attack, (seconds - t) * 80)
    peak = Math.max(peak, Math.abs(pcm[i]))
  }
  for (let i = 0; i < pcm.length; i++) pcm[i] /= peak
  return buffer
}

const centers = { steel: 76, uke: 66, bass: 43, marimba: 76, kick: 0, shaker: 0, rim: 0, conga: 0 }
const pan = { steel: .18, uke: -.39, bass: 0, marimba: -.17, kick: 0, shaker: .47, rim: -.24, conga: .3 }
type Samples = Partial<Record<Voice, AudioBuffer>>

// A separate mix for each passage lets the previous one fade cleanly even
// if a player changes scenes halfway through a scheduled bar.
export class IslandBand {
  private mix: GainNode
  private panners = new Map<Voice, StereoPannerNode>()
  private sources = new Set<AudioBufferSourceNode>()

  constructor(private ctx: BaseAudioContext, destination: AudioNode, private samples: Samples) {
    this.mix = ctx.createGain()
    this.mix.connect(destination)
    for (const voice of Object.keys(centers) as Voice[]) {
      this.samples[voice] ??= makeSample(ctx, voice)
      const panner = ctx.createStereoPanner()
      panner.pan.value = pan[voice]
      panner.connect(this.mix)
      this.panners.set(voice, panner)
    }
    // Short stereo reflections, kept off the low end and drums.
    for (const [time, level, side] of [[.092, .15, -.75], [.177, .093, .68], [.283, .06, -.39]]) {
      const tap = ctx.createDelay(), filter = ctx.createBiquadFilter(), amp = ctx.createGain(), panner = ctx.createStereoPanner()
      tap.delayTime.value = time
      filter.type = 'lowpass'
      filter.frequency.value = 2700
      amp.gain.value = level
      panner.pan.value = side
      for (const instrument of ['steel', 'marimba', 'uke'] as const) this.panners.get(instrument).connect(tap)
      tap.connect(filter).connect(amp).connect(panner).connect(this.mix)
    }
  }

  bar(track: Track, index: number, when: number) {
    const ctx = this.ctx
    performBar(track, index, (voice, offset, pitch, volume, hold, slide) => {
      const start = when + offset
      if (start < ctx.currentTime - .015) return
      const sample = ctx.createBufferSource(), level = ctx.createGain()
      sample.buffer = this.samples[voice]
      sample.playbackRate.value = 2 ** ((pitch - centers[voice]) / 12)
      if (voice === 'steel') {
        // Slide into a note; the left hand vibrato grows with sustain.
        const glide = Math.min(hold * .61, .136)
        sample.detune.setValueAtTime(slide * 100, start)
        sample.detune.linearRampToValueAtTime(slide * 21, start + glide * .52)
        sample.detune.linearRampToValueAtTime(0, start + glide)
        for (let t = glide + .05, sign = 1; t < hold; t += .094, sign = -sign)
          sample.detune.linearRampToValueAtTime(sign * Math.min(21, 38 * t), start + t)
      }
      const end = start + hold
      level.gain.setValueAtTime(volume, start)
      level.gain.setValueAtTime(volume, end)
      level.gain.linearRampToValueAtTime(0, end + .043)
      sample.connect(level).connect(this.panners.get(voice))
      this.sources.add(sample)
      sample.onended = () => this.sources.delete(sample)
      sample.start(start)
      sample.stop(end + .045)
    })
  }

  fadeOut() {
    const now = this.ctx.currentTime
    this.mix.gain.setTargetAtTime(0, now, .021)
    for (const source of this.sources) source.stop(now + .15)
  }
}

// The audio clock keeps time independently of frame rate and game speed.
// Only the next bar needs scheduling. Pauses retain the nearest eighth.
export class IslandPlayer {
  private samples: Samples = {}
  private band: IslandBand | null = null
  private track: Track | null = null
  private timer: ReturnType<typeof setInterval>
  private position = 0
  private origin = 0
  private bar = 0

  constructor(private ctx: BaseAudioContext, private destination: AudioNode) {}

  play(track: Track | null) {
    if (this.band && track === this.track) return
    this.pause()
    if (this.track !== track) this.position = 0
    this.track = track
    if (!track) return
    this.band = new IslandBand(this.ctx, this.destination, this.samples)
    const barTime = 240 / bpm[track]
    this.origin = this.ctx.currentTime + .04 - this.position * barTime
    this.bar = Math.floor(this.position)
    const tick = () => {
      const now = this.ctx.currentTime - this.origin
      this.bar = Math.max(this.bar, Math.floor(now / barTime))
      while (this.bar * barTime < now + .6) {
        this.band.bar(track, this.bar, this.origin + this.bar * barTime)
        this.bar++
      }
    }
    tick()
    this.timer = setInterval(tick, 175)
  }

  pause() {
    if (!this.band) return
    clearInterval(this.timer)
    this.position = Math.max(0, Math.round((this.ctx.currentTime - this.origin) * bpm[this.track] / 30) / 8)
    this.band.fadeOut()
    this.band = null
  }
}
