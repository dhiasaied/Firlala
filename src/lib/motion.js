// Values that change every frame live here, outside React.
import gsap from 'gsap'

export const reducedMotion = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** The turntable: angle in radians, velocity in radians per second. `aim` makes it settle at an angle instead of cruising. */
export const table = { angle: 0.35, vel: 0, dragging: false, held: false, accel: 0, aim: null }

/**
 * Camera rig. (x, y, z) is the eye and (tx, ty, tz) the target. `fit` is the narrowest aspect ratio that shows the
 * subject without stepping back. `side` moves the subject away from text or a panel: 1 = left, -1 = right.
 */
export const POSES = {
  hero: { x: 0, y: 4, z: 20.6, tx: 0, ty: 2.62, tz: 0, fit: 0.62, side: 0 },
  glaze: { x: 2.4, y: 2.5, z: 11.4, tx: 0, ty: 2.25, tz: 0, fit: 0.62, side: -1 },
  gift: { x: -0.6, y: 2.5, z: 9.2, tx: -0.1, ty: 0.55, tz: 1.6, fit: 0.86, side: 1.15 },
  drum: { x: 2.9, y: 0.95, z: 7.6, tx: 0.7, ty: 0.05, tz: 1.6, fit: 0.72, side: -1 },
  night: { x: 0, y: 3, z: 21.4, tx: 0, ty: 2.85, tz: 0, fit: 0.62, side: 0 },
  studio: { x: 0, y: 3, z: 14.8, tx: 0, ty: 1.95, tz: 0, fit: 0.8, side: 1 },
  own: { x: 0, y: 3.4, z: 15, tx: 0, ty: 1.85, tz: 0, fit: 0.8, side: 1 },
  wrap: { x: 0.5, y: 2.3, z: 7.4, tx: 0, ty: 0.75, tz: 1.5, fit: 0.72, side: 1 },
  open: { x: 0.35, y: 1.75, z: 5.9, tx: 0, ty: 0.62, tz: 1.9, fit: 0.6, side: 0 },
}
export const STORY = ['hero', 'glaze', 'gift', 'drum', 'night']

/** A solid colour as three plain numbers, so GSAP can blend one room into the next. */
export const channels = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return { r: (n >> 16) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 }
}

export const rig = { ...POSES.hero, mood: 0, ...channels('#86d2f5') }

export function flyTo(pose, vars = {}) {
  return gsap.to(rig, { ...POSES[pose], duration: reducedMotion ? 0.01 : 1.5, ease: 'power3.inOut', overwrite: 'auto', ...vars })
}

export function setHour({ mood, room }, duration = 1.2) {
  return gsap.to(rig, { mood, ...channels(room), duration, ease: 'sine.inOut', overwrite: 'auto' })
}

/** Turns the table the short way round until something at `angle` faces the camera, and holds it there. */
export function faceFront(angle, duration = 1.3) {
  const turn = Math.PI * 2
  const target = -Math.PI / 2 - angle
  const goal = target + Math.round((table.angle - target) / turn) * turn
  table.held = true
  table.vel = 0
  return gsap.to(table, { angle: goal, duration: reducedMotion ? 0.01 : duration, ease: 'power3.inOut', overwrite: true })
}

export function releaseTable() {
  gsap.killTweensOf(table)
  table.held = false
}
