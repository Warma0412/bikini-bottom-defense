import { DEFENDER_MAP, ENEMIES, LEVELS, RECRUITMENT } from './data'
import type { GameSnapshot } from './types'

export type Shelf = 'defenders' | 'enemies'

const residents = RECRUITMENT.map(({id,stage})=>({actor:DEFENDER_MAP[id],stage}))
const visitors = ENEMIES.map(actor=>({
  actor,
  stage: LEVELS.find(level=>level.enemyPool.includes(actor.id==='plankton_cousin'?'plankton_family':actor.id))?.id ?? 0,
})).sort((a,b)=>a.stage-b.stage)

// Both the album and the previous/next controls consume this exact order.
export function collectionFor(shelf:Shelf,s:GameSnapshot,log:string[]) {
  const known = new Set(shelf==='defenders'?s.unlockedDefenders:[...s.seenEnemies,...log])
  const book = shelf==='defenders'?residents:visitors
  const found = book.filter(entry=>known.has(entry.actor.id))
  const pending = book.filter(entry=>!known.has(entry.actor.id))
  return {found,pending}
}
