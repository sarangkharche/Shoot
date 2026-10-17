import { useState } from 'react'
import { Button } from '@/components/arc/button/button'
import { Checkbox } from '@/components/arc/checkbox/checkbox'
import { Input } from '@/components/arc/input/input'
import { SearchField } from '@/components/arc/search-field/search-field'
import { PasswordField } from '@/components/arc/password-field/password-field'
import { PasswordStrength } from '@/components/arc/password-strength/password-strength'
import { Textarea } from '@/components/arc/textarea/textarea'
import { NumberField } from '@/components/arc/number-field/number-field'
import { Select } from '@/components/arc/select/select'
import { MultiSelect } from '@/components/arc/multi-select/multi-select'
import { Switch } from '@/components/arc/switch/switch'
import SegmentedControl from '@/components/arc/segmented-control/segmented-control'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/arc/tabs/tabs'
import { Pagination } from '@/components/arc/pagination/pagination'
import { ThemeSwitch } from '@/components/arc/theme-switch/theme-switch'
import { CopyButton } from '@/components/arc/copy-button/copy-button'
import { useTheme } from '@/theme/theme'
import type { GalleryEntry } from './types'
import styles from './preview.module.css'

function ButtonPreview() {
  const [expanded, setExpanded] = useState(false)
  const [pending, setPending] = useState(false)
  const [pressed, setPressed] = useState('')
  return <div className={styles.stack}>
    <div className={styles.row}>
      <Button onClick={() => setExpanded(value => !value)}>{expanded ? 'A longer button label' : 'Change label'}</Button>
      <Button variant="secondary" size="sm" onClick={() => setPressed('Secondary')}>Secondary</Button>
      <Button variant="ghost" onClick={() => setPressed('Ghost')}>Ghost</Button>
      <Button variant="danger" size="lg" onClick={() => setPressed('Danger')}>Danger</Button>
      <Button disabled>Disabled</Button>
    </div>
    <div className={styles.row}>
      <Button loading={pending} onClick={() => setPressed('Preview action')}>Preview action</Button>
      <Button variant="secondary" size="sm" onClick={() => setPending(value => !value)}>{pending ? 'Reset pending' : 'Show pending'}</Button>
    </div>
    <span className={styles.muted} role="status">{pressed ? `${pressed} pressed in this preview.` : 'Change the label or try the pending state.'}</span>
  </div>
}

function CheckboxPreview() {
  return <div className={styles.stack}>
    <Checkbox label="Selected option" description="Toggle this example." defaultChecked />
    <Checkbox label="Partly selected option" defaultChecked="indeterminate" />
    <Checkbox label="Disabled option" disabled />
  </div>
}

function InputPreview() {
  const [required, setRequired] = useState('')
  return <div className={`${styles.stack} ${styles.narrow}`}>
    <Input label="Example name" defaultValue="Design studio" description="A field with supporting text." />
    <Input label="Required example" value={required} onChange={event => setRequired(event.target.value)} error={required.trim() ? undefined : 'Enter a name to clear this error.'} />
  </div>
}

function SearchFieldPreview() {
  const [query, setQuery] = useState('Components')
  return <div className={styles.narrow}><SearchField label="Search example" placeholder="Try a search" value={query} onValueChange={setQuery} /></div>
}

function PasswordFieldPreview() {
  return <div className={styles.narrow}><PasswordField label="Password visibility sample" defaultValue="Sample text" autoComplete="off" description="Use sample text to try the visibility toggle." /></div>
}

function PasswordStrengthPreview() {
  const [value, setValue] = useState('Sample text')
  return <div className={`${styles.stack} ${styles.narrow}`}>
    <PasswordStrength label="Password strength sample" value={value} onValueChange={setValue} autoComplete="off" placeholder="Type sample text" />
    <div className={styles.row}><Button size="sm" variant="secondary" onClick={() => setValue('Sample text 42!')}>Fill sample</Button><Button size="sm" variant="ghost" onClick={() => setValue('')}>Clear</Button></div>
  </div>
}

function TextareaPreview() {
  const [value, setValue] = useState('A short example note.')
  return <div className={styles.narrow}><Textarea label="Example note" rows={3} maxLength={120} value={value} onChange={event => setValue(event.target.value)} description={`${120 - value.length} characters remaining`} /></div>
}

function NumberFieldPreview() {
  return <NumberField label="Quantity" defaultValue={3} min={1} max={12} scrub description="Between 1 and 12. Drag the label to change it." />
}

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'unavailable', label: 'Unavailable', disabled: true },
]

function SelectPreview() {
  return <div className={`${styles.stack} ${styles.narrow}`}>
    <Select label="Example status" defaultValue="active" options={statusOptions} />
    <Select label="Disabled select" defaultValue="paused" options={statusOptions} disabled />
  </div>
}

function MultiSelectPreview() {
  return <div className={styles.narrow}><MultiSelect label="Example teams" defaultValue={['design', 'product', 'support']} maxVisible={1} description="Choose several teams or clear the selection." options={[
    { value: 'design', label: 'Design' },
    { value: 'product', label: 'Product' },
    { value: 'support', label: 'Support' },
    { value: 'unavailable', label: 'Unavailable', disabled: true },
  ]} /></div>
}

function SwitchPreview() {
  return <div className={styles.stack}>
    <Switch label="Example notifications" defaultChecked />
    <Switch label="Disabled switch" disabled />
  </div>
}

function SegmentedControlPreview() {
  const [value, setValue] = useState('week')
  return <SegmentedControl label="Example time range" value={value} onValueChange={setValue} options={[
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
  ]} />
}

function TabsPreview() {
  return <Tabs defaultValue="overview" className={styles.narrow}>
    <TabsList aria-label="Example views">
      <TabsTrigger value="overview">Overview</TabsTrigger>
      <TabsTrigger value="details">Details</TabsTrigger>
      <TabsTrigger value="disabled" disabled>Disabled</TabsTrigger>
    </TabsList>
    <TabsContent value="overview">This is the overview panel.</TabsContent>
    <TabsContent value="details">This is the details panel.</TabsContent>
  </Tabs>
}

function PaginationPreview() {
  const [page, setPage] = useState(1)
  return <div className={styles.stack}>
    <Pagination label="Example pages" page={page} pageCount={8} onPageChange={setPage} />
    <span className={styles.muted} role="status">Page {page} of 8</span>
  </div>
}

function ThemeSwitchPreview() {
  const { theme, setTheme } = useTheme()
  return <div className={styles.row}>
    <ThemeSwitch theme={theme} onThemeChange={setTheme} />
    <ThemeSwitch theme={theme} onThemeChange={setTheme} iconOnly label="Switch theme using the icon" />
  </div>
}

function CopyButtonPreview() {
  return <div className={styles.stack}>
    <span className={styles.label}>Hello from Shoot</span>
    <div className={styles.row}>
      <CopyButton value="Hello from Shoot" />
      <CopyButton value="Hello from Shoot" variant="plain" iconOnly label="Copy sample text" />
      <CopyButton value="Hello from Shoot" disabled label="Disabled" />
    </div>
  </div>
}

export const controlEntries: GalleryEntry[] = [
  { id: 'button', title: 'Buttons', group: 'Actions', description: 'Four variants with three sizes, changing labels and a pending state.', Preview: ButtonPreview },
  { id: 'checkbox', title: 'Checkbox', group: 'Inputs', description: 'Checked, partly selected and disabled options with their own labels.', Preview: CheckboxPreview },
  { id: 'input', title: 'Input', group: 'Inputs', description: 'Text fields with supporting text and an error that clears as you type.', Preview: InputPreview },
  { id: 'search-field', title: 'Search field', group: 'Inputs', description: 'Search input with a clear action that returns focus to the field.', Preview: SearchFieldPreview },
  { id: 'password-field', title: 'Password field', group: 'Inputs', description: 'A password input with a visibility toggle and supporting text.', Preview: PasswordFieldPreview },
  { id: 'password-strength', title: 'Password strength', group: 'Inputs', description: 'A local strength meter with requirements that update as you type.', Preview: PasswordStrengthPreview },
  { id: 'textarea', title: 'Textarea', group: 'Inputs', description: 'A resizable text area with a character limit and remaining count.', Preview: TextareaPreview },
  { id: 'number-field', title: 'Number field', group: 'Inputs', description: 'A bounded number with step buttons, keyboard controls and a draggable label.', Preview: NumberFieldPreview },
  { id: 'select', title: 'Select', group: 'Inputs', description: 'Single selection with a floating option list and disabled choices.', Preview: SelectPreview },
  { id: 'multi-select', title: 'Multi select', group: 'Inputs', description: 'Multiple selections with chips, an overflow count and a clear action.', Preview: MultiSelectPreview },
  { id: 'switch', title: 'Switch', group: 'Inputs', description: 'A labelled toggle with visible on, off and disabled states.', Preview: SwitchPreview },
  { id: 'segmented-control', title: 'Segmented control', group: 'Navigation', description: 'A compact selection group with a moving highlight and arrow key navigation.', Preview: SegmentedControlPreview },
  { id: 'tabs', title: 'Tabs', group: 'Navigation', description: 'Keyboard accessible tabs with animated panels and a disabled option.', Preview: TabsPreview },
  { id: 'pagination', title: 'Pagination', group: 'Navigation', description: 'Page selection with previous and next actions and a moving page window.', Preview: PaginationPreview },
  { id: 'theme-switch', title: 'Theme switch', group: 'Actions', description: 'Labelled and icon controls that change the shared light and dark theme.', Preview: ThemeSwitchPreview },
  { id: 'copy-button', title: 'Copy button', group: 'Actions', description: 'Copies the sample text with built in success and failure feedback.', Preview: CopyButtonPreview },
]
