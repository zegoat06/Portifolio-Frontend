import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@shared/styles/tokens.css'
import '@shared/styles/global.css'
import '@shared/styles/public.css'
import './styles/studio.css'
import StudioApp from './StudioApp.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <StudioApp />
  </StrictMode>,
)
