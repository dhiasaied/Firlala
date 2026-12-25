// Every texture is drawn on a canvas at start-up, so the site downloads no images.
import * as THREE from 'three'

function seeded(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

function canvasTexture(w, h, draw, { srgb = true, repeat } = {}) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(canvas)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(...repeat)
  }
  return t
}

const cache = new Map()
const once = (key, make) => {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key)
}

const SWEETS = ['#e0314f', '#ffc52e', '#4fb8f0', '#17935a', '#ff9dbd', '#8a6cf0']

/** White icing with sprinkles: every mark is one solid colour. */
export const confetti = () => once('confetti', () => canvasTexture(1024, 1024, (c, w, h) => {
  const rnd = seeded(11)
  c.fillStyle = '#ffffff'
  c.fillRect(0, 0, w, h)
  c.lineCap = 'round'
  c.lineWidth = 11
  const cells = 15
  for (let y = 0; y < cells; y++) for (let x = 0; x < cells; x++) {
    const [px, py] = [((x + 0.25 + rnd() * 0.5) * w) / cells, ((y + 0.25 + rnd() * 0.5) * h) / cells]
    const a = rnd() * Math.PI
    c.strokeStyle = c.fillStyle = SWEETS[Math.floor(rnd() * SWEETS.length)]
    c.beginPath()
    if (rnd() > 0.45) {
      c.moveTo(px - Math.cos(a) * 9, py - Math.sin(a) * 9)
      c.lineTo(px + Math.cos(a) * 9, py + Math.sin(a) * 9)
      c.stroke()
    } else {
      c.arc(px, py, 8, 0, 7)
      c.fill()
    }
  }
}, { repeat: [1, 1] }))

/** Toy planks in three flat browns, with a short grain line here and there. */
export const planks = () => once('planks', () => canvasTexture(1024, 1024, (c, w, h) => {
  const rnd = seeded(29)
  const boards = 8
  const tones = ['#e6aa68', '#dc9b58', '#eeb777']
  for (let b = 0; b < boards; b++) {
    const [y, bh] = [(b * h) / boards, h / boards]
    c.fillStyle = tones[b % 3]
    c.fillRect(0, y, w, bh)
    c.fillStyle = '#b87440'
    c.fillRect(0, y, w, 5)
    c.fillRect((0.2 + rnd() * 0.6) * w, y, 5, bh)
    c.strokeStyle = '#c98549'
    c.lineWidth = 5
    c.lineCap = 'round'
    for (let g = 0; g < 4; g++) {
      const [gx, gy] = [rnd() * w * 0.85, y + bh * (0.25 + rnd() * 0.5)]
      c.beginPath()
      c.moveTo(gx, gy)
      c.lineTo(gx + 50 + rnd() * 90, gy)
      c.stroke()
    }
  }
}, { repeat: [1, 1] }))

/** Fine woven or napped surface used as a bump map. */
export const nap = () => once('nap', () => canvasTexture(256, 256, (c, w, h) => {
  const rnd = seeded(5)
  c.fillStyle = '#808080'
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 9000; i++) {
    const v = Math.floor(70 + rnd() * 130)
    c.strokeStyle = `rgba(${v},${v},${v},.5)`
    const x = rnd() * w
    const y = rnd() * h
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + (rnd() - 0.5) * 9, y + (rnd() - 0.5) * 9)
    c.stroke()
  }
}, { srgb: false, repeat: [5, 5] }))

export const candy = () => once('candy', () => canvasTexture(128, 128, (c, w, h) => {
  c.fillStyle = '#ffffff'
  c.fillRect(0, 0, w, h)
  c.fillStyle = '#e0314f'
  for (const x of [-128, 0, 128]) {
    c.beginPath()
    c.moveTo(x, 0)
    c.lineTo(x + 58, 0)
    c.lineTo(x + 58 + 128, h)
    c.lineTo(x + 128, h)
    c.fill()
  }
}, { repeat: [7, 1] }))

export function giftPaper(paper, pattern) {
  if (pattern === 'plain') return null
  return once(`${paper}-${pattern}`, () => {
    const base = new THREE.Color(paper)
    const light = base.getHSL({}).l > 0.68
    const mark = light ? '#e0314f' : '#ffffff'
    return canvasTexture(256, 256, (c, w, h) => {
      c.fillStyle = paper
      c.fillRect(0, 0, w, h)
      c.fillStyle = c.strokeStyle = mark
      if (pattern === 'stripes') for (let x = 10; x < w; x += 42.66) c.fillRect(x, 0, 12, h)
      if (pattern === 'dots') {
        for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) {
          c.beginPath()
          c.arc(x * 42.66 + (y % 2 ? 32 : 11), y * 42.66 + 21, 6.5, 0, 7)
          c.fill()
        }
      }
      if (pattern === 'sprigs') {
        c.lineWidth = 3
        c.lineCap = 'round'
        for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
          c.save()
          c.translate(x * 64 + (y % 2 ? 46 : 18), y * 64 + 32)
          c.rotate((x + y) % 2 ? 0.5 : -0.5)
          c.beginPath()
          c.moveTo(0, 17)
          c.lineTo(0, -16)
          for (const k of [-8, 0, 8]) {
            c.moveTo(-8, k - 6)
            c.lineTo(0, k + 2)
            c.lineTo(8, k - 6)
          }
          c.stroke()
          c.restore()
        }
      }
    }, { repeat: [1, 1] })
  })
}
