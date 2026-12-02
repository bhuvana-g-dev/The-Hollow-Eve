import { useRef, useState, type KeyboardEvent } from 'react'
import { BELLS, ITEMS, LETTER, STONE } from '../core/content'
import { useFocusTrap } from './focus'
import { audio } from '../audio/audio'
import { findDocument } from '../core/documents'
import { ORIEL_TALK, TAM_ASKS, canLetHerFinish } from '../core/dialogue'
import { PapersList } from './Diary'
import { findInteractable, resolveInteraction } from '../core/flags'
import { useGame } from '../state/store'
import { Paper } from './Paper'
import { SmearText } from './Screens' // B14: the false name is a smear, never text (slice 10)

/** Esc closes the open panel (handled in Player.tsx). Focus starts on the first control and Tab stays inside. */
function useEscapeToClose() {
  const close = useGame((s) => s.closeModal)
  const ref = useRef<HTMLDivElement>(null)
  useFocusTrap(ref)
  return { ref, close }
}

/** Enter or Space on a focusable SVG target acts like a click (the map's places, req 12.6). */
const onActivate = (fn: () => void) => (e: KeyboardEvent<SVGGElement>) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    fn()
  }
}

export function InventoryModal() {
  const inventory = useGame((s) => s.inventory)
  const openModal = useGame((s) => s.openModal)
  const openDoc = useGame((s) => s.openDoc)
  const { ref, close } = useEscapeToClose()
  return (
    <div className="modal" ref={ref} tabIndex={-1} role="dialog" aria-label="Inventory">
      <Paper seed={101} className="sheet">
        <h2 className="blood title">Belongings</h2>
        {inventory.length === 0 && <p className="blood">Nothing yet.</p>}
        <ul className="inv">
          {inventory.map((id) => (
            <li key={id} className="blood">
              <div>
                <strong>{ITEMS[id].name}</strong>
                <div className="small">{ITEMS[id].description}</div>
              </div>
              {id === 'letter' && <button className="btn" onClick={() => openModal('letter', 'inventory')}>Read</button>}
              {id === 'map' && <button className="btn" onClick={() => openModal('map')}>Open</button>}
              {ITEMS[id].doc && <button className="btn" onClick={() => openDoc(ITEMS[id].doc!, 'inventory')}>Read</button>}
            </li>
          ))}
        </ul>
        {/* Slice 11: every paper read so far, to read again. */}
        <h3 className="blood title small-title papers-title">Papers you have read</h3>
        <PapersList back="inventory" />
        <button className="btn close" onClick={close}>Close <kbd>Esc</kbd></button>
      </Paper>
    </div>
  )
}

/** The letter: a single old page, nothing on the back. */
export function LetterModal() {
  const { ref, close } = useEscapeToClose()
  return (
    <div className="modal" ref={ref} tabIndex={-1} role="dialog" aria-label="Letter">
      <Paper seed={202} className="sheet letter old-paper">
        <div className="letter-text">
          {LETTER.lines.filter(Boolean).map((l, i) => (
            <p key={i} className="blood">{l}</p>
          ))}
        </div>
        <div className="row">
          <button className="btn" onClick={close}>Put it away <kbd>Esc</kbd></button>
        </div>
      </Paper>
    </div>
  )
}

/** Reader for notes, boards and pages found in the world (N1). Torn paper, blood ink. */
export function DocModal() {
  const docId = useGame((s) => s.docId)
  const { ref, close } = useEscapeToClose()
  const doc = docId ? findDocument(docId) : undefined
  if (!doc) return null
  return (
    <div className="modal" ref={ref} tabIndex={-1} role="dialog" aria-label={doc.title}>
      <Paper seed={404 + doc.id.length * 13} className="sheet letter">
        <h2 className="blood title small-title">{doc.title}</h2>
        <div className="letter-text doc-text">
          {doc.lines.map((l, i) => (
            <p key={i} className="blood">{l || '\u00a0'}</p>
          ))}
        </div>
        <div className="row">
          <button className="btn" onClick={close}>Put it down <kbd>Esc</kbd></button>
        </div>
      </Paper>
    </div>
  )
}

/**
 * The hearth stone (story.md B12, N12): choose three names in order and turn the stone.
 * The answer is in Dorrit's register. A wrong order only makes the stone shudder.
 */
export function ComboModal() {
  const tryStone = useGame((s) => s.tryStone)
  const { ref, close } = useEscapeToClose()
  const [order, setOrder] = useState<string[]>([])
  const pick = (n: string) => setOrder((o) => (o.includes(n) || o.length >= 3 ? o : [...o, n]))
  return (
    <div className="modal" ref={ref} tabIndex={-1} role="dialog" aria-label="The hearth stone">
      <Paper seed={505} className="sheet narrow">
        <h2 className="blood title small-title">The hearth stone</h2>
        <p className="blood">Three names are cut into the stone. It turns for three names, in an order.</p>
        <ol className="stone-slots blood" aria-label="Chosen order">
          {[0, 1, 2].map((i) => (
            <li key={i}>{order[i] ?? '\u2014'}</li>
          ))}
        </ol>
        <div className="row">
          {STONE.names.map((n) => (
            <button key={n} className="btn" onClick={() => pick(n)} disabled={order.includes(n)}>
              {n}
            </button>
          ))}
        </div>
        <div className="row">
          <button className="btn" onClick={() => setOrder([])}>Start again</button>
          <button
            className="btn danger"
            disabled={order.length < 3}
            onClick={() => {
              tryStone(order)
              setOrder([])
            }}
          >
            Turn the stone
          </button>
          <button className="btn" onClick={close}>Leave it <kbd>Esc</kbd></button>
        </div>
      </Paper>
    </div>
  )
}

/**
 * The Bell Gallery (story.md B12 8.4): six hanging bells. Strike six in the true order of
 * the Lamp Song (the music box, the chime). Each bell sounds as it is struck.
 */
export function BellsModal() {
  const tryBells = useGame((s) => s.tryBells)
  const { ref, close } = useEscapeToClose()
  const [seq, setSeq] = useState<string[]>([])
  const strike = (n: string) => {
    audio.bellNote(BELLS.freq[n])
    setSeq((s) => (s.length >= BELLS.answer.length ? s : [...s, n]))
  }
  return (
    <div className="modal" ref={ref} tabIndex={-1} role="dialog" aria-label="The bells">
      <Paper seed={606} className="sheet narrow">
        <h2 className="blood title small-title">The bells</h2>
        <p className="blood">A hand-lettered card: &ldquo;Say it as it was said.&rdquo;</p>
        <div className="row bells-row">
          {BELLS.notes.map((n, i) => (
            <button key={n} className="btn bell-btn" onClick={() => strike(n)} aria-label={`Bell ${i + 1}`}>
              {i + 1}
            </button>
          ))}
        </div>
        <p className="blood stone-slots" aria-label="Bells struck">
          {seq.length === 0 ? '\u2014' : seq.map(() => '\u2022').join(' ')}
        </p>
        <div className="row">
          <button className="btn" onClick={() => setSeq([])}>Start again</button>
          <button
            className="btn danger"
            disabled={seq.length < BELLS.answer.length}
            onClick={() => {
              tryBells(seq)
              setSeq([])
            }}
          >
            Let them ring
          </button>
          <button className="btn" onClick={close}>Step back <kbd>Esc</kbd></button>
        </div>
      </Paper>
    </div>
  )
}

/**
 * Oriel speaks (story.md B15, N11). The hero may ask any of the questions, in any order, then
 * she asks them to take the chair. Closing early (Esc) leaves the step undone: the chain
 * across the lane offers the dialogue again.
 */
export function TalkModal() {
  const finish = useGame((s) => s.finishTalk)
  const { ref, close } = useEscapeToClose()
  const [asked, setAsked] = useState<number[]>([])
  const [last, setLast] = useState<number | null>(null)
  const [closing, setClosing] = useState(false)
  const [reply, setReply] = useState<number | null>(null)
  const T = ORIEL_TALK
  const ask = (i: number) => {
    const next = asked.includes(i) ? asked : [...asked, i]
    setAsked(next)
    setLast(i)
    if (next.length === T.topics.length) setClosing(true)
  }
  const lines = reply !== null ? T.replies[reply].answer : closing ? T.closing : last !== null ? T.topics[last].answer : T.opening
  return (
    <div className="modal" ref={ref} tabIndex={-1} role="dialog" aria-label="Oriel speaks">
      <Paper seed={707} className="sheet letter">
        <h2 className="blood title small-title">{T.speaker}</h2>
        {last !== null && !closing && <p className="blood small">&ldquo;{T.topics[last].ask}&rdquo;</p>}
        {reply !== null && <p className="blood small">&ldquo;{T.replies[reply].say}&rdquo;</p>}
        <div className="letter-text doc-text" aria-live="polite">
          {lines.map((l, i) => (
            <p key={i} className="blood"><SmearText text={l} /></p>
          ))}
        </div>
        {!closing && (
          <div className="row talk-row">
            {T.topics.map((t, i) => (
              <button key={t.ask} className="btn" onClick={() => ask(i)} disabled={asked.includes(i)}>
                {t.ask}
              </button>
            ))}
            {/* Slice 11: she always tells you about your mother before she can be cut short. */}
            {canLetHerFinish(asked) && (
              <button className="btn" onClick={() => setClosing(true)}>Let her finish</button> /* DRAFT */
            )}
          </div>
        )}
        {closing && reply === null && (
          <div className="row talk-row">
            {T.replies.map((r, i) => (
              <button key={r.say} className="btn" onClick={() => setReply(i)}>
                {r.say}
              </button>
            ))}
          </div>
        )}
        <div className="row">
          {reply !== null ? (
            <button className="btn danger" onClick={finish} autoFocus>Turn to the pit</button> /* DRAFT */
          ) : (
            <button className="btn" onClick={close}>Step back <kbd>Esc</kbd></button>
          )}
        </div>
      </Paper>
    </div>
  )
}

/**
 * At the pit (story.md B12 `f_choice`): three things the hero can say to Tam. None of them is
 * a reply to a borrowed voice. Each is an interactable (`end_truth`, `end_lie`, `end_leave`).
 */
export function ChoiceModal() {
  const choose = useGame((s) => s.choose)
  const flags = useGame((s) => s.flags)
  const inventory = useGame((s) => s.inventory)
  const { ref, close } = useEscapeToClose()
  const options = ['end_truth', 'end_lie', 'end_leave'].map((id) => findInteractable(id)!)
  return (
    <div className="modal" ref={ref} tabIndex={-1} role="dialog" aria-label="Speak to the boy">
      <Paper seed={808} className="sheet narrow">
        <p className="blood">{TAM_ASKS}</p>
        <div className="talk-col">
          {options.map((d) => {
            const ok = resolveInteraction(d, flags, inventory).ok
            return (
              <button key={d.id} className="btn" onClick={() => choose(d.id)} disabled={!ok}>
                {d.label}
              </button>
            )
          })}
        </div>
        <div className="row">
          <button className="btn" onClick={close}>Not yet <kbd>Esc</kbd></button>{/* DRAFT */}
        </div>
      </Paper>
    </div>
  )
}

// DRAFT UI wording (not story): what to do before "Follow the route" works.
const MAP_NEXT_LOCATE = 'First, find the village on the map.'
const MAP_NEXT_TRACE = 'Next, trace the route.'
const MAP_NEXT_MARK = 'Next, find the mark on the route.'

export function MapModal() {
  const flags = useGame((s) => s.flags)
  const setFlag = useGame((s) => s.setFlag)
  const leaveHome = useGame((s) => s.leaveHome)
  const { ref, close } = useEscapeToClose()
  const located = !!flags.located_village
  const examined = !!flags.examined_map
  const marked = !!flags.found_mark
  const route = 'M96 330 C 170 300, 210 250, 270 235 S 380 200, 420 150 S 470 118, 486 96'

  return (
    <div className="modal" ref={ref} tabIndex={-1} role="dialog" aria-label="Map">
      <Paper seed={303} className="sheet map-sheet old-paper">
        <svg viewBox="0 0 600 420" className="map" role="img" aria-label="Old hand-drawn map">
          {/* hills, forest and river */}
          <g fill="none" stroke="#3a2a1a" strokeWidth="2" opacity=".55">
            <path d="M40 90 q18 -26 36 0 q18 -26 36 0" />
            <path d="M150 60 q20 -28 40 0 q20 -28 40 0" />
            <path d="M330 330 q16 -22 32 0 q16 -22 32 0" />
            <path d="M20 200 C 90 170, 120 240, 190 210 S 300 140, 330 70" stroke="#2a3a4a" strokeWidth="5" opacity=".5" />
          </g>
          <g fill="#2d2a1a" opacity=".45">
            {[[420, 300], [440, 318], [404, 322], [460, 296], [500, 330], [520, 300], [60, 270], [80, 292], [44, 300]].map(([x, y], i) => (
              <path key={i} d={`M${x} ${y} l7 -16 l7 16z`} />
            ))}
          </g>

          {/* Slice 11 (B9 Stage 2): the map's title, the villages on the road, and the pencil note. */}
          <text x="300" y="42" textAnchor="middle" className="map-text map-title">THE LAMP ROAD</text>
          <g className="map-stop" transform="translate(206 258)" aria-hidden="true">
            <rect x="-6" y="-5" width="10" height="8" fill="#3a2a1a" />
            <rect x="6" y="-2" width="8" height="6" fill="#3a2a1a" />
            <text y="30" textAnchor="middle" className="map-text map-small">Tallow Green</text>
          </g>
          <g className="map-stop" transform="translate(338 206)" aria-hidden="true">
            <rect x="-5" y="-4" width="9" height="7" fill="#3a2a1a" />
            <text y="-14" textAnchor="middle" className="map-text map-small">Dunmere</text>
          </g>
          <text x="584" y="404" textAnchor="end" className="map-text map-pencil">Keep to the lamps. Never the short way.</text>

          {/* route */}
          <path
            d={route}
            fill="none"
            stroke={examined ? '#7a0a0a' : '#5a4a3a'}
            strokeWidth={examined ? 4 : 2}
            strokeDasharray="10 9"
            opacity={examined ? 0.95 : 0.35}
            className={examined ? 'route-live' : ''}
          />

          {/* home */}
          <g transform="translate(96 330)">
            <rect x="-12" y="-10" width="24" height="18" fill="#3a2a1a" />
            <path d="M-16 -10 L0 -26 L16 -10z" fill="#2a1a10" />
            <text y="30" textAnchor="middle" className="map-text">Home</text>
          </g>

          {/* village */}
          <g
            transform="translate(486 90)"
            onClick={() => setFlag('located_village')}
            onKeyDown={onActivate(() => setFlag('located_village'))}
            tabIndex={0}
            className={`village ${located ? 'located' : ''}`}
            data-hot
            role="button"
            aria-label="Hollowdene, the village"
          >
            <circle r="44" fill="transparent" />
            {[[-16, 6], [0, -6], [16, 8], [-2, 16], [10, -14]].map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y})`}>
                <rect x="-6" y="-5" width="12" height="10" fill="#2b1d12" />
                <path d="M-8 -5 L0 -13 L8 -5z" fill="#1b1008" />
              </g>
            ))}
            {located && <text y="-30" textAnchor="middle" className="map-text blood">Hollowdene</text>}
          </g>

          {/* marked location */}
          {examined && (
            <g
              transform="translate(420 150)"
              onClick={() => setFlag('found_mark')}
              onKeyDown={onActivate(() => setFlag('found_mark'))}
              tabIndex={0}
              data-hot
              role="button"
              aria-label="Marked location"
              className={`mark ${marked ? 'found' : ''}`}
            >
              <circle r="22" fill="transparent" />
              <path d="M-10 -10 L10 10 M10 -10 L-10 10" stroke="#8a0b0b" strokeWidth="5" strokeLinecap="round" />
            </g>
          )}
        </svg>

        {/* The next thing to do, in words, while "Follow the route" cannot be used yet. */}
        {!marked && (
          <p className="blood map-next" id="map-next">
            {!located ? MAP_NEXT_LOCATE : !examined ? MAP_NEXT_TRACE : MAP_NEXT_MARK}
          </p>
        )}
        <div className="row">
          {located && !examined && (
            <button className="btn" onClick={() => setFlag('examined_map')}>Trace the route</button>
          )}
          {/* Always on the map, so the way out is visible at first glance. It works once the mark is
              found: she opens the door herself and walks out onto the street. */}
          <button
            className="btn danger"
            onClick={leaveHome}
            disabled={!marked}
            aria-describedby={marked ? undefined : 'map-next'}
            autoFocus={marked}
          >
            Follow the route
          </button>
          <button className="btn" onClick={close}>Fold it up <kbd>Esc</kbd></button>
        </div>
      </Paper>
    </div>
  )
}
