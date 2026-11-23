import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/reenie-beanie'
import '@fontsource/pirata-one'
import './styles/hud.css'
import './styles/loading.css'
import './styles/title.css'
import './styles/touch.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
