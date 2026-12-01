import { useEffect, useRef, type RefObject } from 'react'

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function focusables(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true',
  )
}

/**
 * A menu with sub-views (Settings, Credits, Controls): when a sub-view closes, put focus back on
 * the button that opened it, not on the menu's first button (requirement 12.6). The opening
 * button carries `data-opens="<view name>"`.
 */
export function useReturnFocus(ref: RefObject<HTMLElement | null>, view: string, home: string) {
  const opener = useRef<string | null>(null)
  const prev = useRef(view)
  useEffect(() => {
    const was = prev.current
    prev.current = view
    if (was === view) return
    if (was === home) opener.current = view
    else if (view === home && opener.current) {
      ref.current?.querySelector<HTMLElement>(`[data-opens="${opener.current}"]`)?.focus()
      opener.current = null
    }
  }, [ref, view, home])
}

/**
 * Basic focus containment for a panel (requirement 12.6): on open, focus the first control
 * (unless something inside already has focus, e.g. an autoFocus button); Tab and Shift+Tab
 * wrap around inside the panel instead of leaving it.
 */
export function useFocusTrap(ref: RefObject<HTMLElement | null>, key?: unknown) {
  useEffect(() => {
    const root = ref.current
    if (!root) return
    if (!root.contains(document.activeElement)) (focusables(root)[0] ?? root).focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const list = focusables(root)
      if (list.length === 0) {
        e.preventDefault()
        return
      }
      const first = list[0]
      const last = list[list.length - 1]
      const active = document.activeElement
      if (e.shiftKey && (active === first || !root.contains(active))) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (active === last || !root.contains(active))) {
        e.preventDefault()
        first.focus()
      }
    }
    root.addEventListener('keydown', onKey)
    return () => root.removeEventListener('keydown', onKey)
  }, [ref, key])
}
