import { useCallback, useEffect, useState, type AnchorHTMLAttributes, type MouseEvent } from 'react'

/** A small History API router for the starter's account and product pages. */
export type Route = '/' | '/components' | '/design-systems' | '/sign-in' | '/sign-up' | '/forgot-password' | '/reset-password' | '/dashboard'

const routes: Route[] = ['/', '/components', '/design-systems', '/sign-in', '/sign-up', '/forgot-password', '/reset-password', '/dashboard']

const base = import.meta.env.BASE_URL.replace(/\/+$/, '')

/** Give a root relative route or asset its public path. Leave the query and hash intact. */
export function sitePath(path: string): string {
  return base + path
}

function current(): Route {
  const path = window.location.pathname.replace(/\/+$/, '')
  const local = __SHOOT_SITE__ ? path.replace(/^\/v3(?=\/|$)/, '') : path
  return routes.find(route => sitePath(route) === local) ?? '/'
}

export function useRoute(): [Route, (to: Route, options?: { replace?: boolean }) => void] {
  const [route, setRoute] = useState<Route>(current)
  useEffect(() => {
    const sync = () => setRoute(current())
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])
  const go = useCallback((to: Route, options?: { replace?: boolean }) => {
    const path = sitePath(to)
    if (options?.replace) window.history.replaceState(null, '', path)
    else window.history.pushState(null, '', path)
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
  return <a {...props} href={sitePath(to)} onClick={click} />
}
