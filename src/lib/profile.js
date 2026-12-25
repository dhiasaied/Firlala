// The tree is turned like a wooden toy: this file computes its outline and everything that rests on it.

export const TREE_BASE = 0.44
const LIP = 0.075
/** `snow` value of the parts that never carry icing. */
const BARE = 9

/**
 * Points run bottom to top as { r, y, snow }. `snow` is the height above the edge of the tier: the shader paints
 * icing on the lowest part of each one. The last tier is the head, where the face goes.
 */
export function buildProfile({ tiers, height, radius, top, bend, flare, waist, head }) {
  const lipRadius = (t) => top + (radius - top) * Math.pow(1 - t, bend)
  const weight = (i) => (i === tiers - 1 ? head : 1.08 - (0.16 * i) / (tiers - 1))
  const total = Array.from({ length: tiers }, (_, i) => weight(i)).reduce((a, b) => a + b, 0)

  const points = []
  const lips = []
  const sides = []
  let y0 = TREE_BASE

  for (let i = 0; i < tiers; i++) {
    const y1 = y0 + (weight(i) / total) * height
    const r0 = lipRadius(i / tiers)
    const last = i === tiers - 1
    const neck = last ? 0.13 : lipRadius((i + 1) / tiers) * waist
    const curve = last ? 0.72 : flare
    const side = []
    const push = (r, y, snow) => {
      const p = { r, y, snow }
      points.push(p)
      return p
    }

    if (i === 0) push(0.08, y0 + 0.07, BARE)
    push(r0 * 0.9, y0 + 0.01, BARE)
    for (let k = 0; k <= 8; k++) {
      const a = -Math.PI / 2 + (k / 8) * Math.PI * 0.86
      side.push(push(r0 - LIP + Math.cos(a) * LIP, y0 + LIP + Math.sin(a) * LIP, k * 0.004))
    }
    const rs = r0 - LIP * 0.95
    const ys = y0 + LIP * 1.95
    for (let k = 1; k <= 18; k++) {
      const t = k / 18
      const r = neck + (rs - neck) * Math.pow(1 - t, curve)
      const y = ys + (y1 - ys) * t
      side.push(push(r, y, 0.032 + Math.hypot(rs - r, y - ys)))
    }
    if (last) {
      for (let k = 1; k <= 6; k++) {
        const a = (k / 6) * (Math.PI / 2)
        push(Math.max(0.001, neck * Math.cos(a)), y1 + Math.sin(a) * 0.08, BARE)
      }
    }
    lips.push({ r: r0, y: y0 + LIP })
    sides.push({ y0, y1, points: side })
    y0 = y1
  }
  return { points, lips, sides, topY: y0 + 0.08 }
}

/** Radius of one tier at a height. */
export function sideAt({ points }, y) {
  for (let i = 1; i < points.length; i++) {
    const [p, q] = [points[i - 1], points[i]]
    if (y <= q.y) return p.r + (q.r - p.r) * Math.min(1, Math.max(0, (y - p.y) / (q.y - p.y || 1)))
  }
  return points[points.length - 1].r
}

/** One closed string of lights for every tier under the head, hanging in swags. */
export function garlandLoops({ sides }, samples = 96) {
  return sides.slice(0, -1).map((side, i) => {
    const middle = side.y0 + (side.y1 - side.y0) * 0.5
    const swags = 7 - i
    return Array.from({ length: samples }, (_, k) => {
      const a = (k / samples) * Math.PI * 2
      const y = middle - 0.07 * Math.abs(Math.cos(a * swags * 0.5 + i))
      const r = sideAt(side, y) + 0.035
      return [Math.cos(a) * r, y, -Math.sin(a) * r]
    })
  })
}

/** Ornaments hang from every edge except the head's, so nothing ever passes in front of the face. */
export function ornamentSpots(lips) {
  const spots = []
  lips.slice(0, -1).forEach((lip, i) => {
    const count = Math.max(4, Math.round((lip.r * Math.PI * 2) / 1.08))
    for (let k = 0; k < count; k++) {
      const wobble = Math.sin((i + 1) * 12.9 + k * 78.2) * 0.1
      spots.push({
        angle: (k / count) * Math.PI * 2 + i * 1.93 + wobble,
        r: lip.r + 0.012,
        y: lip.y - 0.02,
        length: 0.05 + 0.03 * Math.abs(Math.sin(i * 4.1 + k * 2.3)),
        tint: (i * 2 + k * 3) % 4,
      })
    }
  })
  return spots
}

/** Where gifts sit on the turntable. The first few fill the front, then the ring closes. */
export const GIFT_SLOTS = [-0.32, 0.36, -0.68, 0.7, -1.03, 1.05, -1.38, 1.4, -1.74, 1.76, 2.12, -2.1, 2.5, -2.52].map((off, i) => ({
  angle: -Math.PI / 2 + off * 1.1,
  r: i % 4 === 1 || i % 4 === 2 ? 1.93 : 2.1,
  yaw: Math.sin(i * 7.7) * 0.5,
}))
