import { Clock3, Coins, RotateCcw, ShieldCheck, Skull, Swords, Trophy } from 'lucide-react'
import type { GameEngine } from '../game/GameEngine'
import type { GameSnapshot } from '../game/types'

interface GameOverlaysProps {
  engine: GameEngine
  snapshot: GameSnapshot
}

function formatTime(elapsedMs: number) {
  const seconds = Math.floor(elapsedMs / 1_000)
  return `${Math.floor(seconds / 60)}分${seconds % 60}秒`
}

export function GameOverlays({ engine, snapshot }: GameOverlaysProps) {
  const finished = snapshot.phase === 'victory' || snapshot.phase === 'defeat'

  return (
    <>
      {snapshot.alert && (
        <div className="wave-alert" role="status">
          <span>⚠</span>
          {snapshot.alert}
          <span>⚠</span>
        </div>
      )}

      {snapshot.toast && (
        <div className="game-toast" role="status">{snapshot.toast}</div>
      )}

      {snapshot.phase === 'paused' && (
        <div className="overlay-backdrop">
          <section className="pause-card">
            <span className="pause-card__icon">⏸</span>
            <p>海底时间暂停</p>
            <h2>战斗已暂停</h2>
            <button className="primary-button primary-button--compact" type="button" onClick={() => engine.resume()}>
              继续守卫菠萝屋
            </button>
            <button className="text-button" type="button" onClick={() => engine.restart()}>
              <RotateCcw size={17} /> 重新开始本关
            </button>
          </section>
        </div>
      )}

      {finished && (
        <div className={`overlay-backdrop result-backdrop result-backdrop--${snapshot.phase}`}>
          <section className="result-card">
            <div className="result-card__emblem">
              {snapshot.phase === 'victory'
                ? <Trophy size={52} strokeWidth={2.5} />
                : <Skull size={52} strokeWidth={2.5} />}
            </div>
            <span className="result-card__eyebrow">
              {snapshot.phase === 'victory' ? '任务完成' : '防线失守'}
            </span>
            <h2>
              {snapshot.phase === 'victory'
                ? '比奇堡守住了！'
                : '痞老板突破了防线！'}
            </h2>
            <p>
              {snapshot.phase === 'victory'
                ? '菠萝屋安然无恙，今天的水母果酱派对可以照常举行。'
                : '重新调整守卫组合，先建立经济，再应对最终潮。'}
            </p>

            <div className="result-stats">
              <div><Swords size={19} /><span>消灭敌人</span><strong>{snapshot.statistics.enemiesDefeated}</strong></div>
              <div><Coins size={19} /><span>收集资源</span><strong>{snapshot.statistics.resourcesCollected}</strong></div>
              <div><ShieldCheck size={19} /><span>放置守卫</span><strong>{snapshot.statistics.defendersPlaced}</strong></div>
              <div><Clock3 size={19} /><span>战斗耗时</span><strong>{formatTime(snapshot.statistics.elapsedMs)}</strong></div>
            </div>

            <button className="primary-button primary-button--compact" type="button" onClick={() => engine.restart()}>
              <RotateCcw size={20} />
              再次挑战
            </button>
          </section>
        </div>
      )}
    </>
  )
}
