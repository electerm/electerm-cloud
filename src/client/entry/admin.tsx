import { createRoot } from 'react-dom/client'
import React from 'react'
import App from '../admin/admin-login'
import ThemeProvider from '../common/theme-provider'
import { initLanguage } from '../locales/lang'
import './app.styl'

initLanguage()
const root = createRoot(document.getElementById('container') as HTMLElement)
root.render(<ThemeProvider><App /></ThemeProvider>)
