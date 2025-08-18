import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/index.css'
import registerServiceWorker from './serviceWorkerRegistration'

createRoot(document.getElementById('root')).render(<App />)

// register service worker for PWA/offline
registerServiceWorker()