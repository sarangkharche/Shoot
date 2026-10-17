# AI interface components

These are reusable interface primitives for an application that owns its AI integration. The `/components` gallery includes an AI Native tab and group with local examples. It has no model provider, network request, file upload or tool execution.

## Prompt composer

Import `PromptComposer` from `src/components/arc/prompt-composer/prompt-composer`.

| Prop | Contract |
| --- | --- |
| `label` | Required visible field label and form name |
| `value`, `onValueChange` | Required controlled draft and change callback |
| `onSubmit` | Receives `{ text, attachments }` without clearing the draft |
| `placeholder` | Optional field prompt |
| `disabled` | Disables editing and every action including Stop |
| `busy` | Makes the draft read only, preserves focus and blocks file changes and submission while showing progress |
| `onStop` | Optional cancellation callback shown as Stop while busy |
| `attachments`, `onAttachmentsChange` | Optional caller owned local `File` values and add or remove callback |
| `error` | Optional caller supplied field error |
| `className` | Optional outer form class |

Whitespace alone cannot be sent. Enter sends while Shift + Enter inserts a new line. Native composition and the IME key code 229 do not send. The field grows with its content up to 240px then scrolls inside its existing edge. A resize keeps the same draft and remeasures the field.

```tsx
import { useState } from 'react'
import { PromptComposer, type PromptSubmission } from '@/components/arc/prompt-composer/prompt-composer'

export function DraftExample({ onSend, busy, onStop }: {
  onSend: (submission: PromptSubmission) => void
  busy: boolean
  onStop: () => void
}) {
  const [draft, setDraft] = useState('')
  const [files, setFiles] = useState<File[]>([])
  return <PromptComposer label="Message" value={draft} onValueChange={setDraft}
    attachments={files} onAttachmentsChange={setFiles}
    busy={busy} onStop={onStop} onSubmit={onSend} />
}
```

The component never reads file content or creates a remote URL. Selecting files retains browser `File` objects in caller state only. It applies no file type, size or count policy. The consuming application must validate those limits and obtain any required consent before uploading. Do not describe a selected file as uploaded. Clear file references when they are no longer needed.

The caller accepts submission, sets pending state and clears a draft only when appropriate. Stop must cancel the real request in the caller. Setting `busy` to false does not cancel work by itself. Catch asynchronous callback failures in the caller and pass a useful `error` while keeping the draft available.

## Conversation

Import `Conversation` and `ConversationMessage` from `src/components/arc/conversation/conversation`.

| Prop | Contract |
| --- | --- |
| `label` | Required accessible name for the message collection or empty state |
| `messages` | Required ordered collection with stable `id`, `role`, `content` and optional `name` |
| `onRetry` | Optional callback receiving the failed assistant message id |
| `className` | Optional outer class |

Roles are `user` and `assistant`. An assistant message accepts `status` as `complete`, `streaming`, `stopped` or `error`. Omitted status means complete. Its optional `error` is a plain explanation for the person reading it. Names default to You and Assistant.

```tsx
<Conversation label="Project conversation" messages={[
  { id: 'question', role: 'user', content: 'Summarise these notes.' },
  { id: 'answer', role: 'assistant', content: 'The first point is ready.', status: 'streaming' },
]} onRetry={messageId => retryMessage(messageId)} />
```

Content is safe React text with preserved spaces and line breaks. HTML and Markdown syntax stay literal. There is no rich text parsing, reasoning display or automatic link conversion. A nonempty assistant response can be copied whenever it isn't streaming. Copy feedback uses the shared Arc CopyButton and follows the clipboard result.

An empty collection shows No messages yet. Streaming, stopped and failed messages keep their state visible. Failed messages offer Try again only when `onRetry` is provided. The latest assistant state has a concise live announcement. Text updates do not make the whole conversation live. The component never moves focus or scrolls to the latest response. The caller owns streaming text, ordering, cancellation and retry outcomes.

## Tool activity

Import `ToolActivity` and `ToolActivityStep` from `src/components/arc/tool-activity/tool-activity`.

| Prop | Contract |
| --- | --- |
| `label` | Required accessible collection name |
| `steps` | Required ordered collection with stable `id`, `label` and `status` |
| `onRetry` | Optional callback receiving the failed step id |
| `className` | Optional class passed to the shared task list |

Step status is `pending`, `running`, `completed` or `failed`. Optional `summary` stays visible under the label. Optional plain text `details` use TaskRows' keyboard accessible disclosure. Status includes an icon and a word. Failed steps show Retry only when the callback exists.

```tsx
<ToolActivity label="Response activity" steps={[
  { id: 'notes', label: 'Read notes', status: 'completed', summary: 'Two notes read' },
  { id: 'outline', label: 'Prepare outline', status: 'failed', details: 'The request timed out. Retry this step.' },
]} onRetry={stepId => retryStep(stepId)} />
```

ToolActivity composes the existing TaskRows component. It never starts, advances or retries an operation itself. Supply a brief safe explanation instead of raw arguments, credentials or private output. Retry failures and further status updates belong to the caller.

## Verification

[Focused browser checks](../tests/ai-components.spec.ts) cover submission, IME input, file selection, message states, safe text, recovery and responsive layout. The [isolated fixture](../tests/fixtures/ai-components.tsx) exercises controlled callbacks without a provider. Local browser checks do not establish model quality, upload privacy, real request cancellation or hosted delivery.
