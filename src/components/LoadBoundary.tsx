import { Component, type ReactNode } from 'react'
import { Alert } from '@/components/arc/alert/alert'
import { Button } from '@/components/arc/button/button'

type Props = { children: ReactNode; label?: string; resetKey?: string }

/** A rejected lazy import needs a new page load to fetch the current assets. */
export class LoadBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() { return { failed: true } }

  componentDidUpdate(previous: Props) {
    if (previous.resetKey !== this.props.resetKey && this.state.failed) this.setState({ failed: false })
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="load-error">
        <Alert tone="danger" title={`${this.props.label ?? 'This page'} could not be loaded`}>
          Check your connection and reload to get the latest version.
        </Alert>
        <Button variant="secondary" onClick={() => window.location.reload()}>Reload page</Button>
      </div>
    )
  }
}
