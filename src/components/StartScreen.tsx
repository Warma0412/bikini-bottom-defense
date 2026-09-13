import type { CSSProperties } from 'react'
import { ArrowRight, Coins, Crosshair, ShieldCheck, Sparkles } from 'lucide-react'
import { DEFENDER_CONFIGS, DEFENDER_ORDER, ENEMY_CONFIGS } from '../game/config'

interface StartScreenProps {
  onStart: () => void
}

export function StartScreen({ onStart }: StartScreenProps) {
  return (
    <main className="start-screen">
      <div className="start-bubbles" aria-hidden="true">
        {Array.from({ length: 14 }, (_, index) => <i key={index} />)}
      </div>

      <section className="start-hero">
        <p className="start-kicker"><Sparkles size={16} /> 单关卡塔防演示</p>
        <div className="logo-lockup">
          <span>比奇堡</span>
          <strong>保卫战</strong>
          <small>菠萝屋防线</small>
        </div>
        <p className="start-lead">
          痞老板派出了机器人军团。集结海绵宝宝和伙伴们，
          在五条沙地防线上守住最后一座菠萝屋！
        </p>

        <div className="mission-card">
          <div className="mission-card__icon">🍍</div>
          <div>
            <span>今日任务</span>
            <strong>抵挡三波进攻，保护菠萝屋</strong>
          </div>
          <div className="mission-card__badge">生命 × 5</div>
        </div>

        <button className="primary-button" type="button" onClick={onStart}>
          开始保卫比奇堡
          <ArrowRight size={23} strokeWidth={3} />
        </button>

        <div className="control-notes">
          <span><Crosshair size={17} /> 点击放置</span>
          <span><Coins size={17} /> 收集蟹堡币</span>
          <span><ShieldCheck size={17} /> 自动战斗</span>
        </div>
      </section>

      <section className="start-roster" aria-label="本关角色">
        <div className="roster-stage">
          <div className="pineapple-silhouette" aria-hidden="true">🍍</div>
          {DEFENDER_ORDER.slice(0, 5).map((kind, index) => {
            const config = DEFENDER_CONFIGS[kind]
            return (
              <div
                key={kind}
                className={`roster-character roster-character--${index + 1}`}
                style={{ '--roster-color': config.color } as CSSProperties}
              >
                <span>{config.icon}</span>
                <strong>{config.name}</strong>
                <small>{config.title}</small>
              </div>
            )
          })}
          <div className="enemy-preview enemy-preview--one">
            <span>{ENEMY_CONFIGS.planktonScout.icon}</span>
            <small>痞老板军团</small>
          </div>
          <div className="enemy-preview enemy-preview--two">
            <span>{ENEMY_CONFIGS.flyingDutchman.icon}</span>
          </div>
        </div>
        <p className="roster-caption">
          <span>6</span> 位独特守卫 · <span>4</span> 类进攻敌人 · <span>3</span> 阶段完整波次
        </p>
      </section>

      <footer className="start-footer">
        非商业玩法演示 · 角色视觉由代码原创绘制 · 推荐使用电脑横屏游玩
      </footer>
    </main>
  )
}
