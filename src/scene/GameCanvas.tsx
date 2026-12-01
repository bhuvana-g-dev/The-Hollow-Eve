import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useThree, type RootState } from '@react-three/fiber'
import type * as THREE from 'three'
import { autosave, useGame } from '../state/store'
import { useSettings } from '../state/settings'
import { useSystem } from '../state/system'
import { PerfOverlay } from '../dev/PerfOverlay'
import { Player } from './Player'
import { House } from './HouseInterior'
import { Interior } from './Interiors'
import { Way } from './Way'
import { Hollow } from './Hollow'
import { Journey } from './Journey'
import { Room } from './Room'
import { Village } from './Village'

/**
 * Pixel ratio per quality preset: high up to 1.5 on sharp screens; low draws at three quarters of the
 * window size on any screen (task 2.6: at ratio 1 low and high were the same size on a 1x monitor).
 * The HUD is DOM, so only the 3D view gets softer.
 */
const DPR_LOW = 0.75
const DPR_HIGH: [number, number] = [1, 1.5]

/**
 * While paused, no frame loop runs at all (R3F frameloop "never"): the hero, the Listeners,
 * the walker and every effect hold still. R3F restarts its clock at 0 when the loop starts
 * again, so the elapsed time is put back; loops that stored clock times keep working.
 */
function PauseLoop() {
  const paused = useGame((s) => s.paused)
  const setFrameloop = useThree((s) => s.setFrameloop)
  const clock = useThree((s) => s.clock)
  const was = useRef(false)
  const saved = useRef(0)
  useEffect(() => {
    if (paused === was.current) return
    was.current = paused
    if (paused) {
      saved.current = clock.elapsedTime
      setFrameloop('never')
    } else {
      setFrameloop('always')
      clock.elapsedTime = saved.current
    }
  }, [paused, setFrameloop, clock])
  return null
}

/**
 * Field of view (task 3.1). The camera starts at the saved value (see `camera` below); this keeps it
 * in step with the Settings slider. Nothing runs per frame: the store tells us when the value
 * changes, and the projection matrix is rebuilt only then. While the game is paused the frame loop
 * is off, so the held frame is drawn once more to show the new view behind the pause menu (the
 * game itself does not step).
 */
function FovSync() {
  const camera = useThree((s) => s.camera)
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  useEffect(() => {
    if (!(camera as THREE.PerspectiveCamera).isPerspectiveCamera) return
    const cam = camera as THREE.PerspectiveCamera
    const apply = (fov: number) => {
      if (cam.fov === fov) return false
      cam.fov = fov
      cam.updateProjectionMatrix()
      return true
    }
    apply(useSettings.getState().fov)
    return useSettings.subscribe((s, prev) => {
      if (s.fov === prev.fov) return
      if (apply(s.fov) && useGame.getState().paused) gl.render(scene, cam)
    })
  }, [camera, gl, scene])
  return null
}

/** If the GPU drops the WebGL context: save, pause, and show the recovery screen (req 3.8). */
function watchContext(state: RootState) {
  const canvas = state.gl.domElement
  canvas.addEventListener('webglcontextlost', () => {
    // Quit to title unmounts the canvas, and R3F then releases the context on purpose with
    // forceContextLoss(). That is not a GPU failure, so it must not show the recovery screen.
    const { phase } = useGame.getState()
    if (!canvas.isConnected || (phase !== 'playing' && phase !== 'ended')) return
    autosave()
    useGame.getState().pause()
    useSystem.getState().setFault({ kind: 'contextLost' })
  })
}

export function GameCanvas() {
  const scene = useGame((s) => s.scene)
  const quality = useSettings((s) => s.quality)
  // Anti-aliasing is fixed when the WebGL context is made, so it is read once per canvas.
  const [glProps] = useState(() => ({
    antialias: useSettings.getState().quality === 'high',
    powerPreference: 'high-performance' as const,
    toneMappingExposure: 1.35,
  }))
  // Like anti-aliasing, the starting field of view is read once per canvas; FovSync handles later changes.
  const [initialFov] = useState(() => useSettings.getState().fov)
  return (
    <Canvas
      className="game-canvas"
      camera={{ fov: initialFov, near: 0.05, far: 120, position: [0, 2.5, 3] }}
      dpr={quality === 'low' ? DPR_LOW : DPR_HIGH}
      gl={glProps}
      onCreated={watchContext}
    >
      <PauseLoop />
      <FovSync />
      <Player />
      <Suspense fallback={null}>
        {scene === 'room' ? (
          <Room />
        ) : scene === 'journey' ? (
          <Journey />
        ) : scene === 'house' ? (
          <House />
        ) : scene === 'village' ? (
          <Village />
        ) : scene === 'way' ? (
          <Way />
        ) : scene === 'hollow' ? (
          <Hollow />
        ) : (
          <Interior scene={scene} />
        )}
      </Suspense>
      {import.meta.env.DEV && <PerfOverlay />}
    </Canvas>
  )
}
