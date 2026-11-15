import { useMemo, type CSSProperties, type ReactNode } from 'react'
import { tornPolygon } from './torn'

interface Props {
  seed: number
  className?: string
  children: ReactNode
  style?: CSSProperties
  label?: string
}

/** A sheet of torn paper. The shadow sits on the wrapper because clip-path would cut it off. */
export function Paper({ seed, className = '', children, style, label }: Props) {
  const clip = useMemo(() => tornPolygon(seed), [seed])
  return (
    <div className={`paper-wrap ${className}`} style={style} role="region" aria-label={label}>
      <div className="paper" style={{ clipPath: clip }}>
        {children}
      </div>
    </div>
  )
}
