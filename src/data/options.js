// Every choice is stored by its position in these lists, so links stay short.
// Only ever append: reordering would change the look of trees already shared.

export const GLAZES = [
  { id: 'pine', name: 'Pine', color: '#17935a' },
  { id: 'moss', name: 'Lime', color: '#86c63c' },
  { id: 'ink', name: 'Blueberry', color: '#3a56d4' },
  { id: 'cranberry', name: 'Cherry', color: '#e0314f' },
  { id: 'milk', name: 'Snow', color: '#f4f1ff' },
  { id: 'fig', name: 'Plum', color: '#7b3fa8' },
  { id: 'rosehip', name: 'Bubblegum', color: '#ff86ae' },
  { id: 'lagoon', name: 'Lagoon', color: '#12b0ad' },
  { id: 'heather', name: 'Lilac', color: '#a18bf0' },
  { id: 'frost', name: 'Ice', color: '#86d0f5' },
  { id: 'honey', name: 'Honey', color: '#ffb52b' },
  { id: 'soot', name: 'Licorice', color: '#3d3866' },
]

/** The last tier is the head: it carries the face, so it is taller than the others. */
export const SHAPES = [
  { id: 'classic', name: 'Classic', tiers: 4, height: 3.35, radius: 1.52, top: 0.6, bend: 1, flare: 1.35, waist: 0.74, head: 1.6 },
  { id: 'bell', name: 'Bell', tiers: 3, height: 3.1, radius: 1.62, top: 0.62, bend: 1.15, flare: 1.7, waist: 0.76, head: 1.35 },
  { id: 'slender', name: 'Slender', tiers: 5, height: 3.5, radius: 1.26, top: 0.62, bend: 0.95, flare: 1.25, waist: 0.76, head: 1.9 },
  { id: 'pebble', name: 'Pebble', tiers: 3, height: 2.95, radius: 1.45, top: 0.7, bend: 0.9, flare: 0.6, waist: 0.68, head: 1.2 },
]

export const TOPPERS = [
  { id: 'star', name: 'Star' },
  { id: 'gem', name: 'Gem' },
  { id: 'heart', name: 'Heart' },
  { id: 'moon', name: 'Moon' },
  { id: 'flake', name: 'Snowflake' },
]

export const LIGHTS = [
  { id: 'candle', name: 'Sunny', colors: ['#ffd34d'] },
  { id: 'party', name: 'Party', colors: ['#ff4d6d', '#ffd34d', '#4fc3ff', '#ff9dbd'] },
  { id: 'ice', name: 'Ice', colors: ['#d6f1ff'] },
  { id: 'none', name: 'None', colors: [] },
]

export const ORNAMENTS = [
  { id: 'glass', name: 'Baubles' },
  { id: 'finial', name: 'Lanterns' },
  { id: 'bells', name: 'Bells' },
  { id: 'canes', name: 'Canes' },
  { id: 'biscuit', name: 'Cookies' },
  { id: 'none', name: 'None' },
]

export const FLOORS = [
  { id: 'terrazzo', name: 'Confetti', color: '#ffffff' },
  { id: 'oak', name: 'Wood', color: '#e0a262' },
  { id: 'moss', name: 'Grass', color: '#6fbf3f' },
  { id: 'snow', name: 'Snow', color: '#dff3ff' },
  { id: 'felt', name: 'Cosy rug', color: '#e0314f' },
]

/** `mood` drives the lamps (0 day, 1 night) and `room` is the one solid colour of the sky. */
export const HOURS = [
  { id: 'day', name: 'Day', mood: 0, room: '#86d2f5' },
  { id: 'dusk', name: 'Sunset', mood: 0.5, room: '#ffab91' },
  { id: 'night', name: 'Night', mood: 1, room: '#2c2b73' },
]

/** The fields of a look, in the order they are written to a link. */
export const LOOK_FIELDS = [
  ['glaze', GLAZES],
  ['shape', SHAPES],
  ['topper', TOPPERS],
  ['lights', LIGHTS],
  ['ornaments', ORNAMENTS],
  ['floor', FLOORS],
  ['hour', HOURS],
]

export const DEFAULT_LOOK = {
  glaze: 'pine', shape: 'classic', topper: 'star', lights: 'party',
  ornaments: 'glass', floor: 'terrazzo', hour: 'day',
}

export const BOXES = [
  { id: 'cube', name: 'Cube', size: [0.54, 0.5, 0.54] },
  { id: 'tall', name: 'Tall', size: [0.42, 0.74, 0.42] },
  { id: 'flat', name: 'Flat', size: [0.76, 0.24, 0.56] },
  { id: 'hatbox', name: 'Hatbox', size: [0.62, 0.42, 0.62], round: true },
]

export const PAPERS = [
  { id: 'cranberry', name: 'Cherry', color: '#e0314f' },
  { id: 'cream', name: 'Vanilla', color: '#fff0c9' },
  { id: 'pine', name: 'Pine', color: '#17935a' },
  { id: 'ink', name: 'Blueberry', color: '#3a56d4' },
  { id: 'rosehip', name: 'Bubblegum', color: '#ff9dbd' },
  { id: 'honey', name: 'Honey', color: '#ffbe2e' },
  { id: 'kraft', name: 'Cocoa', color: '#b87848' },
  { id: 'frost', name: 'Ice', color: '#9ddaf7' },
]

export const PATTERNS = [
  { id: 'plain', name: 'Plain' },
  { id: 'stripes', name: 'Stripes' },
  { id: 'dots', name: 'Dots' },
  { id: 'sprigs', name: 'Sprigs' },
]

export const RIBBONS = [
  { id: 'gold', name: 'Sunshine', color: '#ffc52e' },
  { id: 'ivory', name: 'Snow', color: '#ffffff' },
  { id: 'red', name: 'Cherry', color: '#e0314f' },
  { id: 'green', name: 'Pine', color: '#17935a' },
  { id: 'navy', name: 'Blueberry', color: '#2f45b8' },
]

export const WRAP_FIELDS = [
  ['box', BOXES],
  ['paper', PAPERS],
  ['pattern', PATTERNS],
  ['ribbon', RIBBONS],
]

export const DEFAULT_WRAP = { box: 'cube', paper: 'cranberry', pattern: 'plain', ribbon: 'ivory' }

export const byId = (list, id) => list.find((o) => o.id === id) ?? list[0]

export const NAME_MAX = 24
export const MESSAGE_MAX = 400
export const GIFTS_MAX = 80
