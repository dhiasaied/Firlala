import { useEffect, useRef, useState } from 'react'
import { FAQ, FAQ_TOPICS } from '../data/faq.js'
import { useStore } from '../store/useStore.js'
import { story } from '../lib/story.js'
import { Icon } from './Icon.jsx'
import { Awning } from './controls.jsx'

export default function Help() {
  const open = useStore((s) => s.helpOpen)
  const [topic, setTopic] = useState('All')
  const ref = useRef()

  useEffect(() => {
    if (!open) return undefined
    ref.current.showModal()
    story.lenis?.stop()
    return () => story.lenis?.start()
  }, [open])

  return (
    <dialog
      ref={ref}
      className="help"
      aria-labelledby="help-title"
      onClose={() => useStore.setState({ helpOpen: false })}
      onClick={(e) => e.target === ref.current && ref.current.close()}
    >
      <div className="help-inner" data-lenis-prevent>
        <Awning as="h2" id="help-title" scene="help" title="How it works" intro="Pip and Bo have the answers." />
        <button type="button" className="close" aria-label="Close" onClick={() => ref.current.close()}><Icon name="close" /></button>
        <div className="help-body">
        <div className="chips" role="group" aria-label="Topics">
          {['All', ...FAQ_TOPICS].map((t) => (
            <button key={t} type="button" aria-pressed={t === topic} onClick={() => setTopic(t)}>{t}</button>
          ))}
        </div>
        {FAQ.filter((f) => topic === 'All' || f.topic === topic).map((f, i) => (
          <details key={f.q} name="faq" open={i === 0}>
            <summary>{f.q}</summary>
            {f.a.map((p) => <p key={p}>{p}</p>)}
          </details>
        ))}
        </div>
      </div>
    </dialog>
  )
}
