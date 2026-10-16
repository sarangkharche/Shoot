import { Alert } from '@/components/arc/alert/alert'
import { Button } from '@/components/arc/button/button'
import type { ShootData } from '@/data/use-shoot-data'

/** The one way a section says a read failed: what happened, and the way back. A failed read is never drawn as an empty list. */
export function LoadError({ data, what }: { data: ShootData; what: string }) {
  return (
    <Alert tone="danger" title={`${what} could not be loaded`}>
      <p>{data.error}</p>
      <Button size="sm" variant="secondary" onClick={data.reload}>Try again</Button>
    </Alert>
  )
}
