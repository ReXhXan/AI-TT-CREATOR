import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { TimetableProvider } from './context/TimetableContext.tsx' // Import Provider

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TimetableProvider>
      <App />
    </TimetableProvider>
  </StrictMode>,
)
