/**
 * DEV ONLY performance overlay (requirement 13.8): FPS, draw calls and triangles.
 * Toggle with the backquote key (`). Mounted inside the Canvas by GameCanvas only when
 * import.meta.env.DEV is true, so it is not part of a production build.
 *
 * The text goes straight into a DOM node through a ref, twice a second. Nothing per frame
 * touches React state, and the frame callback allocates nothing.
 */
import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'

export function PerfOverlay() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  const node = useRef<HTMLDivElement | null>(null)
  const shown = useRef(false)
  const acc = useRef({ frames: 0, time: 0 })

  // Handle for scripted measurements (task 2.6): the renderer, scene and camera. Dev builds only.
  useEffect(() => {
    const w = window as unknown as { __perf?: unknown }
    w.__perf = { gl, scene, camera }
    return () => {
      delete w.__perf
    }
  }, [gl, scene, camera])

  useEffect(() => {
    const el = document.createElement('div')
    el.setAttribute('aria-hidden', 'true')
    el.style.cssText =
      'position:fixed;right:8px;bottom:8px;z-index:10001;padding:4px 8px;font:12px/1.35 monospace;' +
      'color:#9f9;background:#000c;border:1px solid #363;white-space:pre;pointer-events:none;display:none'
    document.body.appendChild(el)
    node.current = el
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Backquote' || e.repeat) return
      shown.current = !shown.current
      el.style.display = shown.current ? 'block' : 'none'
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      el.remove()
      node.current = null
    }
  }, [])

  useFrame((_, dt) => {
    if (!shown.current || !node.current) return
    const a = acc.current
    a.frames++
    a.time += dt
    if (a.time < 0.5) return
    // gl.info is reset at each render, so this is the frame drawn just before this one.
    const r = gl.info.render
    node.current.textContent =
      `FPS ${Math.round(a.frames / a.time)}\ncalls ${r.calls}\ntris ${r.triangles}\n` +
      `geo ${gl.info.memory.geometries} tex ${gl.info.memory.textures}`
    a.frames = 0
    a.time = 0
  })

  return null
}
