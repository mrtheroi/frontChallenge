import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { AppRoot } from './AppRoot'
import './styles/globals.css'

const rootEl = document.getElementById('root')
if (!rootEl) {
  throw new Error('Missing <div id="root" /> in index.html')
}

createRoot(rootEl).render(
  <StrictMode>
    <AppRoot />
  </StrictMode>,
)
