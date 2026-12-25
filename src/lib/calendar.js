/** The Christmas a tree is for. From December 26, a new tree is for next year. */
export function christmasYear(now = new Date()) {
  const past = now.getMonth() === 11 && now.getDate() > 25
  return now.getFullYear() + (past ? 1 : 0)
}

export const openingTime = (year) => new Date(year, 11, 25, 0, 0, 0, 0)
export const isOpen = (year, now = new Date()) => now >= openingTime(year)

export function timeLeft(year, now = new Date()) {
  const s = Math.max(0, Math.floor((openingTime(year) - now) / 1000))
  return { days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60 }
}
