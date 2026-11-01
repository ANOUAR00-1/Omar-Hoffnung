import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import { domAnimation, LazyMotion, MotionConfig } from 'motion/react'
import { App } from './App'
import { i18n } from './i18n'
// Design system load order:
//   globals  — base reset + admin tokens (Tailwind base lives here)
//   swiss    — THE public design system (single source of truth)
//   admin    — admin console only
import './styles/globals.css'
import './styles/route-loading.css'
import './styles/form-fixes.css'
import './styles/admin.css'
import './styles/swiss-brutalist.css'
import './styles/scroll-world.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <I18nextProvider i18n={i18n}>
      <BrowserRouter>
        <MotionConfig reducedMotion="user">
          <LazyMotion features={domAnimation}>
            <App />
          </LazyMotion>
        </MotionConfig>
      </BrowserRouter>
    </I18nextProvider>
  </React.StrictMode>,
)
