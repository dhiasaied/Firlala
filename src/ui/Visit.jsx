import { useEffect, useMemo, useState } from 'react'
import { BOXES, DEFAULT_WRAP, MESSAGE_MAX, NAME_MAX, PAPERS, PATTERNS, RIBBONS } from '../data/options.js'
import { cleanLine, decodeTree, encodeGift, packWrap } from '../lib/codec.js'
import { sealGift, treeIdOf } from '../lib/crypto.js'
import { rustle, thump } from '../lib/audio.js'
import { go } from '../lib/useRoute.js'
import { giftLink, useStore } from '../store/useStore.js'
import LinkBox from './LinkBox.jsx'
import { Panel, Swatches, Tiles } from './controls.jsx'

const parse = (data) => {
  try {
    return { tree: decodeTree(data) }
  } catch (e) {
    return { error: e.message }
  }
}

export default function Visit({ data }) {
  const { tree, error } = useMemo(() => parse(data), [data])
  if (error) {
    return (
      <Panel scene="lost" title="This link does not lead to a tree" intro="Part of it may be missing. Ask your friend to copy it again.">
        <button type="button" className="primary" onClick={() => go('')}>Go to the home page</button>
      </Panel>
    )
  }
  return <Wrap tree={tree} />
}

function Wrap({ tree }) {
  const [wrap, setWrap] = useState(DEFAULT_WRAP)
  const [from, setFrom] = useState('')
  const [text, setText] = useState('')
  const [link, setLink] = useState('')
  const [busy, setBusy] = useState(false)
  const mine = useStore((s) => s.tree?.pub === tree.pub)
  const { setLook, setGifts, say } = useStore.getState()

  useEffect(() => setLook(tree.look), [tree])
  // The box is remade when its form changes, so it pops in again; colours change in place.
  useEffect(() => setGifts([{ id: `draft-${wrap.box}`, wrap, opened: false }]), [wrap])
  const change = (patch) => {
    rustle()
    setWrap((w) => ({ ...w, ...patch }))
  }

  const send = async (e) => {
    e.preventDefault()
    const who = cleanLine(from, NAME_MAX)
    const words = text.trim().slice(0, MESSAGE_MAX)
    if (!who || !words || busy) return
    setBusy(true)
    try {
      const treeId = await treeIdOf(tree.pub)
      const sealed = await sealGift(tree.pub, { from: who, text: words }, treeId + packWrap(wrap))
      setLink(giftLink(encodeGift({ treeId, wrap, ...sealed })))
      useStore.setState({ dropping: 'wrapped' })
      setGifts([{ id: 'wrapped', wrap, opened: false }])
      setTimeout(thump, 900)
    } catch {
      say('This browser cannot seal the gift here. Open the link over https and try again.')
    }
    setBusy(false)
  }

  if (link) {
    return (
      <Panel scene="wrapped" title="Your gift is wrapped!" intro={`One last step: send this link to ${tree.name}. Your message is sealed inside it, and only their tree can open it.`}>
        <LinkBox
          label={`Gift link for ${tree.name}`}
          url={link}
          action="Copy the gift link"
          done={`Copied. Now send it to ${tree.name}.`}
          message={`I left a gift for your Firlala tree, ${tree.name}! Open this link to put it under the tree.`}
        />
        <div className="row after">
          <button type="button" className="secondary" onClick={() => { setLink(''); setText('') }}>Wrap another</button>
          <button type="button" className="secondary" onClick={() => go(useStore.getState().tree ? 'tree' : 'studio')}>{useStore.getState().tree ? 'Go to my tree' : 'Make my own tree'}</button>
        </div>
      </Panel>
    )
  }

  return (
    <form className="as-panel" onSubmit={send}>
      <Panel
        scene="post"
        title={`Leave a gift for ${tree.name}`}
        intro={mine ? 'This is your own tree, as your friends see it.' : `${tree.name} can read your message from December 25, ${tree.year}.`}
        footer={<button className="primary" disabled={!from.trim() || !text.trim() || busy}>Wrap it</button>}
      >
        <label className="field text">
          Your message
          <textarea rows={4} maxLength={MESSAGE_MAX} value={text} onChange={(e) => setText(e.target.value)} placeholder="Something they will be glad to read" required />
          <span className="count">{text.length} of {MESSAGE_MAX}</span>
        </label>
        <label className="field text">
          Signed
          <input maxLength={NAME_MAX} value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Your name" autoComplete="given-name" required />
        </label>
        <Tiles
          label="Box" options={BOXES} value={wrap.box} onChange={(box) => change({ box })}
          visual={({ size: [w, h], round }) => <BoxArt w={w * 40} h={h * 40} round={round} />}
        />
        <Swatches label="Paper" options={PAPERS} value={wrap.paper} onChange={(paper) => change({ paper })} />
        <Tiles label="Pattern" options={PATTERNS} value={wrap.pattern} onChange={(pattern) => change({ pattern })} visual={(o) => <PatternArt id={o.id} />} />
        <Swatches label="Ribbon" options={RIBBONS} value={wrap.ribbon} onChange={(ribbon) => change({ ribbon })} />
      </Panel>
    </form>
  )
}

function BoxArt({ w, h, round }) {
  const x = 17 - w / 2
  return (
    <svg className="glyph" viewBox="0 0 34 34" aria-hidden="true">
      <rect x={x} y={33 - h} width={w} height={h} rx={round ? 6 : 2.500} fill="#ff6f9c" stroke="currentColor" strokeWidth="2" />
      <path d={`M17 ${33 - h}v${h}`} stroke="currentColor" strokeWidth="3" />
    </svg>
  )
}

const MARKS = {
  plain: null,
  stripes: <path d="M8 4v26M17 4v26M26 4v26" />,
  dots: <path d="M9 10v.1M17 10v.1M25 10v.1M9 24v.1M17 24v.1M25 24v.1M13 17v.1M21 17v.1" strokeWidth="4.500" />,
  sprigs: <path d="M11 26V9M6 12l5 5 5-5M23 26V9M18 12l5 5 5-5" />,
}
function PatternArt({ id }) {
  return (
    <svg className="glyph" viewBox="0 0 34 34" fill="none" stroke="#ff6f9c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="30" height="30" rx="7" fill="#fff" stroke="none" />
      {MARKS[id]}
      <rect x="2" y="2" width="30" height="30" rx="7" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}
