import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { DEBUG } from '../lib/debug.js'
import { rig, table } from '../lib/motion.js'
import { useStore } from '../store/useStore.js'
import { registerCamera } from '../lib/photo.js'
import Gifts from './Gifts.jsx'
import Lighting from './Lighting.jsx'
import Plinth from './Plinth.jsx'
import Rig from './Rig.jsx'
import Scenery from './Scenery.jsx'
import Snow from './Snow.jsx'
import Tree from './Tree.jsx'
import { useTurntable } from './useTurntable.js'

export default function Stage() {
  const wrap = useRef()
  const [dpr, setDpr] = useState(() => Math.min(devicePixelRatio || 1, 1.75))
  useTurntable(wrap)

  return (
    <div className="stage" ref={wrap} role="img" aria-label="Firlala, a smiling toy Christmas tree on a turning music box, with gifts around it, a penguin and a bear beside it, and snow falling on a village">
      <Canvas
        shadows={{ type: THREE.PCFShadowMap }}
        flat
        dpr={dpr}
        camera={{ fov: 28, near: 0.5, far: 150, position: [rig.x, rig.y, rig.z] }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ touchAction: 'pan-y' }}
      >
        {/* Resolution follows the device: down when frames drop, back up when there is room. */}
        <PerformanceMonitor
          onDecline={() => setDpr((d) => Math.max(0.8, d - 0.25))}
          onIncline={() => setDpr((d) => Math.min(devicePixelRatio || 1, 1.75, d + 0.25))}
          flipflops={4}
        />
        <Rig />
        <Lighting />
        <Scenery />
        <Plinth>
          <Tree />
          <Gifts />
        </Plinth>
        <Snow />
        <Ready />
      </Canvas>
    </div>
  )
}

/** Tells the page when the first frames are really on screen, and hands the renderer to the photo tool. */
function Ready() {
  const three = useThree()
  const frames = useRef(0)
  useEffect(() => {
    registerCamera(three)
    if (DEBUG) window.__firlala = { three, rig, table, useStore }
  }, [three])
  useFrame(() => {
    if (++frames.current === 3) useStore.setState({ sceneReady: true })
  })
  return null
}
