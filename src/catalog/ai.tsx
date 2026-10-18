import { useState } from 'react'
import { Button } from '@/components/arc/button/button'
import { Conversation, type ConversationMessage, type ConversationStatus } from '@/components/arc/conversation/conversation'
import { PromptComposer } from '@/components/arc/prompt-composer/prompt-composer'
import { ToolActivity, type ToolActivityStep } from '@/components/arc/tool-activity/tool-activity'
import { CodeBlock } from '@/components/arc/code-block/code-block'
import { TaskRows } from '@/components/arc/task-rows/task-rows'
import type { GalleryEntry } from './types'
import styles from './preview.module.css'

function PromptComposerPreview() {
  const [value, setValue] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState('')

  function finish(outcome: 'complete' | 'stopped' | 'failed') {
    setBusy(false)
    setError(outcome === 'failed' ? 'The sample response failed. Your draft is kept. Send to try again.' : '')
    setResult(outcome === 'failed' ? '' : `Sample response ${outcome}. Your draft is kept.`)
  }

  return <div className={styles.stack}>
    <p className={styles.muted}>Local sample only. Messages and attached files stay in this preview.</p>
    <PromptComposer label="Sample prompt" value={value} onValueChange={setValue} attachments={files} onAttachmentsChange={setFiles} busy={busy} error={error} onStop={() => finish('stopped')} onSubmit={() => {
      setBusy(true)
      setError('')
      setResult('')
    }} />
    {busy ? <div className={styles.row}>
      <Button size="sm" variant="secondary" onClick={() => finish('complete')}>Complete sample</Button>
      <Button size="sm" variant="secondary" onClick={() => finish('failed')}>Fail sample</Button>
    </div> : null}
    <p className={styles.muted} role="status">{result}</p>
  </div>
}

const response = 'Start with what changed, explain what you checked and finish with the next step.'
const conversationStates = ['complete', 'empty', 'streaming', 'stopped', 'error'] as const
const stateNames = { complete: 'Complete', empty: 'Empty', streaming: 'Streaming', stopped: 'Stopped', error: 'Error' }

function ConversationPreview() {
  const [state, setState] = useState<ConversationStatus | 'empty'>('complete')
  const [extended, setExtended] = useState(false)
  const messages: ConversationMessage[] = state === 'empty' ? [] : [
    { id: 'sample-user', role: 'user', content: 'How should I structure a project update?' },
    { id: 'sample-assistant', role: 'assistant', status: state, content: state === 'error' ? '' : state === 'streaming' || state === 'stopped' ? `Start with what changed.${extended ? '\n\nThen explain what you checked.' : ''}` : response, error: 'The sample response could not finish. Try again to show the pending state.' },
  ]
  return <div className={styles.stack}>
    <p className={styles.muted}>Local sample only. Choose a state or add a piece of sample text.</p>
    <div className={styles.row}>{conversationStates.map(value => <Button key={value} size="sm" variant="secondary" aria-pressed={state === value} onClick={() => { setState(value); setExtended(false) }}>{stateNames[value]}</Button>)}</div>
    <Conversation label="Sample conversation" messages={messages} onRetry={() => { setState('streaming'); setExtended(false) }} />
    {state === 'streaming' ? <div className={styles.row}>
      <Button size="sm" variant="secondary" disabled={extended} onClick={() => setExtended(true)}>Add sample text</Button>
      <Button size="sm" variant="secondary" onClick={() => setState('complete')}>Complete sample</Button>
      <Button size="sm" variant="ghost" onClick={() => setState('stopped')}>Stop sample</Button>
    </div> : null}
  </div>
}

const initialSteps: ToolActivityStep[] = [
  { id: 'read', label: 'Read sample notes', status: 'completed', summary: 'Two local example notes', details: 'The sample notes are ready for the next step.' },
  { id: 'outline', label: 'Prepare sample outline', status: 'running', summary: 'Waiting for a preview action', details: 'Use Complete sample or Fail sample below to change this local status.' },
  { id: 'format', label: 'Format sample response', status: 'pending', details: 'This sample step waits for the outline.' },
]

function ToolActivityPreview() {
  const [steps, setSteps] = useState(initialSteps)
  const outline = steps.find(step => step.id === 'outline')!
  function update(status: ToolActivityStep['status']) {
    setSteps(current => current.map(step => step.id === 'outline' ? { ...step, status, summary: status === 'failed' ? 'The sample step failed. Retry is available.' : status === 'completed' ? 'Sample outline ready' : 'Waiting for a preview action' } : step))
  }
  return <div className={styles.stack}>
    <p className={styles.muted}>Local sample only. These controls change the displayed state without running a tool.</p>
    <ToolActivity label="Sample tool activity" steps={steps} onRetry={() => update('running')} />
    {outline.status === 'completed' ? <TaskRows label="Sample tool output" rows={[{
      id: 'sample-output', label: 'Inspect sample output', status: 'completed', meta: 'Local JSON example',
      details: <CodeBlock filename="sample-outline.json" language="json" code={JSON.stringify({ sample: true, notesRead: 2, outline: ['What changed', 'What was checked', 'Next step'] }, null, 2)} />,
    }]} /> : null}
    <div className={styles.row}>
      <Button size="sm" variant="secondary" disabled={outline.status !== 'running'} onClick={() => update('completed')}>Complete sample</Button>
      <Button size="sm" variant="secondary" disabled={outline.status !== 'running'} onClick={() => update('failed')}>Fail sample</Button>
      <Button size="sm" variant="ghost" onClick={() => setSteps(initialSteps)}>Reset sample</Button>
    </div>
  </div>
}

export const aiEntries: GalleryEntry[] = [
  { id: 'prompt-composer', title: 'Prompt composer', group: 'AI Native', description: 'A controlled draft with local attachments, send, stop and failure recovery.', Preview: PromptComposerPreview, wide: true },
  { id: 'conversation', title: 'Conversation', group: 'AI Native', description: 'Plain text messages with sample empty, streaming, stopped and error states.', Preview: ConversationPreview, wide: true },
  { id: 'tool-activity', title: 'Tool activity', group: 'AI Native', description: 'Caller owned progress with expandable details and a sample retry.', Preview: ToolActivityPreview, wide: true },
]
