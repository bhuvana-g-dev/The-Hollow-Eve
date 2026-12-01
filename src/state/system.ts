/**
 * Faults the game cannot play through: no WebGL2, a lost WebGL context, or a crash.
 * Kept apart from the game store so a broken game state cannot hide the error screen.
 */
import { create } from 'zustand'
import { noteError } from '../core/faults'

export type Fault =
  | { kind: 'noWebGL2' }
  | { kind: 'contextLost' }
  /** `area` names what failed, for the error screen ("the 3D scene", "the game"). */
  | { kind: 'crash'; area: string }

interface SystemState {
  /** WebGL2 is available in this browser (checked once at start). */
  webgl2: boolean
  fault: Fault | null
  setFault: (f: Fault) => void
}

/** Ask the browser for a WebGL2 context once, then release it straight away. */
function detectWebGL2(): boolean {
  if (typeof document === 'undefined') return true
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2')
    if (!gl) return false
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

const webgl2 = detectWebGL2()

/**
 * Show the error screen when uncaught errors from our own code come in a burst (a frame loop
 * that throws every frame, say): no error boundary sees those. Errors from browser extensions
 * and other origins are ignored. Called once from main.tsx.
 */
export function watchRuntimeErrors() {
  if (typeof window === 'undefined') return
  let history: number[] = []
  window.addEventListener('error', (e) => {
    if (e.filename && !e.filename.startsWith(location.origin)) return
    const r = noteError(history, performance.now())
    history = r.history
    if (r.crashed) useSystem.getState().setFault({ kind: 'crash', area: 'the game' })
  })
}

export const useSystem = create<SystemState>((set, get) => ({
  webgl2,
  fault: webgl2 ? null : { kind: 'noWebGL2' },
  // The first fault wins: a crash after a lost context should still say the context was lost.
  setFault: (f) => {
    if (!get().fault) set({ fault: f })
  },
}))
