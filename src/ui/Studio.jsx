import { useEffect, useState } from 'react'
import { FLOORS, GLAZES, HOURS, LIGHTS, NAME_MAX, ORNAMENTS, SHAPES, TOPPERS } from '../data/options.js'
import { SAMPLE_GIFTS } from '../data/samples.js'
import { flourish } from '../lib/audio.js'
import { go } from '../lib/useRoute.js'
import { useStore } from '../store/useStore.js'
import { Panel, Swatches, Tiles } from './controls.jsx'

export default function Studio() {
  const tree = useStore((s) => s.tree)
  const look = useStore((s) => s.look)
  const [name, setName] = useState(tree?.name ?? '')
  const [busy, setBusy] = useState(false)
  const { setLook, setGifts, createTree, updateTree, say } = useStore.getState()

  useEffect(() => {
    if (tree) setLook(tree.look)
    setGifts(tree ? useStore.getState().myGifts : SAMPLE_GIFTS)
    // Only when the studio opens: after that, the visitor is in charge of the look.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const save = async (e) => {
    e.preventDefault()
    if (!name.trim() || busy) return
    setBusy(true)
    try {
      if (tree) updateTree({ name: name.trim(), look })
      else await createTree(name, look)
      flourish()
      go('tree')
    } catch {
      setBusy(false)
      say('This browser cannot create a key here. Open Firlala over https and try again.')
    }
  }

  return (
    <form className="as-panel" onSubmit={save}>
      <Panel
        scene="paint"
        title={tree ? 'Change your tree' : 'Make your tree'}
        intro={tree ? 'Friends who already have your link still see the old look. Their gifts still arrive.' : 'Pick anything you like. You can change it later.'}
        footer={<button className="primary" disabled={!name.trim() || busy}>{tree ? 'Save the changes' : 'Put up my tree'}</button>}
      >
        <label className="field text">
          Your name
          <input value={name} maxLength={NAME_MAX} onChange={(e) => setName(e.target.value)} placeholder="Lina" autoComplete="given-name" required />
        </label>
        <Swatches label="Colour" options={GLAZES} value={look.glaze} onChange={(glaze) => setLook({ glaze })} />
        <Tiles label="Shape" options={SHAPES} value={look.shape} onChange={(shape) => setLook({ shape })} />
        <Tiles label="Topper" options={TOPPERS} value={look.topper} onChange={(topper) => setLook({ topper })} />
        <Tiles
          label="Lights" options={LIGHTS} value={look.lights} onChange={(lights) => setLook({ lights })}
          visual={(o) => <span className="bulbs">{(o.colors.length ? [0, 1, 2].map((i) => o.colors[i % o.colors.length]) : ['#fff', '#fff', '#fff']).map((c, i) => <i key={i} style={{ background: c }} />)}</span>}
        />
        <Tiles label="Ornaments" options={ORNAMENTS} value={look.ornaments} onChange={(ornaments) => setLook({ ornaments })} />
        <Tiles
          label="Floor" options={FLOORS} value={look.floor} onChange={(floor) => setLook({ floor })}
          visual={(o) => <span className="disc" style={{ background: o.color }} />}
        />
        <Tiles label="Time of day" options={HOURS} value={look.hour} onChange={(hour) => setLook({ hour })} />
      </Panel>
    </form>
  )
}
