import { Component, Suspense, useEffect, useMemo, useRef, type MutableRefObject, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { useAnimations, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import type { Hero as HeroKind } from '../state/store'
import { fitObject, modelUrl } from './ModelSlot'

/** Written by the player controller each frame, read by the animated model. */
export interface Motion {
  moving: boolean
  running: boolean
}

const HERO_HEIGHT = 1.7

/** Find a clip whose name matches, e.g. "Walk", "CharacterArmature|Walk". */
function findClip(names: string[], re: RegExp) {
  return names.find((n) => re.test(n))
}

function GltfHero({ url, motion }: { url: string; motion: MutableRefObject<Motion> }) {
  const { scene, animations } = useGLTF(url)
  const group = useRef<THREE.Group>(null!)
  const model = useMemo(() => {
    const o = cloneSkinned(scene)
    o.traverse((m) => {
      const mesh = m as THREE.Mesh
      if (!mesh.isMesh) return
      mesh.raycast = () => {}
      // Skinned bounds don't follow the animation, so culling can hide parts mid-step.
      mesh.frustumCulled = false
      // Blended materials are depth-sorted per mesh, so hair, shirt and body swap
      // order as the camera turns. Render them solid with an alpha cutout instead.
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      for (const mat of mats) {
        // Some models export the eye's clear cornea shell as solid grey, hiding the iris.
        // Make it a faint glassy layer so the eye texture shows through.
        if (/eye.?trans|cornea/i.test(mat.name)) {
          mat.transparent = true
          mat.opacity = 0.08
          mat.depthWrite = false
          mat.needsUpdate = true
          continue
        }
        if (!mat.transparent) continue
        mat.transparent = false
        mat.depthWrite = true
        mat.alphaTest = 0.5
        mat.needsUpdate = true
      }
    })
    // Most exported characters face +Z; ours face -Z.
    o.rotation.y = Math.PI
    const wrap = new THREE.Group()
    wrap.add(o)
    fitObject(o, { w: 10, h: HERO_HEIGHT, d: 10 })
    return wrap
  }, [scene])
  const { actions, names } = useAnimations(animations, group)
  const clips = useMemo(
    () => ({
      // A model with a single clip (a walk loop) has no idle: it is paused while standing.
      idle: findClip(names, /idle/i) ?? (names.length > 1 ? names[0] : undefined),
      walk: findClip(names, /walk|forward/i) ?? (names.length === 1 ? names[0] : undefined),
      run: findClip(names, /run|sprint/i) ?? findClip(names, /walk|forward/i) ?? (names.length === 1 ? names[0] : undefined),
    }),
    [names],
  )
  const current = useRef<string | undefined>(undefined)

  useEffect(() => {
    if (clips.idle) actions[clips.idle]?.reset().play()
    current.current = clips.idle
  }, [actions, clips])

  useFrame(() => {
    const m = motion.current
    if (!clips.idle) {
      const a = clips.walk ? actions[clips.walk] : undefined
      if (!a) return
      if (!a.isRunning()) a.play()
      a.paused = !m.moving
      return
    }
    const want = m.moving ? (m.running ? clips.run : clips.walk) ?? clips.idle : clips.idle
    if (!want || want === current.current) return
    const next = actions[want]
    const prev = current.current ? actions[current.current] : undefined
    if (!next) return
    next.reset().fadeIn(0.2).play()
    prev?.fadeOut(0.2)
    current.current = want
  })

  return (
    <group ref={group}>
      <primitive object={model} />
    </group>
  )
}

class HeroFallback extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(e: unknown) {
    console.warn('Character model failed to load, using built-in figure', e)
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/** The player's character: a real rigged model if provided, otherwise the built-in figure. */
export function HeroAvatar({ kind, rig, motion }: { kind: HeroKind; rig: MutableRefObject<Rig>; motion: MutableRefObject<Motion> }) {
  const url = modelUrl(`hero_${kind}`)
  const builtIn = <Hero kind={kind} rig={rig} />
  if (!url) return builtIn
  return (
    <HeroFallback fallback={builtIn}>
      <Suspense fallback={builtIn}>
        <GltfHero url={url} motion={motion} />
      </Suspense>
    </HeroFallback>
  )
}

export interface Rig {
  lArm: THREE.Group | null
  rArm: THREE.Group | null
  lLeg: THREE.Group | null
  rLeg: THREE.Group | null
}

const SKIN = '#d4a383'
const HAIR = '#1d1311'

const PALETTE: Record<HeroKind, { top: string; legs: string; shoes: string }> = {
  girl: { top: '#8c2433', legs: '#3b2a2a', shoes: '#1b1414' },
  boy: { top: '#35506e', legs: '#2a2d33', shoes: '#151515' },
}

/**
 * A simple person built from primitives, about 1.7 m tall, facing -Z.
 * Limb groups are exposed through `rig` so the player controller can animate walking.
 */
export function Hero({ kind, rig }: { kind: HeroKind; rig: MutableRefObject<Rig> }) {
  const c = PALETTE[kind]
  const mat = (color: string) => <meshStandardMaterial color={color} roughness={0.75} />

  const leg = (side: 1 | -1) => (
    <group ref={(g) => { rig.current[side < 0 ? 'lLeg' : 'rLeg'] = g }} position={[side * 0.09, 0.84, 0]}>
      <mesh position={[0, -0.4, 0]} castShadow>
        <capsuleGeometry args={[0.07, 0.62, 4, 8]} />
        {mat(kind === 'girl' ? SKIN : c.legs)}
      </mesh>
      <mesh position={[0, -0.8, -0.04]}>
        <boxGeometry args={[0.11, 0.07, 0.2]} />
        {mat(c.shoes)}
      </mesh>
    </group>
  )

  const arm = (side: 1 | -1) => (
    <group ref={(g) => { rig.current[side < 0 ? 'lArm' : 'rArm'] = g }} position={[side * 0.23, 1.42, 0]}>
      <mesh position={[0, -0.26, 0]}>
        <capsuleGeometry args={[0.05, 0.4, 4, 8]} />
        {mat(c.top)}
      </mesh>
      <mesh position={[0, -0.52, 0]}>
        <sphereGeometry args={[0.05, 10, 8]} />
        {mat(SKIN)}
      </mesh>
      {side > 0 && (
        // lantern in the right hand
        <group position={[0, -0.66, -0.02]}>
          <mesh>
            <boxGeometry args={[0.11, 0.15, 0.11]} />
            <meshStandardMaterial color="#ffcf7a" emissive="#ffaa44" emissiveIntensity={2.5} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <boxGeometry args={[0.13, 0.03, 0.13]} />
            {mat('#2a221c')}
          </mesh>
        </group>
      )}
    </group>
  )

  return (
    <group>
      {leg(-1)}
      {leg(1)}

      {kind === 'girl' ? (
        <>
          {/* dress */}
          <mesh position={[0, 0.95, 0]}>
            <cylinderGeometry args={[0.16, 0.3, 0.6, 14]} />
            {mat(c.top)}
          </mesh>
          <mesh position={[0, 1.32, 0]}>
            <capsuleGeometry args={[0.14, 0.22, 4, 10]} />
            {mat(c.top)}
          </mesh>
        </>
      ) : (
        <>
          <mesh position={[0, 0.88, 0]}>
            <cylinderGeometry args={[0.15, 0.15, 0.14, 12]} />
            {mat(c.legs)}
          </mesh>
          <mesh position={[0, 1.2, 0]}>
            <capsuleGeometry args={[0.16, 0.34, 4, 10]} />
            {mat(c.top)}
          </mesh>
        </>
      )}

      {arm(-1)}
      {arm(1)}

      {/* neck and head */}
      <mesh position={[0, 1.52, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.08, 8]} />
        {mat(SKIN)}
      </mesh>
      <mesh position={[0, 1.66, 0]}>
        <sphereGeometry args={[0.13, 16, 14]} />
        {mat(SKIN)}
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.045, 1.67, -0.118]}>
          <sphereGeometry args={[0.018, 8, 6]} />
          <meshBasicMaterial color="#120c0a" />
        </mesh>
      ))}

      {kind === 'girl' ? (
        <>
          <mesh position={[0, 1.71, 0.03]} scale={[1, 0.82, 1]}>
            <sphereGeometry args={[0.14, 16, 12]} />
            {mat(HAIR)}
          </mesh>
          <mesh position={[0, 1.44, 0.1]}>
            <boxGeometry args={[0.25, 0.44, 0.07]} />
            {mat(HAIR)}
          </mesh>
        </>
      ) : (
        <mesh position={[0, 1.72, 0.02]} scale={[1, 0.68, 1]}>
          <sphereGeometry args={[0.138, 16, 12]} />
          {mat(HAIR)}
        </mesh>
      )}
    </group>
  )
}
