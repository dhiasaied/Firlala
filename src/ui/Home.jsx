import { useEffect, useRef } from 'react'
import { GLAZES, SHAPES } from '../data/options.js'
import { SAMPLE_GIFTS } from '../data/samples.js'
import { christmasYear, isOpen } from '../lib/calendar.js'
import { now } from '../lib/debug.js'
import { table } from '../lib/motion.js'
import { story } from '../lib/story.js'
import { go } from '../lib/useRoute.js'
import { useStore } from '../store/useStore.js'
import Countdown from './Countdown.jsx'
import RestoreButton from './RestoreButton.jsx'
import { Icon } from './Icon.jsx'
import { Awning, Swatches, Tiles } from './controls.jsx'

export default function Home() {
  const root = useRef()
  const tree = useStore((s) => s.tree)
  const look = useStore((s) => s.look)
  const gifts = useStore((s) => s.gifts)
  const sound = useStore((s) => s.sound)
  const { setLook, tapGift, toggleSound } = useStore.getState()
  const year = christmasYear(now())

  useEffect(() => {
    const { gifts: shown, setGifts } = useStore.getState()
    if (shown[0]?.id !== 's1') setGifts(SAMPLE_GIFTS)
    scrollTo(0, 0)
    return story.mount(root.current)
  }, [])

  const cta = (
    <button type="button" className="primary big" onClick={() => go(tree ? 'tree' : 'studio')}>
      {tree ? 'Go to my tree' : 'Make my tree'}
    </button>
  )
  const spin = () => {
    if (!sound) toggleSound()
    table.vel = 3.4
  }
  const next = gifts.find((g) => !g.opened) ?? gifts[0]

  return (
    <main className="story" ref={root}>
      <section className="chapter hero">
        <div className="hero-top">
          <h1>Meet the tree that sings!</h1>
          <p>Dress up Firlala, then let friends tuck secret notes underneath. They all open on December 25.</p>
        </div>
        <div className="hero-bottom">
          {cta}
          {!tree && <RestoreButton />}
        </div>
      </section>

      <section className="chapter left">
        <Card scene="paint" title="Pour a new colour">
          <p>Tap a colour and watch it run all the way down, right to the snowy edges.</p>
          <Swatches label="Colour" options={GLAZES} value={look.glaze} onChange={(glaze) => setLook({ glaze })} />
          <Tiles label="Shape" options={SHAPES} value={look.shape} onChange={(shape) => setLook({ shape })} />
        </Card>
      </section>

      <section className="chapter right">
        <Card scene="post" title="Every gift hides a note">
          <p>Friends pick the paper, tie the ribbon and write you a message. Only your tree can open it.</p>
          <button type="button" className="secondary" onClick={() => tapGift(next.id)}><Icon name="letter" />Open a sample gift</button>
        </Card>
      </section>

      <section className="chapter left">
        <Card scene="music" title="Spin it and it sings">
          <p>Drag Firlala round with your finger. Go fast, go slow, or play the song backwards!</p>
          <button type="button" className="secondary" onClick={spin}><Icon name="play" />Give it a spin</button>
        </Card>
      </section>

      <section className="chapter hero night">
        <div className="hero-top">
          <h2>{isOpen(year, now()) ? 'It is gift day!' : 'No peeking before the 25th!'}</h2>
          <Countdown year={year}><p>Every tree can open its gifts now.</p></Countdown>
        </div>
        <div className="hero-bottom">
          {cta}
          <p className="credit">Made by Dhia Eddine Saied</p>
        </div>
      </section>
    </main>
  )
}

function Card({ scene, title, children }) {
  return (
    <div className="chapter-text">
      <Awning as="h2" scene={scene} title={title} />
      <div className="card-body">{children}</div>
    </div>
  )
}
