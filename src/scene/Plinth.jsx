import { useLayoutEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { PINS, ROWS, STEPS, pinsBetween } from '../lib/tune.js'
import { reducedMotion, table } from '../lib/motion.js'
import { pluck } from '../lib/audio.js'
import Floor from './Floor.jsx'

const DRUM_R = 2.44
const DRUM_TOP = -0.3
const DRUM_H = 0.46
/** The comb is fixed to the foot, a little to the right of the camera. */
const COMB = -Math.PI / 2 + 0.3
const rowY = (row) => DRUM_TOP - 0.075 - row * 0.078
const CRUISE = reducedMotion ? 0 : 0.2

export default function Plinth({ children }) {
  const spinner = useRef()
  const teeth = useRef([])
  const last = useRef({ angle: table.angle, vel: 0 })

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 20)
    if (!table.dragging && !table.held) {
      // After a flick the table coasts, then settles back to a slow turn.
      const off = table.aim === null ? 0 : Math.atan2(Math.sin(table.aim - table.angle), Math.cos(table.aim - table.angle))
      const target = table.aim === null ? Math.sign(table.vel || 1) * CRUISE : off * 2.2
      table.vel += (target - table.vel) * (1 - Math.exp(-dt * (table.aim === null ? 1.1 : 3)))
      table.angle += table.vel * dt
    }
    const vel = dt > 0 ? (table.angle - last.current.angle) / dt : 0
    if (table.held || table.dragging) table.vel = THREE.MathUtils.clamp(vel, -9, 9)
    table.accel = (vel - last.current.vel) / Math.max(dt, 1 / 120)
    for (const pin of pinsBetween(last.current.angle - COMB, table.angle - COMB)) {
      pluck(pin.freq, 0.16 + Math.min(0.16, Math.abs(vel) * 0.08))
      const tooth = teeth.current[pin.row]
      if (tooth) tooth.userData.kick = 1
    }
    last.current = { angle: table.angle, vel }
    spinner.current.rotation.y = table.angle
    for (const tooth of teeth.current) {
      const k = tooth.userData.kick ?? 0
      tooth.rotation.y = Math.sin(k * 22) * k * 0.09
      tooth.userData.kick = Math.max(0, k - dt * 2.4)
    }
  })

  return (
    <group>
      <group ref={spinner}>
        <Floor />
        <Drum />
        {children}
      </group>
      <Comb teeth={teeth} />
      <mesh position-y={-0.87} receiveShadow castShadow>
        <cylinderGeometry args={[2.76, 2.82, 0.22, 96]} />
        <meshStandardMaterial color="#6a4bd0" roughness={0.55} />
      </mesh>
      <Beads />
    </group>
  )
}

function Drum() {
  const pins = useRef()
  // Quarter-beat guide marks make the drum read as a mechanism even between notes.
  const marks = useRef()
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    const put = (mesh, i, angle, r, y) => {
      o.position.set(Math.cos(angle) * r, y, -Math.sin(angle) * r)
      o.rotation.set(0, angle, Math.PI / 2)
      o.updateMatrix()
      mesh.setMatrixAt(i, o.matrix)
    }
    PINS.forEach((p, i) => put(pins.current, i, -(p.step / STEPS) * Math.PI * 2, DRUM_R + 0.018, rowY(p.row)))
    for (let i = 0; i < STEPS; i++) put(marks.current, i, (i / STEPS) * Math.PI * 2, DRUM_R, DRUM_TOP - DRUM_H + 0.028)
    pins.current.instanceMatrix.needsUpdate = marks.current.instanceMatrix.needsUpdate = true
  }, [])

  return (
    <group>
      <mesh position-y={DRUM_TOP - DRUM_H / 2}>
        <cylinderGeometry args={[DRUM_R, DRUM_R, DRUM_H, 160, 1, true]} />
        <meshStandardMaterial color="#e0314f" roughness={0.5} />
      </mesh>
      <instancedMesh ref={pins} args={[undefined, undefined, PINS.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.026, 0.03, 0.085, 12]} />
        <meshStandardMaterial color="#ffc52e" roughness={0.4} />
      </instancedMesh>
      <instancedMesh ref={marks} args={[undefined, undefined, STEPS]} frustumCulled={false}>
        <cylinderGeometry args={[0.017, 0.017, 0.014, 12]} />
        <meshStandardMaterial color="#ffffff" roughness={0.6} />
      </instancedMesh>
    </group>
  )
}

/** White beads around the foot, like piping on a cake. */
const BEADS = 72
function Beads() {
  const ref = useRef()
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    for (let i = 0; i < BEADS; i++) {
      const a = (i / BEADS) * Math.PI * 2
      o.position.set(Math.cos(a) * 2.72, -0.735, Math.sin(a) * 2.72)
      o.updateMatrix()
      ref.current.setMatrixAt(i, o.matrix)
    }
    ref.current.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, BEADS]} frustumCulled={false}>
      <sphereGeometry args={[0.085, 12, 8]} />
      <meshStandardMaterial color="#ffffff" roughness={0.6} />
    </instancedMesh>
  )
}

const KEYS = ['#ff9dbd', '#ffc52e', '#7ccf4a', '#4fb8f0', '#ffffff']

/** Five toy xylophone keys, one per note. A key shivers when a pin plucks it. */
function Comb({ teeth }) {
  return (
    <group rotation-y={COMB}>
      <mesh position={[DRUM_R + 0.15, -0.53, -0.64]} castShadow>
        <boxGeometry args={[0.13, 0.52, 0.2]} />
        <meshStandardMaterial color="#6a4bd0" roughness={0.55} />
      </mesh>
      {ROWS.map((note, row) => (
        <group key={note} ref={(el) => { teeth.current[row] = el ?? teeth.current[row] }} position={[DRUM_R + 0.125, rowY(row), -0.58]}>
          <mesh position={[-0.03, 0, 0.3]} rotation-y={-0.1} castShadow>
            <boxGeometry args={[0.03, 0.058, 0.64]} />
            <meshStandardMaterial color={KEYS[row]} roughness={0.45} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
