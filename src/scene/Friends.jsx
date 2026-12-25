import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import { chime } from '../lib/audio.js'
import { reducedMotion, rig } from '../lib/motion.js'
import { look } from './useLook.js'

const BALL = new THREE.SphereGeometry(1, 24, 16)

function Ball({ at = [0, 0, 0], size, color, turn, ...rest }) {
  return (
    <mesh geometry={BALL} position={at} scale={size} rotation={turn} castShadow {...rest}>
      <meshStandardMaterial color={color} roughness={0.75} />
    </mesh>
  )
}

function Eyes({ y, x, z, size = 0.05 }) {
  return [-1, 1].map((d) => (
    <group key={d} position={[d * x, y, z]}>
      <Ball size={[size, size * 1.25, size * 0.6]} color="#2a2159" castShadow={false} />
      <mesh geometry={BALL} position={[size * 0.3, size * 0.45, size * 0.5]} scale={size * 0.34}><meshBasicMaterial color="#ffffff" /></mesh>
    </group>
  ))
}

/** Breathes, watches the pointer, and hops when tapped. */
function Friend({ position, near, far = near, turn, note, wave, children }) {
  const root = useRef()
  const body = useRef()
  const sway = useRef(0)
  const place = useRef()
  useFrame(({ clock }, delta) => {
    // When a card or a panel takes part of the screen, everyone moves in closer to the tree.
    const s = Math.min(1, Math.abs(rig.side))
    // `side` goes past 1 only in the gift chapter, whose card would hide whoever stands on the right.
    const k = THREE.MathUtils.clamp((rig.side - 1) / 0.15, 0, 1)
    place.current.position.set(...position.map((p, i) => p + (near[i] - p) * s + (far[i] - near[i]) * k))
    if (reducedMotion) return
    const t = clock.elapsedTime + note
    body.current.scale.y = 1 + Math.sin(t * 2.1) * 0.012
    sway.current += (look.x * 0.28 - sway.current) * (1 - Math.exp(-Math.min(delta, 0.05) * 4))
    body.current.rotation.y = turn + sway.current
    if (wave?.current) wave.current.rotation.z = Math.max(0, Math.sin(t * 0.7)) * Math.sin(t * 9) * 0.28
  })
  const hop = (e) => {
    e.stopPropagation()
    if (e.delta > 6) return
    ;[0, 2, 4].forEach((n, i) => setTimeout(() => chime(note + n), i * 110))
    if (reducedMotion) return
    gsap.timeline({ overwrite: true })
      .fromTo(root.current.position, { y: 0 }, { y: 0.75, duration: 0.28, ease: 'power2.out', yoyo: true, repeat: 1 })
      .fromTo(root.current.scale, { y: 0.84, x: 1.1 }, { y: 1, x: 1, duration: 0.7, ease: 'elastic.out(1.2, 0.4)' })
  }
  const cursor = (on) => (e) => {
    e.stopPropagation()
    document.body.classList.toggle('over-gift', on)
  }
  return (
    <group ref={place}>
    <group ref={root} onClick={hop} onPointerOver={cursor(true)} onPointerOut={cursor(false)}>
      <group ref={body} rotation-y={turn}>{children}</group>
    </group>
    </group>
  )
}

/** Pip the penguin delivers the notes. */
export function Pip(props) {
  return (
    <Friend note={1} {...props}>
      <Ball at={[0, 0.72, 0]} size={[0.56, 0.72, 0.5]} color="#3a56d4" />
      <Ball at={[0, 0.62, 0.12]} size={[0.44, 0.56, 0.42]} color="#ffffff" />
      <Ball at={[0, 1.42, 0]} size={[0.43, 0.4, 0.4]} color="#3a56d4" />
      {[-1, 1].map((d) => <Ball key={d} at={[d * 0.14, 1.4, 0.13]} size={[0.21, 0.24, 0.29]} color="#ffffff" castShadow={false} />)}
      <Eyes y={1.45} x={0.15} z={0.4} />
      <mesh position={[0, 1.34, 0.46]} rotation-x={Math.PI / 2} scale={[1.25, 1, 0.8]} castShadow>
        <coneGeometry args={[0.075, 0.17, 20]} />
        <meshStandardMaterial color="#ffa62b" roughness={0.6} />
      </mesh>
      {[-1, 1].map((d) => <Ball key={d} at={[d * 0.27, 1.31, 0.34]} size={[0.055, 0.04, 0.02]} color="#ff9dbd" castShadow={false} />)}
      <mesh position={[0, 1.09, 0]} rotation-x={Math.PI / 2} castShadow>
        <torusGeometry args={[0.36, 0.095, 12, 40]} />
        <meshStandardMaterial color="#ffc52e" roughness={0.95} />
      </mesh>
      <Ball at={[-0.56, 0.75, 0.06]} size={[0.1, 0.38, 0.2]} color="#3a56d4" turn={[0, 0, -0.4]} />
      <Ball at={[0.5, 0.78, 0.26]} size={[0.1, 0.34, 0.17]} color="#3a56d4" turn={[-1.0, 0.3, 0.35]} />
      {[-1, 1].map((d) => <Ball key={d} at={[d * 0.22, 0.05, 0.2]} size={[0.2, 0.07, 0.27]} color="#ffa62b" />)}
      <group position={[0.24, 0.74, 0.62]} rotation={[-0.12, 0.12, 0.08]}>
        <mesh castShadow><boxGeometry args={[0.5, 0.34, 0.04]} /><meshStandardMaterial color="#ffffff" roughness={0.8} /></mesh>
        {[-1, 1].map((d) => (
          <mesh key={d} position={[d * 0.12, 0.07, 0.024]} rotation-z={d * 0.56}>
            <boxGeometry args={[0.29, 0.018, 0.008]} /><meshStandardMaterial color="#b9a5f5" roughness={0.8} />
          </mesh>
        ))}
        <Ball at={[0, 0, 0.026]} size={[0.055, 0.055, 0.016]} color="#e0314f" castShadow={false} />
      </group>
    </Friend>
  )
}

/** Bo the bear keeps the presents company. */
export function Bo(props) {
  const arm = useRef()
  const fur = '#c98549'
  const cream = '#ffe7c2'
  return (
    <Friend note={3} wave={arm} {...props}>
      <Ball at={[0, 0.72, 0]} size={[0.62, 0.66, 0.54]} color={fur} />
      <Ball at={[0, 0.68, 0.2]} size={[0.42, 0.48, 0.38]} color={cream} castShadow={false} />
      <Ball at={[0, 1.54, 0]} size={[0.56, 0.5, 0.49]} color={fur} />
      {[-1, 1].map((d) => (
        <group key={d}>
          <Ball at={[d * 0.44, 1.9, 0]} size={[0.18, 0.18, 0.11]} color={fur} />
          <Ball at={[d * 0.44, 1.89, 0.07]} size={[0.1, 0.1, 0.06]} color="#ff9dbd" castShadow={false} />
          <Ball at={[d * 0.3, 0.13, 0.32]} size={[0.23, 0.2, 0.3]} color={fur} />
          <Ball at={[d * 0.31, 0.15, 0.58]} size={[0.13, 0.12, 0.05]} color={cream} castShadow={false} />
          <Ball at={[d * 0.35, 1.42, 0.35]} size={[0.075, 0.05, 0.03]} color="#ff9dbd" castShadow={false} />
        </group>
      ))}
      <Ball at={[0, 1.42, 0.38]} size={[0.24, 0.18, 0.18]} color={cream} castShadow={false} />
      <Ball at={[0, 1.5, 0.54]} size={[0.075, 0.055, 0.045]} color="#2a2159" castShadow={false} />
      <mesh position={[0, 1.41, 0.545]} rotation-z={Math.PI}>
        <torusGeometry args={[0.06, 0.014, 8, 20, Math.PI]} /><meshStandardMaterial color="#2a2159" />
      </mesh>
      <Eyes y={1.62} x={0.2} z={0.44} size={0.052} />
      <mesh position={[0, 1.8, -0.02]} castShadow>
        <sphereGeometry args={[0.46, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#17935a" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.83, -0.02]} rotation-x={Math.PI / 2} castShadow>
        <torusGeometry args={[0.445, 0.085, 12, 40]} /><meshStandardMaterial color="#ffffff" roughness={0.95} />
      </mesh>
      <Ball at={[0, 2.32, -0.02]} size={0.14} color="#ffffff" />
      <Ball at={[-0.58, 0.72, 0.18]} size={[0.17, 0.36, 0.18]} color={fur} turn={[-0.5, 0, -0.35]} />
      <group ref={arm} position={[0.5, 0.98, 0.05]}>
        <Ball at={[0.2, 0.24, 0.04]} size={[0.16, 0.38, 0.17]} color={fur} turn={[0, 0, -0.65]} />
      </group>
    </Friend>
  )
}
