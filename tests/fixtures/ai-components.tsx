import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/schibsted-grotesk/wght.css'
import '../../src/theme/arc-scope.css'
import '../../src/theme/dashboard.css'
import '../../src/index.css'
import { Button } from '../../src/components/arc/button/button'
import { Conversation, type ConversationMessage, type ConversationStatus } from '../../src/components/arc/conversation/conversation'
import { PromptComposer } from '../../src/components/arc/prompt-composer/prompt-composer'
import { ToolActivity, type ToolActivityStep } from '../../src/components/arc/tool-activity/tool-activity'

const literalText = '<script>window.unsafeMessage = true</script>\n\n**This stays plain text.**'
const longText = 'A long local sample reference: ' + 'samplereference'.repeat(60)

function AiFixture() {
  const [draft, setDraft] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [submissions, setSubmissions] = useState(0)
  const [submitted, setSubmitted] = useState('')
  const [busy, setBusy] = useState(false)
  const [disabled, setDisabled] = useState(false)
  const [stops, setStops] = useState(0)
  const [state, setState] = useState<ConversationStatus | 'empty'>('complete')
  const [content, setContent] = useState(literalText)
  const [retries, setRetries] = useState(0)
  const [stepState, setStepState] = useState<ToolActivityStep['status']>('failed')
  const [toolRetries, setToolRetries] = useState(0)
  const [long, setLong] = useState(false)
  const messages: ConversationMessage[] = state === 'empty' ? [] : [
    { id: 'user', role: 'user', content: 'A local sample question.' },
    { id: 'assistant', role: 'assistant', status: state, content: long ? longText : content, error: 'The local sample failed. Try again.' },
  ]
  return <main style={{ padding: 16, maxWidth: 960, margin: 'auto', display: 'grid', gap: 24, minWidth: 0 }}>
    <h1>AI interface verification</h1>
    <PromptComposer label="Fixture prompt" value={draft} onValueChange={setDraft} disabled={disabled} busy={busy} attachments={files} onAttachmentsChange={setFiles} onSubmit={submission => { setSubmissions(count => count + 1); setSubmitted(submission.text) }} onStop={() => { setStops(count => count + 1); setBusy(false) }} />
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <Button onClick={() => setBusy(value => !value)}>Toggle busy</Button>
      <Button onClick={() => setDisabled(value => !value)}>Toggle disabled</Button>
      <Button onClick={() => { setLong(value => !value); setDraft(long ? '' : longText) }}>Toggle long content</Button>
    </div>
    <output aria-label="Submissions">{submissions}</output>
    <output aria-label="Submitted text" style={{ overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}>{submitted}</output>
    <output aria-label="Stop callbacks">{stops}</output>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {(['complete', 'streaming', 'stopped', 'error', 'empty'] as const).map(value => <Button key={value} onClick={() => setState(value)}>Show {value}</Button>)}
      <Button onClick={() => setContent(current => current + '\nMore sample text.')}>Append text</Button>
    </div>
    <Conversation label="Fixture conversation" messages={messages} onRetry={() => { setRetries(count => count + 1); setState('streaming') }} />
    <output aria-label="Conversation retries">{retries}</output>
    <ToolActivity label="Fixture tool activity" steps={[
      { id: 'read', label: long ? longText : 'Read sample notes', status: 'completed', details: long ? longText : 'Two local notes are ready.' },
      { id: 'prepare', label: 'Prepare outline', status: stepState, details: 'The local step can be retried.', summary: 'Sample progress' },
      { id: 'wait', label: 'Format response', status: 'pending' },
    ]} onRetry={() => { setToolRetries(count => count + 1); setStepState('running') }} />
    <output aria-label="Tool retries">{toolRetries}</output>
  </main>
}

createRoot(document.getElementById('root')!).render(<AiFixture />)
