/**
 * Distance culling for the journey (task 2.6).
 *
 * The fog fully hides anything deeper than `fog.far` (measured along the view direction, which is what
 * the fog shader uses), but the camera's `far` plane is 120 m, so tiles of trees, rails, houses and
 * ground 30 to 120 m away were still drawn into pure fog colour. Here a few big objects are registered with
 * a bounding sphere, and once a frame each is hidden when even its nearest point lies deeper than the
 * fog. The picture is the same; the draw calls and triangles are not spent.
 *
 * Nothing here allocates per frame. Objects with fog switched off (festival glow, the marker, window
 * halos) are not registered, so they are never hidden by this.
 */
import * as THREE from 'three'
import { useEffect, type RefObject } from 'react'

export interface CullEntry {
  obj: THREE.Object3D
  x: number
  y: number
  z: number
  r: number
}

const entries: CullEntry[] = []
const fwd = new THREE.Vector3()

/** Hand an object over to the culler. Returns the handle for `removeCull`. */
export function addCull(obj: THREE.Object3D, x: number, y: number, z: number, r: number): CullEntry {
  const e = { obj, x, y, z, r }
  entries.push(e)
  return e
}

export function removeCull(e: CullEntry) {
  const i = entries.indexOf(e)
  if (i < 0) return
  entries[i] = entries[entries.length - 1]
  entries.pop()
  e.obj.visible = true
}

/** Number of registered objects (for tests and the dev overlay). */
export const cullCount = () => entries.length

/** Slack past the fog, in metres, so an object never pops while the fog distance is still moving. */
export const CULL_MARGIN = 3

/**
 * Show each registered object only if part of it is nearer (in view depth) than `far`.
 * Objects behind the camera are left to the renderer's own frustum test.
 */
export function cullByDepth(camera: THREE.Camera, far: number) {
  fwd.set(0, 0, -1).applyQuaternion(camera.quaternion)
  const px = camera.position.x
  const py = camera.position.y
  const pz = camera.position.z
  const fx = fwd.x
  const fy = fwd.y
  const fz = fwd.z
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i]
    const depth = (e.x - px) * fx + (e.y - py) * fy + (e.z - pz) * fz
    e.obj.visible = depth - e.r < far
  }
}

/** Register the object in `ref` while it is mounted. The sphere is in world space. */
export function useDepthCull(ref: RefObject<THREE.Object3D | null>, x: number, y: number, z: number, r: number) {
  useEffect(() => {
    const obj = ref.current
    if (!obj) return
    const e = addCull(obj, x, y, z, r)
    return () => removeCull(e)
  }, [ref, x, y, z, r])
}
