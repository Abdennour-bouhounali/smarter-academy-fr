import React from 'react'
import ReactDOM from 'react-dom/client'
import { LazyMotion, domAnimation } from 'framer-motion'
import App from './App.jsx'
import './index.css'
import './i18n/index.js'

// the opening screen was lifted above #root by index.html's inline exit before this module ran (build-boot-splash.mjs)

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LazyMotion features={domAnimation}>
      <App />
    </LazyMotion>
  </React.StrictMode>,
)
