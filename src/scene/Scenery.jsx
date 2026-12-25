import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { reducedMotion, rig } from '../lib/motion.js'
import { Bo, Pip } from './Friends.jsx'
import { paint } from './room.js'
import { useLook } from './useLook.js'

const PLANET = 210
const TOP = -0.985
/** Height of the snow at a point: the village stands on a very large, gently curved ball. */
const snowAt = (x, z) => Math.sqrt(PLANET ** 2 - x * x - z * z) - PLANET + TOP

export default function Scenery() {
  useLook()
  return (
    <group>
      <Ground />
      <Hills />
      <FarTrees />
      <Houses />
      <Clouds />
      <Night />
      <Pip position={[-5.1, snowAt(5.1, 0.2), 0.2]} near={[-3.55, snowAt(3.55, -2), -2]} turn={0.42} />
      <Bo position={[5.3, snowAt(5.3, -0.9), -0.9]} near={[3.6, snowAt(3.6, -2.2), -2.2]} far={[2.95, snowAt(2.95, -4.6), -4.6]} turn={-0.42} />
    </group>
  )
}

function Ground() {
  const cap = useMemo(() => new THREE.SphereGeometry(PLANET, 96, 64, 0, Math.PI * 2, 0, 0.34), [])
  return (
    <group position-y={TOP - PLANET}>
      <mesh geometry={cap} material={paint.ground} />
      <mesh geometry={cap} receiveShadow>
        <shadowMaterial color="#3b2f86" opacity={0.2} polygonOffset polygonOffsetFactor={-1} />
      </mesh>
    </group>
  )
}

const HILLS = [[-19, -40, 13, 5.2], [15, -44, 17, 6], [-2, -50, 15, 4.4], [33, -42, 12, 5], [-38, -44, 14, 6]]
function Hills() {
  return HILLS.map(([x, z, w, h]) => (
    <mesh key={x} position={[x, snowAt(x, z) - 0.4, z]} scale={[w, h, 3]} material={paint.hill}>
      <sphereGeometry args={[1, 48, 24]} />
    </mesh>
  ))
}

const TREES = Array.from({ length: 34 }, (_, i) => {
  const dir = i % 2 ? 1 : -1
  const n = (k) => Math.abs(Math.sin(i * k))
  const z = -13 - n(7.7) * 24
  return { x: dir * (4.5 + n(3.3) * 9 + -z * 0.34), z, s: 0.9 + n(5.1) * 0.9 }
})
function FarTrees() {
  const ref = useRef()
  const shape = useMemo(() => mergeGeometries([
    new THREE.ConeGeometry(0.95, 1.5, 24).translate(0, 1.15, 0),
    new THREE.ConeGeometry(0.72, 1.25, 24).translate(0, 2, 0),
    new THREE.ConeGeometry(0.48, 1, 24).translate(0, 2.75, 0),
    new THREE.CylinderGeometry(0.16, 0.16, 0.6, 12).translate(0, 0.2, 0),
  ]), [])
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    TREES.forEach(({ x, z, s }, i) => {
      o.position.set(x, snowAt(x, z), z)
      o.scale.setScalar(s)
      o.updateMatrix()
      ref.current.setMatrixAt(i, o.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [])
  return <instancedMesh ref={ref} args={[shape, paint.far, TREES.length]} frustumCulled={false} />
}

const HOUSES = [
  { x: -8.6, z: -9, turn: 0.35, wall: '#ff86ae', door: '#6a4bd0' },
  { x: -13.2, z: -14, turn: 0.4, wall: '#ffc52e', door: '#e0314f' },
  { x: 8.8, z: -10, turn: -0.35, wall: '#6a4bd0', door: '#ffc52e' },
  { x: 13.6, z: -13.5, turn: -0.4, wall: '#12b0ad', door: '#ff86ae' },
]
function Houses() {
  const roof = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(-1.35, 0)
    s.quadraticCurveTo(-1.45, 0.16, -1.28, 0.28)
    s.lineTo(-0.16, 1.2)
    s.quadraticCurveTo(0, 1.32, 0.16, 1.2)
    s.lineTo(1.28, 0.28)
    s.quadraticCurveTo(1.45, 0.16, 1.35, 0)
    return new THREE.ExtrudeGeometry(s, { depth: 2, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3 }).translate(0, 0, -1)
  }, [])
  return HOUSES.map(({ x, z, turn, wall, door }) => (
    <group key={x} position={[x, snowAt(x, z) - 0.05, z]} rotation-y={turn}>
      <mesh position-y={0.75}><boxGeometry args={[2.1, 1.6, 1.7]} /><meshStandardMaterial color={wall} roughness={0.8} /></mesh>
      <mesh geometry={roof} position-y={1.42}><meshStandardMaterial color="#ffffff" roughness={0.9} /></mesh>
      <mesh position={[0.62, 2.35, -0.3]}><boxGeometry args={[0.34, 0.8, 0.34]} /><meshStandardMaterial color={door} roughness={0.8} /></mesh>
      <mesh position={[-0.45, 0.5, 0.87]}><boxGeometry args={[0.56, 1.05, 0.06]} /><meshStandardMaterial color={door} roughness={0.8} /></mesh>
      <mesh position={[0.48, 0.85, 0.87]}><boxGeometry args={[0.62, 0.62, 0.05]} /><meshBasicMaterial color="#ffe884" /></mesh>
      <mesh position={[0.48, 0.85, 0.9]}><boxGeometry args={[0.62, 0.06, 0.05]} /><meshBasicMaterial color="#ffffff" /></mesh>
      <mesh position={[0.48, 0.85, 0.9]}><boxGeometry args={[0.06, 0.62, 0.05]} /><meshBasicMaterial color="#ffffff" /></mesh>
      <mesh position={[0, 1.78, 1.07]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.2, 0.2, 0.05, 28]} /><meshBasicMaterial color="#ffe884" /></mesh>
    </group>
  ))
}

const CLOUDS = [[-13, 7.2, -26, 1.5], [12.5, 8.4, -28, 1.7], [-22, 3.6, -30, 1.3], [23, 4, -30, 1.4]]
function Clouds() {
  const ref = useRef()
  useFrame(({ clock }) => {
    if (reducedMotion) return
    ref.current.children.forEach((c, i) => { c.position.x = CLOUDS[i][0] + Math.sin(clock.elapsedTime * 0.07 + i * 2) * 1.6 })
  })
  return (
    <group ref={ref}>
      {CLOUDS.map(([x, y, z, s]) => (
        <group key={x} position={[x, y, z]} scale={s}>
          {[[-1.5, -0.1, 0.72], [-0.6, 0.35, 0.98], [0.55, 0.2, 0.85], [1.45, -0.12, 0.62]].map(([cx, cy, r]) => (
            <mesh key={cx} position={[cx, cy, 0]} material={paint.cloud}><sphereGeometry args={[r, 28, 18]} /></mesh>
          ))}
          <mesh position={[0, -0.42, 0]} scale={[2.1, 0.42, 0.5]} material={paint.cloud}><sphereGeometry args={[1, 28, 14]} /></mesh>
        </group>
      ))}
    </group>
  )
}

const STARS = 46
/** The sun goes down as the moon and the stars come out. */
function Night() {
  const stars = useRef()
  const sun = useRef()
  const moon = useRef()
  const star = useMemo(() => {
    const s = new THREE.Shape()
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + (i * Math.PI) / 5
      const r = i % 2 ? 0.5 : 1
      s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r)
    }
    return new THREE.ShapeGeometry(s)
  }, [])
  const crescent = useMemo(() => {
    const s = new THREE.Shape()
    s.absarc(0, 0, 1.7, 0.9, Math.PI * 2 - 0.9, false)
    s.quadraticCurveTo(-0.75, 0, Math.cos(0.9) * 1.7, Math.sin(0.9) * 1.7)
    return new THREE.ShapeGeometry(s, 32)
  }, [])
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    for (let i = 0; i < STARS; i++) {
      const n = (k) => Math.abs(Math.sin((i + 1) * k))
      o.position.set((n(12.9) - 0.5) * 62, 1 + n(4.7) * 13, -46)
      o.rotation.z = n(3.1)
      o.scale.setScalar(0.09 + n(8.3) * 0.17)
      o.updateMatrix()
      stars.current.setMatrixAt(i, o.matrix)
    }
    stars.current.instanceMatrix.needsUpdate = true
  }, [])
  useFrame(() => {
    const up = THREE.MathUtils.smoothstep(rig.mood, 0.55, 1)
    stars.current.visible = moon.current.visible = up > 0
    stars.current.position.y = (1 - up) * 16
    moon.current.position.y = -8 + up * 14.6
    sun.current.position.y = 6.6 - THREE.MathUtils.smoothstep(rig.mood, 0.1, 0.8) * 16
  })
  return (
    <>
      <mesh ref={sun} position={[-17.5, 6.6, -45]}><circleGeometry args={[2.3, 64]} /><meshBasicMaterial color="#ffdf5a" /></mesh>
      <mesh ref={moon} geometry={crescent} position={[-16, 6.6, -44]} rotation-z={-0.4} visible={false}><meshBasicMaterial color="#ffe884" /></mesh>
      <instancedMesh ref={stars} args={[star, undefined, STARS]} visible={false} frustumCulled={false}><meshBasicMaterial color="#ffe884" /></instancedMesh>
    </>
  )
}
