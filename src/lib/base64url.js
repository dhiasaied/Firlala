export function toBase64Url(bytes) {
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}

export function fromBase64Url(text) {
  if (!/^[A-Za-z0-9_-]*$/.test(text)) throw new Error('Not base64url')
  const s = atob(text.replaceAll('-', '+').replaceAll('_', '/'))
  return Uint8Array.from(s, (c) => c.charCodeAt(0))
}
