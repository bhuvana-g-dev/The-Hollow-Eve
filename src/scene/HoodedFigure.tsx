import * as THREE from 'three'

/**
 * A tall hooded figure built from code: a tapered robe, a pointed hood with a dark opening,
 * and two long sleeves. No model file and no licence. Static: the parent group animates it.
 * Used by the loading-screen ghost (GhostModel) and by the Lamplighter and Marta (Lamplighter).
 */

/** Height of the unscaled shape, in metres. */
const BASE_HEIGHT = 2.14

const pt = (r: number, y: number) => new THREE.Vector2(r, y)

// Lathe profiles (radius, height). Module-level so the arrays are stable and never reallocated.
const ROBE: THREE.Vector2[] = [pt(0.5, 0), pt(0.46, 0.3), pt(0.36, 0.85), pt(0.27, 1.25), pt(0.28, 1.5), pt(0.22, 1.62)]
const HOOD: THREE.Vector2[] = [pt(0.22, 1.6), pt(0.27, 1.72), pt(0.25, 1.88), pt(0.16, 2.0), pt(0.05, 2.1), pt(0, 2.14)]
const ROBE_ARGS: [THREE.Vector2[], number] = [ROBE, 20]
const HOOD_ARGS: [THREE.Vector2[], number] = [HOOD, 20]
const SLEEVE_ARGS: [number, number, number, number] = [0.06, 0.1, 0.85, 8]
const FACE_SCALE: [number, number, number] = [0.12, 0.17, 0.1]

const noRay = () => {}

export interface HoodedFigureProps {
  /** Robe and hood colour. */
  color?: string
  /** Total height in metres. Width scales with it. */
  height?: number
  /** Optional glow (the loading-screen ghost). */
  emissive?: string
  emissiveIntensity?: number
  /** Below 1 makes the whole figure see-through. */
  opacity?: number
}

export default function HoodedFigure({
  color = '#2a2a2e',
  height = 2.14,
  emissive = '#000000',
  emissiveIntensity = 0,
  opacity = 1,
}: HoodedFigureProps) {
  const s = height / BASE_HEIGHT
  const transparent = opacity < 1
  const cloth = (
    <meshStandardMaterial
      color={color}
      roughness={1}
      side={THREE.DoubleSide}
      emissive={emissive}
      emissiveIntensity={emissiveIntensity}
      transparent={transparent}
      opacity={opacity}
    />
  )
  return (
    <group scale={s}>
      <mesh raycast={noRay}>
        <latheGeometry args={ROBE_ARGS} />
        {cloth}
      </mesh>
      <mesh raycast={noRay}>
        <latheGeometry args={HOOD_ARGS} />
        {cloth}
      </mesh>
      {/* the dark opening of the hood: nothing can be seen inside it */}
      <mesh position={[0, 1.76, 0.18]} scale={FACE_SCALE} raycast={noRay}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshBasicMaterial color="#000000" transparent={transparent} opacity={opacity} />
      </mesh>
      {/* long sleeves hanging a little forward */}
      <mesh position={[0.3, 1.1, 0.1]} rotation={[-0.12, 0, 0.06]} raycast={noRay}>
        <cylinderGeometry args={SLEEVE_ARGS} />
        {cloth}
      </mesh>
      <mesh position={[-0.3, 1.1, 0.1]} rotation={[-0.12, 0, -0.06]} raycast={noRay}>
        <cylinderGeometry args={SLEEVE_ARGS} />
        {cloth}
      </mesh>
    </group>
  )
}
