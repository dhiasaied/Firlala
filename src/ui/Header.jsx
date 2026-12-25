import { useStore } from '../store/useStore.js'
import { Logo } from './Art.jsx'
import { Icon } from './Icon.jsx'

/** The same four places, in the same order, on every page. */
export default function Header() {
  const sound = useStore((s) => s.sound)
  const toggleSound = useStore((s) => s.toggleSound)
  const route = useStore((s) => s.route.name)
  const help = useStore((s) => s.helpOpen)
  const tree = useStore((s) => s.tree)
  const here = { home: 'home', studio: 'tree', tree: 'tree' }[route]
  const treeName = tree ? 'My tree' : 'Make a tree'
  return (
    <header className="header">
      <a className="brand" href="#/" aria-label="Firlala, home page"><Logo /><span>Firlala</span></a>
      <nav className="nav" aria-label="Main">
        <a href="#/" aria-label="Home" aria-current={here === 'home' ? 'page' : undefined}><Icon name="home" /><span>Home</span></a>
        <a href={tree ? '#/tree' : '#/studio'} aria-label={treeName} aria-current={here === 'tree' ? 'page' : undefined}><Icon name="tree" /><span>{treeName}</span></a>
        <button type="button" aria-label="How it works" aria-expanded={help} onClick={() => useStore.setState({ helpOpen: true })}><Icon name="help" /><span>How it works</span></button>
        <button type="button" aria-label="Sound" aria-pressed={sound} onClick={toggleSound}><Icon name={sound ? 'sound' : 'mute'} /></button>
      </nav>
    </header>
  )
}
