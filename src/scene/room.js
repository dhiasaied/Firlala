// The backdrop is built from flat, unlit colours, all mixed from the one solid colour of the room.
import * as THREE from 'three'
import { rig } from '../lib/motion.js'

const flat = () => new THREE.MeshBasicMaterial({ toneMapped: false })
export const paint = { ground: flat(), hill: flat(), far: flat(), cloud: flat() }

/** What snow is mixed towards: white by day, moonlit violet by night. */
const DAY_SNOW = new THREE.Color('#ffffff')
const NIGHT_SNOW = new THREE.Color('#8d86f0')
const snow = new THREE.Color()
const DEEP = new THREE.Color('#2a2159')
const sky = new THREE.Color()

/** Repaints the backdrop. Returns the CSS colour of the sky. */
export function paintRoom() {
  sky.setRGB(rig.r, rig.g, rig.b, THREE.SRGBColorSpace)
  const m = rig.mood
  snow.lerpColors(DAY_SNOW, NIGHT_SNOW, m)
  paint.ground.color.lerpColors(sky, snow, 0.86 - 0.36 * m)
  paint.hill.color.lerpColors(sky, snow, 0.45 - 0.22 * m)
  paint.cloud.color.lerpColors(sky, snow, 0.72 - 0.42 * m)
  paint.far.color.lerpColors(sky, DEEP, 0.16 + 0.2 * m)
  return `#${sky.getHexString()}`
}
