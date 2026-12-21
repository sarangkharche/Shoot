import type { ComponentReference } from './types'

export const componentReferences: Record<string, ComponentReference> = {
  'announcement-pill': {
    source: 'src/components/arc/announcement-pill/announcement-pill.tsx',
    usage: 'Use for a short announcement that leads to more detail.',
    alternative: 'Use Badge for a status without a link or Alert for a message that needs attention.',
    keyboard: 'Tab focuses the whole link. Enter follows its destination.',
    responsive: 'Supporting text wraps within the available width while the arrow remains visible.',
    states: ['Default', 'Hover', 'Focus'],
    props: [
      { name: 'href', type: 'string', description: 'Destination for the announcement.' },
      { name: 'children', type: 'ReactNode', description: 'The announcement title.' },
      { name: 'badge', type: 'string', description: 'Optional short badge such as New.' },
      { name: 'description', type: 'string', description: 'Optional supporting text.' },
    ],
    code: `import { AnnouncementPill } from '@/components/arc/announcement-pill/announcement-pill'
import { sitePath } from '@/lib/router'

export function Example() {
  return <AnnouncementPill href={sitePath('/components#badge')} badge="New" description="Our starter kit">Meet Shoot</AnnouncementPill>
}`,
  },
  button: {
    source: 'src/components/arc/button/button.tsx',
    usage: 'Use for an action with a clear verb and a visible result.',
    alternative: 'Use CopyButton for clipboard actions or a link for navigation.',
    keyboard: 'Tab focuses the button. Enter and Space activate it. Loading keeps focus and prevents clicks.',
    responsive: 'Labels wrap within the available width. Sizes set the minimum control height.',
    states: ['Default', 'Hover', 'Pressed', 'Focus', 'Loading', 'Disabled'],
    props: [
      { name: 'variant', type: '"primary" | "secondary" | "ghost" | "danger"', default: '"primary"', description: 'Sets the action emphasis.' },
      { name: 'size', type: '"sm" | "md" | "lg"', default: '"md"', description: 'Sets the control size.' },
      { name: 'loading', type: 'boolean', default: 'false', description: 'Shows a spinner and prevents activation while retaining focus.' },
      { name: 'disabled', type: 'boolean', description: 'Uses the native disabled state.' },
      { name: 'onClick', type: 'MouseEventHandler<HTMLButtonElement>', description: 'Handles the action through the forwarded button API.' },
    ],
    code: `import { useState } from 'react'
import { Button } from '@/components/arc/button/button'

export function Example() {
  const [count, setCount] = useState(0)
  return (
    <div>
      <Button variant="secondary" onClick={() => setCount(value => value + 1)}>
        Add one
      </Button>
      <p role="status">Count: {count}</p>
    </div>
  )
}`,
  },
  checkbox: {
    source: 'src/components/arc/checkbox/checkbox.tsx',
    usage: 'Use for an independent choice or several choices that can be selected together.',
    alternative: 'Use Switch for an immediate preference or Select for one choice from a list.',
    keyboard: 'Tab focuses the checkbox. Space toggles it. Disabled controls are skipped.',
    responsive: 'The mark keeps its size while the adjacent label and description can wrap.',
    states: ['Unchecked', 'Checked', 'Indeterminate', 'Focus', 'Disabled'],
    props: [
      { name: 'label', type: 'string', description: 'Provides a visible associated label.' },
      { name: 'description', type: 'string', description: 'Adds supporting text linked to the control.' },
      { name: 'checked', type: 'boolean | "indeterminate"', description: 'Controls the selection state.' },
      { name: 'defaultChecked', type: 'boolean | "indeterminate"', default: 'false', description: 'Sets the initial uncontrolled state.' },
      { name: 'onCheckedChange', type: '(checked: boolean | "indeterminate") => void', description: 'Reports the next selection state.' },
      { name: 'disabled', type: 'boolean', description: 'Disables the checkbox.' },
    ],
    code: `import { useState } from 'react'
import { Checkbox } from '@/components/arc/checkbox/checkbox'

export function Example() {
  const [selected, setSelected] = useState(false)
  return (
    <Checkbox label="Include archived projects"
      checked={selected} onCheckedChange={value => setSelected(value === true)}
      description={selected ? 'Archived projects are included.' : 'Only current projects are included.'} />
  )
}`,
  },
  input: {
    source: 'src/components/arc/input/input.tsx',
    usage: 'Use for a short text value with a persistent label and optional validation.',
    alternative: 'Use Textarea for multiple lines or SearchField for a query with a clear action.',
    keyboard: 'Uses native input editing and Tab navigation. Error text is associated with the field.',
    responsive: 'The field fills its container and supporting text wraps below it.',
    states: ['Empty', 'Filled', 'Focus', 'Error', 'Disabled'],
    props: [
      { name: 'label', type: 'string', description: 'Required visible field label.' },
      { name: 'description', type: 'string', description: 'Adds associated supporting text.' },
      { name: 'error', type: 'string', description: 'Shows an alert and marks the input invalid.' },
      { name: 'value', type: 'string | number | readonly string[]', description: 'Controls the native input value.' },
      { name: 'onChange', type: 'ChangeEventHandler<HTMLInputElement>', description: 'Receives native input changes.' },
    ],
    code: `import { useState } from 'react'
import { Input } from '@/components/arc/input/input'

export function Example() {
  const [name, setName] = useState('Design studio')
  return (
    <Input label="Project name" value={name}
      onChange={event => setName(event.target.value)}
      description="Choose a short name."
      error={name.trim() ? undefined : 'Enter a project name.'} />
  )
}`,
  },
  'search-field': {
    source: 'src/components/arc/search-field/search-field.tsx',
    usage: 'Use for a controlled search query with a built in clear action.',
    alternative: 'Use Input for ordinary text or CommandPalette for a searchable action list.',
    keyboard: 'Uses native search input editing. The clear button is reachable with Tab and returns focus to the input.',
    responsive: 'The field fills its container and reserves room for the search icon and clear button.',
    states: ['Empty', 'Filled', 'Focus', 'Disabled'],
    props: [
      { name: 'label', type: 'string', description: 'Required visible label.' },
      { name: 'value', type: 'string', description: 'Controlled query.' },
      { name: 'onValueChange', type: '(value: string) => void', description: 'Receives typing and clear actions.' },
      { name: 'placeholder', type: 'string', description: 'Native input hint when empty.' },
      { name: 'disabled', type: 'boolean', description: 'Disables the native input.' },
    ],
    code: `import { useState } from 'react'
import { SearchField } from '@/components/arc/search-field/search-field'

export function Example() {
  const [query, setQuery] = useState('')
  const matches = ['Atlas', 'Orbit', 'Folio'].filter(name =>
    name.toLowerCase().includes(query.toLowerCase()))
  return (
    <div>
      <SearchField label="Find a project" value={query} onValueChange={setQuery} />
      <p role="status">{matches.join(', ') || 'No matching projects'}</p>
    </div>
  )
}`,
  },
  'password-field': {
    source: 'src/components/arc/password-field/password-field.tsx',
    usage: 'Use for an existing password when signing in.',
    alternative: 'Use PasswordStrength when creating a password and explaining its requirements.',
    keyboard: 'Uses native input editing. Tab reaches the show or hide button and Enter or Space toggles visibility.',
    responsive: 'The input fills its container while the visibility button keeps its own space.',
    states: ['Hidden', 'Revealed', 'Focus', 'Disabled input'],
    props: [
      { name: 'label', type: 'string', description: 'Required visible password label.' },
      { name: 'description', type: 'string', description: 'Supporting copy linked to the input.' },
      { name: 'value', type: 'string | number | readonly string[]', description: 'Controlled native input value.' },
      { name: 'onChange', type: 'ChangeEventHandler<HTMLInputElement>', description: 'Receives native changes.' },
      { name: 'autoComplete', type: 'string', description: 'Pass current-password for a sign in field.' },
    ],
    code: `import { useState } from 'react'
import { PasswordField } from '@/components/arc/password-field/password-field'

export function Example() {
  const [password, setPassword] = useState('')
  return (
    <PasswordField label="Password" value={password}
      onChange={event => setPassword(event.target.value)}
      autoComplete="current-password"
      description="Use the visibility button to check your entry." />
  )
}`,
  },
  'password-strength': {
    source: 'src/components/arc/password-strength/password-strength.tsx',
    usage: 'Use when creating or changing a password with visible local requirements.',
    alternative: 'Use PasswordField for sign in where a strength meter adds no useful decision.',
    keyboard: 'Uses native input editing. Tab reaches the visibility toggle. Strength and requirements update as the value changes.',
    responsive: 'The input and four meter segments fit the container. Requirement labels can wrap and coarse pointers use larger input text.',
    states: ['Empty', 'Too short', 'Weak', 'Fair', 'Good', 'Strong', 'Revealed', 'Error', 'Disabled'],
    props: [
      { name: 'label', type: 'string', description: 'Required visible field label.' },
      { name: 'value', type: 'string', description: 'Controls the password value.' },
      { name: 'onValueChange', type: '(value: string, strength: PasswordStrengthResult) => void', description: 'Reports the value and local scoring result.' },
      { name: 'rules', type: 'PasswordRule[]', description: 'Overrides the local requirements and scoring rules.' },
      { name: 'shortLength', type: 'number', default: '8', description: 'Keeps shorter values at the first meter step.' },
      { name: 'error', type: 'string', description: 'Adds validation feedback associated with the input.' },
    ],
    code: `import { useState } from 'react'
import { PasswordStrength } from '@/components/arc/password-strength/password-strength'

export function Example() {
  const [password, setPassword] = useState('')
  return (
    <PasswordStrength label="New password" value={password}
      onValueChange={setPassword} autoComplete="new-password"
      placeholder="Create a password" />
  )
}`,
  },
  textarea: {
    source: 'src/components/arc/textarea/textarea.tsx',
    usage: 'Use for a longer plain text value that can span several lines.',
    alternative: 'Use Input for a short value or PromptComposer for a message with send and stop actions.',
    keyboard: 'Uses native multiline editing. Enter inserts a line break and Tab moves to the next control.',
    responsive: 'The control fills its container and can be resized vertically. Helper and error text wrap below it.',
    states: ['Empty', 'Filled', 'Focus', 'Error', 'Disabled'],
    props: [
      { name: 'label', type: 'string', description: 'Required visible label.' },
      { name: 'description', type: 'string', description: 'Associated supporting text.' },
      { name: 'error', type: 'string', description: 'Marks the textarea invalid and shows an alert.' },
      { name: 'value', type: 'string | number | readonly string[]', description: 'Controls the native textarea value.' },
      { name: 'maxLength', type: 'number', description: 'Native input length limit.' },
    ],
    code: `import { useState } from 'react'
import { Textarea } from '@/components/arc/textarea/textarea'

export function Example() {
  const [note, setNote] = useState('')
  return (
    <Textarea label="Project note" value={note} rows={4} maxLength={120}
      onChange={event => setNote(event.target.value)}
      description={String(120 - note.length) + ' characters remaining'} />
  )
}`,
  },
  'number-field': {
    source: 'src/components/arc/number-field/number-field.tsx',
    usage: 'Use for a bounded number with repeatable step controls and optional label scrubbing.',
    alternative: 'Use Input when the value is an identifier or other text that only looks numeric.',
    keyboard: 'Arrow keys step the value. Shift and page keys take larger steps. Home and End use the bounds. Enter or blur commits a typed draft and Escape restores it.',
    responsive: 'The control uses a size dependent preferred width capped by its container.',
    states: ['Resting', 'Editing', 'Stepping', 'At limit', 'Scrubbing', 'Disabled'],
    props: [
      { name: 'label', type: 'string', description: 'Names the field and its step buttons.' },
      { name: 'value', type: 'number', description: 'Controls the number.' },
      { name: 'onValueChange', type: '(value: number) => void', description: 'Reports valid changes.' },
      { name: 'min', type: 'number', default: '0', description: 'Sets the lower limit.' },
      { name: 'max', type: 'number', default: 'Number.MAX_SAFE_INTEGER', description: 'Sets the upper limit.' },
      { name: 'step', type: 'number', default: '1', description: 'Sets the increment and default decimal precision.' },
      { name: 'scrub', type: 'boolean', default: 'false', description: 'Allows dragging the label sideways to change the value.' },
    ],
    code: `import { useState } from 'react'
import { NumberField } from '@/components/arc/number-field/number-field'

export function Example() {
  const [quantity, setQuantity] = useState(3)
  return (
    <NumberField label="Seats" value={quantity} onValueChange={setQuantity}
      min={1} max={12} step={1} scrub
      description="Choose between 1 and 12 seats." />
  )
}`,
  },
  select: {
    source: 'src/components/arc/select/select.tsx',
    usage: 'Use for one value from a labelled option list.',
    alternative: 'Use MultiSelect for several values or SegmentedControl for a small visible set.',
    keyboard: 'Enter, Space or arrow keys open the Radix list. Arrow keys move through enabled options. Enter selects and Escape closes.',
    responsive: 'The trigger fits its field. The floating list uses viewport collision handling and scroll buttons.',
    states: ['Placeholder', 'Selected', 'Open', 'Focus', 'Disabled option', 'Disabled control'],
    props: [
      { name: 'label', type: 'string', description: 'Required visible label.' },
      { name: 'options', type: '{ value: string; label: string; disabled?: boolean }[]', description: 'Defines the available choices.' },
      { name: 'value', type: 'string', description: 'Controls the selected option.' },
      { name: 'onValueChange', type: '(value: string) => void', description: 'Reports the selected value.' },
      { name: 'placeholder', type: 'string', default: '"Select an option"', description: 'Shown before a value is selected.' },
      { name: 'disabled', type: 'boolean', description: 'Disables the trigger.' },
    ],
    code: `import { useState } from 'react'
import { Select } from '@/components/arc/select/select'

export function Example() {
  const [status, setStatus] = useState('active')
  return (
    <Select label="Project status" value={status} onValueChange={setStatus}
      options={[
        { value: 'active', label: 'Active' },
        { value: 'paused', label: 'Paused' },
      ]} />
  )
}`,
  },
  'multi-select': {
    source: 'src/components/arc/multi-select/multi-select.tsx',
    usage: 'Use for several values from a labelled list with a compact selection summary.',
    alternative: 'Use Select for one choice or Checkbox for a short set that should stay visible.',
    keyboard: 'Arrow keys open and navigate enabled options. Home and End move to the list edges. Enter or Space toggles the active option. Escape or Tab closes.',
    responsive: 'Selected chips truncate with an overflow count. The menu fits the viewport and touch targets grow for coarse pointers.',
    states: ['Empty', 'Selected', 'Overflow count', 'Open', 'Focus', 'Disabled option', 'Disabled control'],
    props: [
      { name: 'label', type: 'string', description: 'Required visible field label.' },
      { name: 'options', type: 'MultiSelectOption[]', description: 'Choices with value, label and optional disabled state.' },
      { name: 'value', type: 'string[]', description: 'Controls the selected values.' },
      { name: 'onValueChange', type: '(value: string[]) => void', description: 'Reports selection and clear actions.' },
      { name: 'maxVisible', type: 'number', default: '2', description: 'Limits visible chips before the overflow count.' },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables selection and hides the clear action.' },
    ],
    code: `import { useState } from 'react'
import { MultiSelect } from '@/components/arc/multi-select/multi-select'

export function Example() {
  const [teams, setTeams] = useState<string[]>(['design'])
  return (
    <MultiSelect label="Teams" value={teams} onValueChange={setTeams}
      options={[
        { value: 'design', label: 'Design' },
        { value: 'product', label: 'Product' },
        { value: 'support', label: 'Support' },
      ]} maxVisible={2} />
  )
}`,
  },
  switch: {
    source: 'src/components/arc/switch/switch.tsx',
    usage: 'Use for a preference that takes effect as soon as it changes.',
    alternative: 'Use Checkbox for a choice that belongs to a later form submission.',
    keyboard: 'Tab focuses the switch. Enter or Space changes its checked state.',
    responsive: 'The track keeps its fixed size beside the label and the control retains its minimum height.',
    states: ['Off', 'On', 'Pressed', 'Focus', 'Disabled'],
    props: [
      { name: 'label', type: 'string', description: 'Visible text and the default accessible name.' },
      { name: 'checked', type: 'boolean', description: 'Controls the preference.' },
      { name: 'defaultChecked', type: 'boolean', default: 'false', description: 'Initial uncontrolled preference.' },
      { name: 'onCheckedChange', type: '(checked: boolean) => void', description: 'Reports the new preference.' },
      { name: 'disabled', type: 'boolean', description: 'Disables the switch.' },
    ],
    code: `import { useState } from 'react'
import { Switch } from '@/components/arc/switch/switch'

export function Example() {
  const [showDetails, setShowDetails] = useState(false)
  return (
    <div>
      <Switch label="Show project details" checked={showDetails}
        onCheckedChange={setShowDetails} />
      {showDetails && <p>The project is ready for review.</p>}
    </div>
  )
}`,
  },
  'segmented-control': {
    source: 'src/components/arc/segmented-control/segmented-control.tsx',
    usage: 'Use for a small set of related filters or views that should stay visible.',
    alternative: 'Use Tabs when each choice owns a content panel or Select for a longer list.',
    keyboard: 'Only the selected option is a Tab stop. Arrow keys wrap through choices while Home and End select the first or last choice.',
    responsive: 'The track scrolls horizontally when choices exceed its width and reveals the selected option.',
    states: ['Selected', 'Unselected', 'Hover', 'Focus', 'Overflow'],
    props: [
      { name: 'options', type: 'Segment[]', description: 'Options with a value, label and optional accessory.' },
      { name: 'value', type: 'string', description: 'Required controlled selection.' },
      { name: 'onValueChange', type: '(value: string) => void', description: 'Reports pointer and keyboard selection.' },
      { name: 'label', type: 'string', description: 'Accessible name for the choice group.' },
      { name: 'onOptionIntent', type: '(value: string) => void', description: 'Reports hover or focus before selection for optional preloading.' },
    ],
    code: `import { useState } from 'react'
import SegmentedControl from '@/components/arc/segmented-control/segmented-control'

export function Example() {
  const [range, setRange] = useState('week')
  return (
    <div>
      <SegmentedControl label="Time range" value={range} onValueChange={setRange}
        options={[{ value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]} />
      <p>Showing this {range}.</p>
    </div>
  )
}`,
  },
  tabs: {
    source: 'src/components/arc/tabs/tabs.tsx',
    usage: 'Use for related content panels that share one position on the page.',
    alternative: 'Use SegmentedControl for a filter or existing page navigation for a destination.',
    keyboard: 'The Radix tab list uses roving focus with arrow keys and Home or End. Disabled triggers are skipped. Tab enters the active panel.',
    responsive: 'Long tab lists scroll within their frame and show edge controls. Focused and selected tabs are revealed.',
    states: ['Active', 'Inactive', 'Focus', 'Disabled trigger', 'Overflow'],
    props: [
      { name: 'Tabs.value', type: 'string', description: 'Controls the active panel.' },
      { name: 'Tabs.defaultValue', type: 'string', description: 'Sets the initial uncontrolled panel.' },
      { name: 'Tabs.onValueChange', type: '(value: string) => void', description: 'Reports panel selection.' },
      { name: 'TabsTrigger.value', type: 'string', description: 'Matches the associated content value.' },
      { name: 'TabsTrigger.disabled', type: 'boolean', description: 'Prevents selection of this trigger.' },
      { name: 'TabsContent.value', type: 'string', description: 'Identifies the panel controlled by its trigger.' },
    ],
    code: `import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/arc/tabs/tabs'

export function Example() {
  return (
    <Tabs defaultValue="overview">
      <TabsList aria-label="Project views">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="notes">Notes</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Project overview</TabsContent>
      <TabsContent value="notes">Review notes</TabsContent>
    </Tabs>
  )
}`,
  },
  pagination: {
    source: 'src/components/arc/pagination/pagination.tsx',
    usage: 'Use to select a page from a known page count.',
    alternative: 'Use ScrollArea for one bounded collection that does not need separate pages.',
    keyboard: 'Each enabled page and step button is reachable with Tab and activates with Enter or Space.',
    responsive: 'Page buttons wrap. A moving page window and ellipses limit the number of page buttons.',
    states: ['Current page', 'Other page', 'First page', 'Last page', 'Focus'],
    props: [
      { name: 'page', type: 'number', description: 'Required current page using one based numbering.' },
      { name: 'pageCount', type: 'number', description: 'Total available pages.' },
      { name: 'onPageChange', type: '(page: number) => void', description: 'Receives the selected page.' },
      { name: 'label', type: 'string', default: '"Pagination"', description: 'Accessible navigation label.' },
    ],
    code: `import { useState } from 'react'
import { Pagination } from '@/components/arc/pagination/pagination'

export function Example() {
  const [page, setPage] = useState(1)
  return (
    <div>
      <Pagination label="Project pages" page={page} pageCount={8} onPageChange={setPage} />
      <p role="status">Page {page} of 8</p>
    </div>
  )
}`,
  },
  'theme-switch': {
    source: 'src/components/arc/theme-switch/theme-switch.tsx',
    usage: 'Use to request a light or dark theme change through the existing theme provider.',
    alternative: 'Use UserMenu when theme choice belongs with account preferences and includes system mode.',
    keyboard: 'Tab focuses the button. Enter or Space requests the opposite theme. Its pressed state reflects dark mode.',
    responsive: 'The labelled control uses its content width. iconOnly keeps a compact square control.',
    states: ['Light', 'Dark', 'Focus', 'Pressed', 'Icon only'],
    props: [
      { name: 'theme', type: '"light" | "dark"', description: 'Required currently applied theme.' },
      { name: 'onThemeChange', type: '(next: Theme, variant: ThemeSwitchVariant, trigger: HTMLElement) => void', description: 'Requests the next theme and supplies the originating control.' },
      { name: 'variant', type: '"reveal" | "eclipse" | "split" | "rise"', default: '"reveal"', description: 'Selects the icon treatment and callback variant.' },
      { name: 'iconOnly', type: 'boolean', default: 'false', description: 'Hides the visible label while preserving the accessible name.' },
      { name: 'label', type: 'string', description: 'Overrides the generated accessible action label.' },
    ],
    code: `import { ThemeSwitch } from '@/components/arc/theme-switch/theme-switch'
import { ThemeProvider, useTheme } from '@/theme/theme'

function ThemeControl() {
  const { theme, setTheme } = useTheme()
  return <ThemeSwitch theme={theme} onThemeChange={setTheme} />
}

export function Example() {
  return <ThemeProvider><ThemeControl /></ThemeProvider>
}`,
  },
  'copy-button': {
    source: 'src/components/arc/copy-button/copy-button.tsx',
    usage: 'Use to copy a known string with confirmed clipboard feedback.',
    alternative: 'Use CodeBlock when the copied value should also be readable as source code.',
    keyboard: 'Tab focuses the button. Enter or Space copies. A live status reports clipboard success or failure.',
    responsive: 'The button is capped by its container and reserves label width for copy feedback. iconOnly uses a square control.',
    states: ['Idle', 'Copied', 'Failed', 'Focus', 'Disabled'],
    props: [
      { name: 'value', type: 'string', description: 'Required text to put on the clipboard.' },
      { name: 'label', type: 'string', default: '"Copy"', description: 'Visible resting label and accessible name.' },
      { name: 'variant', type: '"outline" | "plain"', default: '"outline"', description: 'Selects the border treatment.' },
      { name: 'iconOnly', type: 'boolean', default: 'false', description: 'Shows the glyph without visible copy.' },
      { name: 'onCopied', type: '() => void', description: 'Runs only after a successful copy.' },
      { name: 'disabled', type: 'boolean', description: 'Disables the copy action.' },
    ],
    code: `import { CopyButton } from '@/components/arc/copy-button/copy-button'

export function Example() {
  const text = 'Hello from Shoot'
  return (
    <div>
      <p>{text}</p>
      <CopyButton value={text} label="Copy greeting" />
    </div>
  )
}`,
  },
  alert: {
    source: 'src/components/arc/alert/alert.tsx',
    usage: 'Use for an inline message about the current task or resource.',
    alternative: 'Use ToastStack for a confirmed result outside the task or EmptyState for a successfully loaded empty collection.',
    keyboard: 'Static content has no keyboard interaction. When onDismiss is supplied its button is reachable with Tab and activates with Enter or Space.',
    responsive: 'The copy column shrinks and wraps between the fixed icon and optional dismiss button.',
    states: ['Information', 'Success', 'Warning', 'Danger', 'Dismissible', 'Closed'],
    props: [
      { name: 'tone', type: '"info" | "success" | "warning" | "danger"', default: '"info"', description: 'Sets the icon and message tone. Danger uses an alert role.' },
      { name: 'title', type: 'string', description: 'Required short message heading.' },
      { name: 'children', type: 'ReactNode', description: 'Description rendered inside a paragraph. Use inline content.' },
      { name: 'open', type: 'boolean', description: 'Controls whether the alert is present.' },
      { name: 'onDismiss', type: '() => void', description: 'Adds a dismiss control. Controlled alerts must update open.' },
    ],
    code: `import { useState } from 'react'
import { Alert } from '@/components/arc/alert/alert'
import { Button } from '@/components/arc/button/button'

export function Example() {
  const [open, setOpen] = useState(true)
  return (
    <div>
      <Alert title="You’re viewing sample data" open={open} onDismiss={() => setOpen(false)}>
        Changes in this example stay in this visit.
      </Alert>
      {!open && <Button onClick={() => setOpen(true)}>Show message</Button>}
    </div>
  )
}`,
  },
  avatar: {
    source: 'src/components/arc/avatar/avatar.tsx',
    usage: 'Use for a person or owner with an image or initials and optional presence.',
    alternative: 'Use Badge for a text status that does not identify a person.',
    keyboard: 'The avatar is a labelled image with no built in keyboard action.',
    responsive: 'Each size stays fixed and does not shrink. Images fill the circular frame.',
    states: ['Initials', 'Image loading', 'Image loaded', 'Image failed', 'Online', 'Offline'],
    props: [
      { name: 'name', type: 'string', description: 'Required accessible name and source of up to two initials.' },
      { name: 'src', type: 'string', description: 'Image source. A failed image falls back to initials.' },
      { name: 'size', type: '"sm" | "md" | "lg" | "xl"', default: '"md"', description: 'Selects a 28, 36, 48 or 88 pixel frame.' },
      { name: 'status', type: '"online" | "offline"', description: 'Adds a presence indicator and spoken status.' },
    ],
    code: `import { Avatar } from '@/components/arc/avatar/avatar'

export function Example() {
  return (
    <div>
      <Avatar name="Alex Morgan" size="md" status="online" />
      <span>Alex Morgan</span>
    </div>
  )
}`,
  },
  badge: {
    source: 'src/components/arc/badge/badge.tsx',
    usage: 'Use for a short visible status or category beside related content.',
    alternative: 'Use Alert when the message needs explanation or TaskRows when several tasks need progress and actions.',
    keyboard: 'A badge is a text span with no built in interaction or Tab stop.',
    responsive: 'The pill follows its content width and keeps its text on one line. Keep labels short.',
    states: ['Neutral', 'Success', 'Information', 'Warning', 'Danger', 'Small', 'Medium'],
    props: [
      { name: 'tone', type: '"neutral" | "success" | "info" | "warning" | "danger"', default: '"neutral"', description: 'Sets the semantic colour role.' },
      { name: 'size', type: '"sm" | "md"', default: '"md"', description: 'Selects the compact or standard pill.' },
      { name: 'icon', type: 'ReactNode', description: 'Optional decorative leading icon.' },
      { name: 'children', type: 'ReactNode', description: 'Short text or content shown inside the pill.' },
    ],
    code: `import { Check } from 'lucide-react'
import { Badge } from '@/components/arc/badge/badge'

export function Example() {
  return (
    <Badge tone="success" size="sm"
      icon={<Check size={14} strokeWidth={1.5} />}>
      Ready for review
    </Badge>
  )
}`,
  },
  'bar-chart': {
    source: 'src/components/arc/bar-chart/bar-chart.tsx',
    usage: 'Use to compare values over discrete categories with an average reference.',
    alternative: 'Use LineChart to emphasise a trend or SortableDataTable when precise row values matter most.',
    keyboard: 'Focus the plot and use arrows, page keys, Home or End to read bars. Escape or blur returns to the resting headline. A hidden table contains all values.',
    responsive: 'The plot measures its available width while keeping the configured height and a value axis gutter. Vertical touch swipes can scroll the page.',
    states: ['Resting average', 'Active bar', 'Changed data', 'No bars'],
    props: [
      { name: 'data', type: 'BarChartDatum[]', description: 'Stable keys, full labels and numeric values with optional short axis labels.' },
      { name: 'label', type: 'string', description: 'Required name of the measured quantity.' },
      { name: 'period', type: 'string', description: 'Required range shown under the headline.' },
      { name: 'unit', type: 'string', default: '""', description: 'Adds a unit after values.' },
      { name: 'showAverage', type: 'boolean', default: 'true', description: 'Shows the average reference line.' },
      { name: 'height', type: 'number', default: '176', description: 'Plot height in pixels.' },
    ],
    code: `import { BarChart } from '@/components/arc/bar-chart/bar-chart'

export function Example() {
  return (
    <BarChart label="Daily visits" period="5 to 7 October" unit="visits"
      data={[
        { key: 'mon', label: 'Monday', axisLabel: 'Mon', value: 210 },
        { key: 'tue', label: 'Tuesday', axisLabel: 'Tue', value: 282 },
        { key: 'wed', label: 'Wednesday', axisLabel: 'Wed', value: 246 },
      ]} />
  )
}`,
  },
  'line-chart': {
    source: 'src/components/arc/line-chart/line-chart.tsx',
    usage: 'Use to compare one or more numeric trends over the same ordered points.',
    alternative: 'Use BarChart for discrete category comparisons or DonutChart for shares of a total.',
    keyboard: 'Legend buttons toggle series with Enter or Space. Focus the plot and use arrows, page keys, Home or End to inspect points. Escape clears the crosshair.',
    responsive: 'The plot follows its container width at the configured height. Legend buttons wrap and the tooltip stays within its plot width.',
    states: ['Data', 'Active point', 'Hidden series', 'All series hidden', 'Loading', 'Empty'],
    props: [
      { name: 'data', type: 'LineChartDatum[]', description: 'Ordered points with stable keys and values indexed by series key.' },
      { name: 'series', type: 'LineChartSeries[]', description: 'Stable series keys and visible labels with optional line treatment.' },
      { name: 'label', type: 'string', description: 'Required chart name.' },
      { name: 'loading', type: 'boolean', default: 'false', description: 'Dims existing data and marks the chart busy.' },
      { name: 'hiddenSeries', type: 'string[]', description: 'Controls which series are hidden. Pair with onHiddenSeriesChange.' },
      { name: 'height', type: 'number', default: '220', description: 'Plot height in pixels.' },
    ],
    code: `import { LineChart } from '@/components/arc/line-chart/line-chart'

export function Example() {
  return (
    <LineChart label="Visits by device" unit="visits"
      series={[{ key: 'desktop', label: 'Desktop' }, { key: 'mobile', label: 'Mobile' }]}
      data={[
        { key: 'mon', label: 'Monday', axisLabel: 'Mon', values: { desktop: 160, mobile: 105 } },
        { key: 'tue', label: 'Tuesday', axisLabel: 'Tue', values: { desktop: 190, mobile: 134 } },
        { key: 'wed', label: 'Wednesday', axisLabel: 'Wed', values: { desktop: 174, mobile: 128 } },
      ]} />
  )
}`,
  },
  'donut-chart': {
    source: 'src/components/arc/donut-chart/donut-chart.tsx',
    usage: 'Use to show how a few categories contribute to one total.',
    alternative: 'Use BarChart for precise comparisons between similar values or LineChart for change over time.',
    keyboard: 'Legend buttons preview a segment on focus. Arrows, Home and End move among legend rows. Enter or Space toggles or selects a segment. Without a legend the ring supports keyboard exploration.',
    responsive: 'The ring scales down to its container. The legend moves beside the ring when the chart container is at least 460 pixels wide.',
    states: ['Total', 'Previewed segment', 'Selected segment', 'Hidden segment', 'Grouped other', 'Empty'],
    props: [
      { name: 'data', type: 'DonutChartDatum[]', description: 'Stable category keys with labels and numeric values.' },
      { name: 'label', type: 'string', description: 'Required accessible chart name.' },
      { name: 'size', type: 'number', default: '208', description: 'Preferred ring diameter in pixels.' },
      { name: 'groupBelow', type: 'number', default: '0.04', description: 'Groups segments below this share into Other.' },
      { name: 'maxSegments', type: 'number', default: '6', description: 'Caps drawn segments including Other.' },
      { name: 'legendAction', type: '"toggle" | "select"', default: '"toggle"', description: 'Sets whether legend activation hides or pins a segment.' },
    ],
    code: `import { DonutChart } from '@/components/arc/donut-chart/donut-chart'

export function Example() {
  return (
    <DonutChart label="Visits by source" unit="visits" totalLabel="Visits"
      data={[
        { key: 'direct', label: 'Direct', value: 420 },
        { key: 'search', label: 'Search', value: 310 },
        { key: 'social', label: 'Social', value: 180 },
      ]} />
  )
}`,
  },
  progress: {
    source: 'src/components/arc/progress/progress.tsx',
    usage: 'Use for measured progress with a known total.',
    alternative: 'Use TaskRows for named steps or SkeletonRegion with shaped placeholders for an initial content load.',
    keyboard: 'The progress bar is read only and has no keyboard action. Its label and numeric value are exposed through progressbar semantics.',
    responsive: 'The track fills its container with the optional label and percentage above it.',
    states: ['Zero', 'In progress', 'Complete'],
    props: [
      { name: 'value', type: 'number', default: '0', description: 'Current amount clamped between zero and max.' },
      { name: 'max', type: 'number', default: '100', description: 'Total amount. Nonpositive values fall back to 100.' },
      { name: 'label', type: 'string', description: 'Visible label and accessible name. The accessible fallback is Progress.' },
      { name: 'showValue', type: 'boolean', default: 'false', description: 'Shows an animated percentage and completion mark.' },
    ],
    code: `import { useState } from 'react'
import { Button } from '@/components/arc/button/button'
import { Progress } from '@/components/arc/progress/progress'

export function Example() {
  const [value, setValue] = useState(40)
  return (
    <div>
      <Progress label="Review progress" value={value} showValue />
      <Button variant="secondary" onClick={() => setValue(current => current === 100 ? 0 : 100)}>
        {value === 100 ? 'Reset sample' : 'Complete sample'}
      </Button>
    </div>
  )
}`,
  },
  skeleton: {
    source: 'src/components/arc/skeleton/skeleton.tsx',
    usage: 'Use for a small initial loading region. For known content draw matching shapes with SkeletonRegion, SkeletonBlock and SkeletonText.',
    alternative: 'Use Button loading for an action in progress or Progress when the amount completed is known.',
    keyboard: 'Placeholders have no keyboard action. The region announces its loading label once and marks itself busy.',
    responsive: 'Plain lines fill their container. Shaped blocks follow the widths and heights supplied by the caller.',
    states: ['Loading lines', 'Loading avatar', 'Shaped loading region', 'Content revealed'],
    props: [
      { name: 'label', type: 'string', default: '"Loading content"', description: 'Accessible loading message.' },
      { name: 'lines', type: 'number', default: '3', description: 'Number of plain lines clamped to one through six.' },
      { name: 'avatar', type: 'boolean', default: 'false', description: 'Adds a circular placeholder to plain lines.' },
      { name: 'loading', type: 'boolean', default: 'true', description: 'Controls the placeholder when children are supplied.' },
      { name: 'children', type: 'ReactNode', description: 'Content revealed when loading becomes false.' },
    ],
    code: `import { SkeletonBlock, SkeletonRegion, SkeletonText } from '@/components/arc/skeleton/skeleton-shapes'

export function Example() {
  return (
    <SkeletonRegion label="Loading profile">
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <SkeletonBlock width={36} height={36} radius="var(--radius-pill)" />
        <div style={{ flex: 1, minWidth: 0 }}>
          <SkeletonText lineHeight={20} width="72%" index={1} />
          <SkeletonText lineHeight={16} width="48%" index={2} />
        </div>
      </div>
    </SkeletonRegion>
  )
}`,
  },
  'sortable-data-table': {
    source: 'src/components/arc/sortable-data-table/sortable-data-table.tsx',
    usage: 'Use for labelled records that need sorting and optional selection.',
    alternative: 'Use TaskRows for progress summaries or a chart when the main task is reading a trend.',
    keyboard: 'Enter or Space activates sort controls and selection checkboxes. Arrows move through headers or row checkboxes. Home and End reach their edges. Escape clears selection.',
    responsive: 'At a container width of 720 pixels or less the table becomes compact rows with a horizontally scrolling sort strip. Numeric values remain intact.',
    states: ['Unsorted', 'Ascending', 'Descending', 'Selected rows', 'Partly selected', 'Empty'],
    props: [
      { name: 'rows', type: 'T[]', description: 'Typed records to display.' },
      { name: 'columns', type: 'DataColumn<T>[]', description: 'Column keys and labels with optional render functions and numeric treatment.' },
      { name: 'rowKey', type: 'keyof T | ((row: T) => string)', description: 'Stable identity used by sorting and selection.' },
      { name: 'defaultSort', type: 'SortState', description: 'Initial sort key and direction.' },
      { name: 'selectable', type: 'boolean', default: 'false', description: 'Adds row selection and a count with a clear action.' },
      { name: 'onSelectionChange', type: '(keys: string[]) => void', description: 'Reports selected record keys.' },
    ],
    code: `import { SortableDataTable, type DataColumn } from '@/components/arc/sortable-data-table/sortable-data-table'

type Project = { id: string; name: string; visits: number }
const columns: DataColumn<Project>[] = [
  { key: 'name', label: 'Project' },
  { key: 'visits', label: 'Visits', numeric: true },
]

export function Example() {
  return (
    <SortableDataTable columns={columns} rowKey="id" caption="Sample projects"
      rows={[{ id: 'atlas', name: 'Atlas', visits: 1240 }, { id: 'orbit', name: 'Orbit', visits: 860 }]}
      defaultSort={{ key: 'visits', direction: 'desc' }} selectable
      itemName={{ one: 'project', other: 'projects' }} />
  )
}`,
  },
  'task-rows': {
    source: 'src/components/arc/task-rows/task-rows.tsx',
    usage: 'Use for caller owned task progress with optional details and adjacent actions.',
    alternative: 'Use Progress for one measured total or ToolActivity for plain text tool steps with a retry callback.',
    keyboard: 'Tab reaches each details disclosure and supplied action. Enter or Space opens details. Closed details are hidden from focus and accessibility navigation.',
    responsive: 'Labels wrap. At container widths of 480 pixels or less status and actions move below the label.',
    states: ['Pending', 'Running', 'Completed', 'Failed', 'Details closed', 'Details open'],
    props: [
      { name: 'label', type: 'string', description: 'Required accessible name for the task list.' },
      { name: 'rows', type: 'TaskRow[]', description: 'Rows with stable id, label and caller owned status.' },
      { name: 'rows[].details', type: 'ReactNode', description: 'Optional content behind the row disclosure.' },
      { name: 'rows[].action', type: 'ReactNode', description: 'Optional directly reachable action. Supply an existing Arc control.' },
      { name: 'rows[].meta', type: 'string', description: 'Supporting text below the task label.' },
    ],
    code: `import { useState } from 'react'
import { Button } from '@/components/arc/button/button'
import { TaskRows } from '@/components/arc/task-rows/task-rows'

export function Example() {
  const [done, setDone] = useState(false)
  return (
    <TaskRows label="Review tasks" rows={[{
      id: 'review', label: 'Review project brief', status: done ? 'completed' : 'pending',
      details: 'Read the sample brief before marking this task complete.',
      action: <Button size="sm" variant="secondary" onClick={() => setDone(value => !value)}>
        {done ? 'Reset sample' : 'Mark reviewed'}
      </Button>,
    }]} />
  )
}`,
  },
  'empty-state': {
    source: 'src/components/arc/empty-state/empty-state.tsx',
    usage: 'Use when a successful read returns no records and explain what belongs here.',
    alternative: 'Use Alert for a failed read or SkeletonRegion while the first read is pending.',
    keyboard: 'The message has no built in interaction. Any action supplied by the caller keeps its own keyboard behavior.',
    responsive: 'The region fills its container with centred wrapping copy and actions that can wrap.',
    states: ['Empty', 'Optional action', 'Updated message'],
    props: [
      { name: 'title', type: 'string', description: 'Required short explanation of what is empty.' },
      { name: 'description', type: 'string', description: 'Required supporting explanation or next step.' },
      { name: 'action', type: 'ReactNode', description: 'Optional existing control with a useful action.' },
      { name: 'icon', type: 'ReactNode', description: 'Overrides the decorative folder icon.' },
      { name: 'label', type: 'string', description: 'Accessible name for the state region.' },
    ],
    code: `import { EmptyState } from '@/components/arc/empty-state/empty-state'

export function Example() {
  return (
    <EmptyState label="Saved views" title="No saved views yet"
      description="Saved views will appear here once you create one." />
  )
}`,
  },
  'code-block': {
    source: 'src/components/arc/code-block/code-block.tsx',
    usage: 'Use to display source text with syntax highlighting, copy feedback and optional expansion.',
    alternative: 'Use CopyButton for a short value that does not need a code presentation.',
    keyboard: 'Tab reaches the copy button and the expansion button when present. Enter or Space activates them.',
    responsive: 'Source scrolls within the block. Below 420 pixels the copy action becomes icon only and the source uses smaller spacing and type.',
    states: ['Expanded', 'Collapsed', 'Copied', 'Copy failed'],
    props: [
      { name: 'code', type: 'string', description: 'Required source text shown and copied.' },
      { name: 'filename', type: 'string', description: 'Optional file name in the header.' },
      { name: 'language', type: 'string', default: '"tsx"', description: 'Header label and lightweight highlighting hint.' },
      { name: 'maxLines', type: 'number', description: 'Collapses longer sources with an expansion control.' },
    ],
    code: `import { CodeBlock } from '@/components/arc/code-block/code-block'

export function Example() {
  const code = [
    'export function Greeting() {',
    '  return <p>Hello from Shoot</p>',
    '}',
  ].join('\\n')
  return (
    <CodeBlock code={code} filename="greeting.tsx" language="tsx" maxLines={2} />
  )
}`,
  },
  card: {
    source: 'src/components/arc/card/card.tsx',
    usage: 'Use for one self contained object with optional media, metadata and a quick look.',
    alternative: 'Use SortableDataTable for comparable records or Dialog for a focused task with form actions.',
    keyboard: 'When details are present the title button opens a Radix dialog with Enter or Space. The dialog contains focus and Escape or its close control returns to the card.',
    responsive: 'The card fits its container. Its quick look is capped by the viewport width and height with scrolling for long content.',
    states: ['Static', 'Hover', 'Quick look open', 'Quick look closed', 'Updated status'],
    props: [
      { name: 'title', type: 'string', description: 'Required card title and quick look trigger label.' },
      { name: 'description', type: 'string', description: 'Short supporting copy.' },
      { name: 'media', type: 'ReactNode', description: 'Optional leading visual.' },
      { name: 'details', type: 'ReactNode', description: 'Enables the quick look and supplies its additional content.' },
      { name: 'open', type: 'boolean', description: 'Controls the quick look when details are present.' },
      { name: 'onOpenChange', type: '(open: boolean) => void', description: 'Reports quick look changes.' },
    ],
    code: `import { useState } from 'react'
import { Button } from '@/components/arc/button/button'
import { Card } from '@/components/arc/card/card'

export function Example() {
  const [open, setOpen] = useState(false)
  return (
    <Card title="Project brief" description="A closer look at the sample brief."
      meta="Gallery sample" open={open} onOpenChange={setOpen}
      details={<div><p>The sample brief is ready for review.</p>
        <Button variant="secondary" onClick={() => setOpen(false)}>Close quick look</Button>
      </div>} />
  )
}`,
  },
  dialog: {
    source: 'src/components/arc/dialog/dialog.tsx',
    usage: 'Use for a focused task or decision that needs the current page as context.',
    alternative: 'Use Drawer for a larger side panel or Alert for feedback that does not need to interrupt the task.',
    keyboard: 'The trigger opens with Enter or Space. Radix contains Tab focus in the modal. Escape and close controls dismiss it and restore focus.',
    responsive: 'The panel fits within viewport margins. Its body scrolls independently while the title and close control stay visible.',
    states: ['Closed', 'Open', 'Closing', 'Focused content'],
    props: [
      { name: 'Dialog.open', type: 'boolean', description: 'Controls the modal state.' },
      { name: 'Dialog.onOpenChange', type: '(open: boolean) => void', description: 'Reports open and close requests.' },
      { name: 'DialogTrigger.asChild', type: 'boolean', description: 'Uses an existing Button as the trigger.' },
      { name: 'DialogContent.title', type: 'string', description: 'Required visible and accessible title.' },
      { name: 'DialogContent.description', type: 'string', description: 'Optional associated supporting text.' },
      { name: 'DialogContent.container', type: 'HTMLElement | null', description: 'Optional portal destination for an existing native dialog boundary.' },
    ],
    code: `import { Button } from '@/components/arc/button/button'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/arc/dialog/dialog'

export function Example() {
  return (
    <Dialog>
      <DialogTrigger asChild><Button variant="secondary">Read brief</Button></DialogTrigger>
      <DialogContent title="Project brief" description="A local sample message.">
        <p>The sample brief is ready for review.</p>
        <DialogClose asChild><Button variant="secondary">Close</Button></DialogClose>
      </DialogContent>
    </Dialog>
  )
}`,
  },
  drawer: {
    source: 'src/components/arc/drawer/drawer.tsx',
    usage: 'Use for supporting detail or navigation in a panel attached to a viewport edge.',
    alternative: 'Use Dialog for a compact centred task or UserMenu for account destinations.',
    keyboard: 'The trigger opens with Enter or Space. Radix contains focus while modal. Escape or a close control dismisses the drawer and restores trigger focus.',
    responsive: 'Side drawers stay within the viewport and widen on small screens. Top and bottom drawers use the available width and a capped height. The body scrolls.',
    states: ['Closed', 'Open', 'Dragging header', 'Closing'],
    props: [
      { name: 'Drawer.open', type: 'boolean', description: 'Controls whether the panel is open.' },
      { name: 'Drawer.onOpenChange', type: '(open: boolean) => void', description: 'Reports open and close requests.' },
      { name: 'DrawerContent.title', type: 'string', description: 'Required visible and accessible title.' },
      { name: 'DrawerContent.description', type: 'string', description: 'Optional supporting copy.' },
      { name: 'DrawerContent.side', type: '"left" | "right" | "top" | "bottom"', default: '"right"', description: 'Sets the edge the drawer opens from.' },
      { name: 'DrawerContent.container', type: 'HTMLElement | null', description: 'Contains the drawer inside a positioned element with hidden overflow.' },
    ],
    code: `import { Button } from '@/components/arc/button/button'
import { Drawer, DrawerClose, DrawerContent, DrawerTrigger } from '@/components/arc/drawer/drawer'

export function Example() {
  return (
    <Drawer>
      <DrawerTrigger asChild><Button variant="secondary">Open details</Button></DrawerTrigger>
      <DrawerContent title="Project details" description="A local sample panel.">
        <p>Review the supporting notes here.</p>
        <DrawerClose asChild><Button variant="secondary">Close details</Button></DrawerClose>
      </DrawerContent>
    </Drawer>
  )
}`,
  },
  'dropdown-menu': {
    source: 'src/components/arc/dropdown-menu/dropdown-menu.tsx',
    usage: 'Use for a small list of actions attached to one labelled trigger.',
    alternative: 'Use Select for choosing a form value or CommandPalette for a larger searchable action set.',
    keyboard: 'Enter, Space or ArrowDown opens the Radix menu. Arrows move through enabled items with looping. Enter selects and Escape closes.',
    responsive: 'The trigger truncates a long label. The menu fits the available viewport and scrolls vertically. Coarse pointers receive taller rows.',
    states: ['Closed', 'Open', 'Highlighted item', 'Disabled item', 'Destructive item'],
    props: [
      { name: 'label', type: 'string', description: 'Required trigger label.' },
      { name: 'items', type: 'DropdownItem[]', description: 'Action items with labels and optional callbacks.' },
      { name: 'items[].disabled', type: 'boolean', description: 'Prevents activation of that item.' },
      { name: 'items[].destructive', type: 'boolean', description: 'Uses the danger treatment for a destructive action.' },
      { name: 'items[].separatorBefore', type: 'boolean', description: 'Separates action groups.' },
      { name: 'icon', type: 'ReactNode', description: 'Optional decorative trigger icon.' },
    ],
    code: `import { useState } from 'react'
import { DropdownMenu } from '@/components/arc/dropdown-menu/dropdown-menu'

export function Example() {
  const [view, setView] = useState('Grid')
  return (
    <div>
      <DropdownMenu label="Choose view" items={[
        { label: 'Grid', onSelect: () => setView('Grid') },
        { label: 'List', onSelect: () => setView('List') },
      ]} />
      <p role="status">Current view: {view}</p>
    </div>
  )
}`,
  },
  'command-palette': {
    source: 'src/components/arc/command-palette/command-palette.tsx',
    usage: 'Use for searchable commands with optional groups, keywords and shortcut hints.',
    alternative: 'Use DropdownMenu for a few actions or SearchField for filtering content without command results.',
    keyboard: 'Command or Control plus K focuses the search. Arrows, Home and End change the active result. Enter chooses it. Escape clears a query before calling onClose.',
    responsive: 'The palette fills its container. Results scroll within their frame and long labels truncate. Shortcut hints hide below 480 pixels.',
    states: ['All results', 'Filtered results', 'Active result', 'No matches'],
    props: [
      { name: 'items', type: 'CommandItem[]', description: 'Commands with stable ids, labels and optional search metadata.' },
      { name: 'onSelect', type: '(item: CommandItem) => void', description: 'Handles a chosen command.' },
      { name: 'onClose', type: '() => void', description: 'Adds a close button and handles Escape when the query is empty.' },
      { name: 'autoFocus', type: 'boolean', default: 'false', description: 'Focuses the search input on mount.' },
      { name: 'label', type: 'string', default: '"Command palette"', description: 'Accessible search label.' },
      { name: 'placeholder', type: 'string', default: '"Search commands"', description: 'Hint shown in the empty search input.' },
    ],
    code: `import { useState } from 'react'
import { CommandPalette } from '@/components/arc/command-palette/command-palette'

export function Example() {
  const [selected, setSelected] = useState('None')
  return (
    <div>
      <CommandPalette label="Find a sample view" items={[
        { id: 'overview', label: 'Overview', group: 'Views' },
        { id: 'projects', label: 'Projects', group: 'Views', keywords: ['work'] },
      ]} onSelect={item => setSelected(item.label)} />
      <p role="status">Selected sample: {selected}</p>
    </div>
  )
}`,
  },
  'notification-center': {
    source: 'src/components/arc/notification-center/notification-center.tsx',
    usage: 'Use for a set of updates with unread counts, details and dismissal.',
    alternative: 'Use ToastStack for a new transient result or Alert for a failure within the current task.',
    keyboard: 'Tab reaches the trigger, filters, rows and actions. Enter or Space activates them. Escape closes the Radix popover and returns focus to the trigger.',
    responsive: 'The desktop popover is constrained by viewport space. At widths of 760 pixels or less it becomes a bottom panel with a scrolling list.',
    states: ['Closed', 'All updates', 'Unread filter', 'Expanded detail', 'Read', 'Unread', 'Empty'],
    props: [
      { name: 'notifications', type: 'NotificationItem[]', description: 'Updates with stable ids, titles, time text and optional read state.' },
      { name: 'label', type: 'string', default: '"Notifications"', description: 'Trigger and panel label.' },
      { name: 'onReadChange', type: '(notification: NotificationItem, read: boolean) => void', description: 'Reports individual and bulk read changes.' },
      { name: 'onDismiss', type: '(notification: NotificationItem) => void', description: 'Reports removal of an update.' },
      { name: 'empty', type: '{ title: string; body: string }', description: 'Customises the empty All view.' },
      { name: 'open', type: 'boolean', description: 'Controls visibility. Pair with onOpenChange.' },
    ],
    code: `import { useState } from 'react'
import { NotificationCenter, type NotificationItem } from '@/components/arc/notification-center/notification-center'

export function Example() {
  const [items, setItems] = useState<NotificationItem[]>([
    { id: 'review', title: 'Review notes updated', time: '2 min ago', description: 'Sample notes are ready.' },
  ])
  return (
    <NotificationCenter label="Sample updates" notifications={items}
      onReadChange={(item, read) => setItems(current => current.map(entry =>
        entry.id === item.id ? { ...entry, read } : entry))}
      onDismiss={item => setItems(current => current.filter(entry => entry.id !== item.id))}
      empty={{ title: 'No sample updates', body: 'All sample updates have been cleared.' }} />
  )
}`,
  },
  'toast-stack': {
    source: 'src/components/arc/toast-stack/toast-stack.tsx',
    usage: 'Use for brief feedback about a confirmed result outside the active task. Loading messages need an explicit later update.',
    alternative: 'Use Alert for persistent task feedback and keep form errors inside the open Dialog.',
    keyboard: 'Alt plus T focuses a visible toast action or close button when the stack is within the active modal boundary. Tab reaches its controls. Escape dismisses the focused toast.',
    responsive: 'The stack fits the viewport and centres on narrow screens. Narrow toast actions move under the copy. contained anchors it within a positioned ancestor.',
    states: ['Success', 'Information', 'Warning', 'Error', 'Loading', 'Expanded', 'Dismissed'],
    props: [
      { name: 'ToastStackProvider.duration', type: 'number', default: '5000', description: 'Base lifetime in milliseconds. Warnings and errors last longer while loading waits for an update.' },
      { name: 'ToastStackProvider.limit', type: 'number', default: '12', description: 'Caps completed messages while retaining active loading messages.' },
      { name: 'ToastStack.position', type: '"bottom-right" | "bottom-center" | "bottom-left"', default: '"bottom-right"', description: 'Places the stack at the chosen bottom edge.' },
      { name: 'ToastStack.contained', type: 'boolean', default: 'false', description: 'Anchors the stack inside a positioned ancestor.' },
      { name: 'ToastStack.visibleToasts', type: 'number', default: '3', description: 'Limits the visible front of the stack.' },
      { name: 'ToastStack.hotkey', type: 'boolean', default: 'true', description: 'Enables the Alt plus T focus shortcut.' },
    ],
    code: `import { useState } from 'react'
import { Button } from '@/components/arc/button/button'
import { ToastStack, ToastStackProvider, useToastStack } from '@/components/arc/toast-stack/toast-stack'

function ToastExample() {
  const { toast, update } = useToastStack()
  const [pending, setPending] = useState(false)
  return (
    <div>
      <Button disabled={pending} onClick={() => {
        toast({ id: 'sample', type: 'loading', title: 'Sample task waiting' }); setPending(true)
      }}>Start sample</Button>
      <Button variant="secondary" disabled={!pending} onClick={() => {
        update('sample', { type: 'success', title: 'Sample task complete', description: 'No file was created.' })
        setPending(false)
      }}>Complete sample</Button>
      <ToastStack label="Sample feedback" />
    </div>
  )
}

export function Example() {
  return <ToastStackProvider><ToastExample /></ToastStackProvider>
}`,
  },
  'user-menu': {
    source: 'src/components/arc/user-menu/user-menu.tsx',
    usage: 'Use for account destinations, local presence and optional theme preferences.',
    alternative: 'Use DropdownMenu for general actions or ThemeSwitch for a direct light and dark theme action.',
    keyboard: 'Enter, Space or arrows open the menu. Up and Down move between rows. Left and Right change a selected preference. Home, End and typeahead move focus. Escape or Tab closes.',
    responsive: 'Below 640 pixels the menu becomes a bottom sheet and hides the trigger name. Larger screens use an aligned floating panel.',
    states: ['Closed', 'Open', 'Available', 'Busy', 'Away', 'Theme choice', 'Signing out'],
    props: [
      { name: 'user', type: 'UserMenuUser', description: 'Required name and email with optional plan and portrait sources.' },
      { name: 'items', type: 'UserMenuItem[]', default: '[]', description: 'Account destinations with optional callbacks and displayed key hints.' },
      { name: 'status', type: '"available" | "busy" | "away"', description: 'Controls presence and shows the status preference.' },
      { name: 'onStatusChange', type: '(status: UserStatus) => void', description: 'Reports local presence changes.' },
      { name: 'showTheme', type: 'boolean', default: 'true', description: 'Shows the theme choice. The caller must apply theme changes.' },
      { name: 'onSignOut', type: '() => void | Promise<unknown>', description: 'Runs the caller supplied sign out operation.' },
    ],
    code: `import { useState } from 'react'
import { UserMenu, type UserStatus } from '@/components/arc/user-menu/user-menu'

export function Example() {
  const [status, setStatus] = useState<UserStatus>('available')
  const [message, setMessage] = useState('Selections stay in this sample.')
  return (
    <div>
      <UserMenu user={{ name: 'Sample visitor', email: 'sample@example.test' }}
        status={status} onStatusChange={setStatus} showTheme={false}
        items={[{ label: 'View sample profile', onSelect: () => setMessage('Sample profile selected.') }]}
        onSignOut={() => { setStatus('available'); setMessage('Sample reset. No account was signed out.') }} />
      <p role="status">{message}</p>
    </div>
  )
}`,
  },
  'resizable-panels': {
    source: 'src/components/arc/resizable-panels/resizable-panels.tsx',
    usage: 'Use for a stable horizontal set of panes whose relative widths the person can adjust.',
    alternative: 'Use Tabs when only one panel needs to be visible or Drawer for temporary supporting content.',
    keyboard: 'Tab focuses a divider. Left and Right resize while Shift increases the step. Home and End reach bounds. Enter collapses or restores an eligible pane. Escape cancels an active drag.',
    responsive: 'The group fills its parent and keeps a horizontal arrangement. Minimum pane widths resist compression. Collapsible panes can close and restore without reflowing their content.',
    states: ['Resting', 'Resizing', 'At minimum', 'At maximum', 'Collapsed', 'Restored'],
    props: [
      { name: 'ResizablePanels.label', type: 'string', description: 'Accessible group name.' },
      { name: 'ResizablePanels.onLayoutChange', type: '(sizes: number[]) => void', description: 'Reports pane shares in percent after resizing settles.' },
      { name: 'ResizablePanel.id', type: 'string', description: 'Stable pane identity used by divider controls.' },
      { name: 'ResizablePanel.defaultSize', type: 'number', description: 'Required initial relative share.' },
      { name: 'ResizablePanel.minSize', type: 'number', description: 'Minimum pane width in pixels before resistance or collapse.' },
      { name: 'ResizablePanel.maxSize', type: 'number', description: 'Maximum pane width in pixels.' },
      { name: 'ResizablePanel.collapsible', type: 'boolean', description: 'Allows collapsing past the minimum and restoring later.' },
    ],
    code: `import { useId } from 'react'
import { ResizablePanel, ResizablePanels } from '@/components/arc/resizable-panels/resizable-panels'

export function Example() {
  const id = useId()
  return (
    <div style={{ height: 200 }}>
      <ResizablePanels label="Project split view">
        <ResizablePanel id={id + '-outline'} label="Outline" defaultSize={40} minSize={80} collapsible>
          <p>Project outline</p>
        </ResizablePanel>
        <ResizablePanel id={id + '-details'} label="Details" defaultSize={60} minSize={112}>
          <p>Review the supporting details here.</p>
        </ResizablePanel>
      </ResizablePanels>
    </div>
  )
}`,
  },
  'scroll-area': {
    source: 'src/components/arc/scroll-area/scroll-area.tsx',
    usage: 'Use for an intentionally bounded collection with native scrolling and edge indicators.',
    alternative: 'Use Pagination when people need distinct pages or let the page scroll for ordinary document content.',
    keyboard: 'The viewport is a Tab stop. Native arrow and page keys scroll it. Supply a label to expose a named region.',
    responsive: 'The viewport follows its container and scrolls only on the chosen axes. Edge fades and scrollbar thumbs update with available space.',
    states: ['No overflow', 'Overflow', 'Scrolling', 'At edge', 'Scrollbar hovered', 'Scrollbar dragged'],
    props: [
      { name: 'label', type: 'string', description: 'Accessible name for the focusable viewport.' },
      { name: 'orientation', type: '"vertical" | "horizontal" | "both"', default: '"vertical"', description: 'Sets which axes scroll.' },
      { name: 'maxHeight', type: 'CSSProperties["maxHeight"]', description: 'Caps the viewport height for vertical content.' },
      { name: 'scrollbars', type: '"auto" | "always"', default: '"auto"', description: 'Shows overflowing scrollbars on interaction or continuously.' },
      { name: 'fade', type: 'number', default: '28', description: 'Edge fade length in pixels. Zero disables fades.' },
      { name: 'viewportStyle', type: 'CSSProperties', description: 'Styles the scrolling viewport including an explicit height when needed.' },
    ],
    code: `import { ScrollArea } from '@/components/arc/scroll-area/scroll-area'

export function Example() {
  const notes = ['Research', 'Project brief', 'Design review', 'Prototype', 'Release notes']
  return (
    <ScrollArea label="Project notes" maxHeight={160} scrollbars="always">
      <ul>
        {notes.map(note => <li key={note} style={{ paddingBlock: 12 }}>{note}</li>)}
      </ul>
    </ScrollArea>
  )
}`,
  },
  'prompt-composer': {
    source: 'src/components/arc/prompt-composer/prompt-composer.tsx',
    usage: 'Use for a caller owned message draft with send, stop and optional local file attachments.',
    alternative: 'Use Textarea for a plain form field that does not need message submission controls.',
    keyboard: 'Enter sends a nonempty draft. Shift plus Enter inserts a line break. Composition input does not submit. Tab reaches attachment, remove and send or stop buttons.',
    responsive: 'The input grows up to 240 pixels before scrolling. File names and action rows wrap. Coarse pointer action targets grow to 44 pixels.',
    states: ['Empty draft', 'Draft', 'Attached files', 'Busy', 'Stopped by caller', 'Error', 'Disabled'],
    props: [
      { name: 'label', type: 'string', description: 'Required accessible form name and visible draft label.' },
      { name: 'value', type: 'string', description: 'Required controlled draft.' },
      { name: 'onValueChange', type: '(value: string) => void', description: 'Required callback receiving draft changes.' },
      { name: 'onSubmit', type: '(submission: PromptSubmission) => void', description: 'Receives the text and local files. The caller owns requests and persistence.' },
      { name: 'busy', type: 'boolean', default: 'false', description: 'Keeps the draft read only and replaces Send with Stop or Responding.' },
      { name: 'onStop', type: '() => void', description: 'Handles a stop request. The caller must cancel work and update busy.' },
      { name: 'attachments', type: 'readonly File[]', default: '[]', description: 'Controls the local files attached to the draft.' },
      { name: 'onAttachmentsChange', type: '(files: File[]) => void', description: 'Enables the file picker and remove actions. The caller owns file storage.' },
      { name: 'error', type: 'string', description: 'Displays an error linked to the draft field.' },
    ],
    code: `import { useState } from 'react'
import { Button } from '@/components/arc/button/button'
import { PromptComposer } from '@/components/arc/prompt-composer/prompt-composer'

export function Example() {
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState('')
  function finish(message: string) { setBusy(false); setResult(message) }
  return (
    <div>
      <PromptComposer label="Sample prompt" value={draft} onValueChange={setDraft}
        busy={busy} onSubmit={() => { setBusy(true); setResult('') }}
        onStop={() => finish('Sample stopped. Your draft is kept.')} />
      {busy && <Button variant="secondary" onClick={() => finish('Sample complete. No model was called.')}>Complete sample</Button>}
      <p role="status">{result}</p>
    </div>
  )
}`,
  },
  conversation: {
    source: 'src/components/arc/conversation/conversation.tsx',
    usage: 'Use for plain text messages with explicit caller owned assistant response states.',
    alternative: 'Use TaskRows for operational steps or Alert for a single task message.',
    keyboard: 'Tab reaches copy controls for finished assistant content and retry buttons for errors. Enter or Space activates them. Status changes are announced without reading every streamed token.',
    responsive: 'Message text preserves line breaks and wraps long content within a 65 character reading measure.',
    states: ['Empty', 'Complete', 'Streaming', 'Stopped', 'Error', 'Copied', 'Copy failed'],
    props: [
      { name: 'messages', type: 'readonly ConversationMessage[]', description: 'Messages with stable ids, a role and plain text content.' },
      { name: 'label', type: 'string', description: 'Required accessible conversation name.' },
      { name: 'messages[].status', type: '"complete" | "streaming" | "stopped" | "error"', default: '"complete" for assistant messages', description: 'Assistant response state. User messages do not accept a status.' },
      { name: 'messages[].error', type: 'string', description: 'Optional assistant error explanation.' },
      { name: 'onRetry', type: '(messageId: string) => void', description: 'Adds a retry action to failed assistant messages.' },
    ],
    code: `import { useState } from 'react'
import { Button } from '@/components/arc/button/button'
import { Conversation, type ConversationStatus } from '@/components/arc/conversation/conversation'

export function Example() {
  const [status, setStatus] = useState<ConversationStatus>('error')
  return (
    <div>
      <Conversation label="Sample conversation" messages={[
        { id: 'question', role: 'user', content: 'How should I write an update?' },
        { id: 'answer', role: 'assistant', status,
          content: status === 'error' ? '' : 'Start with what changed.', error: 'The sample response failed.' },
      ]} onRetry={() => setStatus('streaming')} />
      {status === 'streaming' && <Button onClick={() => setStatus('complete')}>Complete sample</Button>}
    </div>
  )
}`,
  },
  'tool-activity': {
    source: 'src/components/arc/tool-activity/tool-activity.tsx',
    usage: 'Use for caller supplied tool progress with plain text details and retry requests.',
    alternative: 'Use TaskRows when rows need custom React content or actions beyond Retry.',
    keyboard: 'Tab reaches the TaskRows disclosures and retry actions. Enter or Space toggles details or requests retry. Closed details are hidden from keyboard navigation.',
    responsive: 'Inherits TaskRows wrapping and its 480 pixel container layout where status and actions move below the label.',
    states: ['Pending', 'Running', 'Completed', 'Failed', 'Details closed', 'Details open'],
    props: [
      { name: 'steps', type: 'readonly ToolActivityStep[]', description: 'Required steps with stable id, label and caller owned task status.' },
      { name: 'label', type: 'string', description: 'Required accessible task list name.' },
      { name: 'steps[].summary', type: 'string', description: 'Optional supporting text beside the task summary.' },
      { name: 'steps[].details', type: 'string', description: 'Optional plain text behind the disclosure.' },
      { name: 'onRetry', type: '(stepId: string) => void', description: 'Adds Retry to failed steps. It does not execute the operation itself.' },
    ],
    code: `import { useState } from 'react'
import { Button } from '@/components/arc/button/button'
import { ToolActivity, type ToolActivityStep } from '@/components/arc/tool-activity/tool-activity'

export function Example() {
  const [status, setStatus] = useState<ToolActivityStep['status']>('failed')
  return (
    <div>
      <ToolActivity label="Sample progress" steps={[{
        id: 'outline', label: 'Prepare sample outline', status,
        details: 'This sample changes local state without running a tool.',
      }]} onRetry={() => setStatus('running')} />
      {status === 'running' && <Button onClick={() => setStatus('completed')}>Complete sample</Button>}
    </div>
  )
}`,
  },
}
