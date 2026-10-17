import { createRoot } from 'react-dom/client'
import { useState } from 'react'
import '@fontsource-variable/schibsted-grotesk/wght.css'
import '../../src/theme/arc-scope.css'
import '../../src/theme/dashboard.css'
import '../../src/index.css'
import { Button } from '../../src/components/arc/button/button'
import { Dialog, DialogContent, DialogTrigger } from '../../src/components/arc/dialog/dialog'
import { DropdownMenu } from '../../src/components/arc/dropdown-menu/dropdown-menu'
import { MultiSelect } from '../../src/components/arc/multi-select/multi-select'
import { NotificationCenter } from '../../src/components/arc/notification-center/notification-center'
import { Select } from '../../src/components/arc/select/select'

const options = Array.from({ length: 20 }, (_, index) => ({ value: String(index), label: `Team ${index + 1}`, disabled: index === 1 }))
const menuItems = Array.from({ length: 20 }, (_, index) => ({ label: index === 0 ? 'A deliberately long menu action that should wrap inside the available viewport' : `Action ${index + 1}` }))

function OverlayFixture() {
  const [title, setTitle] = useState('Overlay fixture')
  return <main style={{ maxWidth: 720, margin: 'auto', padding: 16, display: 'grid', gap: 24 }}>
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}>
      <Dialog>
        <DialogTrigger asChild><Button>Open overlay fixture</Button></DialogTrigger>
        <DialogContent title={title} description="A long task with nested selection controls.">
          <div style={{ display: 'grid', gap: 16 }}>
            <MultiSelect label="Dialog teams" options={options} />
            <DropdownMenu label="Dialog actions" items={menuItems} />
            <Select label="Dialog status" options={options} />
            <Button onClick={() => setTitle('Updated overlay title')}>Update dialog title</Button>
            {Array.from({ length: 12 }, (_, index) => <p key={index}>Supporting content {index + 1} keeps this real dialog longer than a short viewport.</p>)}
            <Button>Final dialog action</Button>
          </div>
        </DialogContent>
      </Dialog>
      <DropdownMenu label="Outside actions" items={menuItems} />
      <NotificationCenter notifications={options.map((option, index) => ({ id: option.value, title: `Update ${index + 1}`, description: 'A notification that can be read or dismissed.', time: 'Now', read: index % 2 === 0 }))} />
    </div>
    <section data-testid="clipping-boundary" style={{ height: 120, overflow: 'hidden', padding: 16, border: '1px solid var(--border)' }}>
      <MultiSelect label="Boundary teams" options={options} />
    </section>
    <Button>Outside focus target</Button>
  </main>
}

createRoot(document.getElementById('root')!).render(<OverlayFixture />)
