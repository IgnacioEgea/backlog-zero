import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/bricolage-grotesque/opsz.css'
import './index.css'
import { Analytics } from '@vercel/analytics/react'
import App from './App.tsx'
import { isOwner } from './lib/track.ts'
import { I18nProvider } from './lib/i18n.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <App />
      <Analytics beforeSend={(e) => (isOwner() ? null : e)} />
    </I18nProvider>
  </StrictMode>,
)
