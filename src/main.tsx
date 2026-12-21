import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/theme/studio-fonts.css'
if (__SHOOT_LEGACY__ || __SHOOT_SITE__) void import('@fontsource-variable/schibsted-grotesk/wght.css')
import '@/theme/arc-scope.css'
if (__SHOOT_LEGACY__ || __SHOOT_SITE__) void import('@/theme/reference-fonts.css')
import App from './App'
import './index.css'

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
