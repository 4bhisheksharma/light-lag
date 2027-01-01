import '@fontsource-variable/martian-mono/wdth.css'
import './kit/kit.css'
import './app.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { NotFound } from './kit/NotFound.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <NotFound
      siteName="Light Lag"
      headline="No signal returned"
      note="Your beam sailed past Mars without finding a page."
    />
  </StrictMode>,
)
