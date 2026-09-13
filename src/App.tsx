import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Anchor, BookOpen, Check, ChevronRight, FastForward, Flag, Heart, Home, LockKeyhole, Maximize, Move, Pause, Play, Plus, RotateCcw, Settings, Swords, Trophy, Users, X } from 'lucide-react'
import { CHALLENGE_LEVEL, DEFENDERS, DEFENDER_MAP, ENEMIES, ENEMY_MAP, LEVELS, RESIDENT_SLOTS, defaultSave } from './three/data'
import { ModelPortrait } from './three/ModelPortrait'
import { ThreeGame } from './three/ThreeGame'
import type { GameSnapshot } from './three/types'

const initial: GameSnapshot = {
  phase: 'campaign', mode: 'adventure', levelId: 1, resources: 200, homeHealth: 5, elapsed: 0, waveLabel: '第一潮', progress: 0,
  selectedDefenderId: '', ...defaultSave(), cooldowns: {}, speed: 1, migrating: false, movingResidentId: null, loadout: ['spongebob'], eligibleResidents: ['spongebob'], enemiesRemaining: 6, storageAvailable: true,
  toast: '', unlockId: '', stats: { defeated: 0, collected: 0, placed: 0 },
}

const keys = ['1', '2', '3', '4', '5', '6']
type Gallery = 'defenders' | 'enemies'

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<ThreeGame | null>(null)
  const [snapshot, setSnapshot] = useState(initial)
  const [selectedLevel, setSelectedLevel] = useState(0)
  const [lobbyMode, setLobbyMode] = useState<'adventure' | 'challenge'>('adventure')
  const [settings, setSettings] = useState(false)
  const [gallery, setGallery] = useState<Gallery | null>(null)
  const [post, setPost] = useState(true)
  const [muted, setMuted] = useState(false)
  const [view, setView] = useState<'tactical' | 'close' | 'wide'>('tactical')
  const [error, setError] = useState('')
  const campaign = snapshot.phase === 'campaign'
  const choosing = snapshot.phase === 'loadout'
  const battleLevel = snapshot.mode === 'challenge' ? CHALLENGE_LEVEL : (LEVELS[snapshot.levelId - 1] ?? LEVELS[0])
  const previewEnemies = [...new Set([...battleLevel.enemyPool, ...(battleLevel.special === 'boss' ? ['anchovy_king'] : [])])]
  const levelId = selectedLevel || snapshot.highestUnlockedLevel
  const selected = LEVELS[Math.min(levelId, snapshot.highestUnlockedLevel) - 1]
  const isChallenge = lobbyMode === 'challenge'

  useEffect(() => {
    if (!canvasRef.current) return
    try {
      const engine = new ThreeGame(canvasRef.current, setSnapshot)
      engineRef.current = engine
      if (import.meta.env.DEV) Object.assign(window, { __bikini: { inspect: () => engine.getDiagnostics() } })
      return () => {
        engine.dispose()
        engineRef.current = null
        if (import.meta.env.DEV) Reflect.deleteProperty(window, '__bikini')
      }
    } catch (e) {
      console.error(e)
      setError('无法启动三维场景，请启用浏览器硬件加速后重试。')
    }
  }, [])

  useEffect(() => { engineRef.current?.setOverlayOpen(settings || !!gallery) }, [settings, gallery])
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.repeat || ['INPUT', 'SELECT', 'TEXTAREA'].includes((event.target as HTMLElement)?.tagName)) return
      if (event.code === 'Escape') {
        if (gallery) setGallery(null)
        else if (settings) setSettings(false)
        else if (choosing) engineRef.current?.returnToCampaign()
        else engineRef.current?.clearSelection()
        return
      }
      if (settings || gallery || campaign || choosing) return
      if (event.code === 'Space') { event.preventDefault(); engineRef.current?.togglePause() }
      else {
        const index = keys.indexOf(event.key.toLowerCase())
        const id = engineRef.current?.getSnapshot().loadout[index]
        if (index >= 0 && id) engineRef.current?.selectDefender(id)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [gallery, settings, campaign, choosing])

  const start = () => {
    if (isChallenge) engineRef.current?.startChallenge()
    else engineRef.current?.startLevel(selected.id)
  }
  const fullScreen = () => {
    const promise = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
    promise?.catch(() => setError('当前浏览器不支持全屏，仍可在窗口中继续游戏。'))
  }
  const result = snapshot.phase === 'victory' || snapshot.phase === 'defeat'

  return (
    <main className={`app ${campaign ? 'is-lobby' : 'is-battle'}`}>
      <canvas className="game-canvas" ref={canvasRef} aria-label="比奇堡三维战场" />
      {campaign ? (
        <>
          <header className="lobby-header">
            <div className="brand"><Anchor /><div><span>海底冒险</span><h1>比奇堡保卫战</h1></div></div>
            <nav className="mode-tabs" aria-label="游戏模式">
              <button className={!isChallenge ? 'active' : ''} aria-pressed={!isChallenge} onClick={() => setLobbyMode('adventure')}><Flag />冒险模式</button>
              <button className={isChallenge ? 'active challenge-tab' : ''} aria-pressed={isChallenge} onClick={() => setLobbyMode('challenge')}><Swords />居民挑战</button>
            </nav>
            <div className="header-tools">
              <IconButton title="比奇堡图鉴" onClick={() => setGallery('defenders')}><BookOpen /></IconButton>
              <IconButton title="设置" onClick={() => setSettings(true)}><Settings /></IconButton>
            </div>
          </header>
          <section className="campaign-dock">
            <div className="dock-summary">
              <div className="stage-heading"><span className="eyebrow">{isChallenge ? '全员集结' : `${selected.chapter} / 第 ${String(selected.id).padStart(2, '0')} 关`}</span><h2>{isChallenge ? '居民挑战' : selected.name}</h2><span className="stage-meta">{isChallenge ? '16 位居民 · 5 条防线 · 38 名海怪' : `${selected.subtitle} · ${selected.enemyCount} 名海怪`}</span></div>
              <div className="reward-preview">{isChallenge ? <><Users /><div><span>初始美味蟹堡</span><strong>{CHALLENGE_LEVEL.initialResources}</strong></div></> : <><ModelPortrait kind="defender" id={selected.rewardDefender} /><div><span>通关居民</span><strong>{DEFENDER_MAP[selected.rewardDefender].name}</strong></div></>}</div>
              <button className="primary-button start-button" onClick={start}><Play />{isChallenge ? '开始挑战' : '开始本关'}<ChevronRight /></button>
            </div>
            {isChallenge ? <div className="challenge-roster">{DEFENDERS.map(d => <div key={d.id} title={`${d.name} · ${d.title}`}><ModelPortrait kind="defender" id={d.id} /></div>)}</div> :
              <div className="level-strip" aria-label="冒险关卡">
                {LEVELS.map(level => {
                  const locked = level.id > snapshot.highestUnlockedLevel, done = snapshot.completedLevels.includes(level.id)
                  return <button key={level.id} className={`level-node ${selected.id === level.id ? 'active' : ''}`} disabled={locked} aria-label={`第 ${level.id} 关 ${level.name}`} onClick={() => setSelectedLevel(level.id)} title={locked ? `${level.name} · 尚未开放` : level.name}>
                    <span>{locked ? <LockKeyhole /> : done ? <Check /> : String(level.id).padStart(2, '0')}</span><b>{level.name}</b>
                  </button>
                })}
              </div>}
            <div className="dock-footer"><span><Anchor size={13} />菠萝屋防线</span><span>{snapshot.completedLevels.length} / 15 冒险关卡</span></div>
          </section>
        </>
      ) : !choosing ? (
        <>
          <header className="battle-header">
            <div className="resource-meter"><ModelPortrait kind="burger" /><div><span>美味蟹堡</span><strong>{snapshot.resources}</strong></div></div>
            <div className="battle-status"><b>{snapshot.mode === 'challenge' ? '居民挑战' : `第 ${snapshot.levelId} 关 · ${LEVELS[snapshot.levelId - 1].name}`}</b><span className="lives" aria-label={`家园生命 ${snapshot.homeHealth}/5`}>{Array.from({ length: 5 }, (_, i) => <Heart key={i} size={14} fill={i < snapshot.homeHealth ? 'currentColor' : 'none'} className={i < snapshot.homeHealth ? '' : 'lost'} />)}</span></div>
            <div className="header-tools battle-tools">
              <IconButton title={`战斗速度 ${snapshot.speed} 倍`} onClick={() => engineRef.current?.setSpeed()}><FastForward /><small>{snapshot.speed}</small></IconButton>
              <IconButton title="迁移居民" active={snapshot.migrating} disabled={snapshot.phase !== 'playing'} onClick={() => engineRef.current?.toggleMigration()}><Move /></IconButton>
              <IconButton title="设置" onClick={() => setSettings(true)}><Settings /></IconButton>
              <IconButton title="暂停" onClick={() => engineRef.current?.togglePause()}><Pause /></IconButton>
            </div>
          </header>
          <section className="resident-tray">
            <div className="seed-rack" aria-label="比奇堡居民卡槽">
              {Array.from({ length: RESIDENT_SLOTS }, (_, index) => {
                const d = DEFENDER_MAP[snapshot.loadout[index]]
                if (!d) return <div className="empty-seed" key={`empty-${index}`} aria-label={`空卡槽 ${index + 1}`}><Plus /></div>
                const cooldown = snapshot.cooldowns[d.id] ?? 0, selected = snapshot.selectedDefenderId === d.id
                return <button key={d.id} disabled={cooldown > 0 || snapshot.resources < d.cost || snapshot.phase !== 'playing'} aria-label={d.name} aria-pressed={selected} className={`seed-card ${selected ? 'selected' : ''}`} title={`${d.name} · ${d.description}`} onClick={() => engineRef.current?.selectDefender(d.id)}>
                  <ModelPortrait kind="defender" id={d.id} /><b>{d.name}</b><span className="seed-cost">{d.cost}</span>
                  {cooldown > 0 && <><span className="cooldown" style={{ height: `${cooldown / d.cooldown * 100}%` }} /><span className="cooldown-number">{cooldown.toFixed(1)}</span></>}
                </button>
              })}
            </div>
          </section>
          <footer className="battle-footer"><span className="wave-title"><Flag size={16} />{snapshot.waveLabel}</span><div className="wave-track"><i style={{ width: `${snapshot.progress * 100}%` }} /><span /><span /></div><span className="enemy-count">海怪 {snapshot.enemiesRemaining}</span><b>{Math.floor(snapshot.elapsed / 60)}:{String(Math.floor(snapshot.elapsed % 60)).padStart(2, '0')}</b><IconButton title="居民图鉴" onClick={() => setGallery('defenders')}><BookOpen /></IconButton></footer>
        </>
      ) : null}
      {choosing && !gallery && !settings && <Modal title="选择出战居民" wide onClose={() => engineRef.current?.returnToCampaign()}>
        <div className="loadout-overview"><div><span className="eyebrow">{snapshot.mode === 'challenge' ? '居民挑战' : `第 ${snapshot.levelId} 关`}</span><h3>{battleLevel.name}</h3></div><div className="loadout-count" aria-live="polite">已选 {snapshot.loadout.length} / {RESIDENT_SLOTS}</div><IconButton title="比奇堡图鉴" onClick={() => setGallery('defenders')}><BookOpen /></IconButton></div>
        <div className="chosen-slots" aria-label="出战阵容">
          {Array.from({ length: RESIDENT_SLOTS }, (_, i) => {
            const d = DEFENDER_MAP[snapshot.loadout[i]]
            return d ? <button key={d.id} title={`移除 ${d.name}`} aria-label={`移除 ${d.name}`} onClick={() => engineRef.current?.toggleLoadout(d.id)}><ModelPortrait kind="defender" id={d.id} /><span>{d.name}</span><X size={12} /></button> : <div key={`slot-${i}`} className="chosen-empty"><Plus /></div>
          })}
        </div>
        <div className="loadout-enemies"><span>本关海怪</span><div>{previewEnemies.map(id => <div key={id} title={ENEMY_MAP[id].description}><ModelPortrait kind="enemy" id={id} /><span>{ENEMY_MAP[id].name}</span></div>)}</div></div>
        <div className="loadout-grid">
          {snapshot.eligibleResidents.map(id => {
            const d = DEFENDER_MAP[id], equipped = snapshot.loadout.includes(id)
            return <button key={id} className={`loadout-card ${equipped ? 'equipped' : ''}`} aria-label={`选择 ${d.name}`} aria-pressed={equipped} disabled={!equipped && snapshot.loadout.length === RESIDENT_SLOTS} onClick={() => engineRef.current?.toggleLoadout(id)}>
              <ModelPortrait kind="defender" id={id} /><div><b>{d.name}</b><span>{d.title}</span><small>{d.cost} 蟹堡</small></div>{equipped && <Check className="loadout-check" />}
            </button>
          })}
        </div>
        <div className="loadout-actions"><span>{battleLevel.initialResources} 初始蟹堡 · {battleLevel.activeRows.length} 条防线</span><button className="primary-button" disabled={!snapshot.loadout.length} onClick={() => engineRef.current?.confirmLoadout()}><Play />开始防守</button></div>
      </Modal>}
      {snapshot.toast && !campaign && !choosing && !settings && !gallery && <div className="toast" role="status">{snapshot.toast}</div>}
      {!snapshot.storageAvailable && <div className="storage-warning">浏览器存储不可用，本次进度无法保存。</div>}
      {error && <Modal title="运行提示" onClose={() => setError('')}><p>{error}</p><button className="secondary-button" onClick={() => window.location.reload()}><RotateCcw />重新加载</button></Modal>}
      {snapshot.phase === 'paused' && !settings && !gallery && <Modal title="稍作休息" onClose={() => engineRef.current?.togglePause()}>
        <div className="pause-emblem"><Anchor /></div><button className="primary-button" onClick={() => engineRef.current?.togglePause()}><Play />继续防守</button>
        <button className="secondary-button" onClick={() => engineRef.current?.restart()}><RotateCcw />重新开始</button>
        <button className="secondary-button" onClick={() => engineRef.current?.changeLoadout()}><Users />重新选阵</button>
        <button className="secondary-button" onClick={() => engineRef.current?.returnToCampaign()}><Home />返回冒险地图</button>
      </Modal>}
      {result && !gallery && !settings && <Modal title={snapshot.phase === 'victory' ? '比奇堡守住了！' : '防线失守'}>
        <div className={`result-emblem ${snapshot.phase}`}><Trophy /></div>
        {snapshot.unlockId && <div className="result-reward"><ModelPortrait kind="defender" id={snapshot.unlockId} /><div><span>新居民加入</span><h3>{DEFENDER_MAP[snapshot.unlockId].name}</h3></div></div>}
        <div className="result-stats"><div><strong>{snapshot.stats.defeated}</strong><span>击退海怪</span></div><div><strong>{snapshot.stats.placed}</strong><span>居民部署</span></div><div><strong>{snapshot.stats.collected}</strong><span>蟹堡收入</span></div></div>
        {snapshot.phase === 'victory' && snapshot.mode === 'adventure' && snapshot.levelId < 15 && <button className="primary-button" onClick={() => engineRef.current?.startLevel(snapshot.levelId + 1)}>下一关<ChevronRight /></button>}
        <button className="secondary-button" onClick={() => engineRef.current?.restart()}><RotateCcw />再次挑战</button>
        <button className="secondary-button" onClick={() => engineRef.current?.changeLoadout()}><Users />重新选阵</button>
        <button className="secondary-button" onClick={() => engineRef.current?.returnToCampaign()}><Home />返回冒险地图</button>
      </Modal>}
      {settings && <Modal title="设置" onClose={() => setSettings(false)}>
        <label className="setting-row"><span>柔光效果</span><input type="checkbox" checked={post} onChange={e => { setPost(e.target.checked); engineRef.current?.setPostProcessing(e.target.checked) }} /></label>
        <label className="setting-row"><span>游戏音效</span><input type="checkbox" checked={!muted} onChange={e => { setMuted(!e.target.checked); engineRef.current?.setMuted(!e.target.checked) }} /></label>
        <div className="setting-row"><span>镜头</span><div className="segmented">{([['close', '近景'], ['tactical', '标准'], ['wide', '全景']] as const).map(([id, text]) => <button key={id} aria-pressed={view === id} className={view === id ? 'active' : ''} onClick={() => { setView(id); engineRef.current?.setCameraView(id) }}>{text}</button>)}</div></div>
        <button className="secondary-button" onClick={fullScreen}><Maximize />切换全屏</button>
        <button className="primary-button" onClick={() => { setSettings(false); setGallery('defenders') }}><BookOpen />打开比奇堡图鉴</button>
      </Modal>}
      {gallery && <Modal title="比奇堡图鉴" wide onClose={() => setGallery(null)}>
        <div className="gallery-tabs segmented"><button className={gallery === 'defenders' ? 'active' : ''} onClick={() => setGallery('defenders')}><Users />比奇堡居民</button><button className={gallery === 'enemies' ? 'active' : ''} onClick={() => setGallery('enemies')}><Swords />海怪敌人</button></div>
        <div className="almanac-grid">
          {(gallery === 'defenders' ? DEFENDERS : ENEMIES).map(entry => {
            const known = snapshot.mode === 'challenge' || (campaign && isChallenge) || (gallery === 'defenders' ? snapshot.unlockedDefenders.includes(entry.id) : snapshot.seenEnemies.includes(entry.id))
            return <article key={entry.id} className={`almanac-card ${known ? '' : 'locked'}`}>
              <div className="portrait-stage"><ModelPortrait kind={gallery === 'defenders' ? 'defender' : 'enemy'} id={entry.id} locked={!known} /></div>
              <h3>{known ? entry.name : '尚未发现'}</h3><span className="resident-role">{known ? entry.title : '冒险解锁'}</span>
              <p>{known ? entry.description : '未收录'}</p>
              {known && <dl><div><dt>{'cost' in entry ? '蟹堡' : '护盾'}</dt><dd>{'cost' in entry ? entry.cost : entry.shield}</dd></div><div><dt>生命</dt><dd>{entry.health}</dd></div><div><dt>伤害</dt><dd>{entry.damage}</dd></div></dl>}
            </article>
          })}
        </div>
      </Modal>}
    </main>
  )
}

function IconButton({ title, onClick, children, active, disabled = false }: { title: string; onClick: () => void; children: ReactNode; active?: boolean; disabled?: boolean }) {
  return <button className={`icon-button ${active ? 'active' : ''}`} disabled={disabled} type="button" data-tooltip={title} title={title} aria-label={title} aria-pressed={active} onClick={onClick}>{children}</button>
}

function Modal({ title, children, onClose, wide = false }: { title: string; children: ReactNode; onClose?: () => void; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const element = ref.current
    element?.querySelector<HTMLElement>('button, input')?.focus()
    const trap = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return
      const nodes = [...(element?.querySelectorAll<HTMLElement>('button:not(:disabled),input') ?? [])]
      if (!nodes.length) return
      if (event.shiftKey && document.activeElement === nodes[0]) { event.preventDefault(); nodes.at(-1)?.focus() }
      if (!event.shiftKey && document.activeElement === nodes.at(-1)) { event.preventDefault(); nodes[0].focus() }
    }
    element?.addEventListener('keydown', trap)
    return () => { element?.removeEventListener('keydown', trap); if (previous?.isConnected) previous.focus() }
  }, [])
  return <div className="modal-backdrop"><div ref={ref} className={`modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}><header><h2>{title}</h2>{onClose && <IconButton title="关闭" onClick={onClose}><X /></IconButton>}</header>{children}</div></div>
}
