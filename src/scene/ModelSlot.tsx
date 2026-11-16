import { Component, Suspense, useMemo, type ReactNode } from 'react'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

/**
 * Optional real 3D models. Drop `<slot>.glb` into src/assets/models/ and it
 * replaces the built-in shape for that slot. Only files that exist are listed,
 * so a missing model never causes a 404. See ASSETS.md for the slot names.
 */
const FILES = import.meta.glob('../assets/models/*.glb', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

export function modelUrl(slot: string): string | undefined {
  return FILES[`../assets/models/${slot}.glb`]
}

/** Falls back to the built-in shape if a model file is broken. */
export class Fallback extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(e: unknown) {
    console.warn('Model failed to load, using built-in shape', e)
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

export interface Fit {
  w: number
  h: number
  d: number
}

/** Uniformly scale a model so it fits inside w x h x d, standing on y = 0, centred. */
export function fitObject(obj: THREE.Object3D, fit: Fit): void {
  obj.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(obj)
  const size = box.getSize(new THREE.Vector3())
  if (size.x <= 0 || size.y <= 0 || size.z <= 0) return
  const s = Math.min(fit.w / size.x, fit.h / size.y, fit.d / size.z)
  obj.scale.multiplyScalar(s)
  obj.updateMatrixWorld(true)
  box.setFromObject(obj)
  const c = box.getCenter(new THREE.Vector3())
  obj.position.x -= c.x
  obj.position.z -= c.z
  obj.position.y -= box.min.y
}

function Fitted({ url, fit }: { url: string; fit: Fit }) {
  const { scene } = useGLTF(url)
  const obj = useMemo(() => {
    const o = scene.clone(true)
    o.traverse((m) => {
      if ((m as THREE.Mesh).isMesh) m.raycast = () => {}
    })
    const wrap = new THREE.Group()
    wrap.add(o)
    fitObject(o, fit)
    return wrap
  }, [scene, fit])
  return <primitive object={obj} />
}

interface Props {
  slot: string
  fit: Fit
  /** Built-in shape used when no model file is present. */
  children: ReactNode
}

/** Real model if one is provided for this slot, otherwise the built-in shape. */
export function ModelSlot({ slot, fit, children }: Props) {
  const url = modelUrl(slot)
  if (!url) return <>{children}</>
  return (
    <Fallback fallback={children}>
      <Suspense fallback={children}>
        <Fitted url={url} fit={fit} />
      </Suspense>
    </Fallback>
  )
}
