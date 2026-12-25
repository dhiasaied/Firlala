import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { reducedMotion, table } from '../lib/motion.js'
import { sideAt } from '../lib/profile.js'
import { look } from './useLook.js'

const EYE = new THREE.SphereGeometry(1, 28, 20)
const SMILE = (() => {
  // A half moon: flat on top, round below.
  const s = new THREE.Shape()
  s.moveTo(-0.13, 0)
  s.quadraticCurveTo(0, 0.022, 0.13, 0)
  s.absarc(0, 0, 0.13, 0, Math.PI, true)
  return new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelSize: 0.016, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 20 })
})()

/** Sits on the slope of the head at an angle and a height, facing straight out of it. */
function Spot({ side, angle, at, out = 0, children }) {
  const { position, tilt } = useMemo(() => {
    const y = side.y0 + (side.y1 - side.y0) * at
    const r = sideAt(side, y) + out
    const slope = (sideAt(side, y + 0.05) - sideAt(side, y - 0.05)) / 0.1
    return { position: [Math.sin(angle) * r, y, Math.cos(angle) * r], tilt: Math.atan(slope) }
  }, [side, angle, at, out])
  return <group position={position} rotation={[tilt * 0.85, angle * 0.8, 0, 'YXZ']}>{children}</group>
}

/**
 * Firlala's face. The tree turns with the music box, but the face always stays on the visitor's side:
 * it follows the pointer, blinks, and sings when the table turns quickly.
 */
export default function Face({ side, dark, blush }) {
  const root = useRef()
  const eyes = useRef([])
  const pupils = useRef([])
  const mouth = useRef()
  const state = useRef({ blink: 2, sing: 0, turn: 0 })
  const ink = dark ? '#ffffff' : '#2a2159'

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05)
    const s = state.current
    s.turn += (look.x * 0.22 - s.turn) * (1 - Math.exp(-dt * 5))
    root.current.rotation.y = -table.angle + s.turn

    s.blink -= dt
    if (s.blink < -0.16) s.blink = 2.2 + Math.random() * 3
    const open = reducedMotion || s.blink > 0 ? 1 : Math.max(0.08, Math.abs(s.blink + 0.08) / 0.08)
    for (const e of eyes.current) if (e) e.scale.y = open
    for (const p of pupils.current) if (p) p.position.set(look.x * 0.035, -look.y * 0.04, 0.052)

    const speed = Math.min(1, Math.max(0, (Math.abs(table.vel) - 0.5) / 1.2))
    s.sing += (speed - s.sing) * (1 - Math.exp(-dt * 8))
    const beat = 0.72 + 0.28 * Math.sin(clock.elapsedTime * 13)
    mouth.current.scale.set(1 - s.sing * 0.22, 0.75 + s.sing * beat * 0.9, 1)
  })
  useEffect(() => { eyes.current.length = pupils.current.length = 2 }, [])

  return (
    <group ref={root}>
      {[-1, 1].map((dir, i) => (
        <Spot key={dir} side={side} angle={dir * 0.36} at={0.42} out={0.005}>
          <group ref={(el) => { eyes.current[i] = el }}>
            <mesh geometry={EYE} scale={[0.115, 0.145, 0.055]}><meshStandardMaterial color="#ffffff" roughness={0.35} /></mesh>
            <group ref={(el) => { pupils.current[i] = el }}>
              <mesh geometry={EYE} scale={[0.072, 0.095, 0.022]}><meshStandardMaterial color="#2a2159" roughness={0.3} /></mesh>
              <mesh geometry={EYE} scale={[0.026, 0.03, 0.01]} position={[0.024, 0.036, 0.018]}><meshBasicMaterial color="#ffffff" /></mesh>
            </group>
          </group>
        </Spot>
      ))}
      {[-1, 1].map((dir) => (
        <Spot key={dir} side={side} angle={dir * 0.62} at={0.27}>
          <mesh geometry={EYE} scale={[0.085, 0.06, 0.02]}><meshStandardMaterial color={blush} roughness={0.7} /></mesh>
        </Spot>
      ))}
      <Spot side={side} angle={0} at={0.29} out={-0.004}>
        <group ref={mouth}>
          <mesh geometry={SMILE}><meshStandardMaterial color={ink} roughness={0.5} /></mesh>
          <mesh geometry={EYE} scale={[0.06, 0.035, 0.014]} position={[0, -0.085, 0.032]}><meshStandardMaterial color="#ff6f9c" roughness={0.6} /></mesh>
        </group>
      </Spot>
    </group>
  )
}
