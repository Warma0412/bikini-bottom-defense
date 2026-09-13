import { create } from 'zustand'
import { GameEngine } from '../game/GameEngine'
import type { GameSnapshot } from '../game/types'

const bootstrapEngine = new GameEngine()

interface GameStore {
  snapshot: GameSnapshot
  setSnapshot: (snapshot: GameSnapshot) => void
}

export const useGameStore = create<GameStore>((set) => ({
  snapshot: bootstrapEngine.getSnapshot(),
  setSnapshot: (snapshot) => set({ snapshot }),
}))
