import { GameCanvas } from './scene/GameCanvas'
import { useGame, type Modal, type Phase } from './state/store'
import type { SceneId } from './core/content'
import { GhostCursor } from './hud/GhostCursor'
import { LoadingScreen } from './hud/LoadingScreen'
import { TitleCard } from './hud/TitleCard'
import { BellsModal, ChoiceModal, ComboModal, DocModal, InventoryModal, LetterModal, MapModal, TalkModal } from './hud/Panels'
import { Caption, ContentWarning, EndCard, Fade, FaultScreen, PauseMenu, PausePrompt, Prompt, StartScreen } from './hud/Screens'
import { ErrorBoundary } from './hud/ErrorBoundary'
import { useSystem } from './state/system'
import { TaskPanel } from './hud/TaskPanel'
import { DiaryModal, DiarySticker, IntroModal } from './hud/Diary'
import { HushMeter, LanternHint } from './hud/Hush'
import { JourneyMapModal, MiniMap } from './hud/LiveMap'
import { RotateNotice, TouchControls } from './hud/TouchControls'
import { DevNav } from './dev/DevNav' // TEMP DEV: remove before submission

/** SVG filters used by the CSS. Defined once, referenced by id. */
function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <filter id="bloodRough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" />
        </filter>
      </defs>
    </svg>
  )
}

export default function App() {
  const phase = useGame((s) => s.phase)
  const modal = useGame((s) => s.modal)
  const scene = useGame((s) => s.scene)
  const reduceMotion = useGame((s) => s.reduceMotion)
  const reduceFlicker = useGame((s) => s.reduceFlicker)
  // Without WebGL2 nothing after the loading screen can draw: only the notice is shown (req 3.1).
  const webgl2 = useSystem((s) => s.webgl2)
  const playing = (phase === 'playing' || phase === 'ended') && webgl2
  return (
    <>
      <SvgDefs />
      <ErrorBoundary area="the game">
        {playing && (
          <ErrorBoundary area="the 3D scene">
            <GameCanvas />
          </ErrorBoundary>
        )}
        <GameScreens phase={phase} modal={modal} scene={scene} reduceMotion={reduceMotion} reduceFlicker={reduceFlicker} webgl2={webgl2} />
      </ErrorBoundary>
      <FaultScreen />
      <div className="vignette" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <GhostCursor />
      {import.meta.env.DEV && <DevNav />} {/* TEMP DEV: remove before submission */}
    </>
  )
}

/** Everything drawn in the DOM over the canvas: HUD, menus and screens. */
function GameScreens(props: { phase: Phase; modal: Modal; scene: SceneId; reduceMotion: boolean; reduceFlicker: boolean; webgl2: boolean }) {
  const { phase, modal, scene, reduceMotion, reduceFlicker, webgl2 } = props
  if (!webgl2 && phase !== 'loading') return null
  return (
    <>
      {phase === 'playing' && (
        // `calm`: the in-game reduce-motion setting, for the CSS (requirement 7.9).
        // `noflash`: the in-game "Light flicker" setting, for the CSS flashes (the diary's candle, the first page's lightning; requirement 9.6).
        <div className={`hud ${reduceMotion ? 'calm' : ''} ${reduceFlicker ? 'noflash' : ''}`}>
          {/* First, so the rest of the HUD sits above its camera-drag layer. Phones and tablets only. */}
          <TouchControls />
          <TaskPanel />
          <Prompt />
          <Caption />
          <HushMeter />
          <LanternHint />
          {/* Slice 11: the diary sticker, the diary, and the first page of a new game. */}
          {/* Always mounted, so a line written while a panel was open still stirs it afterwards. */}
          <DiarySticker hidden={modal !== 'none'} />
          {modal === 'diary' && <DiaryModal />}
          {modal === 'intro' && <IntroModal />}
          {modal === 'inventory' && <InventoryModal />}
          {modal === 'letter' && <LetterModal />}
          {modal === 'doc' && <DocModal />}
          {modal === 'combo' && <ComboModal />}
          {modal === 'bells' && <BellsModal />}
          {modal === 'talk' && <TalkModal />}
          {modal === 'choice' && <ChoiceModal />}
          {scene === 'journey' && modal === 'none' && <MiniMap />}
          {modal === 'map' && (scene === 'journey' ? <JourneyMapModal /> : <MapModal />)}
          <PausePrompt />
        </div>
      )}
      <PauseMenu />
      {phase === 'loading' && <LoadingScreen />}
      {phase === 'title' && <TitleCard />}
      {phase === 'warning' && <ContentWarning />}
      {phase === 'start' && <StartScreen />}
      <EndCard />
      <Fade />
      <RotateNotice />
    </>
  )
}
