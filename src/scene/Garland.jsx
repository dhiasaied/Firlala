import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { LIGHTS, byId } from '../data/options.js'
import { garlandLoops } from '../lib/profile.js'
import { reducedMotion, rig } from '../lib/motion.js'
import { useStore } from '../store/useStore.js'

const SPACING = 0.36
const dummy = new THREE.Object3D()
const color = new THREE.Color()
const WHITE = new THREE.Color('#ffffff')

export default function Garland({ profile }) {
  const { colors, id } = byId(LIGHTS, useStore((s) => s.look.lights))
  return colors.length ? <Strings key={id} profile={profile} colors={colors} /> : null
}

function Strings({ profile, colors }) {
  const bulbs = useRef()
  const halos = useRef()
  const lamp = useRef()
  const tick = useRef(0)

  const { wires, spots } = useMemo(() => {
    const curves = garlandLoops(profile).map((loop) => new THREE.CatmullRomCurve3(loop.map((p) => new THREE.Vector3(...p)), true))
    return {
      wires: curves.map((c) => new THREE.TubeGeometry(c, 160, 0.013, 6, true)),
      spots: curves.flatMap((c) => {
        const n = Math.round(c.getLength() / SPACING / colors.length) * colors.length
        return c.getSpacedPoints(n).slice(0, n)
      }),
    }
  }, [profile, colors])
  useEffect(() => () => wires.forEach((w) => w.dispose()), [wires])
  const tints = useMemo(() => spots.map((_, i) => new THREE.Color(colors[i % colors.length])), [spots, colors])

  useLayoutEffect(() => {
    spots.forEach((p, i) => {
      const out = Math.hypot(p.x, p.z)
      dummy.position.set(p.x * (1 + 0.03 / out), p.y - 0.045, p.z * (1 + 0.03 / out))
      dummy.scale.set(1, 1.3, 1)
      dummy.updateMatrix()
      bulbs.current.setMatrixAt(i, dummy.matrix)
      bulbs.current.setColorAt(i, tints[i])
      halos.current.setMatrixAt(i, dummy.matrix)
      halos.current.setColorAt(i, tints[i])
    })
    for (const mesh of [bulbs.current, halos.current]) {
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true
      mesh.computeBoundingSphere()
    }
  }, [spots, tints])

  useFrame(({ clock }) => {
    halos.current.material.opacity = rig.mood * 0.3
    halos.current.visible = rig.mood > 0.05
    lamp.current.intensity = rig.mood * 7
    // Twinkling is refreshed every third frame: the eye cannot tell, the GPU upload can.
    if (reducedMotion || tick.current++ % 3) return
    const t = clock.elapsedTime
    for (let i = 0; i < spots.length; i++) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 2.4)
      bulbs.current.setColorAt(i, color.copy(tints[i]).lerp(WHITE, pulse * (0.15 + rig.mood * 0.35)))
    }
    bulbs.current.instanceColor.needsUpdate = true
  })

  return (
    <group>
      {wires.map((wire) => (
        <mesh key={wire.uuid} geometry={wire}>
          <meshStandardMaterial color="#2a2159" roughness={0.8} />
        </mesh>
      ))}
      <instancedMesh key={`b${spots.length}`} ref={bulbs} args={[undefined, undefined, spots.length]}>
        <sphereGeometry args={[0.056, 14, 10]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      {/* One flat, see-through ring of light per bulb. */}
      <instancedMesh key={`h${spots.length}`} ref={halos} args={[undefined, undefined, spots.length]} visible={false}>
        <sphereGeometry args={[0.11, 14, 10]} />
        <meshBasicMaterial transparent depthWrite={false} toneMapped={false} />
      </instancedMesh>
      <pointLight ref={lamp} color={colors.length > 1 ? '#ffe0b8' : colors[0]} position={[0, 2.3, 3.1]} distance={9} decay={1.5} />
    </group>
  )
}
