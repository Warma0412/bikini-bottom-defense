import { Heart, Pause, Play, RotateCcw, Volume2, VolumeX, Waves } from 'lucide-react'
import type { GameEngine } from '../game/GameEngine'
import type { GameSnapshot } from '../game/types'

interface GameHudProps {
  engine: GameEngine
  snapshot: GameSnapshot
}

function formatTime(elapsedMs: number) {
  const totalSeconds = Math.floor(elapsedMs / 1_000)
  const minutes = Math.floor(totalSeconds / 60)
  return `${minutes}:${String(totalSeconds % 60).padStart(2, '0')}`
}

export function GameHud({ engine, snapshot }: GameHudProps) {
  const isPaused = snapshot.phase === 'paused'

  return (
    <header className="game-hud" aria-label="战斗状态">
      <div className="hud-brand">
        <span className="hud-brand__eyebrow">第 1 关</span>
        <strong>菠萝屋防线</strong>
      </div>

      <div className="hud-stat hud-stat--health" aria-label={`菠萝屋生命 ${snapshot.homeHealth}`}>
        <Heart size={22} fill="currentColor" aria-hidden="true" />
        <div>
          <span>家园生命</span>
          <strong>{snapshot.homeHealth} / {snapshot.maxHomeHealth}</strong>
        </div>
      </div>

      <div className="hud-stat hud-stat--coin" aria-label={`蟹堡币 ${snapshot.resources}`}>
        <span className="coin-mark">¢</span>
        <div>
          <span>蟹堡币</span>
          <strong>{snapshot.resources}</strong>
        </div>
      </div>

      <div className="wave-panel">
        <div className="wave-panel__label">
          <span><Waves size={16} aria-hidden="true" /> {snapshot.waveLabel}</span>
          <strong>{formatTime(snapshot.elapsedMs)}</strong>
        </div>
        <div className="wave-progress" aria-label="当前波次进度">
          <span style={{ width: `${snapshot.waveProgress * 100}%` }} />
          <i style={{ left: `${snapshot.waveProgress * 100}%` }}>⚑</i>
        </div>
        <small>
          {snapshot.waveIndex < 2
            ? `下一潮还有 ${snapshot.nextWaveSeconds} 秒`
            : '消灭全部敌人即可获胜'}
        </small>
      </div>

      <div className="hud-actions">
        <button
          className="icon-button"
          type="button"
          aria-label={snapshot.muted ? '开启音效' : '关闭音效'}
          title={snapshot.muted ? '开启音效' : '关闭音效'}
          onClick={() => engine.toggleMuted()}
        >
          {snapshot.muted ? <VolumeX size={21} /> : <Volume2 size={21} />}
        </button>
        <button
          className="icon-button"
          type="button"
          aria-label={isPaused ? '继续游戏' : '暂停游戏'}
          title={isPaused ? '继续游戏' : '暂停游戏'}
          onClick={() => engine.togglePause()}
        >
          {isPaused ? <Play size={21} fill="currentColor" /> : <Pause size={21} fill="currentColor" />}
        </button>
        <button
          className="icon-button"
          type="button"
          aria-label="重新开始"
          title="重新开始"
          onClick={() => engine.restart()}
        >
          <RotateCcw size={20} />
        </button>
      </div>
    </header>
  )
}
