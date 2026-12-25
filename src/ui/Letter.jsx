import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { reducedMotion } from '../lib/motion.js'
import { useStore } from '../store/useStore.js'
import { Logo } from './Art.jsx'

export default function Letter() {
  const letter = useStore((s) => s.letter)
  const gifts = useStore((s) => s.gifts)
  const home = useStore((s) => s.route.name === 'home')
  const { closeLetter } = useStore.getState()
  const ref = useRef()

  useEffect(() => {
    if (!letter) return
    ref.current.showModal()
    if (!reducedMotion) {
      gsap.fromTo(ref.current, { y: 120, rotation: -3, autoAlpha: 0 }, { y: 0, rotation: 0, autoAlpha: 1, duration: 0.75, ease: 'back.out(1.3)', clearProps: 'transform,opacity,visibility' })
      gsap.fromTo(ref.current.querySelectorAll('.letter-text, .letter-from'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.6, delay: 0.3, stagger: 0.15 })
    }
  }, [letter])

  if (!letter) return null
  const next = gifts.find((g) => !g.opened && g.id !== letter.id && g.text)
  return (
    <dialog ref={ref} className="letter" aria-label={`A message from ${letter.from}`} onClose={closeLetter} onClick={(e) => e.target === ref.current && ref.current.close()}>
      <div className="letter-paper">
        <span className="seal"><Logo /></span>
        <p className="letter-text">{letter.text}</p>
        <p className="letter-from">{letter.from}</p>
      </div>
      <div className="row">
        {home && <span className="note">A sample message</span>}
        {next && (
          <button
            type="button"
            className="secondary"
            onClick={() => {
              closeLetter()
              // Let the camera step back for a moment before the next box.
              setTimeout(() => useStore.getState().tapGift(next.id), 350)
            }}
          >
            Open the next one
          </button>
        )}
        <button type="button" className="primary" autoFocus onClick={() => ref.current.close()}>Close</button>
      </div>
    </dialog>
  )
}
