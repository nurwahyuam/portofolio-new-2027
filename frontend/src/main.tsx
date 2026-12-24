import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/manrope'
import '@fontsource-variable/geist'
import './index.css'
import App from './App'
import { LangProvider } from './i18n/LangContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode><BrowserRouter><LangProvider><App /></LangProvider></BrowserRouter></StrictMode>,
)
