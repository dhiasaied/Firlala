import { LOOK_FIELDS, WRAP_FIELDS, DEFAULT_LOOK, DEFAULT_WRAP, NAME_MAX } from '../data/options.js'
import { toBase64Url, fromBase64Url } from './base64url.js'

const VERSION = '1'
const utf8 = new TextEncoder()
const text = new TextDecoder('utf-8', { fatal: true })

const pack = (fields, value) =>
  fields.map(([key, list]) => Math.max(0, list.findIndex((o) => o.id === value[key])).toString(36)).join('')

const unpack = (fields, code, fallback) =>
  Object.fromEntries(fields.map(([key, list], i) => [key, list[parseInt(code[i], 36)]?.id ?? fallback[key]]))

export const packLook = (look) => pack(LOOK_FIELDS, look)
export const unpackLook = (code) => unpack(LOOK_FIELDS, code, DEFAULT_LOOK)
export const packWrap = (wrap) => pack(WRAP_FIELDS, wrap)
export const unpackWrap = (code) => unpack(WRAP_FIELDS, code, DEFAULT_WRAP)

export const cleanLine = (s, max) => String(s).replace(/\s+/g, ' ').trim().slice(0, max)

/** Tree link: version.look.year.publicKey.name */
export function encodeTree({ look, year, pub, name }) {
  return [VERSION, packLook(look), year, pub, toBase64Url(utf8.encode(name))].join('.')
}

export function decodeTree(code) {
  const parts = String(code).split('.')
  if (parts.length !== 5 || parts[0] !== VERSION) throw new Error('This is not a Firlala tree link.')
  const [, look, year, pub, name] = parts
  if (!/^\d{4}$/.test(year) || fromBase64Url(pub).length !== 65) throw new Error('This tree link is incomplete.')
  return { look: unpackLook(look), year: Number(year), pub, name: cleanLine(text.decode(fromBase64Url(name)), NAME_MAX) || 'A friend' }
}

/** Gift link: version.treeId.wrap.ephemeralKey.iv.ciphertext */
export const encodeGift = ({ treeId, wrap, epk, iv, box }) => [VERSION, treeId, packWrap(wrap), epk, iv, box].join('.')

export function decodeGift(code) {
  const parts = String(code).split('.')
  if (parts.length !== 6 || parts[0] !== VERSION) throw new Error('This is not a Firlala gift link.')
  const [, treeId, wrap, epk, iv, box] = parts
  if (fromBase64Url(epk).length !== 65 || fromBase64Url(iv).length !== 12 || fromBase64Url(box).length < 17) {
    throw new Error('This gift link is incomplete. Ask for it again.')
  }
  return { id: iv, treeId, wrap: unpackWrap(wrap), wrapCode: wrap, epk, iv, box, code: parts.join('.') }
}

/** Finds the gift code in whatever was pasted: a full link, a chat message, or the bare code. */
export function findGiftCode(pasted) {
  const s = String(pasted).trim()
  const inLink = s.match(/#\/gift\/([A-Za-z0-9_.-]+)/)
  if (inLink) return inLink[1].replace(/\.+$/, '')
  return /^1(\.[A-Za-z0-9_-]+){5}$/.test(s) ? s : null
}
