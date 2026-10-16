import { lazy, Suspense, useEffect } from 'react'
import { PageLoader } from '@/brand/brand'
import { AuthProvider, useAuth } from '@/auth/auth'
import AuthPage from '@/auth/AuthPage'
import Landing from '@/landing/Landing'
import { useRoute } from '@/lib/router'
import { ThemeProvider } from '@/theme/theme'

const Dashboard = lazy(() => import('@/dashboard/Dashboard'))

function Screen() {
  const { status } = useAuth()
  const [route, go] = useRoute()

  // A signed-out visitor cannot stay on the dashboard, and a signed-in one skips the forms.
  useEffect(() => {
    if (status === 'loading') return
    if (route === '/dashboard' && status === 'signed-out') go('/sign-in', { replace: true })
    if ((route === '/sign-in' || route === '/sign-up') && status === 'signed-in') go('/dashboard', { replace: true })
  }, [route, status, go])

  if (status === 'loading' && route !== '/') return <PageLoader label="Loading" />
  if (route === '/dashboard') {
    return status === 'signed-in' ? <Suspense fallback={<PageLoader label="Loading your dashboard" />}><Dashboard /></Suspense> : null
  }
  if (route === '/sign-in' || route === '/sign-up') return <AuthPage mode={route === '/sign-up' ? 'sign-up' : 'sign-in'} go={go} />
  return <Landing go={go} />
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Screen />
      </AuthProvider>
    </ThemeProvider>
  )
}
