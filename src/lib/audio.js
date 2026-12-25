// All sound is synthesised in the browser: no audio files.
let ctx = null
let out = null
let on = false

function build() {
  ctx = new AudioContext()
  out = ctx.createGain()
  out.gain.value = 0.5
  const limiter = ctx.createDynamicsCompressor()
  const echo = ctx.createDelay(1)
  const feedback = ctx.createGain()
  const wet = ctx.createGain()
  const soften = ctx.createBiquadFilter()
  echo.delayTime.value = 0.21
  feedback.gain.value = 0.32
  wet.gain.value = 0.24
  soften.type = 'lowpass'
  soften.frequency.value = 2600
  out.connect(limiter)
  out.connect(echo)
  echo.connect(soften).connect(feedback).connect(echo)
  soften.connect(wet).connect(limiter)
  limiter.connect(ctx.destination)
}

export async function setSound(value) {
  on = value
  if (on && !ctx) build()
  if (ctx) await (on ? ctx.resume() : ctx.suspend())
}

function tone(freq, at, gain, decay, type = 'sine') {
  const osc = ctx.createOscillator()
  const env = ctx.createGain()
  osc.type = type
  osc.frequency.value = freq
  env.gain.setValueAtTime(0, at)
  env.gain.linearRampToValueAtTime(gain, at + 0.004)
  env.gain.exponentialRampToValueAtTime(0.0001, at + decay)
  osc.connect(env).connect(out)
  osc.start(at)
  osc.stop(at + decay + 0.05)
}

/** One steel tooth of the comb. */
export function pluck(freq, gain = 0.3, delay = 0) {
  if (!on || !ctx) return
  const at = ctx.currentTime + delay
  tone(freq, at, gain, 1.7)
  tone(freq * 2.002, at, gain * 0.22, 0.9)
  tone(freq * 5.4, at, gain * 0.1, 0.16)
}

const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5]
export const chime = (i) => pluck(SCALE[i % SCALE.length], 0.22)

function noise(length, gain, freq, type = 'bandpass') {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2
  const src = ctx.createBufferSource()
  const filter = ctx.createBiquadFilter()
  const env = ctx.createGain()
  src.buffer = buffer
  filter.type = type
  filter.frequency.value = freq
  env.gain.value = gain
  src.connect(filter).connect(env).connect(out)
  src.start()
}

export const rustle = () => on && ctx && noise(0.32, 0.35, 3800)

export function thump() {
  if (!on || !ctx) return
  noise(0.12, 0.5, 260, 'lowpass')
  tone(96, ctx.currentTime, 0.35, 0.16)
}

export const flourish = () => [0, 2, 4, 5, 7].forEach((n, i) => pluck(SCALE[n], 0.24, i * 0.085))
