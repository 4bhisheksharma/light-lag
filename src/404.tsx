import '@fontsource-variable/martian-mono/wdth.css'
import './kit/kit.css'
import './app.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { NotFound } from './kit/NotFound.tsx'
import { Scene, Zero } from './Lost.tsx'
import './lost.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <NotFound
      siteName="Light Lag"
      headline="No answer from this address"
      note="We sent a message and nothing came back. There may be nobody there."
      act="Send it again"
      zero={<Zero />}
      scene={<Scene />}
    />
  </StrictMode>,
)
