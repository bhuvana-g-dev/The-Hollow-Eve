import { Canvas } from '@react-three/fiber'
import { useGame } from '../state/store'
import { Player } from './Player'
import { House } from './HouseInterior'
import { Interior } from './Interiors'
import { Way } from './Way'
import { Hollow } from './Hollow'
import { Journey } from './Journey'
import { Room } from './Room'
import { Village } from './Village'

export function GameCanvas() {
  const scene = useGame((s) => s.scene)
  return (
    <Canvas
      className="game-canvas"
      camera={{ fov: 60, near: 0.05, far: 120, position: [0, 2.5, 3] }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, powerPreference: 'high-performance', toneMappingExposure: 1.35 }}
    >
      <Player />
      {scene === 'room' ? (
        <Room />
      ) : scene === 'journey' ? (
        <Journey />
      ) : scene === 'house' ? (
        <House />
      ) : scene === 'village' ? (
        <Village />
      ) : scene === 'way' ? (
        <Way />
      ) : scene === 'hollow' ? (
        <Hollow />
      ) : (
        <Interior scene={scene} />
      )}
    </Canvas>
  )
}
