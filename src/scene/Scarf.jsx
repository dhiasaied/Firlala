import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { table } from '../lib/motion.js'
import { sideAt } from '../lib/profile.js'

/** A knitted scarf under the head. The ring is the same all round; the tail stays in front, like the face. */
export default function Scarf({ below, y, color }) {
  const tail = useRef()
  const r = sideAt(below, y)
  const slope = useMemo(() => Math.atan((sideAt(below, y - 0.05) - sideAt(below, y - 0.4)) / 0.35), [below, y])
  const strip = useMemo(() => new RoundedBoxGeometry(0.2, 0.46, 0.07, 3, 0.03).translate(0, -0.21, 0), [])
  useFrame(() => { tail.current.rotation.y = -table.angle + 0.5 })
  return (
    <group position-y={y}>
      <mesh rotation-x={Math.PI / 2} scale={[1, 1, 1.15]} castShadow>
        <torusGeometry args={[r + 0.05, 0.105, 14, 64]} />
        <meshStandardMaterial color={color} roughness={0.95} />
      </mesh>
      <group ref={tail}>
        <group position={[0, -0.03, r + 0.13]} rotation={[slope * 0.95, 0, 0.08]}>
          <mesh geometry={strip} castShadow><meshStandardMaterial color={color} roughness={0.95} /></mesh>
          {[-0.28, -0.37].map((at) => (
            <mesh key={at} position={[0, at, 0]}>
              <boxGeometry args={[0.204, 0.045, 0.076]} />
              <meshStandardMaterial color="#ffffff" roughness={0.95} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  )
}
