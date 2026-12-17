import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import './coast.css'
import './play.css'
import './logbook.css'
import './flat/desk.css'
import './flat/pier.css'
import './flat/storybook.css'
import './flat/swim.css'
import './flat/atlas.css'
import './flat/collection.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
