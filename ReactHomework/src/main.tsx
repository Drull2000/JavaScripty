import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '@/app/App'
import { QueryProvider } from '@/app/providers/QueryProvider'
import { worker } from '@/mocks/browser'

await worker.start({ onUnhandledFrame: 'bypass' })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryProvider>
      <App />
    </QueryProvider>
  </StrictMode>,
)
