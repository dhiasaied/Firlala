import { create } from 'zustand'
import { DEFAULT_LOOK, GIFTS_MAX, HOURS, NAME_MAX, byId } from '../data/options.js'
import { SAMPLE_GIFTS } from '../data/samples.js'
import { cleanLine, decodeGift, encodeTree, packLook, unpackLook } from '../lib/codec.js'
import { createKeys, treeIdOf, unsealGift } from '../lib/crypto.js'
import { christmasYear, isOpen } from '../lib/calendar.js'
import { isTree, loadTree, saveTree } from '../lib/storage.js'
import { setSound, thump } from '../lib/audio.js'
import { setHour } from '../lib/motion.js'
import { DEBUG, now } from '../lib/debug.js'

let toastTimer

export const useStore = create((set, get) => ({
  /** { name: 'home' | 'studio' | 'tree' | 'visit' | 'gift', data } — follows the URL hash. */
  route: { name: 'home', data: null },

  /** What the scene shows right now. */
  look: DEFAULT_LOOK,
  gifts: SAMPLE_GIFTS,
  dropping: null,
  opening: null,
  letter: null,

  /** The tree that belongs to this browser: { name, year, look, pub, secret, id, gifts: [{ code, opened }] } */
  tree: loadTree(),
  /** Its gifts, decrypted in memory only. */
  myGifts: [],

  sound: false,
  helpOpen: false,
  toast: null,
  sceneReady: false,
  sceneFailed: false,

  setLook: (patch) => {
    set((s) => ({ look: { ...s.look, ...patch } }))
    if (patch.hour) setHour(byId(HOURS, patch.hour))
  },
  setGifts: (gifts) => set({ gifts }),

  /** A gift was tapped, in the scene or in the list. */
  tapGift: (id) => {
    const { route, gifts, myGifts, tree, opening, say } = get()
    const gift = gifts.find((g) => g.id === id) ?? myGifts.find((g) => g.id === id)
    if (!gift?.text || opening) return false
    if (route.name === 'tree' && !isOpen(tree.year, now())) {
      say(`From ${gift.from}. It opens on December 25.`)
      return false
    }
    set({ opening: gift })
    return true
  },
  closeLetter: () => set({ letter: null, opening: null }),

  toggleSound: async () => {
    const sound = !get().sound
    set({ sound })
    await setSound(sound)
  },

  say: (message) => {
    clearTimeout(toastTimer)
    set({ toast: message })
    toastTimer = setTimeout(() => set({ toast: null }), 3800)
  },

  persist: (tree) => {
    set({ tree })
    if (!saveTree(tree)) get().say('This browser blocks storage, so your tree will be gone when you close the page.')
  },

  createTree: async (name, look) => {
    const keys = await createKeys()
    get().persist({
      name: cleanLine(name, NAME_MAX), year: christmasYear(now()), look, ...keys, id: await treeIdOf(keys.pub), gifts: [],
    })
    set({ myGifts: [] })
  },
  updateTree: (patch) => get().persist({ ...get().tree, ...patch }),
  removeTree: () => {
    get().persist(null)
    set({ myGifts: [], look: DEFAULT_LOOK, gifts: SAMPLE_GIFTS })
  },

  /** Decrypts every stored gift. A damaged one is skipped, never deleted. */
  readGifts: async () => {
    const { tree } = get()
    if (!tree) return
    const read = await Promise.all(tree.gifts.map(async ({ code, opened }) => {
      try {
        const gift = decodeGift(code)
        return { ...gift, opened, ...(await unsealGift(tree, gift, tree.id + gift.wrapCode)) }
      } catch {
        return null
      }
    }))
    set({ myGifts: read.filter(Boolean) })
  },

  receiveGift: async (code) => {
    const { tree } = get()
    const gift = decodeGift(code)
    if (!tree) throw new Error('There is no tree in this browser. Open this link in the browser where you made your tree.')
    if (gift.treeId !== tree.id) throw new Error('This gift is for another tree. Open its link in the browser that holds that tree.')
    if (get().myGifts.some((g) => g.id === gift.id)) return { gift, already: true }
    if (tree.gifts.length >= GIFTS_MAX) throw new Error(`Your tree is full: it holds ${GIFTS_MAX} gifts.`)
    let content
    try {
      content = await unsealGift(tree, gift, tree.id + gift.wrapCode)
    } catch {
      throw new Error('This gift link is damaged. Ask your friend to copy it again.')
    }
    get().persist({ ...tree, gifts: [...tree.gifts, { code: gift.code, opened: false }] })
    const full = { ...gift, opened: false, ...content }
    set((s) => ({ myGifts: [...s.myGifts, full], dropping: gift.id }))
    setTimeout(thump, 900)
    return { gift: full, already: false }
  },

  /** Marks a gift as opened in the scene and, for the owner's own gifts, in storage. */
  markOpened: (id) => {
    const flip = (g) => (g.id === id ? { ...g, opened: true } : g)
    set((s) => ({ gifts: s.gifts.map(flip), myGifts: s.myGifts.map(flip) }))
    const { tree } = get()
    if (tree?.gifts.some((g) => g.code.split('.')[4] === id && !g.opened)) {
      get().persist({ ...tree, gifts: tree.gifts.map((g) => (g.code.split('.')[4] === id ? { ...g, opened: true } : g)) })
    }
  },

  restoreTree: async (text) => {
    let data
    try {
      data = JSON.parse(text)
    } catch {
      throw new Error('This file is not a Firlala spare key.')
    }
    if (!['firlala', 'noelio'].includes(data?.app) || !isTree(data.tree)) throw new Error('This file is not a Firlala spare key.')
    const { name, year, look, pub, secret, gifts } = data.tree
    get().persist({
      name: cleanLine(name, NAME_MAX), year, look: unpackLook(packLook(look)), pub, secret, id: await treeIdOf(pub),
      gifts: gifts.slice(0, GIFTS_MAX).map((g) => ({ code: g.code, opened: Boolean(g.opened) })),
    })
    await get().readGifts()
  },
}))

// Shared links carry no query string, except while debugging.
const base = () => (DEBUG ? location.href.split('#')[0] : location.origin + location.pathname)
export const treeLink = (tree) => `${base()}#/visit/${encodeTree(tree)}`
export const giftLink = (code) => `${base()}#/gift/${code}`
