import { describe, expect, it } from 'vitest'
import {
  CHALLENGE_LEVEL,
  DEFENDERS,
  DEFENDER_MAP,
  ENEMIES,
  ENEMY_MAP,
  LEVELS,
  buildWave,
  cellWorld,
  defaultSave,
} from '../campaign/data'

describe('手绘战役数据', () => {
  it('包含 15 关、24 款守卫与 18 类海怪', () => {
    expect(LEVELS).toHaveLength(15)
    expect(DEFENDERS).toHaveLength(24)
    expect(ENEMIES).toHaveLength(18)
    expect(new Set([...DEFENDERS, ...ENEMIES].map(unit => unit.id)).size).toBe(42)
  })

  it('每关奖励唯一且引用有效角色', () => {
    const rewards = LEVELS.flatMap(level => [level.rewardDefender, ...(level.bonusDefender ? [level.bonusDefender] : [])])

    expect(new Set(rewards).size).toBe(rewards.length)
    expect(rewards.every((id) => DEFENDER_MAP[id])).toBe(true)
    expect(new Set([...defaultSave().unlockedDefenders, ...rewards]).size).toBe(DEFENDERS.length)
  })

  it('五种海绵形态各有独立的技能和分类', () => {
    const forms = DEFENDERS.filter(d => d.family.startsWith('sponge'))
    expect(new Set(forms.map(d => d.family)).size).toBe(5)
    expect(new Set(forms.map(d => d.ability))).toEqual(new Set(['projectile', 'melee', 'lightning', 'freeze', 'heal']))
  })

  it('按单路、三路、五路逐步开放战场', () => {
    expect(LEVELS[0].activeRows).toEqual([2])
    expect(LEVELS[1].activeRows).toEqual([1, 2, 3])
    expect(LEVELS[3].activeRows).toEqual([0, 1, 2, 3, 4])
  })

  it('所有费用、奖励与初始资源均为 25 的倍数', () => {
    expect(DEFENDERS.every((item) => item.cost % 25 === 0)).toBe(true)
    expect(ENEMIES.every((item) => item.reward % 25 === 0)).toBe(true)
    expect(LEVELS.every((item) => item.initialResources % 25 === 0)).toBe(true)
  })

  it('所有关卡敌人引用有效，并生成正确数量的波次事件', () => {
    for (const level of LEVELS) {
      expect(level.enemyPool.every((id) => ENEMY_MAP[id])).toBe(true)
      const wave = buildWave(level)
      expect(wave).toHaveLength(level.enemyCount)
      expect(wave.every((event) => level.activeRows.includes(event.row))).toBe(true)
      expect(wave.every((event, index) => index === 0 || event.at >= wave[index - 1].at)).toBe(true)
    }
    expect(buildWave(LEVELS[14]).at(-1)?.kind).toBe('plankton_scout')
  })

  it('默认存档可用泡泡射手和大厨形态', () => {
    expect(defaultSave()).toEqual({
      highestUnlockedLevel: 1,
      completedLevels: [],
      unlockedDefenders: ['spongebob', 'spongebob_chef'],
      seenEnemies: [],
    })
  })

  it('蟹堡狂欢节开放五路、全部海怪并提供充足初始资源', () => {
    expect(CHALLENGE_LEVEL.activeRows).toEqual([0, 1, 2, 3, 4])
    expect(CHALLENGE_LEVEL.enemyPool).toEqual(
      ENEMIES.filter(e=>e.id!=='plankton_scout' && e.id!=='plankton_cousin').map(e=>e.id)
    )
    expect(LEVELS.every(level=>buildWave(level).every(event=>event.kind!=='plankton_cousin'))).toBe(true)
    expect(CHALLENGE_LEVEL.initialResources).toBeGreaterThan(
      DEFENDERS.reduce((total, defender) => total + defender.cost, 0),
    )
    expect(buildWave(CHALLENGE_LEVEL).at(-1)?.kind).toBe('plankton_scout')
  })

  it('逻辑格中心在横向与纵向上保持固定间距', () => {
    const origin = cellWorld(0, 0)
    const right = cellWorld(0, 1)
    const down = cellWorld(1, 0)

    expect(right.x - origin.x).toBeCloseTo(1.34)
    expect(down.z - origin.z).toBeCloseTo(1.34)
  })
})
