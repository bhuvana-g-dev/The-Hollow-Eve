import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/reenie-beanie'
import '@fontsource/pirata-one'
// Printed type for the letter-style screens (Latin subset only, to keep the download small).
import '@fontsource/im-fell-english/latin-400.css'
import '@fontsource/im-fell-english/latin-400-italic.css'
import '@fontsource/eb-garamond/latin-400.css'
import '@fontsource/eb-garamond/latin-400-italic.css'
import '@fontsource/eb-garamond/latin-500.css'
import './styles/hud.css'
import './styles/loading.css'
import './styles/title.css'
import './styles/touch.css'
import './styles/letter.css'
import './styles/paper.css' // last: one old-paper look for every Paper
import App from './App'
import { watchRuntimeErrors } from './state/system'

watchRuntimeErrors()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
