import { Component, type ReactNode } from 'react'
import { useSystem } from '../state/system'

interface Props {
  /** What failed, named on the error screen ("the 3D scene", "the game"). */
  area: string
  children: ReactNode
}

/**
 * Catches a crash below it (requirement 3.3). The error screen itself is drawn by App from
 * the system store (src/state/system.ts), so it shows even if this subtree is gone.
 */
export class ErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(e: unknown) {
    console.error(`Error in ${this.props.area}`, e)
    useSystem.getState().setFault({ kind: 'crash', area: this.props.area })
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
