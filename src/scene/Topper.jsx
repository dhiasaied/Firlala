import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import { reducedMotion, table } from '../lib/motion.js'
import { flourish } from '../lib/audio.js'
import { topperGeometry } from './geometry.js'

const BIG = 1.65
const COLORS = { star: '#ffc52e', gem: '#4fb8f0', heart: '#ff6f9c', moon: '#ffd968', flake: '#ffffff' }

export default function Topper({ id, y }) {
  const ref = useRef()
  const front = useRef()
  // Like the face, it stays turned to the visitor while the tree goes round.
  useFrame(() => { front.current.rotation.y = -table.angle })
  const geometry = useMemo(() => topperGeometry(id), [id])
  const spin = (turns, duration) => {
    if (!reducedMotion) gsap.fromTo(ref.current.rotation, { y: -Math.PI * 2 * turns }, { y: 0, duration, ease: 'power3.out' })
  }

  useEffect(() => {
    if (!reducedMotion) gsap.fromTo(ref.current.scale, { x: 0.2, y: 0.2, z: 0.2 }, { x: BIG, y: BIG, z: BIG, duration: 0.9, ease: 'back.out(2)' })
    spin(1, 1.4)
    return () => geometry.dispose()
  }, [geometry])

  return (
    <group ref={front} position-y={y - 0.02}>
      <mesh position-y={0.015} castShadow>
        <cylinderGeometry args={[0.05, 0.1, 0.09, 24]} />
        <meshStandardMaterial color="#ffffff" roughness={0.6} />
      </mesh>
      <mesh
        ref={ref}
        geometry={geometry}
        scale={BIG}
        castShadow
        onClick={(e) => {
          e.stopPropagation()
          if (e.delta > 6) return
          spin(3, 2.2)
          flourish()
        }}
      >
        <meshPhysicalMaterial key={id} color={COLORS[id]} roughness={0.4} clearcoat={0.5} clearcoatRoughness={0.2} flatShading={id === 'gem'} />
      </mesh>
    </group>
  )
}
