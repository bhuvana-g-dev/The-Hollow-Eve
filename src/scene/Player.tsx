import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useGame } from '../state/store'
import { useSettings } from '../state/settings'
import { pad } from '../state/touch'
import { requestGameLock } from '../state/lock'
import { escapeAction, shouldPause } from '../core/pause'
import { WORLD, ZONES, blockingProps } from '../core/content'
import { boxFromCentre, expand, move, segmentEnter } from '../core/collision'
import { findInteractable, isAvailable, missingSubText, zoneReady } from '../core/flags'
import { candidatesFor, pickTarget } from '../core/targeting'
import { HeroAvatar, type Motion, type Rig } from './Hero'
import { flickerFactor } from './fx'
import { constrainToRoads, groundY } from '../core/journey'
import { live, trackTrail } from '../state/live'
import { encounter } from '../state/encounter'
import { LAMPLIGHTER } from '../core/walker'
import { cues } from '../state/cues' // journey slice 10: the lantern warms
import { audio } from '../audio/audio'
import { newPose, roomLeave, streetWalk } from '../core/departure'

/** The cutscene's pose, written every frame and never reallocated. */
const POSE = newPose()

/** The lantern's colour before and after the hooded lamp is taken (journey slice 10). Reused every frame. */
const LANTERN_COLD = new THREE.Color('#ffb765')
const LANTERN_WARM = new THREE.Color('#ff9a45')

const RADIUS = 0.3
const WALK = 2.0
const RUN = 3.6
/** Creeping (C held) is 40% of walking speed (story.md B14). */
const CREEP = WALK * 0.4
const SENS = 0.0025
/** A finger drag turns the camera this much faster than the mouse (a thumb travels less). */
const TOUCH_LOOK = 1.6
const MIN_PITCH = -0.15
const MAX_PITCH = 1.1

/** Camera rig per scene: distance behind the hero and the height it looks at. */
const CAM = {
  room: { dist: 2.2, look: 1.3, ceiling: 2.6, lantern: 3 },
  village: { dist: 3.8, look: 1.4, ceiling: 99, lantern: 9 },
  journey: { dist: 3.0, look: 1.55, ceiling: 999, lantern: 12 },
  house: { dist: 2.4, look: 1.3, ceiling: 2.7, lantern: 4 },
  // Stage 7 interiors: the same room size as the Keeper's House.
  school: { dist: 2.4, look: 1.3, ceiling: 2.7, lantern: 4 },
  reeve: { dist: 2.4, look: 1.3, ceiling: 2.7, lantern: 4 },
  hallam: { dist: 2.4, look: 1.3, ceiling: 2.7, lantern: 4 },
  // Stage 8: tunnels and low rooms. The lantern is most of the light.
  way: { dist: 2.4, look: 1.3, ceiling: 2.5, lantern: 6 },
  // Stage 9: the well chamber. High roof; the camera stays over the lane behind the hero.
  hollow: { dist: 2.6, look: 1.4, ceiling: 5, lantern: 6 },
} as const

/** Reused every frame so the road constraint allocates nothing. */
const roadFix = { x: 0, z: 0 }
const camFix = { x: 0, z: 0 }

/** Shortest signed angle from a to b. */
function angleDelta(a: number, b: number) {
  return Math.atan2(Math.sin(b - a), Math.cos(b - a))
}

/** Third-person controller: hero, walking animation, follow camera, targeting and zones. */
export function Player() {
  const { camera, gl } = useThree()
  const sceneId = useGame((s) => s.scene)
  const modal = useGame((s) => s.modal)
  const heroKind = useGame((s) => s.hero)

  const body = useRef({ x: 0, z: 0, heading: 0, yaw: 0, pitch: 0.35, phase: 0, amp: 0 })
  const keys = useRef(new Set<string>())
  const root = useRef<THREE.Group>(null!)
  const lantern = useRef<THREE.PointLight>(null!)
  const rig = useRef<Rig>({ lArm: null, rArm: null, lLeg: null, rLeg: null })
  const motion = useRef<Motion>({ moving: false, running: false })
  /** The zone whose missing sub-objective was last announced, so it is said once per visit. */
  const nagged = useRef<string | null>(null)
  /** "Follow the route": which part is running, its clock, where she began, and what has been done. */
  const cut = useRef({ part: null as 'room' | 'street' | null, t: 0, fromX: 0, fromZ: 0, creaked: false, faded: false })

  const world = WORLD[sceneId]
  // Doors that open by flag (N4) stop blocking once their flag is set, so the boxes follow the flags.
  const flags = useGame((s) => s.flags)
  const blocking = useMemo(() => blockingProps(world, flags), [world, flags])
  const boxes = useMemo(() => blocking.map((p) => boxFromCentre(p.x, p.z, p.w, p.d)), [blocking])
  // Only tall things can block the camera.
  const camBlockers = useMemo(
    () => blocking.filter((p) => p.h > 1.2).map((p) => expand(boxFromCentre(p.x, p.z, p.w, p.d), 0.2)),
    [blocking],
  )
  const cands = useMemo(() => candidatesFor(sceneId), [sceneId])

  const spawnNonce = useGame((s) => s.spawnNonce)
  useEffect(() => {
    // A one-time override (leaving the house at night, or a soft fail) wins over the scene's spawn.
    const override = useGame.getState().spawnOverride
    const sp = override ?? WORLD[sceneId].spawn
    const dev = !override && sceneId === 'journey' ? window.__journeyStart : undefined // set only in dev builds
    Object.assign(body.current, { x: dev?.x ?? sp.x, z: dev?.z ?? sp.z, heading: sp.yaw, yaw: sp.yaw, pitch: sceneId === 'journey' ? 0.16 : 0.35 })
    if (override) useGame.setState({ spawnOverride: null })
  }, [sceneId, spawnNonce])

  useEffect(() => {
    const el = gl.domElement
    const g = useGame.getState

    const onKeyDown = (e: KeyboardEvent) => {
      if (g().phase !== 'playing') return
      // The pause menu has the keyboard (its own Esc and Tab handling).
      if (g().paused) return
      // She is walking herself out ("Follow the route"): only Esc (pause) works until she stops.
      if (g().leaving) {
        if (e.code === 'Escape') g().pause()
        return
      }
      // Tab opens the belongings; inside an open panel it moves focus as usual.
      if (e.code === 'Tab' && g().modal === 'none') e.preventDefault()
      if (e.repeat) return
      keys.current.add(e.code)
      const s = g()
      switch (e.code) {
        case 'KeyE':
          if (s.modal === 'none' && s.target) s.interact(s.target)
          break
        case 'Tab':
          if (s.modal === 'none') s.openModal('inventory')
          break
        case 'KeyM':
          if (s.inventory.includes('map')) s.modal === 'map' ? s.closeModal() : s.openModal('map')
          break
        case 'KeyJ':
          s.togglePanel()
          break
        case 'KeyN':
          // Slice 11: the diary (what you have done, what you know, papers and voices).
          if (s.modal === 'none') s.openModal('diary')
          else if (s.modal === 'diary') s.closeModal()
          break
        case 'Escape': {
          // With the mouse captured the browser keeps Esc and only reports the lock loss (below).
          const act = escapeAction(s)
          if (act === 'close-panel') s.closeModal()
          else if (act === 'pause') s.pause()
          break
        }
      }
    }
    const onKeyUp = (e: KeyboardEvent) => keys.current.delete(e.code)
    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement !== el || g().paused) return
      const b = body.current
      // Sensitivity and invert-Y from the settings (read on the event, not through React state).
      const st = useSettings.getState()
      const k = SENS * st.sensitivity
      b.yaw -= e.movementX * k
      b.pitch = Math.max(MIN_PITCH, Math.min(MAX_PITCH, b.pitch + e.movementY * k * (st.invertY ? -1 : 1)))
    }
    const onLockChange = () => {
      const locked = document.pointerLockElement === el
      g().setLocked(locked)
      if (!locked) {
        keys.current.clear()
        // Losing the mouse during play (Esc, a window switch) opens the pause menu (req 2.7).
        // Opening a panel releases it on purpose; that is not a pause.
        const s = g()
        if (shouldPause('lock-lost', s)) s.pause()
      }
    }
    const onClick = () => {
      const s = g()
      if (s.phase === 'playing' && s.modal === 'none' && !s.locked && !s.paused) requestGameLock(el)
    }
    const onBlur = (e: Event) => {
      keys.current.clear()
      // Alt-tab with the mouse already free (a refused lock) releases nothing, so the lock
      // loss above never comes. The window losing focus pauses on its own (req 2.7, 13.4).
      if (e.target === window) {
        const s = g()
        if (shouldPause('blur', s)) s.pause()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('blur', onBlur)
    document.addEventListener('pointerlockchange', onLockChange)
    el.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('blur', onBlur)
      document.removeEventListener('pointerlockchange', onLockChange)
      el.removeEventListener('click', onClick)
    }
  }, [gl])

  useEffect(() => {
    if (modal === 'none' && useGame.getState().phase === 'playing') requestGameLock(gl.domElement)
  }, [modal, gl])

  useFrame((_, rawDt) => {
    const g = useGame.getState()
    if (g.phase !== 'playing' || g.paused) return
    const b = body.current
    const dt = Math.min(rawDt, 0.05)
    const canMove = g.modal === 'none' && !g.fade && !g.leaving
    const cam = CAM[sceneId]
    let moving = false
    let running = false
    let creeping = false
    let reach = 0 // 0..1: her right arm reaching for the door handle

    // Finger drags on the touch controls turn the camera like the mouse does.
    if (pad.lookX !== 0 || pad.lookY !== 0) {
      const st = useSettings.getState()
      const k = SENS * TOUCH_LOOK * st.sensitivity
      b.yaw -= pad.lookX * k
      b.pitch = Math.max(MIN_PITCH, Math.min(MAX_PITCH, b.pitch + pad.lookY * k * (st.invertY ? -1 : 1)))
      pad.lookX = 0
      pad.lookY = 0
    }

    // "Follow the route": she opens the bedroom door and walks out, then up the street (departure.ts).
    const cs = cut.current
    const part = g.leaving === 'room' && sceneId === 'room' ? 'room' : g.leaving === 'street' && sceneId === 'journey' ? 'street' : null
    if (part !== cs.part) {
      cs.part = part
      cs.t = 0
      cs.fromX = b.x
      cs.fromZ = b.z
      cs.creaked = false
      cs.faded = false
    }
    if (part) {
      cs.t += dt
      const pose = part === 'room' ? roomLeave(cs.t, cs.fromX, cs.fromZ, POSE) : streetWalk(cs.t, POSE)
      b.x = pose.x
      b.z = pose.z
      b.heading = pose.heading
      b.yaw += angleDelta(b.yaw, pose.heading) * Math.min(1, dt * 3) // the camera settles behind her
      moving = pose.walking
      reach = pose.reach
      live.door = pose.door
      if (pose.door > 0.02 && !cs.creaked) {
        cs.creaked = true
        audio.cue('creak')
        g.say('The door creaks open.') // DRAFT
      }
      if (part === 'room' && pose.fade && !cs.faded) {
        cs.faded = true
        g.travel() // fades out; the journey begins on her doorstep and she carries on up the street
      }
      if (part === 'street' && pose.done) g.endLeaving()
    }

    if (canMove) {
      const k = keys.current
      let f = 0
      let r = 0
      if (k.has('KeyW') || k.has('ArrowUp')) f += 1
      if (k.has('KeyS') || k.has('ArrowDown')) f -= 1
      if (k.has('KeyD') || k.has('ArrowRight')) r += 1
      if (k.has('KeyA') || k.has('ArrowLeft')) r -= 1
      // The on-screen stick gives the direction; the speed is the same walk, run or creep.
      f += pad.y
      r += pad.x
      // Hush (story.md B14): hold C to creep. Creeping overrides running.
      creeping = k.has('KeyC') || pad.creep
      const len = Math.hypot(f, r)
      if (len > 0.15) {
        moving = true
        running = !creeping && (k.has('ShiftLeft') || k.has('ShiftRight') || pad.run)
        const step = (creeping ? CREEP : running ? RUN : WALK) * dt
        const sin = Math.sin(b.yaw)
        const cos = Math.cos(b.yaw)
        const dx = ((-sin * f + cos * r) / len) * step
        const dz = ((-cos * f - sin * r) / len) * step
        const p = move(b, dx, dz, RADIUS, boxes, world.bounds)
        b.x = p.x
        b.z = p.z
        // Never overlap the Lamplighter: she is solid. (She also never steps closer than 2.5 m.)
        if (encounter.active && sceneId === 'village') {
          const w = encounter.walker
          const ox = b.x - w.x
          const oz = b.z - w.z
          const od = Math.hypot(ox, oz)
          const minD = RADIUS + LAMPLIGHTER.radius
          if (od < minD && od > 1e-6) {
            b.x = w.x + (ox / od) * minD
            b.z = w.z + (oz / od) * minD
          }
        }
        // On the journey only roads can be walked. Everything else is forest or water.
        if (sceneId === 'journey' && constrainToRoads(b.x, b.z, roadFix)) {
          b.x = roadFix.x
          b.z = roadFix.z
        }
        const want = Math.atan2(-dx, -dz)
        b.heading += angleDelta(b.heading, want) * Math.min(1, dt * 12)
      }
      let blockedIn: string | null = null
      for (const z of ZONES) {
        if (z.scene !== sceneId || g.flags[z.flag]) continue
        if (Math.hypot(b.x - z.x, b.z - z.z) >= z.r) continue
        if (zoneReady(z, g.flags)) {
          g.setFlag(z.flag)
        } else {
          // A step's zone waits for its mandatory sub-objectives (story.md B10). Say once what is missing.
          blockedIn = z.flag
          if (nagged.current !== z.flag) {
            nagged.current = z.flag
            const missing = missingSubText(z.flag, g.flags)
            if (missing) g.say(`Not yet: ${missing.toLowerCase()}.`) // DRAFT wording
          }
        }
      }
      if (blockedIn === null) nagged.current = null
    }

    // How loud the hero is this frame, and whether the lamp is hooded (B14). Read by the Listeners.
    live.noise = !moving ? 'still' : creeping ? 'creep' : running ? 'sprint' : 'walk'
    live.hooded = canMove && (keys.current.has('KeyQ') || pad.hood) && g.inventory.includes('hoodlamp')

    // Strike a match: hold R (or the Match button) for 3 s while the lantern is out (B14).
    if (g.fx.lanternOut && canMove && (keys.current.has('KeyR') || pad.match)) {
      live.relight = Math.min(1, live.relight + dt / 3)
      if (live.relight >= 1) {
        live.relight = 0
        g.relight()
      }
    } else {
      live.relight = 0
    }

    // walking animation
    b.amp += ((moving ? 1 : 0) - b.amp) * Math.min(1, dt * 8)
    if (moving) b.phase += dt * (running ? 11 : creeping ? 4.5 : 7.5)
    motion.current.moving = moving
    motion.current.running = running
    const swing = Math.sin(b.phase) * b.amp
    const R = rig.current
    if (R.lLeg) R.lLeg.rotation.x = swing * 0.6
    if (R.rLeg) R.rLeg.rotation.x = -swing * 0.6
    if (R.lArm) R.lArm.rotation.x = -swing * 0.5
    if (R.rArm) R.rArm.rotation.x = swing * 0.2 - reach * 1.3
    const gy = sceneId === 'journey' ? groundY(b.x, b.z) : 0
    live.x = b.x
    live.z = b.z
    live.heading = b.heading
    live.yaw = b.yaw // the camera looks from behind along -yaw; the listener faces this way
    if (sceneId === 'journey') trackTrail(b.x, b.z)
    root.current.position.set(b.x, gy + (g.reduceMotion ? 0 : Math.abs(swing) * 0.03), b.z)
    root.current.rotation.y = b.heading

    // lantern light, flickers with the room lamp during reactions
    // Out: no light until relit. Hooded: a dim glow (Q, with the hooded lamp).
    const lampK = g.fx.lanternOut ? 0 : live.hooded ? 0.3 : 1
    // Journey slice 10 (B10 Section 3): with the hooded lamp the light steadies and warms,
    // easing in over 1.5 s from the moment it is taken.
    const warm = g.inventory.includes('hoodlamp') ? Math.min(1, Math.max(0, (performance.now() - cues.warmAt) / 1500)) : 0
    lantern.current.color.copy(LANTERN_COLD).lerp(LANTERN_WARM, warm)
    lantern.current.intensity = cam.lantern * lampK * (1 + 0.15 * warm) * flickerFactor(performance.now(), g.fx.flickerUntil, g.reduceFlicker)

    // follow camera, pulled in when a wall or tall object is in the way
    const horiz = cam.dist * Math.cos(b.pitch)
    let cx = b.x + Math.sin(b.yaw) * horiz
    let cz = b.z + Math.cos(b.yaw) * horiz
    let cy = cam.look + cam.dist * Math.sin(b.pitch)
    let t = 1
    for (const box of camBlockers) t = Math.min(t, segmentEnter(b.x, b.z, cx, cz, box))
    if (t < 1) {
      t = Math.max(0.12, t - 0.04)
      cx = b.x + (cx - b.x) * t
      cz = b.z + (cz - b.z) * t
      cy = cam.look + (cy - cam.look) * Math.max(t, 0.6)
    }
    const bd = world.bounds
    cx = Math.min(bd.maxX - 0.15, Math.max(bd.minX + 0.15, cx))
    cz = Math.min(bd.maxZ - 0.15, Math.max(bd.minZ + 0.15, cz))
    // On the journey the camera stays over the path, so trunks and railings never come between it and her.
    if (sceneId === 'journey' && constrainToRoads(cx, cz, camFix)) {
      cx = camFix.x
      cz = camFix.z
    }
    cy = Math.min(cam.ceiling, Math.max(0.4, cy)) + gy
    // Keep the camera above rising ground behind the hero.
    if (sceneId === 'journey') cy = Math.max(cy, groundY(cx, cz) + 0.5)
    camera.position.set(cx, cy, cz)
    camera.lookAt(b.x, cam.look + gy, b.z)

    // nearest thing in front of the hero
    let id: string | null = null
    if (canMove) {
      id = pickTarget(b.x, b.z, -Math.sin(b.heading), -Math.cos(b.heading), cands, (cid) => {
        const def = findInteractable(cid)
        return !!def && isAvailable(def, g.flags)
      })
    }
    if (id !== g.target) g.setTarget(id)
  })

  return (
    <group ref={root}>
      <HeroAvatar kind={heroKind} rig={rig} motion={motion} />
      <pointLight ref={lantern} position={[0.3, 1.1, -0.25]} color="#ffb765" intensity={6} distance={10} decay={1.6} />
    </group>
  )
}
