import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  BOARD_COLS,
  BOARD_X,
  BOARD_Y,
  CELL_HEIGHT,
  DEFENDER_CONFIGS,
  DEFENDER_ORDER,
  ENEMY_CONFIGS,
  HOME_LINE_X,
  INITIAL_RESOURCES,
  LEVEL_DURATION_MS,
  WAVE_EVENTS,
  cellCenter,
} from '../game/config'
import { GameEngine } from '../game/GameEngine'
import type { EnemyEntity, ProjectileEntity } from '../game/types'

function createEnemy(
  id: number,
  kind: EnemyEntity['kind'],
  row: number,
  x: number,
): EnemyEntity {
  const config = ENEMY_CONFIGS[kind]
  const y = cellCenter(row, 0).y
  return {
    id,
    kind,
    row,
    x,
    y,
    renderY: y,
    health: config.maxHealth,
    maxHealth: config.maxHealth,
    shield: config.shield,
    maxShield: config.shield,
    attackTimerMs: 0,
    slowUntilMs: 0,
    stunUntilMs: 0,
    shiftedLane: false,
    shiftingUntilMs: 0,
    fromY: y,
    targetY: y,
    hitFlashMs: 0,
  }
}

function advance(engine: GameEngine, milliseconds: number) {
  for (let elapsed = 0; elapsed < milliseconds; elapsed += 50) engine.update(50)
}

describe('GameEngine', () => {
  afterEach(() => vi.restoreAllMocks())

  it('提供六种防御角色与四种敌人', () => {
    expect(DEFENDER_ORDER).toHaveLength(6)
    expect(Object.keys(ENEMY_CONFIGS)).toHaveLength(4)
  })

  it('所有资源费用与击杀奖励都保持为 25 的倍数', () => {
    expect(INITIAL_RESOURCES % 25).toBe(0)
    expect(Object.values(DEFENDER_CONFIGS).every((config) => config.cost % 25 === 0)).toBe(true)
    expect(Object.values(ENEMY_CONFIGS).every((config) => config.reward % 25 === 0)).toBe(true)
  })

  it('以正确的初始资源和家园生命开始关卡', () => {
    const engine = new GameEngine()
    engine.start()

    expect(engine.phase).toBe('playing')
    expect(engine.resources).toBe(INITIAL_RESOURCES)
    expect(engine.homeHealth).toBe(5)
    expect(engine.defenders).toHaveLength(0)
  })

  it('合法放置会扣除资源、添加角色并启动冷却', () => {
    const engine = new GameEngine()
    engine.start()
    const result = engine.tryPlace('spongebob', 2, 3)

    expect(result.ok).toBe(true)
    expect(engine.resources).toBe(INITIAL_RESOURCES - DEFENDER_CONFIGS.spongebob.cost)
    expect(engine.defenders[0]).toMatchObject({ kind: 'spongebob', row: 2, col: 3 })
    expect(engine.cooldowns.spongebob).toBe(DEFENDER_CONFIGS.spongebob.cooldownMs)
    expect(engine.statistics.defendersPlaced).toBe(1)
  })

  it('拒绝重复网格、冷却角色、资源不足和越界放置', () => {
    const engine = new GameEngine()
    engine.start()
    expect(engine.tryPlace('krabs', 0, 0).ok).toBe(true)
    const resourcesAfterFirstPlacement = engine.resources

    expect(engine.tryPlace('patrick', 0, 0)).toMatchObject({ ok: false, message: '网格已占用' })
    expect(engine.tryPlace('krabs', 1, 0)).toMatchObject({ ok: false, message: '角色冷却中' })
    engine.resources = 0
    expect(engine.tryPlace('sandy', 2, 2)).toMatchObject({ ok: false, message: '资源不足' })
    expect(engine.tryPlace('patrick', -1, 0)).toMatchObject({ ok: false, message: '无效网格' })
    expect(resourcesAfterFirstPlacement).toBe(INITIAL_RESOURCES - DEFENDER_CONFIGS.krabs.cost)
  })

  it('随时间完成角色冷却并按时间表生成敌人', () => {
    const engine = new GameEngine()
    engine.start()
    engine.tryPlace('spongebob', 0, 0)
    advance(engine, DEFENDER_CONFIGS.spongebob.cooldownMs)
    expect(engine.cooldowns.spongebob).toBe(0)

    advance(engine, 9_000 - DEFENDER_CONFIGS.spongebob.cooldownMs)
    expect(engine.enemies.some((enemy) => enemy.kind === 'planktonScout')).toBe(true)
  })

  it('点击场景资源会增加蟹堡币并计入统计', () => {
    const engine = new GameEngine()
    engine.start()
    engine.resourceDrops.push({
      id: 90,
      x: 500,
      y: 320,
      targetY: 320,
      value: 25,
      ageMs: 0,
      lifetimeMs: 12_000,
      source: 'sky',
    })

    const result = engine.handleWorldClick({ x: 500, y: 320 })

    expect(result.ok).toBe(true)
    expect(engine.resources).toBe(INITIAL_RESOURCES + 25)
    expect(engine.statistics.resourcesCollected).toBe(25)
    expect(engine.resourceDrops).toHaveLength(0)
  })

  it('敌人与防御角色接触后停止移动并发起攻击', () => {
    const engine = new GameEngine()
    engine.start()
    engine.tryPlace('patrick', 1, 2)
    const defender = engine.defenders[0]
    const enemy = createEnemy(100, 'spongeRobot', 1, defender.x + 40)
    engine.enemies.push(enemy)
    const initialX = enemy.x
    const initialHealth = defender.health

    engine.update(50)

    expect(enemy.x).toBe(initialX)
    expect(defender.health).toBeLessThan(initialHealth)
  })

  it('泡泡鲈鱼护盾优先吸收投射物伤害', () => {
    const engine = new GameEngine()
    engine.start()
    const enemy = createEnemy(101, 'bubbleBass', 2, 620)
    const projectile: ProjectileEntity = {
      id: 102,
      source: 'spongebob',
      row: 2,
      x: 600,
      y: enemy.y,
      speed: 320,
      damage: 30,
      radius: 20,
      hitsLeft: 1,
      hitEnemyIds: [],
    }
    engine.enemies.push(enemy)
    engine.projectiles.push(projectile)

    engine.update(50)

    expect(enemy.health).toBe(enemy.maxHealth)
    expect(enemy.shield).toBeLessThan(enemy.maxShield)
  })

  it('章鱼哥音符可以依次穿透并减速两个目标', () => {
    const engine = new GameEngine()
    engine.start()
    const first = createEnemy(110, 'spongeRobot', 2, 620)
    const second = createEnemy(111, 'spongeRobot', 2, 632)
    engine.enemies.push(first, second)
    engine.projectiles.push({
      id: 112,
      source: 'squidward',
      row: 2,
      x: 605,
      y: first.y,
      speed: 390,
      damage: 34,
      radius: 20,
      hitsLeft: 2,
      hitEnemyIds: [],
    })

    engine.update(30)
    engine.update(30)

    expect(first.health).toBeLessThan(first.maxHealth)
    expect(second.health).toBeLessThan(second.maxHealth)
    expect(first.slowUntilMs).toBeGreaterThan(engine.elapsedMs)
    expect(engine.projectiles).toHaveLength(0)
  })

  it('珊迪火箭对目标附近的其他行敌人造成范围伤害', () => {
    const engine = new GameEngine()
    engine.start()
    const target = createEnemy(120, 'spongeRobot', 2, 620)
    const nearby = createEnemy(121, 'planktonScout', 1, 620)
    nearby.renderY = target.renderY - CELL_HEIGHT * 0.75
    engine.enemies.push(target, nearby)
    engine.projectiles.push({
      id: 122,
      source: 'sandy',
      row: 2,
      x: 606,
      y: target.y,
      speed: 280,
      damage: 85,
      radius: 110,
      hitsLeft: 1,
      hitEnemyIds: [],
    })

    engine.update(30)

    expect(target.health).toBeLessThan(target.maxHealth)
    expect(nearby.health).toBeLessThan(nearby.maxHealth)
  })

  it('小蜗会对前方近距离敌人施加持续减速', () => {
    const engine = new GameEngine()
    engine.start()
    engine.resources = 999
    engine.tryPlace('gary', 3, 2)
    const gary = engine.defenders[0]
    gary.attackTimerMs = 0
    const enemy = createEnemy(130, 'spongeRobot', 3, gary.x + 130)
    engine.enemies.push(enemy)

    engine.update(50)

    expect(enemy.health).toBeLessThan(enemy.maxHealth)
    expect(enemy.slowUntilMs).toBeGreaterThan(engine.elapsedMs)
  })

  it('飞天荷兰人进入战场后换到相邻行', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9)
    const engine = new GameEngine()
    engine.start()
    const enemy = createEnemy(140, 'flyingDutchman', 2, BOARD_X + 300)
    engine.enemies.push(enemy)

    engine.update(50)

    expect(enemy.shiftedLane).toBe(true)
    expect(enemy.row).toBe(3)
    expect(enemy.shiftingUntilMs).toBeGreaterThan(engine.elapsedMs)
  })

  it('敌人突破左侧防线会扣除家园生命并在归零时失败', () => {
    const engine = new GameEngine()
    engine.start()
    engine.homeHealth = 1
    const enemy = createEnemy(150, 'planktonScout', 0, HOME_LINE_X - 1)
    engine.enemies.push(enemy)

    engine.update(50)

    expect(engine.homeHealth).toBe(0)
    expect(engine.phase).toBe('defeat')
    expect(engine.enemies).toHaveLength(0)
  })

  it('全部波次生成且敌人清空后进入胜利状态', () => {
    const engine = new GameEngine()
    engine.start()
    engine.elapsedMs = LEVEL_DURATION_MS
    Object.assign(engine, { spawnedEventCount: WAVE_EVENTS.length })

    advance(engine, 1_450)

    expect(engine.phase).toBe('victory')
  })

  it('画布外点击不花费资源，网格点击可完成放置', () => {
    const engine = new GameEngine()
    engine.start()
    engine.selectDefender('patrick')

    expect(engine.handleWorldClick({ x: 10, y: 10 }).ok).toBe(false)
    expect(engine.resources).toBe(INITIAL_RESOURCES)
    const point = cellCenter(4, BOARD_COLS - 1)
    expect(point.y).toBeGreaterThan(BOARD_Y)
    expect(engine.handleWorldClick(point).ok).toBe(true)
  })
})
