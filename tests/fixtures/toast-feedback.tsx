import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/schibsted-grotesk/wght.css'
import '../../src/theme/arc-scope.css'
import '../../src/theme/dashboard.css'
import '../../src/index.css'
import { Button } from '../../src/components/arc/button/button'
import { Dialog, DialogContent } from '../../src/components/arc/dialog/dialog'
import { ToastStack, ToastStackProvider, useToastStack, type ToastStackApi } from '../../src/components/arc/toast-stack/toast-stack'

declare global {
  interface Window {
    toastFixture: ToastStackApi & {
      showAction: (updates: boolean) => string
      showLong: () => string
    }
  }
}

function ToastFixture() {
  const api = useToastStack()
  const [open, setOpen] = useState(false)
  const contained = new URLSearchParams(location.search).has('contained')
  useEffect(() => {
    window.toastFixture = {
      ...api,
      showAction: updates => api.toast({
        type: 'error', title: 'Could not save the sample project', duration: Infinity,
        action: {
          label: 'Try again',
          onClick: id => { if (updates) api.update(id, { type: 'loading', title: 'Saving the sample project', action: undefined }) },
        },
      }),
      showLong: () => api.toast({
        type: 'warning', title: 'Review the sample project settings before continuing', duration: Infinity,
        description: 'A long sample reference should remain readable: ' + 'sampleprojectreference'.repeat(12),
        action: { label: 'Review the sample project settings and notification preferences', onClick: () => {} },
      }),
    }
  }, [api])
  return <main style={{ padding: 16 }}>
    <h1>Toast verification</h1>
    <Button id="return-focus" onClick={() => api.toast({ title: 'Sample message' })}>Show sample toast</Button>
    <Button onClick={() => setOpen(true)}>Open sample dialog</Button>
    <output aria-label="Queued notifications">{api.count}</output>
    <div id="toast-scope" style={contained ? { position: 'relative', height: 360, marginTop: 16, border: '1px solid var(--border)' } : undefined}>
      <ToastStack contained={contained} />
    </div>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent title="Sample dialog" description="A local focus boundary example.">
        <Button>Dialog action</Button>
      </DialogContent>
    </Dialog>
  </main>
}

createRoot(document.getElementById('root')!).render(<ToastStackProvider><ToastFixture /></ToastStackProvider>)
