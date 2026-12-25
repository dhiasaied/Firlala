// "Jingle Bells" chorus (J. Pierpont, 1857, public domain), pinned to a drum of 64 eighth notes.
// Each entry is [note, length in eighths].
const SCORE = [
  ['E', 2], ['E', 2], ['E', 4], ['E', 2], ['E', 2], ['E', 4],
  ['E', 2], ['G', 2], ['C', 3], ['D', 1], ['E', 8],
  ['F', 2], ['F', 2], ['F', 3], ['F', 1], ['F', 2], ['E', 2], ['E', 2], ['E', 1], ['E', 1],
  ['G', 2], ['G', 2], ['F', 2], ['D', 2], ['C', 8],
]
const PITCH = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99 }
export const ROWS = Object.keys(PITCH)
export const STEPS = 64

export const PINS = SCORE.reduce(
  (acc, [note, len]) => ({ at: acc.at + len, pins: [...acc.pins, { step: acc.at, note, row: ROWS.indexOf(note), freq: PITCH[note] }] }),
  { at: 0, pins: [] },
).pins

const byStep = new Map(PINS.map((p) => [p.step, p]))

/** Pins that pass the comb when the drum turns from one angle to another (radians, either way). */
export function pinsBetween(from, to) {
  const unit = (Math.PI * 2) / STEPS
  const a = Math.floor(from / unit)
  const b = Math.floor(to / unit)
  if (a === b || Math.abs(b - a) > 6) return []
  const dir = Math.sign(b - a)
  const hits = []
  for (let s = a; s !== b; s += dir) {
    const crossed = dir > 0 ? s + 1 : s
    const pin = byStep.get(((crossed % STEPS) + STEPS) % STEPS)
    if (pin) hits.push(pin)
  }
  return hits
}
