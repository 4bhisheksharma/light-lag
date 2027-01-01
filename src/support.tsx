import '@fontsource-variable/martian-mono/wdth.css'
import './kit/kit.css'
import './app.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Support } from './kit/Support.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Support siteName="Light Lag" line="If you’re still waiting for a reply from Saturn, there’s time for a plate of momo." />
  </StrictMode>,
)
