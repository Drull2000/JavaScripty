import type { ReactNode } from 'react'
import { Toaster } from 'react-hot-toast'

interface MainLayoutProps {
  children: ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <>
      <Toaster position="top-right" toastOptions={{ className: 'study-toast' }} />
      {children}
    </>
  )
}
