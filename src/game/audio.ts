export class GameAudio {
  private context: AudioContext | null = null
  private muted = false

  setMuted(muted: boolean) {
    this.muted = muted
  }

  play(type: 'place' | 'shoot' | 'coin' | 'hit' | 'alert' | 'win' | 'lose') {
    if (this.muted || typeof window === 'undefined') return

    try {
      this.context ??= new AudioContext()
      const now = this.context.currentTime
      const oscillator = this.context.createOscillator()
      const gain = this.context.createGain()
      const frequencies: Record<typeof type, [number, number]> = {
        place: [280, 420],
        shoot: [540, 690],
        coin: [660, 990],
        hit: [180, 120],
        alert: [220, 170],
        win: [520, 1040],
        lose: [260, 100],
      }
      const [from, to] = frequencies[type]

      oscillator.type = type === 'hit' || type === 'lose' ? 'sawtooth' : 'sine'
      oscillator.frequency.setValueAtTime(from, now)
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(to, 40), now + 0.14)
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18)
      oscillator.connect(gain)
      gain.connect(this.context.destination)
      oscillator.start(now)
      oscillator.stop(now + 0.2)
    } catch {
      // Audio feedback is optional; the game remains fully playable without it.
    }
  }
}
