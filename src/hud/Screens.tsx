import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { INTERACTABLES } from '../core/content'
import { EPILOGUES, splitSmear, type EndingId } from '../core/dialogue'
import { HERO_WORDS, RECAP, fates } from '../core/diary'
import { SETTING_RANGES } from '../core/save'
import { captionShown } from '../core/captions'
import { useGame } from '../state/store'
import { useSettings } from '../state/settings'
import { useSystem } from '../state/system'
import { isTouch, useTouch } from '../state/touch'
import { requestGameLock } from '../state/lock'
import { resumeAction } from '../core/pause'
import { ControlsList } from './Controls'
import { useFocusTrap, useReturnFocus } from './focus'
import { Letter } from './Letter'
import { Paper } from './Paper'

/** Esc goes back one step in a menu (not out of the pause menu: resuming needs a click). */
function useEscapeBack(active: boolean, back: () => void) {
  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') back()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, back])
}

/**
 * The content warning, as an old letter found in an empty house. Printed type on realistic
 * paper (src/hud/Letter.tsx), not blood on `Paper`: the owner asked for this screen to read
 * as a premium, calm warning. The wording and the button are unchanged.
 */
export function ContentWarning() {
  const accept = useGame((s) => s.acceptWarning)
  const reduce = useGame((s) => s.reduceMotion)
  const ref = useRef<HTMLDivElement>(null)
  useFocusTrap(ref)
  return (
    <div className={`screen dark warning ${reduce ? 'calm' : ''}`} ref={ref}>
      <Letter seed={5} className="warning-letter" labelledBy="warning-title">
        {/* Task 2.8: at a large text size in a short window the text scrolls and the button stays in view. */}
        <div className="letter-scroll" tabIndex={0}>
          <h1 id="warning-title" className="letter-title">Before you begin</h1>
          <p>This game contains horror themes, darkness, loud sounds and brief flashes of light.</p>
          <p>Headphones are recommended. You can turn off light flicker and motion in Settings on the next screen, or with your system&apos;s &ldquo;reduce motion&rdquo; setting.</p>
        </div>
        <div className="letter-actions">
          <button className="btn-antique" onClick={accept} autoFocus>I understand</button>
        </div>
      </Letter>
    </div>
  )
}

/** An on/off switch row in the settings. */
function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: () => void }) {
  return (
    <div className="set-row">
      <span className="blood set-label">{label}</span>
      <button className="btn small-btn" onClick={onChange} aria-pressed={on} aria-label={label}>
        {on ? 'on' : 'off'}
      </button>
    </div>
  )
}

/** A slider row in the settings. `show` formats the value for the eye and for screen readers. */
function Slider(props: {
  id: string
  label: string
  value: number
  min: number
  max: number
  step: number
  show: (v: number) => string
  onChange: (v: number) => void
}) {
  const { id, label, value, min, max, step, show, onChange } = props
  return (
    <div className="set-row">
      <label className="blood set-label" htmlFor={id}>{label}</label>
      <input
        id={id}
        className="set-range"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={show(value)}
        onChange={(e) => onChange(Number(e.currentTarget.value))}
      />
      <output className="blood set-value" htmlFor={id}>{show(value)}</output>
    </div>
  )
}

const pct = (v: number) => `${Math.round(v * 100)}%`

/**
 * Settings (requirement 12.3), kept between visits. Reached from the start screen and the
 * pause menu. "Motion" is reduce-motion (bob, drips, sway, animated turns); "Light flicker"
 * is reduce-flicker (requirement 9.6). Until it is changed, light flicker follows motion.
 */
function SettingsPanel({ onBack }: { onBack: () => void }) {
  const muted = useGame((s) => s.muted)
  const toggleMute = useGame((s) => s.toggleMute)
  const reduce = useGame((s) => s.reduceMotion)
  const toggleMotion = useGame((s) => s.toggleReduceMotion)
  const reduceFlicker = useGame((s) => s.reduceFlicker)
  const toggleFlicker = useGame((s) => s.toggleReduceFlicker)
  const st = useSettings()
  const R = SETTING_RANGES
  return (
    <div className="settings">
      <div className="sheet-scroll">
      <h2 className="blood title small-title">Settings</h2>
      <Toggle label="Sound" on={!muted} onChange={toggleMute} />
      <Slider id="set-volume" label="Volume" value={st.volume} min={R.volume.min} max={R.volume.max} step={0.05} show={pct} onChange={st.setVolume} />
      {/* DRAFT: labels are filler (task 3.2), listed in story.md. */}
      <Slider id="set-music" label="Music volume" value={st.musicVolume} min={R.musicVolume.min} max={R.musicVolume.max} step={0.05} show={pct} onChange={st.setMusicVolume} />
      <Slider id="set-effects" label="Effects volume" value={st.effectsVolume} min={R.effectsVolume.min} max={R.effectsVolume.max} step={0.05} show={pct} onChange={st.setEffectsVolume} />
      <Toggle label="Subtitles" on={st.subtitles} onChange={() => st.setSubtitles(!st.subtitles)} />
      {!st.subtitles && (
        // Slice 11: nothing said is lost with subtitles off.
        <p className="blood small-note">Off: every line is still written in your diary (<kbd>N</kbd>), under &ldquo;Voices in the dark&rdquo;.</p>
      )}
      <Slider
        id="set-sens"
        label="Mouse sensitivity"
        value={st.sensitivity}
        min={R.sensitivity.min}
        max={R.sensitivity.max}
        step={0.1}
        show={(v) => `x${v.toFixed(1)}`}
        onChange={st.setSensitivity}
      />
      {/* DRAFT: label and degree format are filler (task 3.1), listed in story.md. */}
      <Slider
        id="set-fov"
        label="Field of view"
        value={st.fov}
        min={R.fov.min}
        max={R.fov.max}
        step={5}
        show={(v) => `${Math.round(v)} degrees`}
        onChange={st.setFov}
      />
      <Toggle label="Invert camera up/down" on={st.invertY} onChange={() => st.setInvertY(!st.invertY)} />
      <Toggle label="Motion" on={!reduce} onChange={toggleMotion} />
      <Toggle label="Light flicker" on={!reduceFlicker} onChange={toggleFlicker} />
      <Slider id="set-scale" label="Text size" value={st.uiScale} min={R.uiScale.min} max={R.uiScale.max} step={0.05} show={pct} onChange={st.setUiScale} />
      <div className="set-row" role="radiogroup" aria-label="Quality">
        <span className="blood set-label">Quality</span>
        <span className="set-choices">
          {(['low', 'high'] as const).map((q) => (
            <button
              key={q}
              className={`btn small-btn ${st.quality === q ? 'danger' : ''}`}
              role="radio"
              aria-checked={st.quality === q}
              onClick={() => st.setQuality(q)}
            >
              {q === 'low' ? 'Low' : 'High'}
            </button>
          ))}
        </span>
      </div>
      <p className="blood small-note">Low quality draws fewer pixels. Edge smoothing changes the next time the game view opens.</p>
      </div>
      <div className="sheet-foot">
        <div className="row">
          <button className="btn" onClick={onBack}>Back <kbd>Esc</kbd></button>
        </div>
      </div>
    </div>
  )
}

export function StartScreen() {
  const begin = useGame((s) => s.begin)
  const resume = useGame((s) => s.continueGame)
  const hasSave = useGame((s) => s.hasSave)
  const saveStatus = useGame((s) => s.saveStatus)
  const hero = useGame((s) => s.hero)
  const setHero = useGame((s) => s.setHero)
  const [view, setView] = useState<'main' | 'settings' | 'confirm' | 'credits'>('main')
  const ref = useRef<HTMLDivElement>(null)
  useFocusTrap(ref, view)
  useReturnFocus(ref, view, 'main')
  useEscapeBack(view !== 'main', () => setView('main'))

  if (view === 'credits') {
    // CC-BY 4.0 asks for the author's name and the license. Details are kept in ASSETS.md.
    return (
      <div className="screen dark" ref={ref}>
        <Paper seed={23} className="sheet narrow" label="Credits">
          <div className="sheet-scroll">
            <h2 className="blood title small-title">Credits</h2>
            <p className="blood">&ldquo;Terrifying Hooded Horror Woman&rdquo; by Purple.Point (CC BY 4.0)</p>
            <p className="blood">&ldquo;Lady Doc&rdquo; by pragneshmali99 (CC BY 4.0)</p>
            <p className="blood">&ldquo;Mr Man Walking&rdquo; by Instinto Ideal Studio (CC BY 4.0)</p>
            <p className="blood small-note">Fonts: Reenie Beanie, Pirata One, IM Fell English and EB Garamond (SIL Open Font License). Every sound is made in code.</p>
          </div>
          <div className="sheet-foot">
            <div className="row">
              <button className="btn" onClick={() => setView('main')} autoFocus>Back <kbd>Esc</kbd></button>
            </div>
          </div>
        </Paper>
      </div>
    )
  }

  if (view === 'settings') {
    return (
      <div className="screen dark" ref={ref}>
        <Paper seed={19} className="sheet narrow" label="Settings">
          <SettingsPanel onBack={() => setView('main')} />
        </Paper>
      </div>
    )
  }
  if (view === 'confirm') {
    // Requirement 11.6: a new game erases the saved one, so ask first.
    return (
      <div className="screen dark" ref={ref}>
        <Paper seed={29} className="sheet narrow" label="Start a new game">
          <h2 className="blood title small-title">Start a new game?</h2>
          <p className="blood">This erases your saved progress.</p>
          <div className="row">
            <button className="btn" onClick={() => setView('main')} autoFocus>Keep my save</button>
            <button className="btn danger" onClick={begin}>Erase and begin</button>
          </div>
        </Paper>
      </div>
    )
  }
  return (
    <div className="screen dark" ref={ref}>
      <Paper seed={9} className="sheet narrow start-sheet" label="Start">
        {/* Task 2.8: at a large text size in a short window this part scrolls; the main buttons below stay in view. */}
        <div className="sheet-scroll">
        <h1 className="blood title big">Kiroween Village</h1>
        {saveStatus === 'corrupt' || saveStatus === 'version' ? (
          // DRAFT: wording (task 2.7, requirement 11.5). A save that cannot be read is kept until a new game starts.
          <p className="blood small-note" role="status">
            {saveStatus === 'version'
              ? 'A save from another version of the game was found. It cannot be loaded here. Beginning a new game will erase it.'
              : 'A saved game was found, but it is damaged and cannot be loaded. Beginning a new game will erase it.'}
          </p>
        ) : null}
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
        <ControlsList />
        <p className="blood small-note">Your progress is saved as you play.</p>
        </div>
        <div className="sheet-foot">
          <div className="row">
            <button className="btn small-btn" data-opens="settings" onClick={() => setView('settings')}>Settings</button>
            <button className="btn small-btn" data-opens="credits" onClick={() => setView('credits')}>Credits</button>
          </div>
          {hasSave ? (
            <div className="row">
              <button className="btn danger" onClick={resume} autoFocus>Continue</button>
              <button className="btn" data-opens="confirm" onClick={() => setView('confirm')}>New game</button>
            </div>
          ) : (
            <button className="btn" onClick={begin} autoFocus>Begin</button>
          )}
        </div>
      </Paper>
    </div>
  )
}

/** Shown while the mouse is not captured but the game is not paused (a lock the browser refused). */
export function PausePrompt() {
  const phase = useGame((s) => s.phase)
  const locked = useGame((s) => s.locked)
  const modal = useGame((s) => s.modal)
  const fade = useGame((s) => s.fade)
  const paused = useGame((s) => s.paused)
  // Touch screens turn the camera by dragging and have their own Pause button.
  const touch = useTouch((s) => s.on)
  // The browser can refuse the mouse (a lock right after Esc, a denied request). `pointerlockerror`
  // says so; a lock that works clears it.
  const [refused, setRefused] = useState(false)
  useEffect(() => {
    const onError = () => setRefused(true)
    const onChange = () => setRefused(false)
    document.addEventListener('pointerlockerror', onError)
    document.addEventListener('pointerlockchange', onChange)
    return () => {
      document.removeEventListener('pointerlockerror', onError)
      document.removeEventListener('pointerlockchange', onChange)
    }
  }, [])
  if (phase !== 'playing' || locked || modal !== 'none' || fade || paused || touch) return null
  // Small and out of the way: the hero can still walk while the mouse is free.
  return (
    <div className="cam-hint blood">
      <span>{refused ? 'The browser kept the mouse back. Click the scene to try again' : 'Click the scene to turn the camera with the mouse'}</span>
      <span><kbd>Esc</kbd> pause</span>
    </div>
  )
}

/** The pause menu (requirements 2.7, 11.2): Resume, Settings, Controls, Quit to title. */
export function PauseMenu() {
  const paused = useGame((s) => s.paused)
  const phase = useGame((s) => s.phase)
  const fault = useSystem((s) => s.fault)
  if (!paused || phase !== 'playing' || fault) return null
  return <PauseSheet />
}

function PauseSheet() {
  const resume = useGame((s) => s.resume)
  const quit = useGame((s) => s.quitToTitle)
  const [view, setView] = useState<'menu' | 'settings' | 'controls'>('menu')
  const ref = useRef<HTMLDivElement>(null)
  useFocusTrap(ref, view)
  useReturnFocus(ref, view, 'menu')
  useEscapeBack(view !== 'menu', () => setView('menu'))
  const onResume = () => {
    resume()
    // Inside this click, so the browser accepts the lock. A panel that was open when the game
    // paused (tab hidden) keeps the mouse free.
    if (resumeAction(useGame.getState(), isTouch()).relock) requestGameLock()
  }
  return (
    <div className="screen dim pause" ref={ref} role="dialog" aria-modal="true" aria-label="Paused">
      <Paper seed={61} className="sheet narrow">
        {view === 'settings' ? (
          <SettingsPanel onBack={() => setView('menu')} />
        ) : view === 'controls' ? (
          <>
            <h2 className="blood title small-title">Controls</h2>
            <ControlsList />
            <div className="row">
              <button className="btn" onClick={() => setView('menu')}>Back <kbd>Esc</kbd></button>
            </div>
          </>
        ) : (
          <>
            <h1 className="blood title">Paused</h1>
            <div className="talk-col">
              <button className="btn danger" onClick={onResume} autoFocus>Resume</button>
              <button className="btn" data-opens="settings" onClick={() => setView('settings')}>Settings</button>
              <button className="btn" data-opens="controls" onClick={() => setView('controls')}>Controls</button>
              <button className="btn" onClick={quit}>Quit to title</button>
            </div>
            <p className="blood small-note">Your progress is saved. Quit keeps it for Continue.</p>
          </>
        )}
      </Paper>
    </div>
  )
}

/**
 * No WebGL2, a lost WebGL context, or a crash (requirements 3.1, 3.3, 3.8).
 * // DRAFT: all wording on this screen is filler, listed in story.md ("Draft content added for the error paths").
 */
export function FaultScreen() {
  const fault = useSystem((s) => s.fault)
  const phase = useGame((s) => s.phase)
  const ref = useRef<HTMLDivElement>(null)
  useFocusTrap(ref, `${fault?.kind}-${phase}`)
  // The loading screen draws nothing in WebGL, so it plays out before the unsupported notice.
  if (!fault || (fault.kind === 'noWebGL2' && phase === 'loading')) return null
  const reload = () => location.reload()
  return (
    <div className="screen dark fault" ref={ref} role="alertdialog" aria-modal="true" aria-labelledby="fault-title">
      <Paper seed={47} className="sheet narrow">
        {fault.kind === 'noWebGL2' ? (
          <>
            <h1 id="fault-title" className="blood title">This browser cannot draw the game</h1>
            <p className="blood">The game needs WebGL2, and this browser or its graphics driver does not offer it.</p>
            <p className="blood">Try a current Chrome, Edge or Firefox on a desktop computer, with hardware acceleration turned on in the browser settings.</p>
            <button className="btn" onClick={reload}>Try again</button>
          </>
        ) : fault.kind === 'contextLost' ? (
          <>
            <h1 id="fault-title" className="blood title">The picture was lost</h1>
            <p className="blood">The graphics card stopped drawing the game (the WebGL context was lost). Your progress has been saved.</p>
            <button className="btn" onClick={reload}>Reload</button>
          </>
        ) : (
          <>
            <h1 id="fault-title" className="blood title">Something went wrong</h1>
            <p className="blood">An error stopped {fault.area}. Your progress is saved every few seconds.</p>
            <button className="btn" onClick={reload}>Try again</button>
          </>
        )}
      </Paper>
    </div>
  )
}

/**
 * Stage 9's close (slice 11): the epilogue card, then what happened in Hollowdene, then what
 * became of everyone under the ending reached. Lines write themselves in, one by one.
 */
function EndingPages({ ending }: { ending: EndingId }) {
  const restart = useGame((s) => s.restart)
  const flags = useGame((s) => s.flags)
  const reduceMotion = useGame((s) => s.reduceMotion)
  const [page, setPage] = useState<0 | 1 | 2>(0)
  const ref = useRef<HTMLDivElement>(null)
  useFocusTrap(ref, page)
  const card = EPILOGUES[ending]
  const ink = (i: number) => ({ '--i': i }) as CSSProperties
  return (
    <div className={`screen dark ending-screen ${reduceMotion ? 'calm' : ''}`} ref={ref}>
      <div className="ending-embers" aria-hidden="true" />
      {page === 0 && (
        // The epilogue card for the ending reached (story.md B15, N14).
        <Paper seed={88} className="sheet narrow ending-sheet" label={card.title}>
          <div className="sheet-scroll">
            <h1 className="blood title big">{card.title}</h1>
            <div className="end-lines">
              {card.lines.map((l, i) => (
                <p key={i} className="blood ink ink-new" style={ink(i)}>{l}</p>
              ))}
            </div>
          </div>
          <div className="sheet-foot">
            <div className="row">
              <button className="btn" onClick={restart}>Play again</button>
              <button className="btn danger" onClick={() => setPage(1)} autoFocus>What really happened</button>
            </div>
          </div>
        </Paper>
      )}
      {page === 1 && (
        <Paper seed={131} className="sheet ending-sheet" label={RECAP.title}>
          <h2 className="blood title small-title">{RECAP.title}</h2>
          <div className="letter-text recap-text">
            {RECAP.lines.map((l, i) => (
              <p key={i} className="blood ink ink-new" style={ink(i)}>{l}</p>
            ))}
            <div className="revelation">
              {RECAP.revelation.map((l, i) => (
                <p key={i} className="blood ink ink-new" style={ink(RECAP.lines.length + i)}>{l}</p>
              ))}
            </div>
          </div>
          <div className="sheet-foot">
            <div className="row">
              <button className="btn danger" onClick={() => setPage(2)} autoFocus>What became of them</button>
            </div>
          </div>
        </Paper>
      )}
      {page === 2 && (
        <Paper seed={173} className="sheet ending-sheet" label="What became of them">
          <div className="sheet-scroll">
            <h2 className="blood title small-title">What became of them</h2>
            <p className="blood hero-words ink ink-new" style={ink(0)}>
              <span className="small">AT THE PIT</span> {HERO_WORDS[ending]}
            </p>
            <ul className="fates">
              {fates(ending, flags).map((f, i) => (
                <li key={f.who} className="blood ink ink-new" style={ink(i + 1)}>
                  <strong>{f.who}.</strong> {f.what}
                </li>
              ))}
            </ul>
          </div>
          <div className="sheet-foot">
            <div className="row">
              <button className="btn" onClick={() => setPage(1)}>Back</button>
              <button className="btn danger" onClick={restart} autoFocus>Play again</button>
            </div>
          </div>
        </Paper>
      )}
    </div>
  )
}

export function EndCard() {
  const phase = useGame((s) => s.phase)
  const restart = useGame((s) => s.restart)
  const next = useGame((s) => s.endNext)
  const ending = useGame((s) => s.ending)
  if (phase !== 'ended') return null
  if (ending) return <EndingPages ending={ending} />
  return <ToBeContinued next={next} restart={restart} />
}

/** The "To be continued" card. Tab stays on it (task 2.8: the keyboard probe saw Tab land on the page behind). */
function ToBeContinued({ next, restart }: { next: string; restart: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useFocusTrap(ref)
  return (
    <div className="screen dark" ref={ref}>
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

/**
 * A line of words where the false name, if any, is a blood smear and never text (story.md B14,
 * slice 10). Screen readers hear a description of the mark, not the block characters.
 */
export function SmearText({ text }: { text: string }) {
  const parts = splitSmear(text)
  if (parts.length === 1 && parts[0] !== null) return <>{parts[0]}</>
  return (
    <>
      {parts.map((part, i) =>
        part === null ? (
          <span key={i} className="smear" role="img" aria-label="a name you do not know" /> // DRAFT label
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  )
}

export function Caption() {
  const caption = useGame((s) => s.caption)
  // Requirement 10.8: captions can be turned off in the settings (on by default).
  const subtitles = useSettings((s) => s.subtitles)
  if (!caption || !captionShown(caption, subtitles)) return null
  return (
    <div className="caption blood" key={caption.id} role="status">
      <SmearText text={caption.text} />
    </div>
  )
}

export function Fade() {
  const fade = useGame((s) => s.fade)
  return <div className={`fade ${fade ? 'on' : ''}`} aria-hidden="true" />
}
