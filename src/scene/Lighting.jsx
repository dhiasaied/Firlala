import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { rig } from '../lib/motion.js'
import { paintRoom } from './room.js'

const lerp = THREE.MathUtils.lerp
const warm = new THREE.Color('#fffaf0')
const cold = new THREE.Color('#c9ccff')

/** One playroom, three hours. Reflections are baked once; only intensities and the room colour move. */
export default function Lighting() {
  const scene = useThree((s) => s.scene)
  const key = useRef()
  const sky = useRef()
  const shown = useRef('')

  useFrame(() => {
    const m = rig.mood
    scene.environmentIntensity = lerp(0.26, 0.16, m)
    key.current.intensity = lerp(2, 1.15, m)
    key.current.color.lerpColors(warm, cold, m)
    sky.current.intensity = lerp(1.75, 1.35, m)
    const state = `${rig.r.toFixed(3)}${rig.g.toFixed(3)}${rig.b.toFixed(3)}${m.toFixed(3)}`
    if (state === shown.current) return
    shown.current = state
    const root = document.documentElement
    root.style.setProperty('--room', paintRoom())
    root.classList.toggle('is-night', m > 0.6)
  })

  return (
    <>
      <Environment frames={1} resolution={128}>
        <color attach="background" args={['#c9d3e8']} />
        <Lightformer form="circle" intensity={3} position={[-6, 6, 5]} scale={3.4} target={[0, 1, 0]} />
        <Lightformer form="rect" intensity={1.2} position={[7, 3, 3]} scale={[2, 6, 1]} target={[0, 1, 0]} />
      </Environment>
      <hemisphereLight ref={sky} args={['#ffffff', '#e2d8f5', 1]} />
      <directionalLight
        ref={key}
        position={[-5.5, 10, 7.5]}
        castShadow
        shadow-mapSize={[1536, 1536]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={3}
        shadow-camera-left={-7}
        shadow-camera-right={8}
        shadow-camera-top={6}
        shadow-camera-bottom={-5}
        shadow-camera-near={2}
        shadow-camera-far={26}
      />
    </>
  )
}
