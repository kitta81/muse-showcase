import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Sparkles } from '@react-three/drei'
import * as THREE from 'three'

function FloatingShapes({ light }: { light: boolean }) {
  const group = useRef<THREE.Group>(null!)

  useFrame((state, delta) => {
    const { x, y } = state.pointer
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, x * 0.45, 2.2, delta)
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -y * 0.3, 2.2, delta)
  })

  const shapes = useMemo(
    () => [
      { position: [0, 0.2, 0] as const, scale: 1.25, color: '#8b7cf6', kind: 'knot' },
      { position: [-2.6, 1.1, -1.2] as const, scale: 0.62, color: '#38bdf8', kind: 'ico' },
      { position: [2.7, -0.9, -0.8] as const, scale: 0.55, color: '#f472b6', kind: 'box' },
      { position: [2.2, 1.5, -2] as const, scale: 0.4, color: '#34d399', kind: 'ico' },
      { position: [-2.4, -1.4, -1.6] as const, scale: 0.42, color: '#fbbf24', kind: 'box' },
    ],
    [],
  )

  return (
    <group ref={group}>
      {shapes.map((s, i) => (
        <Float key={i} speed={1.6 + i * 0.35} rotationIntensity={0.9} floatIntensity={1.6}>
          <mesh position={[s.position[0], s.position[1], s.position[2]]} scale={s.scale}>
            {s.kind === 'knot' && <torusKnotGeometry args={[0.62, 0.2, 128, 24]} />}
            {s.kind === 'ico' && <icosahedronGeometry args={[0.72, 0]} />}
            {s.kind === 'box' && <boxGeometry args={[0.95, 0.95, 0.95]} />}
            <meshStandardMaterial color={s.color} roughness={0.22} metalness={0.55} wireframe={i % 2 === 1} />
          </mesh>
        </Float>
      ))}
      <Sparkles count={light ? 45 : 130} scale={[11, 6.5, 5]} size={2.4} speed={0.35} color="#a5b4fc" opacity={0.75} />
    </group>
  )
}

export default function Scene3D({ light = false }: { light?: boolean }) {
  return (
    <Canvas
      dpr={light ? [1, 1.5] : [1, 2]}
      camera={{ position: [0, 0, 7], fov: 50 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'transparent' }}
    >
      <ambientLight intensity={0.65} />
      <pointLight position={[6, 6, 6]} intensity={60} color="#8b7cf6" />
      <pointLight position={[-6, -4, 4]} intensity={36} color="#38bdf8" />
      <FloatingShapes light={light} />
    </Canvas>
  )
}
