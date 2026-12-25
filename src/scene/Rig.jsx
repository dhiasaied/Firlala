import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { reducedMotion, rig } from '../lib/motion.js'

const PANEL = 440
const WIDE = 900

/** Applies the shared rig to the camera: distance for the screen shape, room for text, and a little parallax. */
export default function Rig() {
  const camera = useThree((s) => s.camera)
  const pointer = useRef({ x: 0, y: 0, sx: 0, sy: 0 })

  useEffect(() => {
    if (reducedMotion || !matchMedia('(hover: hover)').matches) return undefined
    const move = (e) => {
      pointer.current.x = (e.clientX / innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / innerHeight) * 2 - 1
    }
    addEventListener('pointermove', move, { passive: true })
    return () => removeEventListener('pointermove', move)
  }, [])

  useFrame(({ size }, delta) => {
    const p = pointer.current
    const ease = 1 - Math.exp(-delta * 3)
    p.sx += (p.x - p.sx) * ease
    p.sy += (p.y - p.sy) * ease

    const aspect = size.width / size.height
    const wide = size.width >= WIDE
    const amount = Math.abs(rig.side)
    // Room left for the subject once a panel (wide) or a sheet (narrow) has taken its share.
    const free = wide ? aspect * (1 - (amount * PANEL) / size.width) : aspect
    const back = Math.max(1, rig.fit / free) * (wide ? 1 : 1 + amount * 0.32)

    const dx = (rig.x - rig.tx) * back + p.sx * 0.45
    const dy = (rig.y - rig.ty) * back - p.sy * 0.22
    const dz = (rig.z - rig.tz) * back
    camera.position.set(rig.tx + dx, Math.max(-0.4, rig.ty + dy), rig.tz + dz)
    camera.lookAt(rig.tx, rig.ty, rig.tz)

    const ox = wide ? (rig.side * PANEL) / 2 : 0
    const oy = wide ? 0 : amount * size.height * 0.22
    if (Math.abs(ox) + Math.abs(oy) > 0.5) camera.setViewOffset(size.width, size.height, ox, oy, size.width, size.height)
    else if (camera.view?.enabled) camera.clearViewOffset()
  }, -1)

  return null
}
