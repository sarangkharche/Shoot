import '../../src/theme/reference-fonts.css'
import { createRoot } from 'react-dom/client'
import { useState } from 'react'
import { Check, Info, TriangleAlert, CircleX } from 'lucide-react'
import '@fontsource-variable/schibsted-grotesk/wght.css'
import '../../src/theme/studio-fonts.css'
import '../../src/theme/arc-scope.css'
import '../../src/theme/dashboard.css'
import '../../src/index.css'
import { Button } from '../../src/components/arc/button/button'
import { Input } from '../../src/components/arc/input/input'
import { Textarea } from '../../src/components/arc/textarea/textarea'
import { Checkbox } from '../../src/components/arc/checkbox/checkbox'
import { Switch } from '../../src/components/arc/switch/switch'
import { Select } from '../../src/components/arc/select/select'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../src/components/arc/tabs/tabs'
import { Badge } from '../../src/components/arc/badge/badge'
import { Alert } from '../../src/components/arc/alert/alert'
import { Progress } from '../../src/components/arc/progress/progress'
import { BarChart } from '../../src/components/arc/bar-chart/bar-chart'
import { LineChart } from '../../src/components/arc/line-chart/line-chart'
import { DonutChart } from '../../src/components/arc/donut-chart/donut-chart'
import { SortableDataTable } from '../../src/components/arc/sortable-data-table/sortable-data-table'
import { TaskRows, type TaskStatus } from '../../src/components/arc/task-rows/task-rows'
import { PromptComposer } from '../../src/components/arc/prompt-composer/prompt-composer'
import { Conversation } from '../../src/components/arc/conversation/conversation'
import { composite, contrastRatio, passesContrast } from '../../scripts/lib/contrast.mjs'

type Color = [number, number, number, number]
type Pair = { theme: string; accent: string; state: string; role: string; foreground: Color; background: Color; ratio: number; threshold: number; outcome: 'pass' | 'fail' }
const surfaces = ['background', 'surface', 'surface-raised', 'surface-muted']
const textRoles = ['foreground', 'text-secondary', 'text-muted', 'accent-text']
const tones = ['success', 'info', 'warning', 'danger'] as const
const icons = { success: Check, info: Info, warning: TriangleAlert, danger: CircleX }
const periods = ['Mon', 'Tue', 'Wed', 'Thu']

function MorphButton() {
  const [expanded, setExpanded] = useState(false)
  return <Button id="morph-action" onClick={() => setExpanded(value => !value)}>{expanded ? 'Save project settings' : 'Save'}</Button>
}

function TaskRowsExample() {
  const [status, setStatus] = useState<TaskStatus>('failed')
  return <section id="task-rows">
    <h3 id="task-example-heading">Example tasks</h3>
    <TaskRows label="Example tasks" rows={[
      { id: 'queued', label: 'Prepare a project with a deliberately long name that should remain readable at every screen size', status: 'pending', meta: 'Waiting for the source files' },
      { id: 'running', label: 'Read project files', status: 'running', meta: '12 files' },
      { id: 'done', label: 'Check project settings', status: 'completed' },
      {
        id: 'retry', label: 'Save project files', status,
        details: <p>Review the source files. <a href="#task-example-heading">Read task details</a></p>,
        action: status === 'failed' ? <Button size="sm" variant="ghost" onClick={() => setStatus('running')}>Retry example task</Button> : undefined,
      },
    ]} />
    <Button size="sm" onClick={() => setStatus('completed')}>Complete example task</Button>
  </section>
}

function AIExample() {
  const [draft, setDraft] = useState('')
  const [files, setFiles] = useState<File[]>([new File(['Sample'], 'sample-notes.txt', { type: 'text/plain' })])
  return <section id="ai-components">
    <PromptComposer label="Sample prompt" value={draft} onValueChange={setDraft} onSubmit={() => {}} attachments={files} onAttachmentsChange={setFiles} />
    <Conversation label="Sample conversation" messages={[
      { id: 'question', role: 'user', content: 'Summarise these sample notes.' },
      { id: 'answer', role: 'assistant', content: 'The sample notes are ready to review.' },
      { id: 'stream', role: 'assistant', content: 'Preparing a sample summary.', status: 'streaming' },
      { id: 'stopped', role: 'assistant', content: 'The partial sample is retained.', status: 'stopped' },
      { id: 'error', role: 'assistant', content: '', status: 'error', error: 'The sample response could not finish.' },
    ]} onRetry={() => {}} />
  </section>
}

// This is a test entry only. Production Vite builds still use index.html.
function PaletteFixture() {
  return <main id="palette-fixture" style={{ maxWidth: 1040, margin: 'auto', padding: 16, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 24 }}>
    <h1 style={{ fontSize: 'var(--text-xl)', overflowWrap: 'anywhere' }}>Arc palette verification</h1>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 16 }}>
      {surfaces.map(surface => <section key={surface} data-surface={surface} style={{ background: `var(--${surface})`, padding: 16, display: 'grid', minWidth: 0, overflowWrap: 'anywhere', gap: 8 }}>
        {textRoles.map(role => <span key={role} data-text-role={role} style={{ color: `var(--${role})` }}>{role}</span>)}
        <span data-solid style={{ color: 'var(--accent-on-solid)', background: 'var(--accent-solid)', padding: 8 }}>Accent fill label</span>
        <span data-cue="focus-color" style={{ border: 'var(--focus-width) solid var(--focus-color)', padding: 8 }}>Focus role</span>
        <span data-cue="control-border" style={{ border: '1px solid var(--control-border)', padding: 8 }}>Control boundary role</span>
      </section>)}
    </div>
    <section id="consumers" style={{ background: 'var(--surface)', padding: 16, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16, minWidth: 0 }}>
      <h2 style={{ fontSize: 'var(--text-sm)' }}>Real Arc components</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <Button id="primary">Primary action</Button>
        <Button id="secondary" variant="secondary">Secondary action</Button>
        <Button id="ghost" variant="ghost">Quiet action</Button>
        <Button id="danger" variant="danger">Delete sample</Button>
        <Button id="disabled" disabled>Unavailable</Button>
        <MorphButton />
      </div>
      <Input id="normal-input" label="Project name" placeholder="A descriptive project name" description="A longer helper line that can wrap when text is enlarged." />
      <Input id="invalid-input" label="Invalid project" defaultValue="Example" error="Enter a different project name" />
      <Textarea id="invalid-textarea" label="Invalid note" error="A note is required." />
      <Checkbox id="checkbox-off" label="Unchecked option" />
      <Checkbox id="checkbox-on" label="Selected option" defaultChecked />
      <Checkbox id="checkbox-mixed" label="Partly selected option" defaultChecked="indeterminate" />
      <Switch id="switch-off" label="Notifications off" />
      <Switch id="switch-on" label="Notifications on" defaultChecked />
      <Select id="select" label="Project status" defaultValue="active" options={[{ value: 'active', label: 'Active' }, { value: 'paused', label: 'Paused' }, { value: 'disabled', label: 'Unavailable', disabled: true }]} />
      <Select id="select-empty" label="Optional status" placeholder="Choose a status" options={[{ value: 'active', label: 'Active' }]} />
      <Tabs defaultValue="one"><TabsList aria-label="Sample views"><TabsTrigger id="tab-one" value="one">Overview</TabsTrigger><TabsTrigger id="tab-two" value="two">Details</TabsTrigger></TabsList><TabsContent value="one">Overview content</TabsContent><TabsContent value="two">Details content</TabsContent></Tabs>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{tones.map(tone => {
        const Icon = icons[tone]
        return <Badge id={`badge-${tone}`} key={tone} tone={tone} icon={<Icon size={14} />}>{tone}</Badge>
      })}</div>
      {tones.map(tone => <Alert id={`alert-${tone}`} key={tone} tone={tone} title={`${tone} state`}>Useful status details remain readable.</Alert>)}
      <Progress id="progress" value={60} label="Sample progress" showValue />
      <Progress id="progress-complete" value={100} label="Sample complete" showValue />
      <TaskRowsExample />
      <AIExample />
      <div id="selected-table"><SortableDataTable rows={[{ id: 'one', name: 'First project', status: 'Active' }, { id: 'two', name: 'Second project', status: 'Paused' }]} columns={[{ key: 'name', label: 'Name' }, { key: 'status', label: 'Status' }]} rowKey="id" selectable defaultSelectedKeys={['one']} caption="Selectable sample projects" /></div>
      <div id="bar-chart"><BarChart label="Sample visits" period="Four days" height={140} data={periods.map((label, index) => ({ key: label, label, axisLabel: label, value: [16, 24, 18, 32][index] }))} /></div>
      <div id="line-chart"><LineChart label="Sample trends" height={140} series={[{ key: 'a', label: 'Current' }, { key: 'b', label: 'Previous', dashed: true, color: 'var(--chart-other)' }, { key: 'c', label: 'Target' }]} data={periods.map((label, index) => ({ key: label, label, axisLabel: label, values: { a: [12, 22, 16, 30][index], b: [9, 15, 20, 24][index], c: [20, 20, 20, 20][index] } }))} /></div>
      <div id="donut-chart"><DonutChart label="Sample sources" size={200} groupBelow={0.1} data={[{ key: 'a', label: 'Direct', value: 40 }, { key: 'b', label: 'Search', value: 25 }, { key: 'c', label: 'Referral', value: 15 }, { key: 'd', label: 'Social', value: 12 }, { key: 'e', label: 'Email', value: 4 }, { key: 'f', label: 'Other source', value: 4 }]} /></div>
    </section>
  </main>
}

const canvas = document.createElement('canvas')
canvas.width = canvas.height = 1
const context = canvas.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' })!
function resolveColor(value: string): Color {
  if (!value?.trim() || !CSS.supports('color', value)) throw new Error(`Missing or unparseable colour: ${value || '(empty)'}`)
  context.clearRect(0, 0, 1, 1)
  context.fillStyle = '#010203'
  context.fillStyle = value
  const first = context.fillStyle
  context.fillStyle = '#040506'
  context.fillStyle = value
  if (context.fillStyle !== first) throw new Error(`Canvas cannot resolve colour: ${value}`)
  context.fillRect(0, 0, 1, 1)
  // Let Chromium resolve modern CSS colour spaces and mixes into the rendered sRGB gamut.
  const pixel = context.getImageData(0, 0, 1, 1, { colorSpace: 'srgb', pixelFormat: 'rgba-float16' }).data
  return Array.from(pixel) as Color
}

function required(selector: string, within: ParentNode = document): Element {
  const element = within.querySelector(selector)
  if (!element) throw new Error(`Missing palette fixture consumer: ${selector}`)
  return element
}

function paint(element: Element): Color {
  const style = getComputedStyle(element)
  if (style.backgroundImage !== 'none') throw new Error(`Background image needs a measured fixture: ${element.id || element.className}`)
  let background = resolveColor(style.backgroundColor)
  // The real Switch paints its selected track in an absolute ::before layer.
  if (element.matches('[id^="switch-"] [class*="_track_"]')) {
    const before = getComputedStyle(element, '::before')
    const tint = resolveColor(before.backgroundColor)
    tint[3] *= Number(before.opacity)
    background = composite(tint, background) as Color
  }
  // The real selected tab paints its highlight as a sibling behind the label.
  if (element.matches('[role="tab"][data-state="active"]')) {
    const selection = element.querySelector('[class*="_selection_"]')
    if (selection) background = composite(resolveColor(getComputedStyle(selection).backgroundColor), background) as Color
  }
  return background
}

function rendered(element: Element | null, foreground: Color = [0, 0, 0, 0]): Color {
  let result = foreground
  for (let node = element; node; node = node.parentElement) {
    result = composite(result, paint(node)) as Color
    result[3] *= Number(getComputedStyle(node).opacity)
  }
  if (result[3] < 1) throw new Error('Fixture has no opaque rendered ancestor background')
  return result
}

function collect(state = 'normal', scope = 'all'): Pair[] {
  const root = getComputedStyle(document.documentElement)
  for (const name of [...surfaces, ...textRoles, 'accent', 'accent-strong', 'accent-subtle', 'accent-solid', 'accent-on-solid', 'focus-color', 'focus-ring', 'control-border', 'control-border-on', 'control-on', 'control-fill', 'control-glyph', 'control-track', 'control-track-hover', 'control-thumb', 'control-thumb-on', 'success', 'warning', 'danger', 'chart-primary', 'chart-other', 'series-1', 'series-2', 'series-3', 'series-4']) {
    resolveColor(root.getPropertyValue(`--${name}`).trim())
  }
  const pairs: Pair[] = []
  function add(role: string, element: Element, property = 'color', threshold = 4.5, backdrop?: Color, pseudo?: string) {
    const style = getComputedStyle(element, pseudo)
    const raw = resolveColor(style.getPropertyValue(property))
    if (property === 'fill') raw[3] *= Number(style.fillOpacity)
    if (property === 'stroke') raw[3] *= Number(style.strokeOpacity)
    if (pseudo) raw[3] *= Number(style.opacity)
    const background = backdrop ?? rendered(property === 'background-color' ? element.parentElement : element)
    const foreground = property === 'background-color' ? rendered(element) : backdrop ? composite(raw, background) as Color : rendered(element, raw)
    const ratio = contrastRatio(foreground, background)
    pairs.push({ theme: document.documentElement.dataset.theme!, accent: document.documentElement.dataset.accent!, state, role, foreground, background, ratio, threshold, outcome: passesContrast(ratio, threshold) ? 'pass' : 'fail' })
  }
  function border(role: string, element: Element, inside = true) {
    if (parseFloat(getComputedStyle(element).borderTopWidth) === 0) throw new Error(`Missing essential boundary: ${role}`)
    if (inside) add(`${role}/inside`, element, 'border-top-color', 3)
    add(`${role}/outside`, element, 'border-top-color', 3, rendered(element.parentElement))
  }
  function focus(role: string, control: Element, visual = control) {
    if (state !== 'focus') return
    if (!control.matches(':focus-visible')) throw new Error(`Control did not receive keyboard focus: ${role}`)
    const style = getComputedStyle(visual)
    if (style.outlineStyle === 'none' || parseFloat(style.outlineWidth) !== parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--focus-width'))) throw new Error(`Missing shared focus stroke: ${role}`)
    add(`${role}/focus`, visual, 'outline-color', 3, rendered(visual.parentElement))
  }
  if (scope === 'all') {
    for (const section of document.querySelectorAll('[data-surface]')) {
      for (const text of section.querySelectorAll('[data-text-role]')) add(`${section.getAttribute('data-surface')}/${text.getAttribute('data-text-role')}`, text)
      add(`${section.getAttribute('data-surface')}/accent-solid-label`, required('[data-solid]', section))
      for (const cue of section.querySelectorAll('[data-cue]')) border(`${section.getAttribute('data-surface')}/${cue.getAttribute('data-cue')}`, cue)
    }
  }
  const included = (id: string) => scope === 'all' || scope === id
  if (included('ai-components')) {
    const section = required('#ai-components')
    const input = required('textarea', section)
    add('ai-composer/text', input)
    add('ai-composer/placeholder', input, 'color', 4.5, undefined, '::placeholder')
    border('ai-composer/boundary', input)
    focus('ai-composer', input)
    const text = section.querySelectorAll('label, [class*="_hint_"], [class*="_filename_"], [class*="_name_"], [class*="_content_"], [class*="_state_"], [class*="_error_"]')
    for (const [index, element] of [...text].entries()) add(`ai/text-${index + 1}`, element)
    for (const [index, button] of [...section.querySelectorAll('button:not(:disabled)')].entries()) add(`ai/action-${index + 1}`, button)
  }
  for (const id of ['primary', 'secondary', 'ghost', 'danger', 'normal-input', 'invalid-input', 'invalid-textarea', 'select', 'select-empty', 'tab-one', 'tab-two']) {
    if (!included(id)) continue
    const element = required(`#${id}`)
    add(id, element)
    if (id.endsWith('input') || id.endsWith('textarea')) {
      border(`${id}/boundary`, element)
      if (id === 'normal-input') add(`${id}/placeholder`, element, 'color', 4.5, undefined, '::placeholder')
    }
    if (id.startsWith('select')) {
      border(`${id}/boundary`, element)
      add(`${id}/chevron`, required('svg', element), 'stroke', 3)
      if (id === 'select-empty') add(`${id}/placeholder`, required('[data-placeholder]', element))
    }
    focus(id, element)
    if (id.endsWith('input') || id.endsWith('textarea')) for (const message of element.parentElement!.querySelectorAll('[class*="_description_"], [class*="_error_"], [class*="_hint_"]')) add(`${id}/message`, message)
  }
  for (const id of ['checkbox-off', 'checkbox-on', 'checkbox-mixed']) {
    if (!included(id)) continue
    const element = required(`#${id}`)
    const visual = required('[class*="_visual_"]', element)
    border(`${id}/boundary`, visual, false)
    focus(id, element, visual)
    if (element.getAttribute('data-state') !== 'unchecked') {
      const fill = required('[class*="_fill_"]', element)
      add(`${id}/glyph`, required('path', element), 'stroke', 3, rendered(fill))
    }
  }
  for (const id of ['switch-off', 'switch-on']) {
    if (!included(id)) continue
    const element = required(`#${id}`)
    const track = required('[class*="_track_"]', element)
    const thumb = required('[class*="_thumb_"]', element)
    const boundary = getComputedStyle(track, '::after')
    if (parseFloat(boundary.borderTopWidth) === 0) throw new Error(`Missing essential boundary: ${id}`)
    add(`${id}/boundary`, track, 'border-top-color', 3, rendered(element), '::after')
    // Compare the actual thumb with the composited track, including its selected pseudo layer.
    add(`${id}/thumb`, thumb, 'background-color', 3, rendered(track))
    focus(id, element, track)
  }
  if (scope === 'all' || scope === 'table') {
    const table = required('#selected-table')
    for (const [index, cell] of [...table.querySelectorAll('tbody td:not([class*="_selectCell_"])')].entries()) add(`table/cell-${index + 1}`, cell)
    for (const [index, box] of [...table.querySelectorAll('[class*="_selectBox_"]')].entries()) {
      border(`table/selection-${index}/boundary`, box, false)
      if (box.hasAttribute('data-on')) add(`table/selection-${index}/glyph`, required('path', box), 'stroke', 3, rendered(required('[class*="_selectFill_"]', box)))
    }
  }
  if (scope === 'all' || scope === 'task-rows') {
    const list = required('#task-rows ul')
    for (const row of list.querySelectorAll('li[data-status]')) {
      const status = row.getAttribute('data-status')
      add(`task-${status}/label`, required('[class*="_label_"]', row))
      const meta = row.querySelector('[class*="_meta_"]')
      if (meta) add(`task-${status}/meta`, meta)
      add(`task-${status}/icon`, required('svg[class*="_icon_"]', row), 'stroke', 3)
      add(`task-${status}/status`, required('[class*="_badge_"]', row))
      const disclosure = row.querySelector('button[aria-expanded]')
      if (disclosure) {
        add(`task-${status}/chevron`, required('svg[class*="_chevron_"]', disclosure), 'stroke', 3)
        focus('task-rows', disclosure)
      }
      const details = row.querySelector('[class*="_details_"]:not([hidden])')
      if (details) add(`task-${status}/details`, details)
    }
  }
  if (scope === 'all' || scope === 'status') for (const tone of tones) {
    const badge = required(`#badge-${tone}`)
    add(`badge-${tone}/text`, badge)
    add(`badge-${tone}/icon`, required('svg', badge), 'stroke', 3)
    const alert = required(`#alert-${tone}`)
    add(`alert-${tone}/title`, required('strong', alert))
    add(`alert-${tone}/details`, required('p', alert))
    add(`alert-${tone}/icon`, required('svg', alert), 'stroke', 3)
  }
  if (scope === 'all' || scope === 'charts') {
    for (const id of ['progress', 'progress-complete']) {
      const progress = required(`#${id}`)
      add(`${id}/label`, required('[class*="_label_"]', progress))
      add(`${id}/value`, required('[class*="_value_"]', progress))
      add(`${id}/fill`, required('[class*="_fill_"]', progress), 'background-color', 3)
    }
    for (const [id, selector, property] of [['bar-chart', 'path[class*="_bar_"]', 'fill'], ['line-chart', 'path[class*="_line_"]', 'stroke'], ['donut-chart', 'path[data-key]', 'fill']] as const) {
      const marks = required(`#${id}`).querySelectorAll(selector)
      if (!marks.length) throw new Error(`Missing chart marks: ${id}`)
      marks.forEach((mark, index) => {
        add(`${id}/mark-${index + 1}`, mark, property, 3)
        if (id === 'line-chart') {
          const area = mark.parentElement?.querySelector('[class*="_area_"]')
          if (area) add(`${id}/mark-${index + 1}/area-edge`, mark, property, 3, rendered(area, resolveColor(getComputedStyle(area).fill)))
        }
      })
    }
    for (const element of document.querySelectorAll('#line-chart [class*="_tooltip_"] :is([class*="_tipTitle_"], [class*="_tipName_"], [class*="_tipValue_"])')) {
      if (Number(getComputedStyle(element.closest('[class*="_tooltip_"]')!).opacity) > 0) add('line-chart/tooltip-text', element)
    }
  }
  if (scope === 'open') {
    const listbox = required('[role="listbox"]')
    for (const option of listbox.querySelectorAll('[role="option"]:not([data-disabled])')) {
      add(`select/option-${option.getAttribute('data-state')}`, option)
      const icon = option.querySelector('svg')
      if (icon) add('select/selected-option-icon', icon, 'stroke', 3)
    }
  }
  return pairs
}

declare global { interface Window { paletteAudit: { collect: typeof collect; resolveColor: typeof resolveColor; ready: Promise<void> } } }
window.paletteAudit = {
  collect,
  resolveColor,
  ready: document.fonts.ready.then(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))),
}
createRoot(document.getElementById('root')!).render(<PaletteFixture />)
