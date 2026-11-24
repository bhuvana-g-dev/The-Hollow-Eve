import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as THREE from 'three'
import { useGame } from '../state/store'
import { pulse } from './fx'

/** A material for pickups: base colour plus a slow, warm pulse so they stand out in the dark. */
export function GlowMat({ color, glow = '#ffcf80', strength = 1.2, map }: { color: string; glow?: string; strength?: number; map?: THREE.Texture }) {
  const ref = useRef<THREE.MeshStandardMaterial>(null!)
  useFrame(({ clock }) => {
    ref.current.emissiveIntensity = strength * (0.35 + 0.65 * pulse(clock.elapsedTime, useGame.getState().reduceMotion))
  })
  return <meshStandardMaterial ref={ref} map={map} color={color} emissive={glow} emissiveIntensity={strength} roughness={0.8} />
}
