// The cast of Firlala as flat illustrations. Every shape is one solid colour; nothing here is a picture file.
const INK = '#2a2159'
const BERRY = '#e0314f'
const SUN = '#ffc52e'
const PINE = '#17935a'
const PINK = '#ff9dbd'
const BLUE = '#3a56d4'
const SKY = '#4fb8f0'

const Star = ({ x, y, s = 1, color = SUN }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0-9 2.700-3.400 8.700-2.700 4.300 1.400 5.500 7.400 0 4.400-5.500 7.400-4.300 1.400-8.700-2.700-2.700-3.400Z" fill={color} stroke={color} strokeWidth="2.400" strokeLinejoin="round" />
)
const Note = ({ x, y, color = BERRY }) => (
  <g transform={`translate(${x} ${y})`} fill={color}><ellipse cx="0" cy="12" rx="4.600" ry="3.600" transform="rotate(-18 0 12)" /><path d="M2.600-3h2.600c.4 3.400 5 4.200 4.400 9.400-1.200-2.400-3-3-4.400-3V12H2.600Z" /></g>
)
const Eyes = ({ x, y, gap, r = 2.6 }) => [-1, 1].map((d) => (
  <g key={d}><ellipse cx={x + d * gap} cy={y} rx={r} ry={r * 1.25} fill={INK} /><circle cx={x + d * gap + r * 0.3} cy={y - r * 0.45} r={r * 0.36} fill="#fff" /></g>
))
const Smile = ({ x, y, s = 1 }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M-6 0H6A6 6 0 0 1-6 0Z" fill={INK} stroke={INK} strokeWidth="1.500" strokeLinejoin="round" />

/** Firlala, the tree. */
export const Tree = ({ x = 0, y = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-7" y="82" width="14" height="14" rx="3" fill="#b87848" />
    <path d="M0 40C10 58 24 68 38 76q3 9-6 9H-32q-9 0-6-9C-24 68-10 58 0 40Z" fill={PINE} />
    <path d="M38 76q3 9-6 9H-32q-9 0-6-9 5 5 10 0 5 5 10 0 5 5 9 0 5 5 9 0 5 5 9 0 5 5 10 0 5 5 9 0Z" fill="#fff" />
    <path d="M0 4C7 24 18 40 31 50q3 9-6 9H-25q-9 0-6-9C-18 40-7 24 0 4Z" fill={PINE} />
    <path d="M31 50q3 9-6 9H-25q-9 0-6-9 5 5 10 0 5 5 10 0 5 5 11 0 5 5 11 0 5 5 10 0 5 5 10 0Z" fill="#fff" />
    <path d="M-17 60q17 7 34 0v6q-17 7-34 0Z" fill={PINK} /><rect x="8" y="62" width="8" height="15" rx="3" fill={PINK} />
    <Eyes x={0} y={35} gap={8} r={3} />
    <circle cx="-13" cy="42" r="2.800" fill={PINK} /><circle cx="13" cy="42" r="2.800" fill={PINK} />
    <Smile x={0} y={41} s={0.75} />
    <Star x={0} y={3} s={0.95} />
    <circle cx="-22" cy="88" r="4.500" fill={BERRY} /><circle cx="22" cy="88" r="4.500" fill={SKY} />
  </g>
)

export const Penguin = ({ x = 0, y = 0, s = 1, letter = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx="-10" cy="91" rx="10" ry="4.500" fill="#ffa62b" /><ellipse cx="10" cy="91" rx="10" ry="4.500" fill="#ffa62b" />
    <path d="M-24 52q-13 9-11 24 8-2 14-10ZM24 52q13 9 11 24-8-2-14-10Z" fill={BLUE} />
    <path d="M0 10c17 0 24 12 24 26 0 7 5 17 5 29C29 83 17 91 0 91s-29-8-29-26c0-12 5-22 5-29C-24 22-17 10 0 10Z" fill={BLUE} />
    <path d="M0 25c5-6 17-5 17 7 0 9-3 12-3 14 6 6 8 12 8 20 0 13-9 21-22 21s-22-8-22-21c0-8 2-14 8-20 0-2-3-5-3-14 0-12 12-13 17-7Z" fill="#fff" />
    <Eyes x={0} y={32} gap={8.500} r={2.8} />
    <path d="M-5 37h10q-1 6-5 6t-5-6Z" fill="#ffa62b" /><circle cx="-14" cy="39" r="2.600" fill={PINK} /><circle cx="14" cy="39" r="2.600" fill={PINK} />
    <path d="M-21 47q21 9 42 0v7q-21 9-42 0Z" fill={SUN} />
    {letter && <g transform="rotate(-6 0 70)"><rect x="-17" y="59" width="34" height="23" rx="3" fill="#fff" stroke="#b9a5f5" strokeWidth="2.400" /><path d="m-15 61 15 11 15-11" fill="none" stroke="#b9a5f5" strokeWidth="2.400" /><path d="M0 77c-4-3-5.500-5-5.500-7a2.800 2.800 0 0 1 5.500-1 2.800 2.800 0 0 1 5.500 1c0 2-1.500 4-5.500 7Z" fill={BERRY} /></g>}
  </g>
)

export const Bear = ({ x = 0, y = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M22 58q14-6 16-20 1-7-6-7-5 0-6 7-1 8-10 12Z" fill="#c98549" />
    <ellipse cx="0" cy="72" rx="28" ry="22" fill="#c98549" /><ellipse cx="0" cy="75" rx="18" ry="16" fill="#ffe7c2" />
    <ellipse cx="-15" cy="90" rx="11" ry="6.500" fill="#c98549" /><ellipse cx="15" cy="90" rx="11" ry="6.500" fill="#c98549" />
    <circle cx="-22" cy="21" r="8.500" fill="#c98549" /><circle cx="22" cy="21" r="8.500" fill="#c98549" /><circle cx="-22" cy="21" r="4.500" fill={PINK} /><circle cx="22" cy="21" r="4.500" fill={PINK} />
    <ellipse cx="0" cy="36" rx="27" ry="23" fill="#c98549" /><ellipse cx="0" cy="45" rx="12" ry="8.500" fill="#ffe7c2" />
    <Eyes x={0} y={35} gap={11} r={2.9} /><ellipse cx="0" cy="41.500" rx="3.800" ry="2.700" fill={INK} /><Smile x={0} y={46.500} s={0.5} />
    <circle cx="-18" cy="42" r="3" fill={PINK} /><circle cx="18" cy="42" r="3" fill={PINK} />
    <path d="M-20 22C-18 6 18 6 20 22Z" fill={PINE} /><rect x="-23" y="19" width="46" height="8" rx="4" fill="#fff" /><circle cx="0" cy="8" r="6" fill="#fff" />
  </g>
)

const Gift = ({ x = 0, y = 0, s = 1, color = BERRY, ribbon = SUN }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-17" y="-24" width="34" height="24" rx="3" fill={color} /><rect x="-20" y="-33" width="40" height="11" rx="3" fill={color} />
    <rect x="-3.500" y="-33" width="7" height="33" fill={ribbon} /><rect x="-20" y="-24" width="40" height="2.400" fill={INK} opacity=".18" />
    <path d="M0-33c-6-12-17-9-13-3 2 3 8 3 13 3 5 0 11 0 13-3 4-6-7-9-13 3Z" fill={ribbon} />
  </g>
)

const Pot = ({ x, y, color }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-17-22h34l-3 21q0 2-3 2h-22q-3 0-3-2Z" fill="#6a4bd0" /><ellipse cx="0" cy="-22" rx="18.500" ry="6" fill={color} />
    <path d="M-15-21v9a3.500 3.500 0 0 0 7 0v-4a3 3 0 0 1 6 0v11a3.500 3.500 0 0 0 7 0v-14Z" fill={color} />
  </g>
)
const Brush = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(28) scale(1.5)`}><rect x="-3" y="-42" width="6" height="26" rx="3" fill={SUN} /><rect x="-5" y="-19" width="10" height="7" fill={INK} /><path d="M-5-12h10q1 8-5 13-6-5-5-13Z" fill={BERRY} /></g>
)

/** One scene per page. All share the same ground line, so they sit the same way in every header. */
const SCENES = {
  paint: <><Tree x={78} y={2} s={0.98} /><Pot x={24} y={96} color={BERRY} /><Brush x={128} y={80} /></>,
  tree: <><Gift x={24} y={96} s={0.95} /><Tree x={80} y={2} s={0.98} /><Gift x={134} y={96} s={0.8} color={BLUE} ribbon={PINK} /></>,
  post: <><Penguin x={60} y={4} /><Gift x={122} y={96} s={1.15} color={PINK} ribbon={BERRY} /></>,
  wrapped: <><Gift x={64} y={96} s={1.9} /><Star x={18} y={34} s={0.8} color={PINK} /><Star x={118} y={26} s={0.95} color="#fff" /><Penguin x={134} y={36} s={0.62} letter={false} /></>,
  lost: <><Bear x={58} y={2} /><g transform="translate(120 44)"><rect x="-2.500" y="10" width="5" height="42" rx="2" fill="#b87848" /><path d="M-22-14h38l10 12-10 12h-38q-3 0-3-3V-11q0-3 3-3Z" fill="#fff" /><path d="M-5-5a5 5 0 1 1 7 4.600q-2 1-2 3M0 6v.1" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" /></g></>,
  help: <><Penguin x={42} y={4} letter={false} /><Bear x={112} y={2} /></>,
  music: <><Tree x={78} y={2} s={0.98} /><Note x={22} y={28} /><Note x={126} y={18} color={BLUE} /><Note x={140} y={54} color="#6a4bd0" /></>,
}

export function Scene({ name }) {
  return <svg className="scene" viewBox="0 0 156 100" aria-hidden="true">{SCENES[name]}</svg>
}

export function Logo() {
  return <svg className="logo" viewBox="-36 -8 72 72" aria-hidden="true"><path d="M0 0C8 22 19 38 33 49q4 11-7 11H-26q-11 0-7-11C-19 38-8 22 0 0Z" fill={PINE} /><path d="M33 49q4 11-7 11H-26q-11 0-7-11 5.500 5 11 0 5.500 5 11 0 5.500 5 11 0 5.500 5 11 0 5.500 5 11 0 5.500 5 11 0Z" fill="#fff" /><Eyes x={0} y={32} gap={9} r={3.6} /><circle cx="-15" cy="41" r="3.200" fill={PINK} /><circle cx="15" cy="41" r="3.200" fill={PINK} /><Smile x={0} y={40} /><Star x={0} y={3} s={1.05} /></svg>
}
