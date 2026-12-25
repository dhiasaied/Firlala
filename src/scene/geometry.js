import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const v2 = (x, y) => new THREE.Vector2(x, y)
const lathe = (pts, seg = 28) => new THREE.LatheGeometry(pts.map(([r, y]) => v2(r, y)), seg)

export function treeGeometry(profile, segments = 88) {
  const { points } = profile
  const geo = new THREE.LatheGeometry(points.map((p) => v2(p.r, p.y)), segments)
  const snow = new Float32Array(points.length * (segments + 1))
  for (let i = 0; i <= segments; i++) for (let j = 0; j < points.length; j++) snow[i * points.length + j] = points[j].snow
  geo.setAttribute('aSnow', new THREE.BufferAttribute(snow, 1))
  return geo
}

const extrude = (shape, depth, bevel) => {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 20,
  })
  g.translate(0, 0, -depth / 2)
  return g
}

/** Toppers stand on y = 0. */
export function topperGeometry(id) {
  if (id === 'gem') {
    const g = new THREE.OctahedronGeometry(0.21, 0)
    g.scale(1, 1.55, 1)
    return g.translate(0, 0.33, 0)
  }
  if (id === 'star') {
    // A plump star: round tips, soft bevel.
    const s = new THREE.Shape()
    for (let i = 0; i < 10; i++) {
      const at = (k) => {
        const a = Math.PI / 2 + (k * Math.PI) / 5
        const r = k % 2 ? 0.155 : 0.275
        return [Math.cos(a) * r, Math.sin(a) * r]
      }
      const mid = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
      const start = mid(at(i), at(i - 1), 0.3)
      if (i === 0) s.moveTo(...start)
      else s.lineTo(...start)
      s.quadraticCurveTo(...at(i), ...mid(at(i), at(i + 1), 0.3))
    }
    return extrude(s, 0.06, 0.045).translate(0, 0.27, 0)
  }
  if (id === 'heart') {
    const s = new THREE.Shape()
    s.moveTo(0, -0.22)
    s.bezierCurveTo(-0.1, -0.12, -0.27, -0.03, -0.27, 0.1)
    s.bezierCurveTo(-0.27, 0.27, -0.06, 0.28, 0, 0.13)
    s.bezierCurveTo(0.06, 0.28, 0.27, 0.27, 0.27, 0.1)
    s.bezierCurveTo(0.27, -0.03, 0.1, -0.12, 0, -0.22)
    return extrude(s, 0.05, 0.04).translate(0, 0.25, 0)
  }
  if (id === 'moon') {
    const s = new THREE.Shape()
    s.absarc(0, 0, 0.27, 0.9, Math.PI * 2 - 0.9, false)
    s.quadraticCurveTo(-0.13, 0, Math.cos(0.9) * 0.27, Math.sin(0.9) * 0.27)
    return extrude(s, 0.04, 0.025).rotateZ(-0.35).translate(0.02, 0.29, 0)
  }
  const arms = []
  const bar = (len, w, x, y, rot, turn) => {
    const g = new THREE.BoxGeometry(w, len, 0.07)
    g.translate(0, len / 2, 0).rotateZ(rot).translate(x, y, 0).rotateZ(turn)
    arms.push(g)
  }
  for (let i = 0; i < 6; i++) {
    const turn = (i * Math.PI) / 3
    bar(0.3, 0.055, 0, 0, 0, turn)
    for (const side of [-1, 1]) {
      bar(0.11, 0.042, 0, 0.16, side * 0.95, turn)
      bar(0.07, 0.04, 0, 0.235, side * 0.95, turn)
    }
  }
  return mergeGeometries(arms).translate(0, 0.3, 0)
}

/** An ornament hangs from the origin. `tinted` parts take the colour of each ornament. */
export function ornamentParts(id) {
  const cap = (y) => lathe([[0.001, y + 0.03], [0.012, y + 0.028], [0.03, y + 0.022], [0.031, y], [0.001, y]], 16)
  if (id === 'glass') return [{ geo: new THREE.SphereGeometry(0.098, 22, 16).translate(0, -0.1, 0), kind: 'glass', tinted: true }, { geo: cap(-0.012), kind: 'brass' }]
  if (id === 'finial') {
    return [
      { geo: lathe([[0.001, -0.31], [0.009, -0.26], [0.02, -0.215], [0.062, -0.185], [0.09, -0.135], [0.087, -0.1], [0.05, -0.058], [0.03, -0.038], [0.026, -0.01], [0.001, -0.005]], 30), kind: 'foil', tinted: true },
      { geo: cap(-0.012), kind: 'brass' },
      { geo: new THREE.TorusGeometry(0.089, 0.0075, 8, 36).rotateX(Math.PI / 2).translate(0, -0.118, 0), kind: 'brass' },
    ]
  }
  if (id === 'bells') {
    return [
      { geo: lathe([[0.075, -0.176], [0.098, -0.186], [0.102, -0.175], [0.082, -0.14], [0.067, -0.085], [0.052, -0.04], [0.024, -0.014], [0.001, -0.01]], 30), kind: 'ceramic', tinted: true },
      { geo: mergeGeometries([new THREE.SphereGeometry(0.026, 14, 10).translate(0, -0.195, 0), new THREE.CylinderGeometry(0.005, 0.005, 0.16, 6).translate(0, -0.105, 0)]), kind: 'brass' },
    ]
  }
  if (id === 'canes') {
    const pts = [[0, -0.33], [0, -0.2], [0, -0.09]]
    for (let k = 1; k <= 7; k++) {
      const a = Math.PI - (k / 7) * Math.PI * 1.05
      pts.push([0.055 + Math.cos(a) * 0.055, -0.07 + Math.sin(a) * 0.06])
    }
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x - 0.05, y, 0)))
    return [{ geo: new THREE.TubeGeometry(curve, 40, 0.02, 12).rotateY(Math.PI / 2), kind: 'candy' }]
  }
  // Biscuit: a little gingerbread person with piped icing.
  const circle = (x, y, r) => {
    const s = new THREE.Shape()
    s.absarc(x, y, r, 0, Math.PI * 2)
    return s
  }
  const limb = (x0, y0, x1, y1, r) => {
    const a = Math.atan2(y1 - y0, x1 - x0)
    const s = new THREE.Shape()
    s.absarc(x0, y0, r, a + Math.PI / 2, a + Math.PI * 1.5)
    s.absarc(x1, y1, r, a - Math.PI / 2, a + Math.PI / 2)
    return s
  }
  const dough = [circle(0, -0.062, 0.055), limb(-0.082, -0.135, 0.082, -0.135, 0.028), limb(0, -0.14, 0, -0.185, 0.044), limb(-0.02, -0.19, -0.052, -0.262, 0.03), limb(0.02, -0.19, 0.052, -0.262, 0.03)]
  const dot = (x, y, r) => new THREE.SphereGeometry(r, 10, 8).scale(1, 1, 0.6).translate(x, y, 0.029)
  const pipe = (pts) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0.028))), 16, 0.005, 6)
  const icing = [
    dot(-0.018, -0.052, 0.0075), dot(0.018, -0.052, 0.0075), dot(0, -0.135, 0.009), dot(0, -0.17, 0.009),
    pipe([[-0.022, -0.077], [0, -0.088], [0.022, -0.077]]),
    pipe([[-0.083, -0.155], [-0.078, -0.135], [-0.083, -0.115]]), pipe([[0.083, -0.155], [0.078, -0.135], [0.083, -0.115]]),
    pipe([[-0.073, -0.244], [-0.052, -0.237], [-0.03, -0.25]]), pipe([[0.073, -0.244], [0.052, -0.237], [0.03, -0.25]]),
  ].map((g) => g.toNonIndexed())
  // The parts overlap on purpose: tiny depth steps keep them from flickering.
  return [
    { geo: mergeGeometries(dough.map((s, i) => extrude(s, 0.026 + i * 0.0006, 0.007))).rotateY(Math.PI / 2), kind: 'dough' },
    { geo: mergeGeometries(icing).rotateY(Math.PI / 2), kind: 'icing' },
  ]
}

const ribbonStrip = (fn, width, steps = 26) => {
  const pos = []
  const index = []
  for (let i = 0; i <= steps; i++) {
    const { x, y, w = 1 } = fn(i / steps)
    pos.push(x, y, (-width * w) / 2, x, y, (width * w) / 2)
    if (i < steps) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

let bow
export function bowGeometry() {
  if (bow) return bow
  const loop = (len, h) => (t) => ({
    x: (len * (1 - Math.cos(t * Math.PI * 2))) / 2,
    y: 0.02 + h * Math.sin(t * Math.PI) * 0.75 - h * 0.62 * Math.sin(t * Math.PI * 2),
    w: 0.62 + 0.38 * Math.sin(t * Math.PI),
  })
  const tail = (t) => ({ x: 0.03 + t * 0.2, y: 0.012 + 0.03 * Math.sin(t * Math.PI) })
  const parts = [
    ribbonStrip(loop(0.2, 0.1), 0.075).rotateY(0.25), ribbonStrip(loop(0.2, 0.1), 0.075).rotateY(Math.PI + 0.25),
    ribbonStrip(loop(0.15, 0.115), 0.07).rotateY(1.75), ribbonStrip(loop(0.15, 0.115), 0.07).rotateY(Math.PI + 1.75),
    ribbonStrip(tail, 0.055, 10).rotateY(-0.65), ribbonStrip(tail, 0.055, 10).rotateY(Math.PI - 0.65),
  ]
  const knot = new THREE.SphereGeometry(0.036, 14, 10).scale(1.1, 0.8, 1.1).translate(0, 0.035, 0)
  knot.deleteAttribute('uv')
  bow = mergeGeometries([...parts, knot])
  return bow
}

/** Prints wrapping paper at one scale on every face, whatever the shape of the box. */
function paperUv(geo, round) {
  const { position: p, normal: n, uv } = geo.attributes
  const tile = 0.5
  const around = round ? Math.round((Math.PI * round) / tile) : 0
  for (let i = 0; i < p.count; i++) {
    const [ax, ay, az] = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))]
    if (ay > 0.7) uv.setXY(i, p.getX(i) / tile + 0.5, p.getZ(i) / tile + 0.5)
    else if (round) uv.setXY(i, uv.getX(i) * around, p.getY(i) / tile)
    else uv.setXY(i, (ax > az ? p.getZ(i) : p.getX(i)) / tile + 0.5, p.getY(i) / tile)
  }
  return geo
}

const giftCache = new Map()
/** Box and lid as separate pieces, each with its own ribbon, standing on y = 0. */
export function giftGeometry({ id, size: [w, h, d], round }) {
  if (giftCache.has(id)) return giftCache.get(id)
  const lidH = Math.min(0.13, h * 0.34)
  const baseH = h - lidH * 0.55
  const over = 0.026
  const solid = (sw, sh, sd) => paperUv(round
    ? lathe([[0.001, -sh / 2], [sw / 2 - 0.012, -sh / 2], [sw / 2, -sh / 2 + 0.012], [sw / 2, sh / 2 - 0.012], [sw / 2 - 0.012, sh / 2], [0.001, sh / 2]], 48)
    : new RoundedBoxGeometry(sw, sh, sd, 3, 0.012), round && sw)
  const bands = (sw, sh, sd, y) => mergeGeometries([
    new THREE.BoxGeometry(sw + 0.012, sh, 0.075), new THREE.BoxGeometry(0.075, sh, sd + 0.012),
  ]).translate(0, y, 0)
  const parts = {
    base: solid(w, baseH, d).translate(0, baseH / 2, 0),
    baseBand: bands(w, baseH - 0.012, d, baseH / 2),
    lid: solid(w + over, lidH, d + over),
    lidBand: bands(w + over, lidH + 0.01, d + over, 0),
    tissue: new THREE.IcosahedronGeometry(1, 2).scale(w * 0.4, 0.045, d * 0.4).translate(0, baseH, 0),
    lidY: h - lidH / 2,
    lidH, w, h, d,
  }
  giftCache.set(id, parts)
  return parts
}
