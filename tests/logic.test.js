import test from 'node:test'
import assert from 'node:assert/strict'
import { encodeTree, decodeTree, encodeGift, decodeGift, findGiftCode, packLook, unpackLook } from '../src/lib/codec.js'
import { createKeys, treeIdOf, sealGift, unsealGift } from '../src/lib/crypto.js'
import { christmasYear, isOpen, timeLeft } from '../src/lib/calendar.js'
import { PINS, STEPS, pinsBetween } from '../src/lib/tune.js'
import { buildProfile, garlandLoops, ornamentSpots, sideAt, GIFT_SLOTS } from '../src/lib/profile.js'
import { SHAPES, DEFAULT_LOOK, LOOK_FIELDS, BOXES } from '../src/data/options.js'

const wrap = { box: 'hatbox', paper: 'honey', pattern: 'dots', ribbon: 'navy' }

test('a look survives the trip through a link, and every option is encodable', () => {
  for (const [key, list] of LOOK_FIELDS) {
    for (const o of list) {
      const look = { ...DEFAULT_LOOK, [key]: o.id }
      assert.deepEqual(unpackLook(packLook(look)), look)
    }
  }
})

test('unknown options fall back to the default look', () => {
  assert.deepEqual(unpackLook('zzzzzzz'), DEFAULT_LOOK)
})

test('a tree link keeps accents and emoji in the name', async () => {
  const { pub } = await createKeys()
  const tree = { look: DEFAULT_LOOK, year: 2026, pub, name: 'Zoé 🎄 نور' }
  assert.deepEqual(decodeTree(encodeTree(tree)), tree)
})

test('broken links are refused', () => {
  assert.throws(() => decodeTree('hello'))
  assert.throws(() => decodeTree('1.0000000.2026.abc.TA'))
  assert.throws(() => decodeGift('1.a.b.c.d.e'))
})

test('a gift can be read by its tree and by no other tree', async () => {
  const mine = await createKeys()
  const other = await createKeys()
  const treeId = await treeIdOf(mine.pub)
  const sealed = await sealGift(mine.pub, { from: 'Amel', text: 'Joyeux Noël' }, treeId)
  const gift = decodeGift(encodeGift({ treeId, wrap, ...sealed }))
  assert.deepEqual(gift.wrap, wrap)
  assert.deepEqual(await unsealGift(mine, gift, treeId), { from: 'Amel', text: 'Joyeux Noël' })
  await assert.rejects(unsealGift(other, gift, treeId))
  await assert.rejects(unsealGift(mine, gift, 'another-tree'))
})

test('a gift code is found inside a chat message', async () => {
  const mine = await createKeys()
  const code = encodeGift({ treeId: 'abc', wrap, ...(await sealGift(mine.pub, { from: 'A', text: 'B' }, 'abc')) })
  assert.equal(findGiftCode(`Here it is: https://example.com/noelio/#/gift/${code} enjoy`), code)
  assert.equal(findGiftCode(`https://example.com/#/gift/${code}.`), code)
  assert.equal(findGiftCode(code), code)
  assert.equal(findGiftCode('no gift here'), null)
})

test('gifts open at midnight on December 25', () => {
  assert.equal(isOpen(2026, new Date(2026, 11, 24, 23, 59, 59)), false)
  assert.equal(isOpen(2026, new Date(2026, 11, 25)), true)
  assert.equal(christmasYear(new Date(2026, 11, 25, 12)), 2026)
  assert.equal(christmasYear(new Date(2026, 11, 26)), 2027)
  assert.deepEqual(timeLeft(2026, new Date(2026, 11, 23, 22, 58, 57)), { days: 1, hours: 1, minutes: 1, seconds: 3 })
  assert.deepEqual(timeLeft(2026, new Date(2027, 0, 1)), { days: 0, hours: 0, minutes: 0, seconds: 0 })
})

test('one full turn plays every pin once, in either direction', () => {
  for (const dir of [1, -1]) {
    let a = 0.01
    const heard = []
    for (let i = 0; i < 1000; i++) {
      const b = a + (dir * Math.PI * 2) / 1000
      heard.push(...pinsBetween(a, b))
      a = b
    }
    assert.equal(heard.length, PINS.length)
  }
  assert.ok(PINS.every((p) => p.step < STEPS && p.row >= 0))
})

test('garlands stay outside the tree, ornaments hang from its edges, and the face stays clear', () => {
  for (const shape of SHAPES) {
    const profile = buildProfile(shape)
    const head = profile.sides[profile.sides.length - 1]
    const loops = garlandLoops(profile)
    assert.equal(loops.length, shape.tiers - 1)
    loops.forEach((loop, i) => loop.forEach(([x, y, z]) => {
      assert.ok(Math.hypot(x, z) > sideAt(profile.sides[i], y), `${shape.id} at ${y}`)
      assert.ok(y < head.y0)
    }))
    const spots = ornamentSpots(profile.lips)
    assert.ok(spots.length >= 12 && spots.every((s) => s.y < head.y0))
    assert.ok(profile.points.every((p) => p.r > 0 && Number.isFinite(p.y)))
  }
})

test('gift slots do not overlap each other or leave the plinth', () => {
  const at = GIFT_SLOTS.map((s) => [Math.cos(s.angle) * s.r, Math.sin(s.angle) * s.r])
  at.forEach((p, i) => at.forEach((q, j) => {
    if (i < j) assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.6, `slots ${i} and ${j}: ${Math.hypot(p[0] - q[0], p[1] - q[1])}`)
  }))
  assert.ok(GIFT_SLOTS.every((s) => s.r + Math.max(...BOXES.map((b) => b.size[0])) / 2 < 2.62))
})
