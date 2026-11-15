import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface Props {
  count?: number
  area?: number
  height?: number
}

/** Falling rain that follows the camera. One draw call. */
export function Rain({ count = 1800, area = 22, height = 14 }: Props) {
  const ref = useRef<THREE.Points>(null!)
  const positions = useMemo(() => {
    const a = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      a[i * 3] = (Math.random() - 0.5) * area * 2
      a[i * 3 + 1] = Math.random() * height
      a[i * 3 + 2] = (Math.random() - 0.5) * area * 2
    }
    return a
  }, [count, area, height])

  useFrame(({ camera }, dt) => {
    const geo = ref.current.geometry
    const p = geo.attributes.position.array as Float32Array
    const fall = 20 * Math.min(dt, 0.05)
    for (let i = 0; i < count; i++) {
      const y = p[i * 3 + 1] - fall
      p[i * 3 + 1] = y < 0 ? height : y
    }
    geo.attributes.position.needsUpdate = true
    ref.current.position.set(camera.position.x, 0, camera.position.z)
  })

  return (
    <points ref={ref} frustumCulled={false} raycast={() => {}}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#9fb4d0" size={0.05} transparent opacity={0.55} depthWrite={false} />
    </points>
  )
}
