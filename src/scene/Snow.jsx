import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { reducedMotion, rig, table } from '../lib/motion.js'

const COUNT = 300

// Flakes fall entirely in the vertex shader. A fast spin of the tree stirs them up.
const vertex = /* glsl */ `
  attribute vec4 aSeed;
  uniform float uTime, uSwirl, uScale;
  void main() {
    vec3 p = position;
    p.y = mod(p.y - uTime * (0.28 + aSeed.x * 0.4), 9.0) - 2.2;
    p.x += sin(uTime * 0.5 + aSeed.y * 6.28) * 0.35;
    p.z += cos(uTime * 0.4 + aSeed.z * 6.28) * 0.35;
    float a = uSwirl * (1.4 / (0.8 + length(p.xz)));
    p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = uScale * (0.045 + aSeed.w * aSeed.w * 0.085) / -mv.z;
    gl_Position = projectionMatrix * mv;
  }`
// Every flake is one solid dot: white by day, violet by night so it never hides white text.
const fragment = /* glsl */ `
  uniform float uMood;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float dot = 1.0 - smoothstep(0.86, 1.0, d);
    if (dot < 0.02) discard;
    gl_FragColor = vec4(mix(vec3(1.0), vec3(0.66, 0.64, 0.95), uMood), dot);
  }`

export default function Snow() {
  const ref = useRef()
  const swirl = useRef(0)
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(COUNT * 3)
    const seed = new Float32Array(COUNT * 4)
    for (let i = 0; i < COUNT; i++) {
      pos.set([(Math.random() - 0.5) * 13, Math.random() * 9, (Math.random() - 0.5) * 9 + 1], i * 3)
      seed.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4)
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4))
    return g
  }, [])
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uSwirl: { value: 0 }, uMood: { value: 0 }, uScale: { value: 1000 } }), [])

  useFrame(({ size, viewport, camera }, delta) => {
    const u = ref.current.material.uniforms
    u.uTime.value += Math.min(delta, 0.05) * (reducedMotion ? 0.15 : 1)
    swirl.current += table.vel * Math.min(delta, 0.05) * 0.5
    u.uMood.value = THREE.MathUtils.smoothstep(rig.mood, 0.6, 1)
    u.uSwirl.value = swirl.current
    u.uScale.value = (size.height * viewport.dpr) / (2 * Math.tan((camera.fov * Math.PI) / 360))
  })

  return (
    <points ref={ref} geometry={geometry} frustumCulled={false}>
      <shaderMaterial uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} transparent depthWrite={false} />
    </points>
  )
}
