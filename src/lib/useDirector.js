import { useEffect } from 'react'
import { HOURS, byId } from '../data/options.js'
import { useStore } from '../store/useStore.js'
import { faceFront, flyTo, releaseTable, setHour } from './motion.js'
import { GIFT_SLOTS } from './profile.js'
import { story } from './story.js'

const POSE = { studio: 'studio', tree: 'own', visit: 'wrap', gift: 'own' }

/** Decides where the camera goes: the page the visitor is on, or the gift being opened. */
export function useDirector() {
  const route = useStore((s) => s.route.name)
  const opening = useStore((s) => s.opening?.id)

  useEffect(() => {
    if (opening) {
      const { gifts, opening: gift, markOpened } = useStore.getState()
      const slot = GIFT_SLOTS[gifts.findIndex((g) => g.id === opening)]
      if (!slot) {
        // It is only in the list, not in the scene: go straight to the letter.
        useStore.setState({ letter: gift })
        markOpened(opening)
        return undefined
      }
      story.follow = false
      faceFront(slot.angle)
      flyTo('open', { duration: 1.3 })
      return releaseTable
    }
    if (route === 'home') {
      story.join()
      return () => { story.follow = false }
    }
    flyTo(POSE[route])
    setHour(byId(HOURS, useStore.getState().look.hour))
    if (route !== 'visit') return undefined
    faceFront(GIFT_SLOTS[0].angle)
    return releaseTable
  }, [route, opening])
}
