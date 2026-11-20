import { useCallback, useEffect, useState, type AnchorHTMLAttributes, type MouseEvent } from 'react'

/** A small History API router for the starter's account and product pages. */
export type Route = '/' | '/components' | '/design-systems' | '/sign-in' | '/sign-up' | '/forgot-password' | '/reset-password' | '/dashboard'

const routes: Route[] = ['/', '/components', '/design-systems', '/sign-in', '/sign-up', '/forgot-password', '/reset-password', '/dashboard']

function current(): Route {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  return (routes as string[]).includes(path) ? (path as Route) : '/'
}

export function useRoute(): [Route, (to: Route, options?: { replace?: boolean }) => void] {
  const [route, setRoute] = useState<Route>(current)
  useEffect(() => {
    const sync = () => setRoute(current())
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])
  const go = useCallback((to: Route, options?: { replace?: boolean }) => {
    if (options?.replace) window.history.replaceState(null, '', to)
    else window.history.pushState(null, '', to)
    setRoute(to)
    window.scrollTo(0, 0)
  }, [])
  return [route, go]
}

/** An anchor that changes the route without a page load. A modified click keeps the browser's own behaviour. */
export function Link({ to, go, onClick, ...props }: { to: Route; go: (to: Route) => void } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  const click = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    go(to)
  }
  return <a {...props} href={to} onClick={click} />
}
