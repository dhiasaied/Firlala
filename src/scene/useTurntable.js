import { useEffect } from 'react'
import { table } from '../lib/motion.js'

/** Drag sideways to turn the table. Vertical swipes are left to the page, so scrolling still works on phones. */
export function useTurntable(ref) {
  useEffect(() => {
    const el = ref.current
    let id = null
    let x = 0
    let last = 0
    const perPixel = () => (Math.PI * 1.5) / Math.min(innerWidth, 900)

    const down = (e) => {
      if (table.held || e.button > 0) return
      id = e.pointerId
      x = e.clientX
      last = 0
    }
    const move = (e) => {
      if (e.pointerId !== id || table.held) return
      const dx = e.clientX - x
      if (!table.dragging && Math.abs(dx) < 4) return
      table.dragging = true
      document.body.classList.add('is-dragging')
      table.angle += dx * perPixel()
      last = performance.now()
      x = e.clientX
    }
    const up = (e) => {
      if (e.pointerId !== id) return
      id = null
      if (table.dragging && performance.now() - last > 90) table.vel = 0
      table.dragging = false
      document.body.classList.remove('is-dragging')
    }
    const key = (e) => {
      const dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
      if (!dir || table.held || e.target.closest?.('input, textarea, select, dialog, [role=dialog]')) return
      table.vel = dir * Math.min(6, Math.abs(table.vel) + 1.6)
    }
    el.addEventListener('pointerdown', down)
    addEventListener('pointermove', move, { passive: true })
    addEventListener('pointerup', up)
    addEventListener('pointercancel', up)
    addEventListener('keydown', key)
    return () => {
      el.removeEventListener('pointerdown', down)
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
      removeEventListener('pointercancel', up)
      removeEventListener('keydown', key)
    }
  }, [ref])
}

