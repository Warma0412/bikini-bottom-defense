import { Closeup } from './flat/Closeup'
import { Draft } from './flat/Draft'
import { Landing,Opening } from './flat/Landing'
import { Painted } from './flat/Desk'
import { TIDELINE, cardCost } from './flat/shore'
import { Battle, IconButton } from './Battle'
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { CircleHelp, Music, Volume2, VolumeX, BookOpen, Check, ChevronRight, Flag, HeartCrack, Home, LockKeyhole, Maximize, Move, Play, RotateCcw, Settings, Swords, Trophy, Users, X } from 'lucide-react'
import { DEFENDERS, DEFENDER_MAP, ENEMIES, LEVELS, defaultSave } from './campaign/data'
import { BeachGame } from './campaign/BeachGame'
import type { GameSnapshot } from './campaign/types'

const initial: GameSnapshot = {
  phase: 'campaign', mode: 'adventure', levelId: 1, resources: 200, homeHealth: 1, elapsed: 0, waveLabel: '第一潮', progress: 0,
  selectedDefenderId: '', ...defaultSave(), cooldowns: {}, speed: 1, retiring:false, migrating: false, movingResidentId: null, loadout: ['spongebob'], eligibleResidents: ['spongebob'], enemiesRemaining: 6, storageAvailable: true,
  toast: '', unlockId: '', stats: { defeated: 0, collected: 0, placed: 0 },
}

const keys = '1234567890'.split('')
type Gallery = 'defenders' | 'enemies'

function readSetting(key:string, fallback:string) {
  try { return localStorage.getItem('bikini-'+key) ?? fallback } catch { return fallback }
}
export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<BeachGame | null>(null)
  const [snapshot, setSnapshot] = useState(initial)
  const [ready, setReady] = useState(false)
  const [selectedLevel, setSelectedLevel] = useState(0)
  const [mapOpen, setMapOpen] = useState(false)
  const [help, setHelp] = useState(false)
  const [settings, setSettings] = useState(false)
  const [gallery, setGallery] = useState<Gallery | null>(null)
  const [closeup,focusOn]=useState('')
  const catalogPosition=useRef({top:0,id:''})
  const catalogGrid=useRef<HTMLDivElement>(null)
  const closeGallery=()=>{
    focusOn('')
    setGallery(null)
  }
  const leaveCloseup=()=>{
    focusOn('')
    requestAnimationFrame(()=>{
      const list=catalogGrid.current
      if(!list)return
      const {top,id}=catalogPosition.current
      list.scrollTop=top
      list.querySelector<HTMLElement>('[data-actor="'+id+'"]')?.focus({preventScroll:true})
    })
  }
  const [muted, setMuted] = useState(()=>readSetting('muted','0')==='1')
  const [music,setMusic] = useState(()=>readSetting('music','1')==='1')
  const [volume,setVolume] = useState(()=>Number(readSetting('volume','70')))
  const [error, setError] = useState('')
  const [screenMessage, setScreenMessage] = useState('')
  const campaign = snapshot.phase === 'campaign'
  const choosing = snapshot.phase === 'loadout'
  const shore = snapshot.levelId<0
  const battleLevel = engineRef.current?.getLevel() ?? LEVELS[0]
  const levelId = selectedLevel || snapshot.highestUnlockedLevel
  const selected = LEVELS[Math.min(levelId, snapshot.highestUnlockedLevel) - 1]

  useEffect(() => {
    if (!canvasRef.current) return
    try {
      const engine = new BeachGame(canvasRef.current, setSnapshot)
      engineRef.current = engine
      if(location.hash==='#siege') engine.startShore()
      if(location.hash==='#free') engine.startFree()
      setReady(true)
      Object.assign(window, {
        advanceTime: (ms: number) => engine.advanceTime(ms),
        render_game_to_text: () => JSON.stringify({
          ...engine.describe(),
          dialog: document.querySelector('[role=dialog]')?.getAttribute('aria-label'),
          actions: [...(document.querySelector('[role=dialog]') || document).querySelectorAll('button:not(:disabled)')].map(b => b.getAttribute('aria-label') || b.textContent)
        })
      })
      if (import.meta.env.DEV) Object.assign(window, { __bikini: { inspect: () => engine.getDiagnostics() } })
      return () => {
        engine.dispose()
        Reflect.deleteProperty(window, 'advanceTime')
        Reflect.deleteProperty(window, 'render_game_to_text')
        engineRef.current = null
        if (import.meta.env.DEV) Reflect.deleteProperty(window, '__bikini')
      }
    } catch (e) {
      console.error(e)
      setError('游戏加载失败，请重新加载页面。')
    }
  }, [])

  useEffect(()=>{
    engineRef.current?.setMuted(muted)
    engineRef.current?.setMusic(music, volume/100)
    try {
      localStorage.setItem('bikini-muted',muted?'1':'0')
      localStorage.setItem('bikini-music',music?'1':'0')
      localStorage.setItem('bikini-volume',String(volume))
    } catch { /* preferences remain in memory */ }
  },[muted,music,volume])
  useEffect(() => { engineRef.current?.setOverlayOpen(settings || !!gallery || mapOpen || help) }, [settings, gallery, mapOpen, help])
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.repeat || ['INPUT', 'SELECT', 'TEXTAREA'].includes((event.target as HTMLElement)?.tagName)) return
      if (event.code === 'KeyF' && document.fullscreenEnabled) { fullScreen(); return }
      if (event.code === 'Escape') {
        if(closeup){leaveCloseup();return}
        if(gallery){setGallery(null);return}
        if (mapOpen) { setMapOpen(false); return }
        if (help) { setHelp(false); return }
        if (settings) setSettings(false)
        else if (snapshot.phase === 'paused') engineRef.current?.togglePause()
        else if (choosing) engineRef.current?.returnToCampaign()
        else engineRef.current?.clearSelection()
        return
      }
      if (settings || gallery || help || mapOpen || choosing || campaign) return
      if (event.code==='KeyR') engineRef.current?.toggleRetire()
      else if (event.code==='KeyM') engineRef.current?.toggleMigration()
      else if (event.code === 'Space') { event.preventDefault(); engineRef.current?.togglePause() }
      else {
        const index = keys.indexOf(event.key.toLowerCase())
        const id = engineRef.current?.getSnapshot().loadout[index]
        if (index >= 0 && id) engineRef.current?.selectDefender(id)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [closeup,gallery, settings, campaign, choosing, help, mapOpen, snapshot.phase])

  const start = (level: number) => {
    setMapOpen(false)
    engineRef.current?.startLevel(level)
  }
  const fullScreen = () => {
    if (!document.fullscreenEnabled) { setScreenMessage('当前浏览器不支持全屏，仍可在窗口中继续游戏。'); return }
    const promise = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
    promise?.catch(() => setScreenMessage('当前浏览器不支持全屏，仍可在窗口中继续游戏。'))
  }
  const result = snapshot.phase === 'victory' || snapshot.phase === 'defeat'

  return (
    <main className={campaign ? 'app is-lobby' : 'app is-battle'}>
      <canvas className="game-canvas flat-canvas" ref={canvasRef} aria-label="比奇堡手绘战场" aria-hidden={campaign || choosing} />
      {campaign ? (
        <>
          <header className="lobby-header" hidden={!ready}>
            <IconButton title={music?'关闭音乐':'开启音乐'} active={!music} onClick={()=>setMusic(!music)}><Music/></IconButton>
            <IconButton title={muted ? '开启音效' : '关闭音效'} onClick={() => setMuted(!muted)}>{muted ? <VolumeX/> : <Volume2/>}</IconButton>
            <IconButton title="玩法说明" onClick={() => setHelp(true)}><CircleHelp /></IconButton>
            <IconButton title="设置" onClick={() => setSettings(true)}><Settings /></IconButton>
          </header>
          {engineRef.current && <Landing game={engineRef.current} s={snapshot} start={start} map={()=>{setSelectedLevel(snapshot.highestUnlockedLevel);setMapOpen(true)}} gallery={()=>setGallery('defenders')}/>}
        </>
      ) : !choosing && engineRef.current ? <Battle game={engineRef.current} s={snapshot} gallery={()=>setGallery('defenders')} settings={()=>setSettings(true)} /> : null}
      {mapOpen && campaign && <Modal title="冒险地图" onClose={() => setMapOpen(false)}>
        <div className="map-summary"><b>菠萝屋防线</b><span><Flag size={16}/>{snapshot.completedLevels.length} / 15</span></div>
        <div className="level-strip" aria-label="冒险关卡">
          {LEVELS.map(level => {
            const locked = level.id > snapshot.highestUnlockedLevel, done = snapshot.completedLevels.includes(level.id)
            return <button key={level.id} className={'level-node '+(done?'done':'')} aria-pressed={selected.id===level.id} disabled={locked} aria-label={'第 '+level.id+' 关 '+level.name} onClick={() => setSelectedLevel(level.id)} title={level.name}>
              <strong>{locked ? <LockKeyhole /> : String(level.id).padStart(2, '0')}</strong>{done && <Check/>}<small>{level.name}</small>
            </button>
          })}
        </div>
        <div className="stage-heading"><span>{selected.chapter} · 第 {selected.id} 关</span><h3>{selected.name}</h3><p>{selected.intro}</p></div>
        <div className="rewards"><span>通关解锁</span>{[selected.rewardDefender,selected.bonusDefender].map(id=>id && <div key={id}><Painted id={id}/>{DEFENDER_MAP[id].name}</div>)}</div>
        <button className="primary-button" onClick={() => start(selected.id)}><Play fill="currentColor"/>开始本关</button>
      </Modal>}
      {help && <Modal title="玩法说明" onClose={() => setHelp(false)}>
        <div className="lesson"><Painted id="spongebob"/><div><b>守住菠萝屋</b><p>点卡再点沙格，或直接把卡拖到沙格上。每路的单车能救场一次。用掉后再被闯入这一路，就会失守。</p></div></div>
        <div className="lesson"><Painted id="bun"/><div><b>收集美味蟹堡</b><p>点落下的蟹堡获得 25 份补给。冒险和蟹堡狂欢节也可以用鼠标划过收集。</p></div></div>
        <div className="lesson"><Painted id="spongebob_frost"/><div><b>五种形态可以同场</b><p>在自由对战切到「蟹堡狂欢节」，点「五形态」，就能带上泡泡射手、空手道、捕水母、大厨和冰霜形态。</p></div></div>
        <div className="controls">数字键选卡 · 空格暂停 · F 全屏<br/>右键或 Esc 取消选择，按 R 或点锅铲撤回。冒险与蟹堡狂欢节可点 <Move size={16}/> 免费迁移，撤回返还半价向下取整到 25 的倍数。</div>
        <button className="primary-button" onClick={()=>setHelp(false)}>知道了</button>
      </Modal>}
      {choosing && engineRef.current && <Draft key={snapshot.levelId} s={snapshot} game={engineRef.current} gallery={()=>setGallery('defenders')}/>}
      {snapshot.phase==='playing' && (snapshot.intro??0)>0 && engineRef.current && <Opening s={snapshot} game={engineRef.current}/>}
      {snapshot.phase==='playing' && !snapshot.waiting && !(snapshot.levelId===1&&!snapshot.stats.placed&&!snapshot.retiring&&!snapshot.migrating) && !snapshot.toast && !settings && !gallery &&
        (snapshot.retiring || snapshot.migrating || snapshot.selectedDefenderId || (snapshot.mode==='adventure' && snapshot.levelId===1 && !snapshot.stats.placed)) &&
        <div className="toast instruction">{snapshot.retiring ? (shore?'点击沙格撤回居民，不返还蟹堡':'点击居民撤回，返还约一半蟹堡') : snapshot.migrating ? (snapshot.movingResidentId ? '点击空沙格迁移，右键取消' : '点击一位已上场的居民') : snapshot.selectedDefenderId ? DEFENDER_MAP[snapshot.selectedDefenderId].title+' · 点沙格放置' : '点击上方海绵宝宝，再点中央沙格'}</div>}
      {snapshot.toast && !campaign && !choosing && !settings && !gallery && <div className="toast" role="status">{snapshot.toast}</div>}
      {!snapshot.storageAvailable && <div className="storage-warning">浏览器存储不可用，本次进度无法保存。</div>}
      {error && !settings && <Modal title="运行提示" onClose={() => setError('')}><p>{error}</p><button className="secondary-button" onClick={() => window.location.reload()}><RotateCcw />重新加载</button></Modal>}
      {snapshot.phase === 'paused' && !settings && !gallery && <Modal title="稍作休息" onClose={() => engineRef.current?.togglePause()}>
        <div className="pause-access">
          <button onClick={()=>setSettings(true)}><Settings/>设置</button>
          <button onClick={()=>engineRef.current?.setSpeed()}>速度 {snapshot.speed}×</button>
          <button onClick={()=>setGallery('defenders')}><BookOpen/>图鉴</button>
        </div>
        <button className="primary-button" onClick={() => engineRef.current?.togglePause()}><Play />继续防守</button>
        {shore && <button className="secondary-button" onClick={()=>snapshot.levelId===TIDELINE.id?engineRef.current?.startFree():engineRef.current?.startShore()}><Flag/>{snapshot.levelId===TIDELINE.id?'自由对战':'残局挑战'}</button>}
        <button className="secondary-button" onClick={() => engineRef.current?.restart()}><RotateCcw />重新开始</button>
        <button className="secondary-button" onClick={() => engineRef.current?.changeLoadout()}><Users />重新选阵</button>
        <button className="secondary-button" onClick={() => engineRef.current?.returnToCampaign()}><Home />返回主菜单</button>
      </Modal>}
      {result && !gallery && !settings && <Modal title={snapshot.phase === 'defeat' ? '防线失守' : snapshot.mode === 'adventure' && snapshot.levelId === LEVELS.length ? '十五关全部通关！' : '比奇堡守住了！'}>
        <div className={`result-emblem ${snapshot.phase}`}>{snapshot.phase === 'victory' ? <Trophy /> : <HeartCrack />}</div>
        {snapshot.unlockId && <div className="result-reward"><Painted id={snapshot.unlockId}/><div><span>新居民加入</span><h3>{DEFENDER_MAP[snapshot.unlockId].name}</h3></div></div>}
        {snapshot.unlockId && battleLevel.bonusDefender && <div className="result-reward"><Painted id={battleLevel.bonusDefender}/><div><span>新伙伴加入</span><h3>{DEFENDER_MAP[battleLevel.bonusDefender].name}</h3></div></div>}
        <div className="result-stats"><div><strong>{snapshot.stats.defeated}</strong><span>击退来敌</span></div><div><strong>{snapshot.stats.placed}</strong><span>居民部署</span></div><div><strong>{snapshot.stats.collected}</strong><span>蟹堡收入</span></div></div>
        {snapshot.phase === 'victory' && snapshot.mode === 'adventure' && snapshot.levelId < 15 && <button className="primary-button" onClick={() => engineRef.current?.startLevel(snapshot.levelId + 1)}>下一关<ChevronRight /></button>}
        <button className="secondary-button" onClick={() => engineRef.current?.restart()}><RotateCcw />再次挑战</button>
        {shore && <button className="secondary-button" onClick={()=>snapshot.levelId===TIDELINE.id?engineRef.current?.startFree():engineRef.current?.startShore()}><Flag/>{snapshot.levelId===TIDELINE.id?'自由对战':'残局挑战'}</button>}
        <button className="secondary-button" onClick={() => engineRef.current?.changeLoadout()}><Users />重新选阵</button>
        <button className="secondary-button" onClick={() => engineRef.current?.returnToCampaign()}><Home />返回主菜单</button>
      </Modal>}
      {settings && <Modal title="设置" onClose={() => { setScreenMessage(''); setSettings(false) }}>
        <label className="setting-row"><span>背景音乐</span><input aria-label="背景音乐" type="checkbox" checked={music} onChange={e=>setMusic(e.target.checked)}/></label>
        <label className="setting-row volume-row"><Music/><input aria-label="音乐音量" type="range" min="0" max="100" step="5" value={volume} onChange={e=>{setVolume(+e.target.value);setMusic(true)}}/><b>{volume}%</b></label>
        <label className="setting-row"><span>游戏音效</span><input type="checkbox" checked={!muted} onChange={e => { setMuted(!e.target.checked); engineRef.current?.setMuted(!e.target.checked) }} /></label>
        {screenMessage && <p role="status">{screenMessage}</p>}
        <button className="secondary-button" onClick={fullScreen}><Maximize />切换全屏</button>
        <button className="primary-button" onClick={() => { setSettings(false); setGallery('defenders') }}><BookOpen />打开比奇堡图鉴</button>
      </Modal>}
      {gallery && closeup && <Modal key="closeup" title="角色特写" wide onClose={closeGallery}>
        <Closeup id={closeup} ids={(gallery==='defenders'?DEFENDERS:ENEMIES).filter(item=>campaign||snapshot.mode==='challenge'||(gallery==='defenders'?snapshot.unlockedDefenders:snapshot.seenEnemies).includes(item.id)).map(item=>item.id)} level={snapshot.levelId} change={focusOn} back={leaveCloseup}/>
      </Modal>}
      {gallery && !closeup && <Modal title="比奇堡图鉴" wide onClose={closeGallery}>
        <div className="gallery-tabs segmented"><button className={gallery === 'defenders' ? 'active' : ''} onClick={() => setGallery('defenders')}><Users />比奇堡居民</button><button className={gallery === 'enemies' ? 'active' : ''} onClick={() => setGallery('enemies')}><Swords />来袭对手</button></div>
        <div key={gallery} className="almanac-grid" ref={catalogGrid} role="region" aria-label={gallery==='defenders'?'居民卡片':'对手卡片'}>
          {(gallery === 'defenders' ? DEFENDERS : ENEMIES).map(entry => {
            const known = snapshot.mode === 'challenge' || campaign || (gallery === 'defenders' ? snapshot.unlockedDefenders.includes(entry.id) : snapshot.seenEnemies.includes(entry.id))
            return <article key={entry.id} className={`almanac-card ${known ? '' : 'locked'}`}>
              <div className="portrait-stage">
                {known&&<button type="button" className="view-actor" aria-label={'放大查看 '+entry.name} data-actor={entry.id}
                  onClick={()=>{catalogPosition.current={top:catalogGrid.current?.scrollTop??0,id:entry.id};focusOn(entry.id)}}>＋</button>}
                {campaign && 'cost' in entry && !snapshot.unlockedDefenders.includes(entry.id) && <small>第 {LEVELS.find(l=>l.rewardDefender===entry.id || l.bonusDefender===entry.id)?.id} 关奖励</small>}
                <Painted id={entry.id}/></div>
              <h3>{known ? entry.name : '尚未发现'}</h3><span className="resident-role">{known ? entry.title : '冒险解锁'}</span>
              <p>{known ? entry.description : '未收录'}</p>
              {known && <dl><div><dt>{'cost' in entry ? '蟹堡' : '护盾'}</dt><dd>{'cost' in entry ? cardCost(snapshot.levelId,entry.id) : entry.shield}</dd></div><div><dt>生命</dt><dd>{entry.health}</dd></div><div><dt>{'healing' in entry ? '治疗' : '伤害'}</dt><dd>{'healing' in entry ? entry.healing : entry.damage}</dd></div></dl>}
            </article>
          })}
        </div>
      </Modal>}
    </main>
  )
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
  return <div className="modal-backdrop" onClick={e=>{ if(e.target===e.currentTarget) onClose?.() }}><div ref={ref} className={`modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}><header><h2>{title}</h2>{onClose && <IconButton title="关闭" onClick={onClose}><X /></IconButton>}</header><div className="modal-content">{children}</div></div></div>
}
