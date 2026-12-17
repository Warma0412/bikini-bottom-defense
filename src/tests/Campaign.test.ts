import { describe, expect, it } from 'vitest'
import { newcomers } from '../campaign/log'
import {
  CHALLENGE_LEVEL,
  CHAPTERS,
  CHAPTER_SIZE,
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
  it('包含 5 章 30 关、24 位伙伴与 18 种对手', () => {
    expect(LEVELS).toHaveLength(30)
    expect(CHAPTERS).toHaveLength(5)
    expect(CHAPTER_SIZE).toBe(6)
    LEVELS.forEach((level, i) => {
      expect(level.id).toBe(i + 1)
      expect(level.chapter).toBe(CHAPTERS[Math.floor(i / CHAPTER_SIZE)])
    })
    expect(DEFENDERS).toHaveLength(24)
    expect(ENEMIES).toHaveLength(18)
    expect(new Set([...DEFENDERS, ...ENEMIES].map(unit => unit.id)).size).toBe(42)
  })

  it('前五关依次招募新伙伴，后续每关最多解锁一位，终章仍有新伙伴', () => {
    const rewards = LEVELS.map(level => level.rewardDefender).filter(Boolean)
    expect(rewards).toHaveLength(DEFENDERS.length - 2)
    expect(LEVELS.slice(0,5).map(level => level.rewardDefender)).toEqual(['patrick', 'squidward', 'gary', 'sandy', 'spongebob_chef'])
    expect(LEVELS.every(level => !level.bonusDefender)).toBe(true)
    expect(LEVELS.slice(-CHAPTER_SIZE).some(level => level.rewardDefender)).toBe(true)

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
    expect(buildWave(LEVELS.at(-1)!).at(-1)).toMatchObject({ kind: 'plankton_scout', row: 2 })
  })

  it('每关至多首次遇见一类对手，三波均与旗帜对齐，无漏报或提前出场', () => {
    const seen = new Set<string>()
    for (const level of LEVELS) {
      const wave = buildWave(level)
      const enemies = [...new Set(wave.map(e => e.kind))]
      expect(enemies).toEqual(level.enemyPool)
      expect(enemies.filter(id => !seen.has(id))).toEqual(level.newEnemy ? [level.newEnemy] : [])
      for (const kind of enemies) seen.add(kind)
      for (const at of [6, level.duration * .36, level.duration * .73]) {
        expect(wave.some(e => e.at === at)).toBe(true)
      }
      expect(new Set(wave.map(e => e.row))).toEqual(new Set(level.activeRows))
      expect(wave.at(-1)!.at).toBeLessThan(level.duration)
    }
    expect(seen).toEqual(new Set(ENEMIES.map(e => e.id).filter(id => id !== 'plankton_cousin')))
  })

  it('开局介绍两位伙伴，之后每种来敌只介绍一次，包括分散的亲戚', () => {
    const log: string[] = []
    for (const level of LEVELS) {
      const debut = newcomers(level, log, [])
      if (level.id === 1) expect(debut).toEqual(['spongebob', 'krabs', 'anchovy'])
      if (level.newEnemy === 'plankton_family') expect(debut).toEqual(['plankton_family', 'plankton_cousin'])
      log.push(...debut)
      expect(newcomers(level, log, [])).toEqual([])
    }
    expect(log).toHaveLength(ENEMIES.length + 2)
    expect(log).toEqual(expect.arrayContaining(ENEMIES.map(e => e.id)))
  })

  it('默认存档只有基础射手和生产蟹堡的蟹老板', () => {
    expect(defaultSave()).toEqual({
      highestUnlockedLevel: 1,
      completedLevels: [],
      unlockedDefenders: ['spongebob', 'krabs'],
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
    const wave = buildWave(CHALLENGE_LEVEL)
    expect(wave.at(-1)?.kind).toBe('plankton_scout')
    expect(new Set(wave.slice(0,-1).map(event=>event.kind))).toEqual(new Set(CHALLENGE_LEVEL.enemyPool))
  })

  it('逻辑格中心在横向与纵向上保持固定间距', () => {
    const origin = cellWorld(0, 0)
    const right = cellWorld(0, 1)
    const down = cellWorld(1, 0)

    expect(right.x - origin.x).toBeCloseTo(1.34)
    expect(down.z - origin.z).toBeCloseTo(1.34)
  })
})
