import { GameCanvas } from './scene/GameCanvas'
import { useGame } from './state/store'
import { GhostCursor } from './hud/GhostCursor'
import { LoadingScreen } from './hud/LoadingScreen'
import { TitleCard } from './hud/TitleCard'
import { InventoryModal, LetterModal, MapModal } from './hud/Panels'
import { Caption, ContentWarning, EndCard, Fade, PausePrompt, Prompt, StartScreen } from './hud/Screens'
import { TaskPanel } from './hud/TaskPanel'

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
          {modal === 'inventory' && <InventoryModal />}
          {modal === 'letter' && <LetterModal />}
          {modal === 'map' && <MapModal />}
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
    </>
  )
}
