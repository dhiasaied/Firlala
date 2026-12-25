import { useEffect, useState } from 'react'
import { go } from '../lib/useRoute.js'
import { useStore } from '../store/useStore.js'
import { Panel } from './controls.jsx'

/** Someone opened a gift link. If it belongs to the tree in this browser, it goes under it. */
export default function Receive({ data }) {
  const [error, setError] = useState('')
  useEffect(() => {
    let live = true
    const { readGifts, receiveGift, say } = useStore.getState()
    const run = async () => {
      try {
        await readGifts()
        const { gift, already } = await receiveGift(data)
        if (!live) return
        // Replace the address, so the back button does not try to add the gift again.
        history.replaceState(null, '', '#/tree')
        dispatchEvent(new HashChangeEvent('hashchange'))
        say(already ? 'That gift is already under your tree.' : `A gift from ${gift.from} is under your tree.`)
      } catch (e) {
        if (live) setError(e.message)
      }
    }
    run()
    return () => { live = false }
  }, [data])

  return (
    <Panel scene={error ? 'lost' : 'post'} title={error ? 'This gift could not be placed' : 'A gift is on its way'} intro={error || 'One moment.'}>
      {error && <button type="button" className="primary" onClick={() => go('')}>Go to the home page</button>}
    </Panel>
  )
}
