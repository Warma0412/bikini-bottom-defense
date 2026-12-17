import { describe, expect, it } from 'vitest'
import { cardCost, MARKET, LAGOON, TRENCH, patrol } from '../flat/shore'
import { DEFENDERS, ENEMY_MAP, isValidLoadout } from '../campaign/data'

describe('海滩战场', () => {
  it.each([MARKET, LAGOON, TRENCH])('$name 的三波来敌按时间出场，行和种类有效', level => {
    const events = patrol(level)
    expect(events).toHaveLength(level.enemyCount)
    expect(events.every(({at,row,kind},i) =>
      at>0 && at<level.duration && (!i || at>=events[i-1].at) &&
      level.activeRows.includes(row) && ENEMY_MAP[kind] && level.enemyPool.includes(kind)
    )).toBe(true)
    expect(new Set(events.map(e => e.row)).size).toBe(5)
    expect(events.some(e=>e.kind==='plankton_scout')).toBe(false)
  })
  it('初始经济够部署第一台烤炉，收取一份补给后可以放射手', () => {
    expect(['grill','spongebob','patrick','squidward'].map(id=>cardCost(MARKET.id,id))).toEqual([50,100,75,175])
    expect(MARKET.initialResources - cardCost(MARKET.id,'grill') + 25).toBe(cardCost(MARKET.id,'spongebob'))
    expect(patrol(MARKET)[0]).toEqual({at:14,kind:'anchovy',row:2})
  })
  it('海滩可自选十人，蟹堡狂欢节保留六人限制，禁止重复选卡', () => {
    const all=DEFENDERS.map(d=>d.id)
    expect(isValidLoadout(all.slice(0,10),all,10)).toBe(true)
    expect(isValidLoadout(all.slice(0,10),all)).toBe(false)
    expect(isValidLoadout(all.slice(0,11),all,10)).toBe(false)
    expect(isValidLoadout(['krabs','spongebob','patrick','squidward','patrick'],all,10)).toBe(false)
  })
})
