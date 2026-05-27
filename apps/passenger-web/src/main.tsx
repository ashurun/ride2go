import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App'
import '@/styles/globals.css'

const root = document.getElementById('root')

if (!root) {
  throw new Error('Root element not found. Make sure index.html contains a div with id="root"')
}

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
