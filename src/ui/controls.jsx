import { useId } from 'react'
import { Scene } from './Art.jsx'
import { Icon } from './Icon.jsx'

/** A row of colour swatches. */
export function Swatches({ label, options, value, onChange }) {
  const name = useId()
  const current = options.find((o) => o.id === value)
  return (
    <fieldset className="field">
      <legend>{label} <span>{current?.name}</span></legend>
      <div className="swatches" style={{ '--n': options.length > 8 ? 6 : options.length }}>
        {options.map((o) => (
          <label key={o.id} className="swatch" style={{ '--c': o.color }} title={o.name}>
            <input type="radio" name={name} checked={o.id === value} onChange={() => onChange(o.id)} aria-label={o.name} />
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** A row of tiles. `visual` draws what goes above each name. */
export function Tiles({ label, options, value, onChange, visual }) {
  const name = useId()
  return (
    <fieldset className="field">
      <legend>{label}</legend>
      <div className="tiles" style={{ '--n': options.length === 6 ? 3 : options.length }}>
        {options.map((o) => (
          <label key={o.id} className="tile">
            <input type="radio" name={name} checked={o.id === value} onChange={() => onChange(o.id)} />
            {visual ? visual(o) : <Icon name={o.id} />}
            <span>{o.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** The scalloped header every page, card and dialog shares: a picture, a title, a line of text. */
export function Awning({ title, intro, scene, as: Title = 'h1', id }) {
  return (
    <div className="awning">
      <Scene name={scene} />
      <div>
        <Title id={id}>{title}</Title>
        {intro && <p>{intro}</p>}
      </div>
    </div>
  )
}

export function Panel({ title, intro, scene, children, footer, label }) {
  return (
    <main className="panel" aria-label={label ?? title}>
      <div className="panel-scroll" data-lenis-prevent>
        <Awning title={title} intro={intro} scene={scene} />
        <div className="panel-body">{children}</div>
      </div>
      {footer && <div className="panel-foot">{footer}</div>}
    </main>
  )
}
