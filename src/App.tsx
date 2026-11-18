import { GameCanvas } from './scene/GameCanvas'
import { useGame } from './state/store'
import { GhostCursor } from './hud/GhostCursor'
import { LoadingScreen } from './hud/LoadingScreen'
import { TitleCard } from './hud/TitleCard'
import { BellsModal, ChoiceModal, ComboModal, DocModal, InventoryModal, LetterModal, MapModal, TalkModal } from './hud/Panels'
import { Caption, ContentWarning, EndCard, Fade, PausePrompt, Prompt, StartScreen } from './hud/Screens'
import { TaskPanel } from './hud/TaskPanel'
import { HushMeter, LanternHint } from './hud/Hush'
import { JourneyMapModal, MiniMap } from './hud/LiveMap'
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
  const playing = phase === 'playing' || phase === 'ended'
  return (
    <>
      <SvgDefs />
      {playing && <GameCanvas />}
      {phase === 'playing' && (
        <div className="hud">
          <TaskPanel />
          <Prompt />
          <Caption />
          <HushMeter />
          <LanternHint />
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
      {phase === 'loading' && <LoadingScreen />}
      {phase === 'title' && <TitleCard />}
      {phase === 'warning' && <ContentWarning />}
      {phase === 'start' && <StartScreen />}
      <EndCard />
      <Fade />
      <div className="vignette" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <GhostCursor />
      {import.meta.env.DEV && <DevNav />} {/* TEMP DEV: remove before submission */}
    </>
  )
}
