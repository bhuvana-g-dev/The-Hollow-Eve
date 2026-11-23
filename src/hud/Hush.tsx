import { useGame } from '../state/store'
import { useTouch } from '../state/touch'

/**
 * The "Hush." line and its strike ticks (story.md B14). Blood handwriting, lower left of
 * centre, quiet but readable. One tick per live strike. While the hero stays out of
 * hearing, the oldest tick dims step by step until the strike is forgiven.
 * Re-renders only when the strike count or the recovery step changes.
 */
export function HushMeter() {
  const { live, step } = useGame((s) => s.hush)
  const reduce = useGame((s) => s.reduceMotion)
  const steps = reduce ? 2 : 5
  // On the hill the line shows for the whole listening window, with no ticks (B14).
  const hold = useGame((s) => s.hushHold)
  const shown = live > 0 || hold
  return (
    <div className={`hush blood ${shown ? 'on' : ''} ${reduce ? 'still' : ''}`} role="status" aria-live="polite">
      <span className="hush-word">Hush.</span>
      <span className="ticks" aria-hidden="true">
        {Array.from({ length: live }, (_, i) => {
          // The oldest tick is the first one: it fades from full to 40% over the 20 s.
          const opacity = i === 0 ? 1 - 0.6 * (step / (steps - 1)) : 1
          return <i key={i} style={{ opacity }} />
        })}
      </span>
      <span className="sr-only">{live > 0 ? `Hush. ${live} of 3.` : hold ? 'Hush.' : ''}</span>
    </div>
  )
}

/** While the lantern is out: how to relight it. */
export function LanternHint() {
  const out = useGame((s) => s.fx.lanternOut)
  const hasMatches = useGame((s) => s.inventory.includes('matches'))
  const modal = useGame((s) => s.modal)
  const touch = useTouch((s) => s.on)
  if (!out || modal !== 'none') return null
  return (
    <div className="lantern-hint blood" role="status">
      {hasMatches && touch ? (
        'Hold Match to strike a match' // DRAFT UI text (story.md, slice 13)
      ) : hasMatches ? (
        <>
          Hold <kbd>R</kbd> to strike a match
        </>
      ) : (
        'Your lantern is out.'
      )}
    </div>
  )
}
