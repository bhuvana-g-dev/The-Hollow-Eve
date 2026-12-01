import { Suspense, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import HoodedFigure from './HoodedFigure'
import { Fallback, fitObject, type Fit } from './ModelSlot'

/** The hooded woman for the loading screen. Lives in /public so it is fetched by URL, not bundled. */
export const GHOST_URL = `${import.meta.env.BASE_URL}models/terrifying_hooded_horror_woman.glb`

const FIT: Fit = { w: 1.8, h: 2.4, d: 1.8 }

/** Start the download while the logo is still approaching. */
useGLTF.preload(GHOST_URL)

type Variant = 'ghost' | 'figure'

/** Built in code: shown while the model loads, or if it fails to load. */
function Stand({ variant }: { variant: Variant }) {
  return variant === 'ghost' ? (
    <HoodedFigure color="#cfd6f2" height={FIT.h} emissive="#dfe6ff" emissiveIntensity={0.6} opacity={0.94} />
  ) : (
    <HoodedFigure color="#2c2c34" height={FIT.h} />
  )
}

function Model({ variant }: { variant: Variant }) {
  const { scene } = useGLTF(GHOST_URL)
  const obj = useMemo(() => {
    const o = scene.clone(true)
    o.traverse((m) => {
      const mesh = m as THREE.Mesh
      if (!mesh.isMesh) return
      mesh.raycast = () => {}
      // Clone so the cached asset is untouched.
      const mat = (mesh.material as THREE.MeshStandardMaterial).clone()
      if (variant === 'ghost') {
        // Glow pale against the dark.
        mat.emissive = new THREE.Color('#dfe6ff')
        mat.emissiveMap = mat.map ?? null
        mat.emissiveIntensity = 0.85
        mat.transparent = true
        mat.opacity = 0.94
      }
      mesh.material = mat
    })
    const wrap = new THREE.Group()
    wrap.add(o)
    fitObject(o, FIT)
    return wrap
  }, [scene, variant])
  return <primitive object={obj} />
}

function Ghost({ calm, variant }: { calm: boolean; variant: Variant }) {
  const sway = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (calm || !sway.current) return
    const t = state.clock.elapsedTime
    sway.current.rotation.y = Math.sin(t * 0.7) * (variant === 'ghost' ? 0.4 : 0.12)
    sway.current.position.y = -1.2 + Math.sin(t * 1.3) * 0.04
  })

  return (
    <group ref={sway} position={[0, -1.2, 0]}>
      <Fallback fallback={<Stand variant={variant} />}>
        <Suspense fallback={<Stand variant={variant} />}>
          <Model variant={variant} />
        </Suspense>
      </Fallback>
    </group>
  )
}

/** Transparent canvas that fills its parent. Only the figure is drawn. */
export default function GhostModel({ calm, variant = 'ghost' }: { calm: boolean; variant?: Variant }) {
  return (
    <Canvas
      className="ghost-canvas"
      camera={{ fov: 32, near: 0.1, far: 50, position: [0, 0, 6] }}
      dpr={[1, 1.5]}
      frameloop={calm ? 'demand' : 'always'}
      gl={{ alpha: true, antialias: true }}
    >
      <ambientLight intensity={variant === 'ghost' ? 1.4 : 0.55} />
      <directionalLight position={[2, 3, 4]} intensity={variant === 'ghost' ? 2.2 : 1.1} color="#e8eeff" />
      {variant === 'figure' && <directionalLight position={[-3, 2, -3]} intensity={2.4} color="#9db4ff" />}
      <Ghost calm={calm} variant={variant} />
    </Canvas>
  )
}
