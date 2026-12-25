const KEY = 'firlala.tree.v1'
/** Trees made while the site was called Noelio are still found, and move to the new key when next saved. */
const OLD_KEY = 'noelio.tree.v1'

export function loadTree() {
  try {
    const t = JSON.parse(localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY))
    return isTree(t) ? t : null
  } catch {
    return null
  }
}

/** Returns false when the browser refuses to store data (private mode, full disk). */
export function saveTree(tree) {
  try {
    if (tree) localStorage.setItem(KEY, JSON.stringify(tree))
    else localStorage.removeItem(KEY)
    localStorage.removeItem(OLD_KEY)
    return true
  } catch {
    return false
  }
}

export function isTree(t) {
  return Boolean(t && typeof t.name === 'string' && typeof t.pub === 'string' && typeof t.secret === 'string'
    && Number.isInteger(t.year) && t.look && Array.isArray(t.gifts) && t.gifts.every((g) => typeof g?.code === 'string'))
}
