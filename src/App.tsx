import { newcomers, readLog } from './campaign/log'
import { Atlas } from './flat/Atlas'
import { NewPartner, Postcard } from './flat/Storybook'
import { OrderPad, Paddle, TurnSpatula } from './flat/Ocean'
import { SeaChange } from './flat/SeaChange'
import { Closeup } from './flat/Closeup'
import { Draft } from './flat/Draft'
import { Landing,Opening } from './flat/Landing'
import { Painted } from './flat/Desk'
import { adviceFor } from './flat/shore'
import { Album, Invitation } from './flat/Collection'
import { collectionFor, type Shelf } from './campaign/collection'
import { Battle, IconButton } from './Battle'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { CircleHelp, Music, Volume2, VolumeX, BookOpen, ChevronRight, HeartCrack, Maximize, Move, RotateCcw, Settings, Trophy, X } from 'lucide-react'
import { DEFENDER_MAP, LEVELS, RECRUITMENT, SPONGE_FORMS, defaultSave } from './campaign/data'
import { BeachGame } from './campaign/BeachGame'
import type { GameSnapshot } from './campaign/types'

const initial: GameSnapshot = {
  phase: 'campaign', mode: 'adventure', levelId: 1, resources: 200, homeHealth: 1, elapsed: 0, waveLabel: '第一潮', progress: 0,
  selectedDefenderId: '', ...defaultSave(), cooldowns: {}, speed: 1, retiring:false, migrating: false, movingResidentId: null, loadout: ['spongebob'], eligibleResidents: ['spongebob'], enemiesRemaining: 6, storageAvailable: true,
  toast: '', unlockId: '', stats: { defeated: 0, collected: 0, placed: 0 },
}

const keys = '1234567890'.split('')

function readSetting(key:string, fallback:string) {
  try { return localStorage.getItem('bikini-'+key) ?? fallback } catch { return fallback }
}
export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<BeachGame | null>(null)
  const [snapshot, setSnapshot] = useState(initial)
  const [ready, setReady] = useState(false)
  const [logs,setLogs] = useState(()=>[[],readLog(1),readLog(2)])
  const [mapOpen, setMapOpen] = useState(false)
  const [help, setHelp] = useState(false)
  const [settings, setSettings] = useState(false)
  const [gallery, setGallery] = useState<Shelf | null>(null)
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
  const slot = engineRef.current?.storySlot ?? 1
  const log = logs[slot]
  const book = gallery && collectionFor(gallery,snapshot,log)
  const nextFriend = help && RECRUITMENT.find(r=>!snapshot.unlockedDefenders.includes(r.id))
  const chapterKey = 'stage-'+battleLevel.id
  const briefing = snapshot.mode === 'adventure' && (choosing || (snapshot.phase==='playing' && snapshot.waiting)) &&
    !snapshot.completedLevels.includes(battleLevel.id) && !log.includes(chapterKey)
  const debut = briefing ? newcomers(battleLevel,log,snapshot.seenEnemies) : []
  function readPostcard() {
    const entries = [...log,chapterKey,...debut]
    setLogs(logs.map((list,index)=>index===slot?entries:list))
    try { localStorage.setItem('bikini-log-'+slot,JSON.stringify(entries)) } catch { /* session only */ }
  }

  useEffect(() => {
    if (!canvasRef.current) return
    try {
      const engine = new BeachGame(canvasRef.current, setSnapshot)
      engineRef.current = engine
      if(location.hash==='#free') engine.startFree()
      setReady(true)
      Object.assign(window, {
        advanceTime: (ms: number) => engine.advanceTime(ms),
        render_game_to_text: () => JSON.stringify({
          ...engine.describe(),
          screen: document.querySelector('.atlas')?'level-select':document.querySelector('.letter')?'story':engine.getSnapshot().phase,
          menuSelection: document.querySelector('.dock [aria-current="true"]')?.textContent,
          previewLevel: document.querySelector('.level-node[aria-pressed=true]')?.getAttribute('aria-label'),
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
  useLayoutEffect(() => {
    engineRef.current?.setOverlayOpen(!!briefing || settings || !!gallery || mapOpen || help)
  }, [settings, gallery, mapOpen, help, briefing])
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.repeat || ['INPUT', 'SELECT', 'TEXTAREA'].includes((event.target as HTMLElement)?.tagName)) return
      if (event.code === 'KeyF' && document.fullscreenEnabled) { fullScreen(); return }
      if (event.code === 'Escape') {
        if(briefing){engineRef.current?.returnToCampaign();return}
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
      if (settings || gallery || help || mapOpen || choosing || campaign || briefing) return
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
  }, [closeup,gallery, settings, campaign, choosing, help, mapOpen, snapshot.phase, briefing])

  const start = (level: number) => {
    setMapOpen(false)
    engineRef.current?.startLevel(level)
  }
  const fullScreen = () => {
    if (!document.fullscreenEnabled) { setScreenMessage('当前浏览器不支持全屏，仍可在窗口中继续游戏。'); return }
    const promise = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
    promise?.catch(() => setScreenMessage('当前浏览器不支持全屏，仍可在窗口中继续游戏。'))
  }
  const victory = snapshot.phase === 'victory'
  const result = victory || snapshot.phase === 'defeat'
  const finale = victory && snapshot.mode === 'adventure' && snapshot.levelId === LEVELS.length
  const scene = mapOpen?'map':campaign?'home':briefing?'story-'+snapshot.levelId:choosing?'draft':result?'result':'board'
  const actions = <div className="break-actions">
    <button onClick={() => engineRef.current?.restart()}><TurnSpatula/>{result?'再次挑战':'重新开始'}</button>
    <button onClick={() => engineRef.current?.changeLoadout()}><TurnSpatula/>重新选阵</button>
    <button onClick={() => engineRef.current?.returnToCampaign()}><TurnSpatula/>返回主菜单</button>
  </div>

  return (
    <main className={campaign ? 'app is-lobby' : 'app is-battle'}>
      <SeaChange scene={scene}/>
      <canvas className="game-canvas flat-canvas" ref={canvasRef} aria-label="比奇堡手绘战场" aria-hidden={campaign || choosing} />
      {campaign ? (
        <>
          <header className="lobby-header" hidden={!ready}>
            <IconButton title={music?'关闭音乐':'开启音乐'} active={!music} onClick={()=>setMusic(!music)}><Music/></IconButton>
            <IconButton title={muted ? '开启音效' : '关闭音效'} onClick={() => setMuted(!muted)}>{muted ? <VolumeX/> : <Volume2/>}</IconButton>
            <IconButton title="玩法说明" onClick={() => setHelp(true)}><CircleHelp /></IconButton>
            <IconButton title="设置" onClick={() => setSettings(true)}><Settings /></IconButton>
          </header>
          {engineRef.current && <Landing game={engineRef.current} s={snapshot} start={start} map={()=>setMapOpen(true)} gallery={()=>setGallery('defenders')}/>}
        </>
      ) : !choosing && engineRef.current ? <Battle game={engineRef.current} s={snapshot} gallery={()=>setGallery('defenders')} settings={()=>setSettings(true)} /> : null}
      {mapOpen && engineRef.current && <Modal key="atlas" title="选择关卡" variant="atlas" onClose={() => setMapOpen(false)}>
        <Atlas key={slot} s={snapshot} game={engineRef.current} start={level=>{
          if(snapshot.phase==='paused' && snapshot.levelId===level){
            setMapOpen(false)
            engineRef.current?.setOverlayOpen(false)
            engineRef.current?.togglePause()
          } else start(level)
        }}/>
      </Modal>}
      {briefing && <Modal key={'postcard-'+battleLevel.id} title={battleLevel.name} variant="letter" onClose={()=>engineRef.current?.returnToCampaign()}>
        <Postcard level={battleLevel} ids={debut} ready={readPostcard} choosing={choosing}/>
      </Modal>}
      {help && <Modal title="玩法说明" onClose={() => setHelp(false)}>
        <div className="lesson"><Painted id="spongebob"/><div><b>守住菠萝屋</b><p>点选伙伴再点沙格，也可以直接拖过去。第 4 关起守五路，每路的单车能救场一次。</p></div></div>
        <div className="lesson"><Painted id="bun"/><div><b>收集美味蟹堡</b><p>蟹老板首次出餐用 4.5 秒，之后每 10 秒送来 25 份蟹堡，点一下收取。冒险和蟹堡狂欢节还能用鼠标划过收集。</p></div></div>
        <div className="lesson"><Painted id="krabs"/><div><b>照看受伤的伙伴</b><p>衣服破了、头上冒汗，说明伙伴受了伤。冒险里可以用迁移把他换到后排。</p></div></div>
        {nextFriend && <div className="lesson"><Invitation stage={nextFriend.stage}/><div><b>下一位伙伴</b><p>通关第 {nextFriend.stage} 关「{LEVELS[nextFriend.stage-1].name}」就能收到新伙伴的来信。冒险中招募的伙伴也能参加自由对战。</p></div></div>}
        {SPONGE_FORMS.every(id=>snapshot.unlockedDefenders.includes(id))&&<div className="lesson"><Painted id="spongebob_frost"/><div><b>五种形态可以同场</b><p>选阵时点「五形态」，就能让海绵宝宝的五个形态一起出战。</p></div></div>}
        <div className="lesson"><Paddle back/><div><b>想再玩一次开头？</b><p>首页点「选择关卡」，左下角可切换存档。两份存档分别记录关卡、伙伴和登场介绍。</p></div></div>
        <div className="controls">数字键选卡 · 空格暂停 · F 全屏<br/>右键或 Esc 取消选择，按 R 或点锅铲撤回。冒险与蟹堡狂欢节可点 <Move size={16}/> 免费迁移，撤回返还半价向下取整到 25 的倍数。</div>
        <button className="primary-button" onClick={()=>setHelp(false)}>知道了</button>
      </Modal>}
      {choosing && engineRef.current && <Draft key={snapshot.levelId} s={snapshot} game={engineRef.current} gallery={()=>setGallery('defenders')}/>}
      {!briefing && snapshot.phase==='playing' && (snapshot.intro??0)>0 && engineRef.current && <Opening s={snapshot} game={engineRef.current}/>}
      {snapshot.phase==='playing' && !snapshot.waiting && !snapshot.tutorial && !snapshot.toast && !settings && !gallery &&
        (snapshot.retiring || snapshot.migrating || snapshot.selectedDefenderId) &&
        <div className="toast instruction">{snapshot.retiring ? (shore?'点击沙格撤回居民，不返还蟹堡':'点击居民撤回，返还约一半蟹堡') : snapshot.migrating ? (snapshot.movingResidentId ? '点击空沙格迁移，右键取消' : '点击一位已上场的居民') : DEFENDER_MAP[snapshot.selectedDefenderId].title+' · 点沙格放置'}</div>}
      {snapshot.toast && snapshot.phase==='playing' && !settings && !gallery && <div className="toast" role="status">{snapshot.toast}</div>}
      {!snapshot.storageAvailable && <div className="storage-warning">浏览器存储不可用，本次进度无法保存。</div>}
      {error && !settings && <Modal title="运行提示" onClose={() => setError('')}><p>{error}</p><button className="secondary-button" onClick={() => window.location.reload()}><RotateCcw />重新加载</button></Modal>}
      {snapshot.phase === 'paused' && !settings && !gallery && !mapOpen && <Modal title="稍作休息" variant="break" onClose={() => engineRef.current?.togglePause()}>
        <div className="break-status"><span>{snapshot.levelId>0?'第 '+snapshot.levelId+' 关 · ':''}{battleLevel.name}</span><i/>{snapshot.waveLabel}</div>
        <button className="primary-button" data-default onClick={() => engineRef.current?.togglePause()}><TurnSpatula/>继续防守</button>
        {actions}
        <div className="pause-access">
          {snapshot.mode==='adventure'&&<button onClick={()=>setMapOpen(true)}>选关</button>}
          <button onClick={()=>setSettings(true)}>设置</button>
          <button onClick={()=>engineRef.current?.setSpeed()}>速度 {snapshot.speed}×</button>
          <button onClick={()=>setGallery('defenders')}>图鉴</button>
        </div>
      </Modal>}
      {result && !gallery && !settings && <Modal variant="result" title={snapshot.unlockId?'新伙伴加入！':!victory ? '防线失守' : finale ? '秘方保住啦！' : '比奇堡守住了！'}>
        {snapshot.unlockId ? <NewPartner id={snapshot.unlockId}/> : <>
          <div className={`result-emblem ${snapshot.phase}`}>{victory ? <Trophy/> : <HeartCrack/>}</div>
          <p className="afterword">{!victory?adviceFor(battleLevel,snapshot.unlockedDefenders):finale?'海之霸的飞碟溜走了，蟹堡王又排起了长队。大家一起吃蟹堡吧！':battleLevel.name+' · 挑战成功'}</p>
        </>}
        <div className="result-stats"><div><strong>{snapshot.stats.defeated}</strong><span>击退对手</span></div><div><strong>{snapshot.stats.placed}</strong><span>伙伴上场</span></div><div><strong>{snapshot.stats.collected}</strong><span>收集蟹堡</span></div></div>
        {victory && snapshot.mode === 'adventure' && !finale && <button className="primary-button" onClick={() => start(snapshot.levelId + 1)}>下一关<ChevronRight /></button>}
        {actions}
      </Modal>}
      {settings && <Modal title="设置" onClose={() => { setScreenMessage(''); setSettings(false) }}>
        <label className="setting-row"><span>背景音乐</span><input aria-label="背景音乐" type="checkbox" checked={music} onChange={e=>setMusic(e.target.checked)}/></label>
        <label className="setting-row volume-row"><Music/><input aria-label="音乐音量" type="range" min="0" max="100" step="5" value={volume} onChange={e=>{setVolume(+e.target.value);setMusic(true)}}/><b>{volume}%</b></label>
        <label className="setting-row"><span>游戏音效</span><input type="checkbox" checked={!muted} onChange={e => { setMuted(!e.target.checked); engineRef.current?.setMuted(!e.target.checked) }} /></label>
        {screenMessage && <p role="status">{screenMessage}</p>}
        <button className="secondary-button" onClick={fullScreen}><Maximize />切换全屏</button>
        <button className="primary-button" onClick={() => { setSettings(false); setGallery('defenders') }}><BookOpen />打开比奇堡图鉴</button>
      </Modal>}
      {book && closeup && <Modal key="closeup" title="角色特写" wide onClose={closeGallery}>
        <Closeup id={closeup} ids={book.found.map(({actor})=>actor.id)} level={snapshot.levelId} change={focusOn} back={leaveCloseup}/>
      </Modal>}
      {gallery && book && !closeup && <Modal title="比奇堡图鉴" wide onClose={closeGallery}>
        <Album shelf={gallery} book={book} grid={catalogGrid} s={snapshot} change={setGallery} open={id=>{
          catalogPosition.current={top:catalogGrid.current?.scrollTop??0,id}
          focusOn(id)
        }}/>
      </Modal>}
    </main>
  )
}

function Modal({ title, children, onClose, wide = false, variant='' }: { title: string; variant?:string; children: ReactNode; onClose?: () => void; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const element = ref.current
    const first = element?.querySelector<HTMLElement>('[data-default]') ?? element?.querySelector<HTMLElement>('button:not(:disabled), input')
    first?.focus({preventScroll:true})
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
  return <div className="modal-backdrop" onClick={e=>{ if(e.target===e.currentTarget) onClose?.() }}><div ref={ref} className={`modal ${wide ? 'wide' : ''} ${variant}`} role="dialog" aria-modal="true" aria-label={title}>{variant!=='atlas'&&<OrderPad clip={variant==='break'}/>}<header><h2>{title}</h2>{onClose && <IconButton title="关闭" onClick={onClose}>{variant==='atlas'?<><Paddle back/><span className="atlas-back">返回</span></>:<X />}</IconButton>}</header><div className="modal-content">{children}</div></div></div>
}
