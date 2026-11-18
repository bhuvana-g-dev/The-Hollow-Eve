import { GAP, INTERACT_POS, SOUND_PLANKS } from '../core/content'
import { baseHeight } from '../core/journey'
import { useGame } from '../state/store'

/** Ray-casting is not needed for any of these; targeting works on positions (core/targeting). */
const noRay = () => {}

/** Ground point under an interactable (INTERACT_POS keeps the object's height in y). */
function base(id: string, h: number): [number, number, number] {
  const p = INTERACT_POS[id]
  return [p.x, p.y - h, p.z]
}

const WOOD = '#5a4632'
const DARK = '#2a2420'
const PAPER = '#d8c9a8'

/**
 * Simple built-in shapes for the journey's interactables (story.md B10, slice 1).
 * Pickups disappear once taken. No per-frame work: everything changes only when flags change.
 */
export function JourneyProps() {
  const flags = useGame((s) => s.flags)
  return (
    <group raycast={noRay}>
      {/* Section 1: the garden gate swings shut, and small bare prints by the step lamp */}
      <group position={base('j1_door', 0.6)}>
        <mesh position={[0, 0.55, -0.7]}>
          <boxGeometry args={[0.12, 1.1, 0.12]} />
          <meshStandardMaterial color={WOOD} />
        </mesh>
        <mesh position={[0, 0.55, 0.7]}>
          <boxGeometry args={[0.12, 1.1, 0.12]} />
          <meshStandardMaterial color={WOOD} />
        </mesh>
        <group position={[0, 0, -0.65]} rotation={[0, flags.j1_door ? 0 : -1.1, 0]}>
          <mesh position={[0, 0.5, 0.65]}>
            <boxGeometry args={[0.06, 0.8, 1.25]} />
            <meshStandardMaterial color="#6a5440" />
          </mesh>
        </group>
      </group>
      <group position={base('j1_prints', 0.05)}>
        {[[0, 0], [0.18, 0.35], [0.02, 0.7], [0.2, 1.05]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.01, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.07, 10]} />
            <meshStandardMaterial color="#1a1612" roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* Section 2: notice board, matches on the chandler's step, wind chime, old man, shrine */}
      <group position={base('j2_board', 1.2)}>
        <mesh position={[0, 0.9, 0]}>
          <boxGeometry args={[0.12, 1.8, 0.12]} />
          <meshStandardMaterial color={WOOD} />
        </mesh>
        <mesh position={[0.08, 1.5, 0]}>
          <boxGeometry args={[0.05, 0.7, 1.0]} />
          <meshStandardMaterial color={PAPER} />
        </mesh>
      </group>
      {!flags.j2_matches && (
        <group position={base('j2_matches', 0.35)}>
          <mesh position={[0, 0.15, 0]}>
            <boxGeometry args={[0.7, 0.3, 0.9]} />
            <meshStandardMaterial color="#5f5852" />
          </mesh>
          <mesh position={[0, 0.34, 0]}>
            <boxGeometry args={[0.12, 0.05, 0.08]} />
            <meshStandardMaterial color="#9a3a20" />
          </mesh>
        </group>
      )}
      <group position={base('j2_chime', 1.6)}>
        <mesh position={[0, 1.0, 0]}>
          <boxGeometry args={[0.08, 2.0, 0.08]} />
          <meshStandardMaterial color={DARK} />
        </mesh>
        {[-0.12, -0.04, 0.04, 0.12].map((z, i) => (
          <mesh key={i} position={[0.15, 1.55 - i * 0.03, z]}>
            <cylinderGeometry args={[0.012, 0.012, 0.35 + i * 0.05, 6]} />
            <meshStandardMaterial color="#9a9488" metalness={0.6} roughness={0.4} />
          </mesh>
        ))}
      </group>
      <group position={base('j2_man', 1.0)}>
        <mesh position={[0, 0.8, 0]}>
          <capsuleGeometry args={[0.22, 0.9, 4, 8]} />
          <meshStandardMaterial color="#3a352f" />
        </mesh>
        <mesh position={[0, 1.55, 0]}>
          <sphereGeometry args={[0.15, 10, 8]} />
          <meshStandardMaterial color="#8a7a6a" />
        </mesh>
      </group>
      <group position={base('j2_shrine', 0.5)}>
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[0.6, 0.6, 0.6]} />
          <meshStandardMaterial color="#5a5852" />
        </mesh>
        <mesh position={[0, 0.7, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.2, 10]} />
          <meshStandardMaterial color="#ffcf8a" emissive="#ff9a40" emissiveIntensity={1.4} toneMapped={false} />
        </mesh>
      </group>

      {/* Section 3: the hooded lamp left lit at the fork, and the hollow oak */}
      {!flags.j3_lamp && (
        <group position={base('j3_lamp', 0.25)}>
          <mesh position={[0, 0.15, 0]}>
            <cylinderGeometry args={[0.1, 0.12, 0.3, 10]} />
            <meshStandardMaterial color="#ffcf8a" emissive="#ffa040" emissiveIntensity={1.8} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.34, 0]}>
            <coneGeometry args={[0.14, 0.12, 10]} />
            <meshStandardMaterial color="#3a3530" metalness={0.5} />
          </mesh>
        </group>
      )}
      <group position={base('j3_tree', 1.0)}>
        <mesh position={[-0.4, 3, 0]}>
          <cylinderGeometry args={[0.55, 0.75, 6, 10]} />
          <meshStandardMaterial color="#2c241c" roughness={1} />
        </mesh>
        <mesh position={[0.18, 0.9, 0]} rotation={[0, 0, Math.PI / 2]}>
          <circleGeometry args={[0.22, 12]} />
          <meshBasicMaterial color="#050403" />
        </mesh>
      </group>

      {/* Section 4: the note and the photograph on the sill of the lit house */}
      <mesh position={[INTERACT_POS.j4_window.x, INTERACT_POS.j4_window.y, INTERACT_POS.j4_window.z]}>
        <boxGeometry args={[0.02, 0.22, 0.3]} />
        <meshStandardMaterial color={PAPER} />
      </mesh>
      {!flags.j4_photo && (
        <mesh position={[INTERACT_POS.j4_photo.x, INTERACT_POS.j4_photo.y, INTERACT_POS.j4_photo.z]}>
          <boxGeometry args={[0.02, 0.18, 0.14]} />
          <meshStandardMaterial color="#3a3028" />
        </mesh>
      )}

      {/* Section 5: the gap in the deck (then the three laid planks), the toll hut's planks, ledger and the boat */}
      <group position={[GAP.x, baseHeight(GAP.x, -650), -650]}>
        {flags.j5_bridge ? (
          [-0.8, 0, 0.8].map((x) => (
            <mesh key={x} position={[x, 0.03, 0]}>
              <boxGeometry args={[0.7, 0.06, 3.0]} />
              <meshStandardMaterial color="#8a7a66" roughness={1} />
            </mesh>
          ))
        ) : (
          <mesh position={[0, 0.01, 0]}>
            <boxGeometry args={[GAP.w, 0.04, 3.0]} />
            <meshBasicMaterial color="#020304" />
          </mesh>
        )}
      </group>
      {[1, 2, 3, 4, 5, 6].map((n) => {
        const sound = SOUND_PLANKS.indexOf(n)
        const gone = sound >= 0 ? flags[`j5_pt${sound + 1}`] : flags[`j5_rot${n}`]
        const id = `j5_plank_${n}`
        if (gone) {
          // A crumbled plank stays crumbled (B10): a low heap of splinters.
          return sound >= 0 ? null : (
            <mesh key={id} position={base(id, 0.45)}>
              <boxGeometry args={[0.5, 0.08, 0.4]} />
              <meshStandardMaterial color="#3a2e22" roughness={1} />
            </mesh>
          )
        }
        return (
          <mesh key={id} position={base(id, 0)} rotation={[0.25, 0, 0]}>
            <boxGeometry args={[0.28, 1.0, 0.06]} />
            <meshStandardMaterial color={WOOD} roughness={1} />
          </mesh>
        )
      })}
      <group position={base('j5_ledger', 0.9)}>
        <mesh position={[0, 0.4, 0]}>
          <boxGeometry args={[0.5, 0.8, 0.5]} />
          <meshStandardMaterial color={DARK} />
        </mesh>
        <mesh position={[0, 0.83, 0]}>
          <boxGeometry args={[0.36, 0.05, 0.26]} />
          <meshStandardMaterial color={PAPER} />
        </mesh>
      </group>
      {!flags.j5_boat && (
        <mesh position={base('j5_boat', 0)}>
          <coneGeometry args={[0.12, 0.12, 4]} />
          <meshStandardMaterial color={PAPER} />
        </mesh>
      )}

      {/* Section 6: the signpost (one arm sawn off), the pilgrims' shelter, a cairn at the overlook */}
      <group position={base('j6_post', 1.4)}>
        <mesh position={[0, 1.2, 0]}>
          <boxGeometry args={[0.14, 2.4, 0.14]} />
          <meshStandardMaterial color={WOOD} />
        </mesh>
        <mesh position={[0.45, 2.0, 0]}>
          <boxGeometry args={[0.9, 0.2, 0.05]} />
          <meshStandardMaterial color="#7a6a52" />
        </mesh>
        <mesh position={[-0.12, 1.75, 0]}>
          <boxGeometry args={[0.14, 0.18, 0.05]} />
          <meshStandardMaterial color="#9a8a72" />
        </mesh>
      </group>
      <group position={base('j6_rest', 0.6)}>
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[1.4, 0.1, 0.45]} />
          <meshStandardMaterial color={WOOD} />
        </mesh>
        <mesh position={[0, 2.1, 0]}>
          <boxGeometry args={[1.9, 0.08, 1.2]} />
          <meshStandardMaterial color={DARK} />
        </mesh>
        {[-0.85, 0.85].map((x) => (
          <mesh key={x} position={[x, 1.05, -0.4]}>
            <boxGeometry args={[0.1, 2.1, 0.1]} />
            <meshStandardMaterial color={WOOD} />
          </mesh>
        ))}
      </group>
      <mesh position={base('j6_view', 0.6)}>
        <coneGeometry args={[0.4, 0.8, 6]} />
        <meshStandardMaterial color="#5a5852" roughness={1} />
      </mesh>

      {/* Section 7: the gate board, the gate lamp (lit with the matches) and the ash line */}
      <group position={base('j7_gate', 1.3)}>
        <mesh position={[0, 1.0, 0]}>
          <boxGeometry args={[0.16, 2.0, 0.16]} />
          <meshStandardMaterial color={WOOD} />
        </mesh>
        <mesh position={[0.1, 1.4, 0]}>
          <boxGeometry args={[0.05, 0.5, 0.9]} />
          <meshStandardMaterial color="#8a7a60" />
        </mesh>
      </group>
      <group position={base('j7_lamp', 2.4)}>
        <mesh position={[0, 1.2, 0]}>
          <boxGeometry args={[0.14, 2.4, 0.14]} />
          <meshStandardMaterial color={DARK} />
        </mesh>
        <mesh position={[0, 2.5, 0]}>
          <boxGeometry args={[0.26, 0.32, 0.26]} />
          {flags.j7_lamp ? (
            <meshStandardMaterial color="#ffd48a" emissive="#ffaa44" emissiveIntensity={2.4} toneMapped={false} />
          ) : (
            <meshStandardMaterial color="#0c1112" roughness={0.3} metalness={0.5} />
          )}
        </mesh>
      </group>
      <mesh position={[INTERACT_POS.j7_ash.x, INTERACT_POS.j7_ash.y - 0.04, INTERACT_POS.j7_ash.z]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8, 0.35]} />
        <meshStandardMaterial color="#8a8680" roughness={1} />
      </mesh>
    </group>
  )
}
