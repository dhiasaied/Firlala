import { useEffect } from 'react'

/** Where the pointer is, from -1 to 1. Every face in the scene looks there. */
export const look = { x: 0, y: 0 }

export function useLook() {
  useEffect(() => {
    const move = (e) => {
      look.x = (e.clientX / innerWidth) * 2 - 1
      look.y = (e.clientY / innerHeight) * 2 - 1
    }
    addEventListener('pointermove', move, { passive: true })
    addEventListener('pointerdown', move, { passive: true })
    return () => {
      removeEventListener('pointermove', move)
      removeEventListener('pointerdown', move)
    }
  }, [])
}
