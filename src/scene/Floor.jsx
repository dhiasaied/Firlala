import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { reducedMotion } from '../lib/motion.js'
import { confetti, nap, planks } from '../lib/textures.js'
import { useStore } from '../store/useStore.js'

const R = 2.62
const EDGE = 0.09

/** The disc everything stands on. Top at y = 0. */
function discGeometry() {
  const pts = [[0.001, -0.3], [R - 0.04, -0.3], [R, -0.26]]
  for (let k = 0; k <= 6; k++) {
    const a = (k / 6) * (Math.PI / 2)
    pts.push([R - EDGE + Math.cos(a) * EDGE, -EDGE + Math.sin(a) * EDGE])
  }
  // Rings on the top, so relief can be added to snow.
  for (let k = 1; k <= 26; k++) pts.push([Math.max(0.001, (R - EDGE) * (1 - k / 26)), 0])
  const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 128)
  const { position: p, uv } = g.attributes
  for (let i = 0; i < p.count; i++) {
    const side = p.getY(i) < -0.02
    // Flat projection on top, wrapped around the side.
    if (side) uv.setXY(i, uv.getX(i) * 6, p.getY(i) / 2.6)
    else uv.setXY(i, p.getX(i) / 5.3 + 0.5, p.getZ(i) / 5.3 + 0.5)
  }
  return g
}

function snowGeometry() {
  const g = discGeometry()
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]
    if (y < -0.06) continue
    const a = Math.atan2(z, x)
    const r = Math.hypot(x, z)
    const drift = 0.035 + 0.022 * Math.sin(x * 2.3 + 1) * Math.cos(z * 1.9) + 0.014 * Math.sin(x * 5.1 - z * 4.2)
    const lip = Math.max(0, (r - 2.35) / 0.27) * 0.035 * (1 + Math.sin(a * 9) * 0.5 + Math.sin(a * 5) * 0.4)
    p.setXYZ(i, x * (1 + lip * 0.5), y + drift - lip * 0.6, z * (1 + lip * 0.5))
  }
  g.computeVertexNormals()
  return g
}

function skirtGeometry() {
  const pts = []
  for (let k = 0; k <= 26; k++) {
    const t = k / 26
    pts.push(new THREE.Vector2(1.72 - t * 1.5, 0.022 + 0.13 * t ** 3))
  }
  const g = new THREE.LatheGeometry(pts, 216)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const [x, z] = [p.getX(i), p.getZ(i)]
    const a = Math.atan2(z, x)
    const t = Math.hypot(x, z) / 1.72
    const fold = Math.cos(a * 18) * -0.014 * t * t
    const scallop = 1 + 0.055 * Math.abs(Math.sin(a * 9)) * t ** 6
    p.setXYZ(i, x * scallop, p.getY(i) + fold + 0.008, z * scallop)
  }
  g.computeVertexNormals()
  return g
}

const SURFACES = {
  terrazzo: () => ({ map: confetti(), roughness: 0.55 }),
  oak: () => ({ map: planks(), roughness: 0.6 }),
  moss: () => ({ color: '#6fbf3f', roughness: 1 }),
  snow: () => ({ color: '#ffffff', roughness: 1 }),
  felt: () => ({ map: planks(), roughness: 0.6 }),
}

export default function Floor() {
  const id = useStore((s) => s.look.floor)
  const group = useRef()
  const geometry = useMemo(() => (id === 'snow' ? snowGeometry() : discGeometry()), [id])
  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => {
    if (!reducedMotion) gsap.fromTo(group.current.scale, { x: 0.965, z: 0.965 }, { x: 1, z: 1, duration: 0.7, ease: 'back.out(3)' })
  }, [id])

  return (
    <group ref={group}>
      <mesh geometry={geometry} receiveShadow castShadow>
        <meshStandardMaterial key={id} {...SURFACES[id]()} />
      </mesh>
      {id === 'moss' && <MossTufts />}
      {id === 'felt' && <Skirt />}
    </group>
  )
}

function Skirt() {
  const geometry = useMemo(skirtGeometry, [])
  const trim = useMemo(() => {
    const pts = Array.from({ length: 432 }, (_, i) => {
      const a = (i / 432) * Math.PI * 2
      const r = 1.72 * (1 + 0.055 * Math.abs(Math.sin(a * 9)))
      return new THREE.Vector3(Math.cos(a) * r, 0.036 - Math.cos(a * 18) * 0.014, Math.sin(a) * r)
    })
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 720, 0.028, 8, true)
  }, [])
  useEffect(() => () => {
    geometry.dispose()
    trim.dispose()
  }, [geometry, trim])
  return (
    <>
      <mesh geometry={geometry} receiveShadow castShadow>
        <meshStandardMaterial color="#e0314f" roughness={1} bumpMap={nap()} bumpScale={1.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={trim} castShadow>
        <meshStandardMaterial color="#ffffff" roughness={1} bumpMap={nap()} bumpScale={2} />
      </mesh>
    </>
  )
}

const TUFTS = 1800
function MossTufts() {
  const ref = useRef()
  const blade = useMemo(() => new THREE.ConeGeometry(0.026, 0.13, 4).translate(0, 0.05, 0), [])
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    const c = new THREE.Color()
    for (let i = 0; i < TUFTS; i++) {
      const r = Math.sqrt((i + 0.5) / TUFTS) * (R - 0.06)
      const a = i * 2.39996
      const n = Math.abs(Math.sin(i * 91.7))
      o.position.set(Math.cos(a) * r, 0, Math.sin(a) * r)
      o.rotation.set((n - 0.5) * 0.9, i, (Math.sin(i * 37.1) * 0.9) / 2)
      o.scale.setScalar(0.6 + n * 0.75)
      o.updateMatrix()
      ref.current.setMatrixAt(i, o.matrix)
      ref.current.setColorAt(i, c.set(['#6fbf3f', '#7fcf4c', '#5fae35'][i % 3]))
    }
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.instanceColor.needsUpdate = true
  }, [])
  return (
    <instancedMesh ref={ref} args={[blade, undefined, TUFTS]} receiveShadow frustumCulled={false}>
      <meshStandardMaterial roughness={1} />
    </instancedMesh>
  )
}
