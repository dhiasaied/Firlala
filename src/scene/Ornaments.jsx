import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { ornamentSpots } from '../lib/profile.js'
import { table } from '../lib/motion.js'
import { chime } from '../lib/audio.js'
import { candy } from '../lib/textures.js'
import { useStore } from '../store/useStore.js'
import { ornamentParts } from './geometry.js'

const TINTS = {
  glass: ['#e0314f', '#ffc52e', '#ffffff', '#4fb8f0'],
  finial: ['#ffc52e', '#ff9dbd', '#8a6cf0', '#4fb8f0'],
  bells: ['#ffc52e', '#ff9dbd', '#ffffff', '#ffc52e'],
}
/** Toy size: big enough to grab. */
const SIZE = 1.55

const vinyl = (extra) => new THREE.MeshPhysicalMaterial({ roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.15, ...extra })
const MATERIALS = {
  glass: () => vinyl({ roughness: 0.28, clearcoat: 1 }),
  foil: () => vinyl(),
  ceramic: () => vinyl({ side: THREE.DoubleSide }),
  brass: () => new THREE.MeshStandardMaterial({ color: '#ffd968', roughness: 0.5 }),
  candy: () => vinyl({ map: candy() }),
  dough: () => new THREE.MeshStandardMaterial({ color: '#c47a3d', roughness: 0.9 }),
  icing: () => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 }),
}

const HIT = new THREE.SphereGeometry(0.15, 8, 6).translate(0, -0.13, 0)
const HOOK = new THREE.CylinderGeometry(0.009, 0.009, 1, 6).translate(0, -0.5, 0)

export default function Ornaments({ lips }) {
  const id = useStore((s) => s.look.ornaments)
  return id === 'none' ? null : <Set key={id} id={id} lips={lips} />
}

function Set({ id, lips }) {
  const spots = useMemo(() => ornamentSpots(lips), [lips])
  const parts = useMemo(() => ornamentParts(id).map((p) => ({ ...p, material: MATERIALS[p.kind]() })), [id])
  const meshes = useRef([])
  const hooks = useRef()
  const hits = useRef()
  // One small spring per ornament: sideways swing, and lift away from the tree.
  const springs = useMemo(() => spots.map(() => ({ a: 0, va: 0, b: 0, vb: 0 })), [spots])

  const m = useMemo(() => ({
    pivot: new THREE.Matrix4(), hang: new THREE.Matrix4(), scale: new THREE.Matrix4(),
    e: new THREE.Euler(0, 0, 0, 'YXZ'), q: new THREE.Quaternion(), p: new THREE.Vector3(), one: new THREE.Vector3(1, 1, 1),
  }), [])

  useEffect(() => () => parts.forEach((p) => {
    p.geo.dispose()
    p.material.dispose()
  }), [parts])

  const place = () => {
    spots.forEach((s, i) => {
      const { a, b } = springs[i]
      m.p.set(Math.cos(s.angle) * s.r, s.y, -Math.sin(s.angle) * s.r)
      m.q.setFromEuler(m.e.set(a, s.angle, Math.max(-0.05, b)))
      m.pivot.compose(m.p, m.q, m.one)
      hooks.current.setMatrixAt(i, m.scale.makeScale(1, s.length, 1).premultiply(m.pivot))
      m.hang.makeScale(SIZE, SIZE, SIZE).setPosition(0, -s.length, 0).premultiply(m.pivot)
      hits.current.setMatrixAt(i, m.hang)
      for (const mesh of meshes.current) mesh?.setMatrixAt(i, m.hang)
    })
    for (const mesh of [hooks.current, hits.current, ...meshes.current]) if (mesh) mesh.instanceMatrix.needsUpdate = true
  }

  useLayoutEffect(() => {
    parts.forEach((part, k) => {
      if (part.tinted) spots.forEach((s, i) => meshes.current[k].setColorAt(i, new THREE.Color(TINTS[id][s.tint])))
    })
    place()
    hits.current.computeBoundingSphere()
  })

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 30)
    const push = THREE.MathUtils.clamp(table.accel, -40, 40)
    let moving = Math.abs(push) > 0.02
    for (const s of springs) {
      s.va += (-62 * s.a - 2.3 * s.va + push * 0.55) * dt
      s.vb += (-62 * s.b - 2.6 * s.vb + Math.min(9, table.vel ** 2) * 2.2) * dt
      s.a += s.va * dt
      s.b += s.vb * dt
      if (Math.abs(s.a) + Math.abs(s.va) + Math.abs(s.vb) > 0.002) moving = true
    }
    if (moving) place()
  })

  return (
    <group>
      {parts.map((part, k) => (
        <instancedMesh
          key={`${part.kind}${k}-${spots.length}`}
          ref={(el) => { meshes.current[k] = el }}
          args={[part.geo, part.material, spots.length]}
          castShadow
          frustumCulled={false}
        />
      ))}
      <instancedMesh key={`hooks-${spots.length}`} ref={hooks} args={[HOOK, undefined, spots.length]} frustumCulled={false}>
        <meshStandardMaterial color="#ffffff" roughness={0.7} />
      </instancedMesh>
      <instancedMesh
        key={`hits-${spots.length}`}
        ref={hits}
        args={[HIT, undefined, spots.length]}
        onPointerDown={(e) => {
          e.stopPropagation()
          const s = springs[e.instanceId]
          if (!s) return
          s.va += (e.instanceId % 2 ? 1 : -1) * 5
          s.vb += 5
          chime(e.instanceId)
        }}
      >
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </instancedMesh>
    </group>
  )
}
