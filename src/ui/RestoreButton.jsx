import { useRef } from 'react'
import { useStore } from '../store/useStore.js'
import { go } from '../lib/useRoute.js'
import { Icon } from './Icon.jsx'

export default function RestoreButton() {
  const input = useRef()
  const { restoreTree, say } = useStore.getState()
  const read = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      await restoreTree(await file.text())
      go('tree')
      say('Welcome back. Your tree is up again.')
    } catch (err) {
      say(err.message)
    }
  }
  return (
    <>
      <button type="button" className="quiet" onClick={() => input.current.click()}>
        <Icon name="key" size={18} /><span>Already have a tree? <b>Bring it back with your spare key</b></span>
      </button>
      <input ref={input} type="file" accept="application/json,.json" hidden onChange={read} />
    </>
  )
}
