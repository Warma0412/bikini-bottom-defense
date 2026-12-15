import { IslandPlayer } from './islandBand'
import type { Track } from './islandScore'

export type MusicScene = Track | 'paused' | 'silent'
type Cue = 'place' | 'shoot' | 'coin' | 'hit' | 'alert' | 'win' | 'lose' | 'ice' | 'heal' | 'zap'
type Note = [startHz: number, endHz: number, duration: number, gain: number, delay?: number, wave?: OscillatorType]

// Original sound effects. A quiet second harmonic ties the pitched cues
// to the band. Limit retriggers so one area hit can't stack dozens of voices.
const sounds: Record<Cue, Note[]> = {
  place: [[158, 352, .14, .125], [366, 720, .19, .076, .07], [540, 990, .115, .022, .077]],
  shoot: [[355, 793, .072, .035], [940, 550, .056, .015, .041]],
  coin: [[645, 659, .19, .088], [972, 988, .28, .097, .079], [1944, 1976, .16, .028, .079]],
  hit: [[256, 72, .13, .084, 0, 'triangle'], [305, 215, .096, .046, .037]],
  alert: [[440, 317, .29, .095, 0, 'triangle'], [350, 220, .31, .103, .19, 'triangle']],
  win: [[262, 262, 1.14, .064], [392, 392, .83, .054, .4],
    ...[523, 659, 784, 880, 784, 988, 1047].map((f,i): Note => [f * .97, f, i === 6 ? .85 : .35, .111, i * .109])],
  lose: [392, 330, 294, 220].map((f,i) => [f, f * (i === 3 ? .78 : .95), i === 3 ? .87 : .51, .091, i * .18, 'triangle']),
  ice: [[1319, 1315, .29, .038], [1760, 1762, .21, .027, .05], [2093, 2084, .25, .018, .091]],
  heal: [[523, 550, .18, .07], [784, 800, .26, .052, .09]],
  zap: [[625, 206, .113, .044, 0, 'triangle'], [974, 338, .086, .034, .058, 'triangle']],
}

const gestures = ['pointerdown', 'pointerup', 'keydown', 'click']

export class GameAudio {
  private context: AudioContext | null = null
  private effects: GainNode
  private music: GainNode
  private player: IslandPlayer
  private muted = false
  private musicMuted = false
  private volume = .7
  private scene: MusicScene = 'menu'
  private last = new Map<Cue, number>()

  constructor() {
    if (typeof document === 'undefined' || typeof AudioContext === 'undefined') return
    for (const gesture of gestures) document.addEventListener(gesture, this.activate, true)
    document.addEventListener('visibilitychange', this.visibility)
  }

  // Start in the capture phase of a real game gesture. A touch screen
  // may unlock audio on pointerup while a mouse normally uses pointerdown.
  private activate = () => {
    if (document.hidden) return
    try {
      if (!this.context) {
        const ctx = new AudioContext()
        // The mix leaves room for layered notes. Set its playback level
        // before the limiter so warning and victory cues stay intelligible.
        const input = ctx.createGain(), master = ctx.createDynamicsCompressor()
        input.gain.value = 2.4
        input.connect(master)
        master.threshold.value = -6.5
        master.knee.value = 5
        master.ratio.value = 6
        master.attack.value = .003
        master.release.value = .12
        master.connect(ctx.destination)
        this.effects = ctx.createGain()
        this.effects.gain.value = this.muted ? 0 : 1
        this.effects.connect(input)
        this.music = ctx.createGain()
        this.music.gain.value = this.musicMuted ? 0 : this.volume
        this.music.connect(input)
        this.player = new IslandPlayer(ctx, this.music)
        this.context = ctx
        this.syncMusic()
      }
      if (this.context.state !== 'running') void this.context.resume().catch(() => {})
    } catch {
      // An embedded browser can deny audio. The game remains playable.
    }
  }

  private visibility = () => {
    if (!this.context) return
    if (document.hidden) void this.context.suspend().catch(() => {})
    else void this.context.resume().catch(() => {})
  }

  private syncMusic() {
    if (!this.context) return
    this.music.gain.setTargetAtTime(this.musicMuted ? 0 : this.volume, this.context.currentTime, .021)
    if (this.scene === 'silent') this.player.play(null)
    else if (this.scene === 'paused' || this.musicMuted || !this.volume) this.player.pause()
    else this.player.play(this.scene)
  }

  setMusicMuted(muted: boolean) {
    this.musicMuted = muted
    this.syncMusic()
  }

  setMusicVolume(value: number) {
    if (!Number.isFinite(value)) return
    this.volume = Math.min(1, Math.max(0, value))
    this.syncMusic()
  }

  setMusicScene(scene: MusicScene) {
    if (this.scene === scene) return
    this.scene = scene
    this.syncMusic()
  }

  setMuted(muted: boolean) {
    if (this.muted === muted) return
    this.muted = muted
    if (this.context) this.effects.gain.setTargetAtTime(muted ? 0 : 1, this.context.currentTime, .01)
    if (!muted) this.play('place')
  }

  play(type: Cue) {
    const ctx = this.context
    if (!ctx || this.muted || document.hidden) return
    const now = ctx.currentTime
    if (now - (this.last.get(type) ?? -1) < (type === 'shoot' ? .165 : .09)) return
    this.last.set(type, now)
    for (const [from,to,life,volume,delay=0,wave='sine'] of sounds[type]) {
      const start = now + delay
      const osc = ctx.createOscillator(), env = ctx.createGain()
      osc.type = wave
      osc.frequency.setValueAtTime(from, start)
      osc.frequency.exponentialRampToValueAtTime(to, start + life * .74)
      env.gain.setValueAtTime(.0001, start)
      env.gain.exponentialRampToValueAtTime(volume, start + .008)
      env.gain.exponentialRampToValueAtTime(.0001, start + life)
      osc.connect(env).connect(this.effects)
      osc.start(start)
      osc.stop(start + life + .01)
    }
  }

  dispose() {
    if (typeof document !== 'undefined') {
      for (const gesture of gestures) document.removeEventListener(gesture, this.activate, true)
      document.removeEventListener('visibilitychange', this.visibility)
    }
    this.player?.pause()
    void this.context?.close().catch(() => {})
    this.context = null
    this.last.clear()
  }
}
