import { useEffect, useRef, useState } from 'react'
import { GIFTS_MAX, PAPERS, RIBBONS, byId } from '../data/options.js'
import { findGiftCode } from '../lib/codec.js'
import { isOpen } from '../lib/calendar.js'
import { now } from '../lib/debug.js'
import { download, takePhoto } from '../lib/photo.js'
import { go } from '../lib/useRoute.js'
import { treeLink, useStore } from '../store/useStore.js'
import Countdown from './Countdown.jsx'
import { Icon } from './Icon.jsx'
import LinkBox from './LinkBox.jsx'
import { Awning, Panel } from './controls.jsx'

export default function MyTree() {
  const tree = useStore((s) => s.tree)
  const myGifts = useStore((s) => s.myGifts)
  const { setLook, setGifts, tapGift } = useStore.getState()

  useEffect(() => { if (tree) setLook(tree.look) }, [tree?.look])
  useEffect(() => setGifts(myGifts), [myGifts])

  if (!tree) {
    return (
      <Panel scene="lost" title="No tree here yet" intro="This browser does not hold a tree. Make one, or bring yours back with its spare key from the home page.">
        <div className="row">
          <button type="button" className="primary" onClick={() => go('studio')}>Make my tree</button>
          <button type="button" className="secondary" onClick={() => go('')}>Home page</button>
        </div>
      </Panel>
    )
  }

  const open = isOpen(tree.year, now())
  const next = myGifts.find((g) => !g.opened)
  return (
    <Panel scene="tree" title={`${tree.name}’s tree`} label="My tree">
      <Countdown year={tree.year}>
        <div className="opened">
          <p>{!myGifts.length ? 'It is time, but no gift has arrived yet.' : next ? 'It is time. Your gifts are ready to open.' : 'You have opened every gift.'}</p>
          {next && <button type="button" className="primary" onClick={() => tapGift(next.id)}>Open the next gift</button>}
        </div>
      </Countdown>

      <LinkBox
        label="Send this link to your friends"
        url={treeLink(tree)}
        action="Copy my link"
        done="Copied. Now send it to your friends."
        message={`Leave a gift under my Firlala tree! I open them on December 25.`}
      />
      <AddGift />

      <section className="gifts" aria-label="Gifts">
        <h2>Gifts <span>{myGifts.length} of {GIFTS_MAX}</span></h2>
        {!myGifts.length && <p className="note">Nothing under the tree yet. When a friend wraps a gift, they get a link to send back to you.</p>}
        <ul>
          {myGifts.map((g) => (
            <li key={g.id}>
              <button type="button" onClick={() => tapGift(g.id)}>
                <Mini wrap={g.wrap} />
                <span className="who">From {g.from}</span>
                <span className="state">{g.opened ? 'Read again' : open ? 'Open' : 'Dec 25'}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <Tools tree={tree} />
    </Panel>
  )
}

/** The wrapped box as a small flat drawing. */
function Mini({ wrap }) {
  const paper = byId(PAPERS, wrap.paper).color
  const ribbon = byId(RIBBONS, wrap.ribbon).color
  return (
    <svg className="mini" viewBox="0 0 36 36" aria-hidden="true">
      <rect x="4" y="15" width="28" height="19" rx="3" fill={paper} /><rect x="2" y="9" width="32" height="8" rx="3" fill={paper} />
      <path d="M15 9h6v25h-6Z" fill={ribbon} /><path d="M18 9C13-1 4 1 7 6c1.500 3 7 3 11 3s9.500 0 11-3c3-5-6-7-11 3Z" fill={ribbon} />
    </svg>
  )
}

function AddGift() {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const { receiveGift, say } = useStore.getState()
  const add = async (e) => {
    e.preventDefault()
    const code = findGiftCode(value)
    if (!code) return setError('There is no gift link in that text. Paste the whole message your friend sent.')
    try {
      const { gift, already } = await receiveGift(code)
      setValue('')
      setError('')
      return say(already ? 'That gift is already under your tree.' : `A gift from ${gift.from} is under your tree.`)
    } catch (err) {
      return setError(err.message)
    }
  }
  return (
    <form className="addgift" onSubmit={add}>
      <label htmlFor="gift-link">Add a gift</label>
      <div className="row">
        <input id="gift-link" value={value} onChange={(e) => { setValue(e.target.value); setError('') }} placeholder="Paste the gift link you received" aria-describedby="gift-error" />
        <button className="secondary" disabled={!value.trim()}>Add</button>
      </div>
      <p id="gift-error" className="error" role="alert">{error}</p>
    </form>
  )
}

function Tools({ tree }) {
  const confirm = useRef()
  const { say, removeTree } = useStore.getState()
  const photo = async () => {
    try {
      download(await takePhoto(`${tree.name}’s tree`, `Christmas ${tree.year}`), 'firlala-tree.png')
    } catch (e) {
      say(e.message)
    }
  }
  const spareKey = () => {
    const { name, year, look, pub, secret, gifts } = tree
    const data = JSON.stringify({ app: 'firlala', version: 1, tree: { name, year, look, pub, secret, gifts } }, null, 2)
    download(new Blob([data], { type: 'application/json' }), 'firlala-spare-key.json')
    say('Spare key saved. Keep it private: it can read your gifts.')
  }
  return (
    <section className="tools" aria-label="Tools">
      <button type="button" onClick={() => go('studio')}><Icon name="brush" size={20} />Change the look</button>
      <button type="button" onClick={photo}><Icon name="camera" size={20} />Save a picture</button>
      <button type="button" onClick={spareKey}><Icon name="key" size={20} />Save a spare key</button>
      <button type="button" className="danger" onClick={() => confirm.current.showModal()}><Icon name="trash" size={20} />Take down the tree</button>
      <dialog ref={confirm} className="confirm" aria-labelledby="confirm-title">
        <Awning as="h2" id="confirm-title" scene="lost" title="Take down this tree?" />
        <div className="confirm-body">
        <p>The tree, its {tree.gifts.length} {tree.gifts.length === 1 ? 'gift' : 'gifts'} and its key are erased from this browser. Without a spare key, they cannot come back.</p>
        <div className="row">
          <button type="button" className="secondary" autoFocus onClick={() => confirm.current.close()}>Keep it</button>
          <button type="button" className="primary" onClick={() => { removeTree(); go('') }}>Take it down</button>
        </div>
        </div>
      </dialog>
    </section>
  )
}
