// Add ?debug to the address to expose window.__firlala and to try another date with ?debug&now=2026-12-25T10:00
const params = new URLSearchParams(typeof location === 'undefined' ? '' : location.search)
export const DEBUG = params.has('debug')
const fixed = DEBUG && params.get('now') ? new Date(params.get('now')) : null
const offset = fixed && !Number.isNaN(+fixed) ? fixed - Date.now() : 0
export const now = () => new Date(Date.now() + offset)
