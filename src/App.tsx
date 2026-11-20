import { lazy, Suspense, useEffect } from 'react'
import { PageLoader } from '@/brand/brand'
import { AuthProvider, useAuth } from '@/auth/auth'
import Landing from '@/landing/Landing'
import { useRoute } from '@/lib/router'
import { ThemeProvider } from '@/theme/theme'
import { configurationError } from '@/lib/supabase'
import { Alert } from '@/components/arc/alert/alert'
import { LoadBoundary } from '@/components/LoadBoundary'
import { brand } from '@/brand/config'

const Dashboard = lazy(() => import('@/dashboard/Dashboard'))
const Components = lazy(() => import('@/catalog/Components'))
const DesignSystems = lazy(() => import('@/showcase/DesignSystems'))
const AuthPage = lazy(() => import('@/auth/AuthPage'))

function Screen() {
  const { status } = useAuth()
  const [route, go] = useRoute()

  // A signed-out visitor cannot stay on the dashboard, and a signed-in one skips the forms.
  useEffect(() => {
    if (status === 'loading') return
    if (route === '/dashboard' && status === 'signed-out') go('/sign-in', { replace: true })
    if ((route === '/sign-in' || route === '/sign-up') && status === 'signed-in') go('/dashboard', { replace: true })
  }, [route, status, go])

  if (route === '/components') return <LoadBoundary label="Component library"><Suspense fallback={<PageLoader label="Loading components" />}><Components go={go} /></Suspense></LoadBoundary>
  if (route === '/design-systems') return <LoadBoundary label="Design Systems"><Suspense fallback={<PageLoader label="Loading design systems" />}><DesignSystems go={go} /></Suspense></LoadBoundary>
  if (status === 'loading' && route !== '/') return <PageLoader label="Loading" />
  if (route === '/dashboard') {
    return status === 'signed-in' ? <LoadBoundary label="Your dashboard"><Suspense fallback={<PageLoader label="Loading your dashboard" />}><Dashboard /></Suspense></LoadBoundary> : null
  }
  if (route === '/sign-in' || route === '/sign-up' || route === '/forgot-password' || route === '/reset-password') return <LoadBoundary label="Your account" resetKey={route}><Suspense fallback={<PageLoader label="Loading your account" />}><AuthPage key={route} mode={route.slice(1) as 'sign-in' | 'sign-up' | 'forgot-password' | 'reset-password'} go={go} /></Suspense></LoadBoundary>
  return <Landing go={go} />
}

export default function App() {
  useEffect(() => {
    document.title = brand.name
    document.querySelector('meta[name="description"]')?.setAttribute('content', brand.description)
  }, [])
  return (
    <ThemeProvider>
      <LoadBoundary label={brand.name}>
        {configurationError ? (
          <main className="startup"><div className="startup__panel">
            <h1>Check your project setup</h1>
            <Alert tone="danger" title={configurationError} />
            <p>Update your environment configuration and restart the development server. To use the demo, leave the project URL and public key empty.</p>
          </div></main>
        ) : <AuthProvider><Screen /></AuthProvider>}
      </LoadBoundary>
    </ThemeProvider>
  )
}
