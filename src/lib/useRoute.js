import { useEffect } from 'react'
import { useStore } from '../store/useStore.js'

const NAMES = ['studio', 'tree', 'visit', 'gift']

function read() {
  const [, name = '', data = null] = location.hash.split('/')
  return NAMES.includes(name) ? { name, data } : { name: 'home', data: null }
}

export const go = (path) => { location.hash = `#/${path}` }

export function useRoute() {
  useEffect(() => {
    const sync = () => useStore.setState({ route: read(), letter: null, opening: null })
    sync()
    addEventListener('hashchange', sync)
    return () => removeEventListener('hashchange', sync)
  }, [])
}
