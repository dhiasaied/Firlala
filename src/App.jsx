import { Component, Suspense, lazy, useEffect } from 'react'
import { useStore } from './store/useStore.js'
import { useRoute } from './lib/useRoute.js'
import { useDirector } from './lib/useDirector.js'
import { Logo } from './ui/Art.jsx'
import Header from './ui/Header.jsx'
import Home from './ui/Home.jsx'
import Studio from './ui/Studio.jsx'
import MyTree from './ui/MyTree.jsx'
import Visit from './ui/Visit.jsx'
import Receive from './ui/Receive.jsx'
import Letter from './ui/Letter.jsx'
import Help from './ui/Help.jsx'

const Stage = lazy(() => import('./scene/Stage.jsx'))
const PAGES = { home: Home, studio: Studio, tree: MyTree, visit: Visit, gift: Receive }

export default function App() {
  useRoute()
  useDirector()
  const route = useStore((s) => s.route)
  const ready = useStore((s) => s.sceneReady)
  const toast = useStore((s) => s.toast)
  const failed = useStore((s) => s.sceneFailed)
  const opening = useStore((s) => Boolean(s.opening))
  const Page = PAGES[route.name]

  useEffect(() => { useStore.getState().readGifts() }, [])
  // Panels step aside while a gift is being opened.
  useEffect(() => { document.documentElement.classList.toggle('is-opening', opening) }, [opening])

  return (
    <>
      <div className={`stage-wrap ${ready ? 'is-ready' : ''}`}>
        <SceneBoundary>
          <Suspense fallback={null}><Stage /></Suspense>
        </SceneBoundary>
      </div>
      {!ready && !failed && <div className="loading" aria-hidden="true"><Logo /></div>}
      <Header />
      <Page key={route.name + (route.data ?? '')} data={route.data} />
      <Letter />
      <Help />
      <div className="toast" role="status" data-shown={Boolean(toast)}>{toast}</div>
    </>
  )
}

/** Without WebGL the page still works: links, gifts and letters do not need the scene. */
class SceneBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() { return { failed: true } }

  componentDidCatch() { useStore.setState({ sceneFailed: true }) }

  render() {
    return this.state.failed
      ? <p className="no-scene">The 3D tree needs WebGL, which this browser has turned off. Everything else still works.</p>
      : this.props.children
  }
}
