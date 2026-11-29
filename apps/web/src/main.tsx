import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/manrope'
import './styles/tokens.css'
import './styles/global.css'
import './styles/components.css'
import './styles/showcase.css'
import './styles/laptop.css'
import './styles/shell.css'
import './styles/setup.css'
import './styles/conversation.css'
import './styles/speech.css'
import { SettingsProvider } from './features/settings/SettingsContext'
import App from './app/App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SettingsProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </SettingsProvider>
  </StrictMode>,
)