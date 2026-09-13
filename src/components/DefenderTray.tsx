import type { CSSProperties } from 'react'
import { Coins, LockKeyhole } from 'lucide-react'
import { DEFENDER_CONFIGS, DEFENDER_ORDER } from '../game/config'
import type { GameEngine } from '../game/GameEngine'
import type { GameSnapshot } from '../game/types'

interface DefenderTrayProps {
  engine: GameEngine
  snapshot: GameSnapshot
}

export function DefenderTray({ engine, snapshot }: DefenderTrayProps) {
  return (
    <aside className="defender-tray" aria-label="防御角色选择">
      <div className="tray-heading">
        <div>
          <span>比奇堡守卫队</span>
          <strong>选择角色</strong>
        </div>
        <small>按 1–6 快速选择</small>
      </div>

      <div className="defender-list">
        {DEFENDER_ORDER.map((kind, index) => {
          const config = DEFENDER_CONFIGS[kind]
          const cooldown = snapshot.cooldowns[kind]
          const cooldownRatio = cooldown / config.cooldownMs
          const selected = snapshot.selectedDefenderId === kind
          const unaffordable = snapshot.resources < config.cost
          const disabled = cooldown > 0 || unaffordable

          return (
            <button
              key={kind}
              type="button"
              className={`defender-card${selected ? ' is-selected' : ''}${disabled ? ' is-disabled' : ''}`}
              aria-pressed={selected}
              aria-label={`${config.name}，${config.title}，费用 ${config.cost}`}
              onClick={() => engine.selectDefender(kind)}
              style={{ '--unit-color': config.color } as CSSProperties}
            >
              <span className="defender-card__key">{index + 1}</span>
              <span className="defender-card__portrait" aria-hidden="true">
                {config.icon}
              </span>
              <span className="defender-card__body">
                <strong>{config.name}</strong>
                <span>{config.title}</span>
                <small>{config.description}</small>
              </span>
              <span className="defender-card__cost">
                <Coins size={14} aria-hidden="true" />
                {config.cost}
              </span>
              {cooldown > 0 && (
                <span
                  className="defender-card__cooldown"
                  style={{ height: `${cooldownRatio * 100}%` }}
                  aria-hidden="true"
                >
                  <LockKeyhole size={18} />
                  <b>{Math.ceil(cooldown / 1_000)}秒</b>
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div className="tray-tip">
        <span className="tray-tip__cursor">↖</span>
        <p><strong>先选角色，再点沙地</strong><br />闪光蟹堡币记得点击收集</p>
      </div>
    </aside>
  )
}
