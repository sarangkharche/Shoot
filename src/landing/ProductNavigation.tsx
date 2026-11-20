import { Link, type Route } from '@/lib/router'

export function ProductNavigation({ go, current }: { go: (to: Route) => void; current?: Route }) {
  return (
    <nav className="landing__tabs" aria-label="Product">
      <Link to="/components" go={go}>Components</Link>
      <Link to="/design-systems" go={go} aria-current={current === '/design-systems' ? 'page' : undefined}>Design Systems</Link>
    </nav>
  )
}
