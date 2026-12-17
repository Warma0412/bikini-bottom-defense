import type { LevelConfig } from './types'

// Chapters, allies and opponents have separate reading records in each save slot.
export function readLog(slot:number):string[] {
  try {
    const seen = JSON.parse(localStorage.getItem('bikini-log-'+slot) ?? '[]')
    if (Array.isArray(seen)) return seen.filter(id => typeof id === 'string')
  } catch { /* storage may be disabled */ }
  return []
}

export function newcomers(level:LevelConfig,log:string[],seen:string[]) {
  const ids = new Set(level.id===1?['spongebob','krabs']:[])
  const first = level.newEnemy ? [level.newEnemy] : []
  for (const enemy of [...first, ...level.enemyPool]) {
    ids.add(enemy)
    if (enemy==='plankton_family') ids.add('plankton_cousin')
  }
  return [...ids].filter(id => !log.includes(id) && !seen.includes(id))
}
