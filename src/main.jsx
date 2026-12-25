import { createRoot } from 'react-dom/client'
import '@fontsource/bagel-fat-one/latin-400.css'
import '@fontsource/bagel-fat-one/latin-ext-400.css'
import '@fontsource-variable/lexend/wght.css'
import './styles/base.css'
import './styles/ui.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(<App />)
