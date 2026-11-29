import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import HoodedFigure from './HoodedFigure'

type Variant = 'ghost' | 'figure'

/** Height of the figure on the loading screen, in scene units. */
const HEIGHT = 2.4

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
      {variant === 'ghost' ? (
        // Glows pale against the dark.
        <HoodedFigure color="#cfd6f2" height={HEIGHT} emissive="#dfe6ff" emissiveIntensity={0.6} opacity={0.94} />
      ) : (
        <HoodedFigure color="#2c2c34" height={HEIGHT} />
      )}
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
