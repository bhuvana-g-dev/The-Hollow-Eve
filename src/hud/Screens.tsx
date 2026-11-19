import { INTERACTABLES } from '../core/content'
import { EPILOGUES } from '../core/dialogue'
import { useGame } from '../state/store'
import { Paper } from './Paper'

export function ContentWarning() {
  const accept = useGame((s) => s.acceptWarning)
  return (
    <div className="screen dark">
      <Paper seed={5} className="sheet narrow" label="Content warning">
        <h1 className="blood title">Before you begin</h1>
        <p className="blood">This game contains horror themes, darkness, loud sounds and brief flashes of light.</p>
        <p className="blood">Headphones are recommended. You can turn off flicker and motion on the next screen, or with your system&apos;s &ldquo;reduce motion&rdquo; setting.</p>
        <button className="btn" onClick={accept} autoFocus>I understand</button>
      </Paper>
    </div>
  )
}

/** Sound and motion switches, kept between visits. */
function SettingsRow() {
  const muted = useGame((s) => s.muted)
  const toggleMute = useGame((s) => s.toggleMute)
  const reduce = useGame((s) => s.reduceMotion)
  const toggleMotion = useGame((s) => s.toggleReduceMotion)
  return (
    <>
      <button className="btn small-btn" onClick={toggleMute} aria-pressed={!muted}>
        Sound: {muted ? 'off' : 'on'}
      </button>
      <button className="btn small-btn" onClick={toggleMotion} aria-pressed={!reduce}>
        Flicker and motion: {reduce ? 'off' : 'on'}
      </button>
    </>
  )
}

export function StartScreen() {
  const begin = useGame((s) => s.begin)
  const resume = useGame((s) => s.continueGame)
  const hasSave = useGame((s) => s.hasSave)
  const hero = useGame((s) => s.hero)
  const setHero = useGame((s) => s.setHero)
  return (
    <div className="screen dark">
      <Paper seed={9} className="sheet narrow" label="Start">
        <h1 className="blood title big">Kiroween Village</h1>
        <div className="row hero-pick" role="radiogroup" aria-label="Choose your character">
          {(['girl', 'boy'] as const).map((h) => (
            <button
              key={h}
              className={`btn ${hero === h ? 'danger' : ''}`}
              role="radio"
              aria-checked={hero === h}
              onClick={() => setHero(h)}
            >
              {h === 'girl' ? 'Girl' : 'Boy'}
            </button>
          ))}
        </div>
        <ul className="keys blood">
          <li><kbd>W A S D</kbd> move</li>
          <li><kbd>Mouse</kbd> camera</li>
          <li><kbd>Shift</kbd> run</li>
          <li><kbd>C</kbd> creep (hold)</li>
          <li><kbd>Q</kbd> hood the lamp (hold)</li>
          <li><kbd>R</kbd> strike a match (hold)</li>
          <li><kbd>E</kbd> interact</li>
          <li><kbd>Tab</kbd> belongings</li>
          <li><kbd>M</kbd> map</li>
          <li><kbd>J</kbd> objectives</li>
          <li><kbd>Esc</kbd> pause</li>
        </ul>
        <div className="row">
          <SettingsRow />
        </div>
        {hasSave ? (
          <div className="row">
            <button className="btn danger" onClick={resume} autoFocus>Continue</button>
            <button className="btn" onClick={begin}>New game</button>
          </div>
        ) : (
          <button className="btn" onClick={begin} autoFocus>Begin</button>
        )}
        <p className="blood small-note">Your progress is saved as you play.</p>
      </Paper>
    </div>
  )
}

/** Shown while the mouse is not captured (start, after Esc). */
export function PausePrompt() {
  const phase = useGame((s) => s.phase)
  const locked = useGame((s) => s.locked)
  const modal = useGame((s) => s.modal)
  const fade = useGame((s) => s.fade)
  if (phase !== 'playing' || locked || modal !== 'none' || fade) return null
  // Small and out of the way: the hero can still walk while the mouse is free.
  return (
    <div className="cam-hint blood">
      <span>Click the scene to turn the camera with the mouse</span>
      <SettingsRow />
    </div>
  )
}

export function EndCard() {
  const phase = useGame((s) => s.phase)
  const restart = useGame((s) => s.restart)
  const next = useGame((s) => s.endNext)
  const ending = useGame((s) => s.ending)
  if (phase !== 'ended') return null
  if (ending) {
    // Stage 9: the epilogue card for the ending reached (story.md B15, N14).
    const card = EPILOGUES[ending]
    return (
      <div className="screen dark">
        <Paper seed={88} className="sheet narrow" label={card.title}>
          <h1 className="blood title big">{card.title}</h1>
          <div className="end-lines">
            {card.lines.map((l, i) => (
              <p key={i} className="blood">{l}</p>
            ))}
          </div>
          <button className="btn" onClick={restart} autoFocus>Play again</button>
        </Paper>
      </div>
    )
  }
  return (
    <div className="screen dark">
      <Paper seed={77} className="sheet narrow" label="To be continued">
        <h1 className="blood title big">To be continued</h1>
        <p className="blood">{next}</p>
        <button className="btn" onClick={restart} autoFocus>Play again</button>
      </Paper>
    </div>
  )
}

export function Prompt() {
  const target = useGame((s) => s.target)
  const modal = useGame((s) => s.modal)
  if (!target || modal !== 'none') return null
  const def = INTERACTABLES.find((i) => i.id === target)
  if (!def) return null
  return (
    <div className="prompt blood" aria-live="polite">
      <kbd>E</kbd> {def.label}
    </div>
  )
}

export function Caption() {
  const caption = useGame((s) => s.caption)
  if (!caption) return null
  return (
    <div className="caption blood" key={caption.id} role="status">
      {caption.text}
    </div>
  )
}

export function Fade() {
  const fade = useGame((s) => s.fade)
  return <div className={`fade ${fade ? 'on' : ''}`} aria-hidden="true" />
}
