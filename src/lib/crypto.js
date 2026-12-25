// Gifts are sealed for one tree: ECDH (P-256) with a throwaway key, HKDF-SHA-256, then AES-256-GCM.
import { toBase64Url, fromBase64Url } from './base64url.js'

// Part of the encryption: this is the site's first name, and changing it would lock every gift already sent.
const CONTEXT = 'noelio gift v1'
const EC = { name: 'ECDH', namedCurve: 'P-256' }
const utf8 = new TextEncoder()

export async function createKeys() {
  const pair = await crypto.subtle.generateKey(EC, true, ['deriveBits'])
  const pub = toBase64Url(new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey)))
  const { d } = await crypto.subtle.exportKey('jwk', pair.privateKey)
  return { pub, secret: d }
}

/** Short public fingerprint, used to tell which tree a gift is meant for. */
export async function treeIdOf(pub) {
  const hash = await crypto.subtle.digest('SHA-256', fromBase64Url(pub))
  return toBase64Url(new Uint8Array(hash).slice(0, 9))
}

function importSecret(pub, secret) {
  const raw = fromBase64Url(pub)
  const jwk = { kty: 'EC', crv: 'P-256', x: toBase64Url(raw.slice(1, 33)), y: toBase64Url(raw.slice(33)), d: secret }
  return crypto.subtle.importKey('jwk', jwk, EC, false, ['deriveBits'])
}

async function sharedKey(privateKey, peerPub, salt, usage) {
  const peer = await crypto.subtle.importKey('raw', fromBase64Url(peerPub), EC, false, [])
  const bits = await crypto.subtle.deriveBits({ name: 'ECDH', public: peer }, privateKey, 256)
  const base = await crypto.subtle.importKey('raw', bits, 'HKDF', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt, info: utf8.encode(CONTEXT) },
    base, { name: 'AES-GCM', length: 256 }, false, [usage],
  )
}

export async function sealGift(treePub, { from, text }, boundTo) {
  const pair = await crypto.subtle.generateKey(EC, false, ['deriveBits'])
  const epk = toBase64Url(new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey)))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const key = await sharedKey(pair.privateKey, treePub, iv, 'encrypt')
  const data = utf8.encode(JSON.stringify([from, text]))
  const box = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: utf8.encode(boundTo) }, key, data)
  return { epk, iv: toBase64Url(iv), box: toBase64Url(new Uint8Array(box)) }
}

export async function unsealGift({ pub, secret }, { epk, iv, box }, boundTo) {
  const ivBytes = fromBase64Url(iv)
  const key = await sharedKey(await importSecret(pub, secret), epk, ivBytes, 'decrypt')
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: ivBytes, additionalData: utf8.encode(boundTo) }, key, fromBase64Url(box),
  )
  const [from, text] = JSON.parse(new TextDecoder().decode(plain))
  return { from: String(from), text: String(text) }
}
