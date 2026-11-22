import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as THREE from 'three'
import { useGame } from '../state/store'
import { INTERACT_POS, WORLD } from '../core/content'
import { flickerFactor } from './fx'
import { GlowMat } from './Glow'
import { Marker } from './Marker'
import { Shadow } from './Shadow'
import { tex } from './textures'

/**
 * Stage 5 interior: the abandoned house. Layout and look are the implementation's
 * DRAFT design. The story only says "search for clues" (story.md).
 */

const noRay = () => {}
const H = 2.7
const B = WORLD.house.bounds
const W = B.maxX - B.minX
const D = B.maxZ - B.minZ
const CX = (B.minX + B.maxX) / 2
const CZ = (B.minZ + B.maxZ) / 2

export function Wall({ pos, rot, len }: { pos: [number, number, number]; rot: number; len: number }) {
  return (
    <group position={pos} rotation={[0, rot, 0]}>
      <mesh position={[0, H / 2, 0]} raycast={noRay}>
        <planeGeometry args={[len, H]} />
        <meshStandardMaterial map={tex('wallpaper', len / 1.3, H / 1.3)} color="#7a7268" roughness={1} />
      </mesh>
      <mesh position={[0, 0.5, 0.02]} raycast={noRay}>
        <planeGeometry args={[len, 1]} />
        <meshStandardMaterial map={tex('panel', len, 1)} color="#8a8070" roughness={0.9} />
      </mesh>
    </group>
  )
}

export function Chair({ x, z, ry }: { x: number; z: number; ry: number }) {
  return (
    <group position={[x, 0, z]} rotation={[0, ry, 0]}>
      <mesh position={[0, 0.45, 0]} raycast={noRay}>
        <boxGeometry args={[0.45, 0.06, 0.45]} />
        <meshStandardMaterial map={tex('boards', 0.4, 0.4)} color="#6a5642" roughness={1} />
      </mesh>
      <mesh position={[0, 0.85, -0.2]} raycast={noRay}>
        <boxGeometry args={[0.45, 0.7, 0.05]} />
        <meshStandardMaterial map={tex('boards', 0.4, 0.8)} color="#6a5642" roughness={1} />
      </mesh>
      {[-0.19, 0.19].flatMap((dx) =>
        [-0.19, 0.19].map((dz) => (
          <mesh key={`${dx}${dz}`} position={[dx, 0.21, dz]} raycast={noRay}>
            <boxGeometry args={[0.05, 0.42, 0.05]} />
            <meshStandardMaterial color="#3a2e22" roughness={1} />
          </mesh>
        )),
      )}
    </group>
  )
}

export function House() {
  const flags = useGame((s) => s.flags)
  const lightsOut = useGame((s) => s.fx.lightsOut)
  const lamp = useRef<THREE.PointLight>(null!)
  const lampOut = lightsOut.includes('house_lamp')
  const props = WORLD.house.props
  const byId = (id: string) => props.find((p) => p.id === id)!
  const table = byId('h_table')
  const cabinet = byId('h_cabinet')
  const hearth = byId('h_hearth')
  const bed = byId('h_bed')
  const clue = INTERACT_POS.clue_pick
  const phone = INTERACT_POS.h_phone

  useFrame(() => {
    const { fx, reduceFlicker } = useGame.getState()
    const k = flickerFactor(performance.now(), fx.flickerUntil, reduceFlicker)
    lamp.current.intensity = (lampOut ? 0 : 8) * k
  })

  return (
    <>
      <color attach="background" args={['#06070a']} />
      <hemisphereLight args={['#8a94a8', '#3a3026', 0.9]} />
      <ambientLight intensity={0.2} />
      {/* table lamp: goes out when the house has been searched */}
      <pointLight ref={lamp} position={[table.x, 1.3, table.z]} color="#ffb066" intensity={8} distance={9} decay={1.5} />
      {/* cold light from the broken window */}
      <pointLight position={[3.6, 1.8, 1.2]} color="#7c92c0" intensity={2.2} distance={8} decay={1.5} />

      {/* floor and ceiling */}
      <mesh position={[CX, 0, CZ]} rotation={[-Math.PI / 2, 0, 0]} raycast={noRay}>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial map={tex('floor', 4, 3.5)} color="#8a8070" roughness={0.9} />
      </mesh>
      <mesh position={[CX, H, CZ]} rotation={[Math.PI / 2, 0, 0]} raycast={noRay}>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial map={tex('boards', 5, 3)} color="#4a3e34" roughness={1} />
      </mesh>
      <Wall pos={[CX, 0, B.minZ]} rot={0} len={W} />
      <Wall pos={[CX, 0, B.maxZ]} rot={Math.PI} len={W} />
      <Wall pos={[B.minX, 0, CZ]} rot={Math.PI / 2} len={D} />
      <Wall pos={[B.maxX, 0, CZ]} rot={-Math.PI / 2} len={D} />

      {/* the front door, swung open (the player stepped through it) */}
      <mesh position={[0, 1.1, B.maxZ - 0.02]} raycast={noRay}>
        <planeGeometry args={[1.4, 2.2]} />
        <meshBasicMaterial color="#0a0d12" />
      </mesh>
      <group position={[-0.7, 0, B.maxZ - 0.1]} rotation={[0, 1.4, 0]}>
        <mesh position={[0.7, 1.1, 0]} raycast={noRay}>
          <boxGeometry args={[1.4, 2.2, 0.08]} />
          <meshStandardMaterial map={tex('boards', 0.8, 1)} color="#8a7a66" roughness={1} />
        </mesh>
      </group>

      {/* boarded window on the east wall */}
      <group position={[B.maxX - 0.04, 1.6, 1.2]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh raycast={noRay}>
          <planeGeometry args={[1.1, 1.2]} />
          <meshBasicMaterial color="#1c2a40" />
        </mesh>
        {[-0.2, 0.2].map((y) => (
          <mesh key={y} position={[0, y, 0.03]} rotation={[0, 0, y > 0 ? 0.12 : -0.08]} raycast={noRay}>
            <boxGeometry args={[1.3, 0.16, 0.04]} />
            <meshStandardMaterial map={tex('boards', 0.5, 0.2)} roughness={1} />
          </mesh>
        ))}
      </group>

      {/* cabinet: the doors hang open once searched */}
      <group position={[cabinet.x, 0, cabinet.z]}>
        <mesh position={[0, cabinet.h / 2, 0]} raycast={noRay}>
          <boxGeometry args={[cabinet.w, cabinet.h, cabinet.d]} />
          <meshStandardMaterial map={tex('boards', 1.6, 1.8)} color={cabinet.color} roughness={0.9} />
        </mesh>
        {flags.h_cabinet && (
          <mesh position={[0, 0.03, cabinet.d / 2 + 0.3]} rotation={[0, 0.6, 0]} raycast={noRay}>
            <boxGeometry args={[0.35, 0.04, 0.35]} />
            <meshStandardMaterial color="#8a8478" roughness={0.6} />
          </mesh>
        )}
      </group>

      {/* table, chairs and the lamp */}
      <group position={[table.x, 0, table.z]}>
        <mesh position={[0, table.h, 0]} raycast={noRay}>
          <boxGeometry args={[table.w, 0.08, table.d]} />
          <meshStandardMaterial map={tex('boards', 1.8, 1)} color="#6a5238" roughness={0.9} />
        </mesh>
        {[-0.8, 0.8].flatMap((dx) =>
          [-0.4, 0.4].map((dz) => (
            <mesh key={`${dx}${dz}`} position={[dx, table.h / 2, dz]} raycast={noRay}>
              <boxGeometry args={[0.08, table.h, 0.08]} />
              <meshStandardMaterial color="#3a2e22" roughness={1} />
            </mesh>
          )),
        )}
        <mesh position={[0, table.h + 0.2, 0]} raycast={noRay}>
          <cylinderGeometry args={[0.07, 0.09, 0.3, 10]} />
          <meshStandardMaterial
            color="#e8c88a"
            emissive="#ffae52"
            emissiveIntensity={lampOut ? 0 : 2}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0.5, table.h + 0.06, 0.15]} raycast={noRay}>
          <cylinderGeometry args={[0.05, 0.04, 0.09, 10]} />
          <meshStandardMaterial color="#8a8478" roughness={0.7} />
        </mesh>
      </group>
      <Chair x={-1.6} z={-0.4} ry={Math.PI / 2} />
      <Chair x={1.1} z={-0.5} ry={-Math.PI / 2} />

      {/* hearth on the north wall */}
      <group position={[hearth.x, 0, hearth.z]}>
        <mesh position={[0, hearth.h / 2, 0]} raycast={noRay}>
          <boxGeometry args={[hearth.w, hearth.h, hearth.d]} />
          <meshStandardMaterial map={tex('stone', 2, 1.2)} roughness={1} />
        </mesh>
        <mesh position={[0, 0.5, hearth.d / 2 + 0.01]} raycast={noRay}>
          <planeGeometry args={[1.2, 0.9]} />
          <meshBasicMaterial color="#050505" />
        </mesh>
        {flags.h_hearth && !flags.i_stone && (
          <mesh position={[0, 0.06, hearth.d / 2 + 0.3]} raycast={noRay}>
            <boxGeometry args={[0.8, 0.04, 0.4]} />
            <meshStandardMaterial color="#2a2826" roughness={1} />
          </mesh>
        )}
        {/* stage 7: the hearth stone has turned aside on a stair going down */}
        {flags.i_stone && (
          <>
            <mesh position={[0, 0.012, hearth.d / 2 + 0.35]} rotation={[-Math.PI / 2, 0, 0]} raycast={noRay}>
              <planeGeometry args={[0.9, 0.6]} />
              <meshBasicMaterial color="#000" />
            </mesh>
            <mesh position={[0.75, 0.06, hearth.d / 2 + 0.45]} rotation={[0, 0.7, 0]} raycast={noRay}>
              <boxGeometry args={[0.9, 0.1, 0.6]} />
              <meshStandardMaterial map={tex('stone', 0.6, 0.4)} roughness={1} />
            </mesh>
          </>
        )}
      </group>

      {/* bed */}
      <group position={[bed.x, 0, bed.z]}>
        <mesh position={[0, 0.3, 0]} raycast={noRay}>
          <boxGeometry args={[bed.w, 0.5, bed.d]} />
          <meshStandardMaterial map={tex('boards', 1.8, 2)} color={bed.color} roughness={1} />
        </mesh>
        <mesh position={[0, 0.58, 0.1]} raycast={noRay}>
          <boxGeometry args={[bed.w - 0.1, 0.1, bed.d - 0.3]} />
          <meshStandardMaterial color="#5a4a50" roughness={1} />
        </mesh>
      </group>

      {/* the torn page, on the floor once the house is searched */}
      {flags.searched_house && !flags.found_clue && (
        <group position={[clue.x, 0.03, clue.z]} rotation={[0, 0.5, 0]}>
          <mesh raycast={noRay}>
            <boxGeometry args={[0.22, 0.012, 0.3]} />
            <GlowMat color="#d8ccb0" glow="#ffe2a0" strength={1.4} />
          </mesh>
        </group>
      )}

      {/* the black telephone on the cabinet (stage 6). Its cord hangs loose: it is not plugged in. */}
      <group position={[phone.x, cabinet.h, cabinet.z + 0.12]}>
        <mesh position={[0, 0.06, 0]} raycast={noRay}>
          <boxGeometry args={[0.22, 0.12, 0.18]} />
          <meshStandardMaterial color="#0d0d0e" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.15, 0]} rotation={[0, 0, Math.PI / 2]} raycast={noRay}>
          <cylinderGeometry args={[0.025, 0.025, 0.26, 8]} />
          <meshStandardMaterial color="#0d0d0e" roughness={0.35} />
        </mesh>
        <mesh position={[0.08, -0.4, 0.1]} raycast={noRay}>
          <cylinderGeometry args={[0.006, 0.006, 0.8, 4]} />
          <meshStandardMaterial color="#111" />
        </mesh>
      </group>

      <Shadow />
      <Marker />
    </>
  )
}
