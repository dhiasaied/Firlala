import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { GLAZES, SHAPES, byId } from '../data/options.js'
import { buildProfile } from '../lib/profile.js'
import { reducedMotion } from '../lib/motion.js'
import { useStore } from '../store/useStore.js'
import { treeGeometry } from './geometry.js'
import Face from './Face.jsx'
import Garland from './Garland.jsx'
import Ornaments from './Ornaments.jsx'
import Scarf from './Scarf.jsx'
import Topper from './Topper.jsx'

/** Trees dark enough to need a white smile, and trees that need a cool scarf. */
const isDark = (color) => ['#3a56d4', '#7b3fa8', '#3d3866'].includes(color)
const isRed = (color) => ['#e0314f', '#ff86ae', '#ffb52b'].includes(color)
/** White icing on every edge, except on the white tree, which gets blue. */
const icingFor = (color) => new THREE.Color(color === '#f4f1ff' ? '#86d0f5' : '#ffffff')

/** Solid paint with icing on the edge of each tier. A new colour is poured over the old one, top to bottom. */
function usePaint(color) {
  const { material, uniforms } = useMemo(() => {
    const u = {
      uFrom: { value: new THREE.Color(color) }, uTo: { value: new THREE.Color(color) },
      uEdgeFrom: { value: icingFor(color) }, uEdgeTo: { value: icingFor(color) }, uLine: { value: -1 },
    }
    const m = new THREE.MeshPhysicalMaterial({ roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.25 })
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, u)
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aSnow;\nvarying float vSnow;\nvarying vec3 vAt;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSnow = aSnow;\nvAt = position;')
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          varying float vSnow; varying vec3 vAt;
          uniform vec3 uFrom, uTo, uEdgeFrom, uEdgeTo; uniform float uLine;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          float ang = atan(vAt.z, vAt.x);
          float drip = sin(ang * 5.0) * 0.16 + sin(ang * 12.0 + 1.3) * 0.08;
          float poured = smoothstep(uLine - 0.012, uLine + 0.012, vAt.y + drip);
          float rim = 0.1 + 0.075 * abs(sin(ang * 7.0));
          float icing = 1.0 - smoothstep(rim - 0.006, rim + 0.006, vSnow);
          diffuseColor.rgb = mix(mix(uFrom, uTo, poured), mix(uEdgeFrom, uEdgeTo, poured), icing);`)
    }
    return { material: m, uniforms: u }
    // The first colour only: later changes are poured on by the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const next = new THREE.Color(color)
    if (uniforms.uTo.value.equals(next)) return undefined
    gsap.killTweensOf(uniforms.uLine)
    uniforms.uFrom.value.copy(uniforms.uTo.value)
    uniforms.uEdgeFrom.value.copy(uniforms.uEdgeTo.value)
    uniforms.uTo.value.copy(next)
    uniforms.uEdgeTo.value.copy(icingFor(color))
    gsap.fromTo(uniforms.uLine, { value: 4.6 }, { value: 0, duration: reducedMotion ? 0 : 1.5, ease: 'power1.inOut' })
    return undefined
  }, [color, uniforms])

  useEffect(() => () => material.dispose(), [material])
  return material
}

export default function Tree() {
  const look = useStore((s) => s.look)
  const shape = byId(SHAPES, look.shape)
  const profile = useMemo(() => buildProfile(shape), [shape])
  const geometry = useMemo(() => treeGeometry(profile), [profile])
  const { color } = byId(GLAZES, look.glaze)
  const glaze = usePaint(color)
  const head = profile.sides[profile.sides.length - 1]
  const below = profile.sides[profile.sides.length - 2]
  const group = useRef()

  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => {
    if (reducedMotion) return
    gsap.fromTo(group.current.scale, { x: 0.93, y: 1.05, z: 0.93 }, { x: 1, y: 1, z: 1, duration: 1.1, ease: 'elastic.out(1, 0.5)' })
  }, [shape])

  return (
    <group ref={group}>
      <mesh geometry={geometry} material={glaze} castShadow receiveShadow />
      <mesh position-y={0.28} castShadow receiveShadow>
        <cylinderGeometry args={[0.34, 0.4, 0.56, 32]} />
        <meshStandardMaterial color="#b87848" roughness={0.8} />
      </mesh>
      <Scarf below={below} y={head.y0 - 0.03} color={isRed(color) ? '#4fb8f0' : '#ff6f9c'} />
      <Face side={head} dark={isDark(color)} blush={isRed(color) ? '#ffd3e0' : '#ff9dbd'} />
      <Garland profile={profile} />
      <Ornaments lips={profile.lips} />
      <Topper id={look.topper} y={profile.topY} />
    </group>
  )
}
