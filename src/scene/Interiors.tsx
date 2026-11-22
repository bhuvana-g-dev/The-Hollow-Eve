import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { INTERACT_POS, WORLD, type Prop, type SceneId } from '../core/content'
import { isPaused, useGame } from '../state/store'
import { flickerFactor } from './fx'
import { Chair, Wall } from './HouseInterior'
import { Marker } from './Marker'
import { Shadow } from './Shadow'
import { tex } from './textures'

/**
 * Stage 7 interiors (story.md B12, N9): the Schoolhouse, the Reeve's house and the house
 * with the green door. One data-driven shell (walls from WORLD[scene].bounds, furniture
 * from WORLD[scene].props) plus a few story objects per house. Layouts are DRAFT.
 */

const noRay = () => {}
const H = 2.7

/** A plain piece of furniture: its collision box, in wood. */
function Furniture({ p }: { p: Prop }) {
  return (
    <mesh position={[p.x, p.h / 2, p.z]} raycast={noRay}>
      <boxGeometry args={[p.w, p.h, p.d]} />
      <meshStandardMaterial map={tex('boards', p.w, p.h)} color={p.color} roughness={0.95} />
    </mesh>
  )
}

/**
 * A person in a chair, facing the lamp. `kind` decides how they look:
 * claimed (warm, breathing), taken (a Quiet One: grey and still).
 */
function Seated({ x, z, kind, ry }: { x: number; z: number; kind: 'claimed' | 'taken'; ry: number }) {
  const body = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    if (isPaused()) return
    const { reduceMotion } = useGame.getState()
    // A claimed person breathes. A Quiet One does not.
    const s = kind === 'claimed' && !reduceMotion ? 1 + Math.sin(clock.elapsedTime * 1.4) * 0.015 : 1
    body.current.scale.set(1, s, 1)
  })
  const skin = kind === 'claimed' ? '#b8a090' : '#7e7e80'
  const cloth = kind === 'claimed' ? '#4a3a40' : '#3a3a3c'
  return (
    <group position={[x, 0, z]} rotation={[0, ry, 0]}>
      <group ref={body}>
        <mesh position={[0, 0.85, -0.05]} raycast={noRay}>
          <capsuleGeometry args={[0.2, 0.5, 4, 8]} />
          <meshStandardMaterial color={cloth} roughness={1} />
        </mesh>
        <mesh position={[0, 1.38, 0]} raycast={noRay}>
          <sphereGeometry args={[0.13, 12, 10]} />
          <meshStandardMaterial color={skin} roughness={0.9} />
        </mesh>
      </group>
      <mesh position={[0, 0.5, 0.18]} raycast={noRay}>
        <boxGeometry args={[0.36, 0.14, 0.4]} />
        <meshStandardMaterial color={cloth} roughness={1} />
      </mesh>
    </group>
  )
}

/** A small lamp on a table: lit (a claim still held) or dead. */
function TableLamp({ p, lit, bright }: { p: Prop; lit: boolean; bright: boolean }) {
  const light = useRef<THREE.PointLight>(null!)
  useFrame(() => {
    const { fx, reduceFlicker } = useGame.getState()
    const k = flickerFactor(performance.now(), fx.flickerUntil, reduceFlicker)
    light.current.intensity = lit ? (bright ? 9 : 6) * k : 0
  })
  return (
    <group position={[p.x, p.h, p.z]}>
      <mesh position={[0, 0.15, 0]} raycast={noRay}>
        <cylinderGeometry args={[0.07, 0.09, 0.3, 10]} />
        {lit ? (
          <meshStandardMaterial color="#e8c88a" emissive="#ffae52" emissiveIntensity={bright ? 3 : 2} toneMapped={false} />
        ) : (
          <meshStandardMaterial color="#2a2622" roughness={0.6} />
        )}
      </mesh>
      {/* the light always exists so the number of lights never changes (no shader recompile) */}
      <pointLight ref={light} position={[0, 0.5, 0]} color="#ffb066" intensity={0} distance={7} decay={1.6} />
    </group>
  )
}

/** A picture or a board on the north wall. */
function WallPanel({ id, w, h, color }: { id: string; w: number; h: number; color: string }) {
  const p = INTERACT_POS[id]
  return (
    <mesh position={[p.x, p.y, p.z - 0.07]} raycast={noRay}>
      <boxGeometry args={[w, h, 0.05]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
  )
}

function SchoolExtras() {
  const saved = useGame((s) => !!s.flags.dorrit_saved)
  const props = WORLD.school.props
  const chair = props.find((p) => p.id === 's_chair')!
  const table = props.find((p) => p.id === 's_lamp_table')!
  return (
    <>
      <WallPanel id="school_slate" w={1.6} h={1.0} color="#1c2220" />
      {/* Dorrit, in her chair by the window: claimed if she was saved, a Quiet One if not (B12) */}
      <Seated x={chair.x} z={chair.z} kind={saved ? 'claimed' : 'taken'} ry={0} />
      <TableLamp p={table} lit={saved} bright={false} />
    </>
  )
}

function ReeveExtras() {
  const flags = useGame((s) => s.flags)
  const props = WORLD.reeve.props
  const chair = props.find((p) => p.id === 'r_chair')!
  const table = props.find((p) => p.id === 'r_lamp_table')!
  const p = INTERACT_POS.reeve_portrait
  // After the other two houses, the portrait's eyes look toward the square (B12).
  const looking = !!flags.i_school && !!flags.i_hallam
  const eyeDx = looking ? 0.035 : 0
  return (
    <>
      <WallPanel id="reeve_portrait" w={0.8} h={1.0} color="#3a2e24" />
      {[-0.08, 0.08].map((ex) => (
        <mesh key={ex} position={[p.x + ex + eyeDx, p.y + 0.18, p.z - 0.04]} raycast={noRay}>
          <circleGeometry args={[0.018, 8]} />
          <meshBasicMaterial color="#d8d0c0" />
        </mesh>
      ))}
      {/* Marta's photograph beside the portrait */}
      <mesh position={[p.x + 0.85, p.y - 0.1, p.z - 0.07]} raycast={noRay}>
        <boxGeometry args={[0.35, 0.45, 0.04]} />
        <meshStandardMaterial color="#8a8070" roughness={0.8} />
      </mesh>
      {/* Silas, seated by the window, a Quiet One since his lamp went out (B4a) */}
      <Seated x={chair.x} z={chair.z} kind="taken" ry={0} />
      <TableLamp p={table} lit={false} bright={false} />
      {/* the window: the glass cracks across when the ledger is read */}
      <group position={[4.46, 1.6, -2.0]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh raycast={noRay}>
          <planeGeometry args={[1.1, 1.2]} />
          <meshBasicMaterial color="#1c2a40" />
        </mesh>
        {flags.r_ledger && (
          <mesh position={[0, 0.05, 0.01]} rotation={[0, 0, 0.6]} raycast={noRay}>
            <planeGeometry args={[1.3, 0.02]} />
            <meshBasicMaterial color="#c8d4e0" />
          </mesh>
        )}
      </group>
    </>
  )
}

const drawingTex: THREE.CanvasTexture[] = []
/** A child's crayon drawing (B12 house C: "a child's drawings"): loose loops and strokes, drawn once. */
function drawingTexture(i: number): THREE.CanvasTexture {
  if (drawingTex[i]) return drawingTex[i]
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 160
  const g = c.getContext('2d')!
  g.fillStyle = '#e4dccb'
  g.fillRect(0, 0, c.width, c.height)
  let s = 31 + i * 97
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647
  const crayons = ['#b8402c', '#3a5a9a', '#d8a830', '#4a7a3a', '#5a3a6a']
  g.lineCap = 'round'
  g.lineJoin = 'round'
  for (let k = 0; k < 5; k++) {
    g.strokeStyle = crayons[(i + k) % crayons.length]
    g.lineWidth = 3 + r() * 2
    g.beginPath()
    let x = 20 + r() * 88
    let y = 20 + r() * 120
    g.moveTo(x, y)
    for (let j = 0; j < 7; j++) {
      x = Math.max(8, Math.min(120, x + (r() - 0.5) * 50))
      y = Math.max(8, Math.min(152, y + (r() - 0.5) * 50))
      g.lineTo(x, y)
    }
    g.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  drawingTex[i] = t
  return t
}

/** The child's drawings pinned on the wall above the bed (B12 Stage 7, house C). */
function Drawings() {
  return (
    <>
      {[
        [-2.9, 1.75, 0.04],
        [-2.2, 1.6, -0.06],
        [-1.6, 1.85, 0.1],
      ].map(([z, y, tilt], i) => (
        <mesh key={i} position={[-4.47, y, z]} rotation={[0, Math.PI / 2, tilt]} raycast={noRay}>
          <planeGeometry args={[0.36, 0.45]} />
          <meshStandardMaterial map={drawingTexture(i)} roughness={1} />
        </mesh>
      ))}
    </>
  )
}

function HallamExtras() {
  const touched = useGame((s) => !!s.flags.c_ines)
  const props = WORLD.hallam.props
  const chair = props.find((p) => p.id === 'c_chair')!
  const table = props.find((p) => p.id === 'c_lamp_table')!
  const dresser = props.find((p) => p.id === 'c_dresser')!
  const desk = props.find((p) => p.id === 'c_table')!
  return (
    <>
      <Drawings />
      {/* Ines, claimed: warm, breathing. Her lamp flares when the hero takes her hand (B12). */}
      <Seated x={chair.x} z={chair.z} kind="claimed" ry={0} />
      <TableLamp p={table} lit bright={touched} />
      {/* the music box on the dresser, the sketchbook on the table */}
      <mesh position={[dresser.x + 0.05, dresser.h + 0.07, dresser.z]} raycast={noRay}>
        <boxGeometry args={[0.22, 0.14, 0.16]} />
        <meshStandardMaterial color="#6a3a2a" roughness={0.6} />
      </mesh>
      <mesh position={[desk.x, desk.h + 0.02, desk.z]} rotation={[0, 0.3, 0]} raycast={noRay}>
        <boxGeometry args={[0.3, 0.03, 0.22]} />
        <meshStandardMaterial color="#c8b898" roughness={1} />
      </mesh>
    </>
  )
}

export function Interior({ scene }: { scene: SceneId }) {
  const w = WORLD[scene]
  const B = w.bounds
  const W = B.maxX - B.minX
  const D = B.maxZ - B.minZ
  const CX = (B.minX + B.maxX) / 2
  const CZ = (B.minZ + B.maxZ) / 2
  return (
    <>
      <color attach="background" args={['#06070a']} />
      <hemisphereLight args={['#8a94a8', '#3a3026', 0.75]} />
      <ambientLight intensity={0.18} />
      {/* cold light from the window */}
      <pointLight position={[3.6, 1.8, 1.2]} color="#7c92c0" intensity={2} distance={8} decay={1.5} />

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
      {/* the front door on the south wall, ajar onto the night */}
      <mesh position={[0, 1.1, B.maxZ - 0.02]} rotation={[0, Math.PI, 0]} raycast={noRay}>
        <planeGeometry args={[1.4, 2.2]} />
        <meshBasicMaterial color="#0a0d12" />
      </mesh>

      {w.props.map((p) =>
        p.id.endsWith('_chair') ? <Chair key={p.id} x={p.x} z={p.z} ry={0} /> : <Furniture key={p.id} p={p} />,
      )}
      {scene === 'school' && <SchoolExtras />}
      {scene === 'reeve' && <ReeveExtras />}
      {scene === 'hallam' && <HallamExtras />}

      <Shadow />
      <Marker />
    </>
  )
}
