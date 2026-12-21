# Feedback and overlays

Shoot uses feedback to answer an action with as little interruption as the task allows. Keep its existing neutral surfaces, semantic icons, selected typeface and subtle focus treatment. Colour supports the message rather than replacing it.

## Choose the surface

| Situation | Surface | Example |
| --- | --- | --- |
| A confirmed result with no decision needed | Success toast | Project saved |
| Useful context that does not block work | Info toast or persistent inline notice | You’re viewing sample data |
| A result with a limitation | Warning toast plus inline context when ongoing | Project saved for this visit |
| A failed form or modal operation | Inline error beside the task | Project could not be deleted |
| A failure outside a form | Error toast with a real recovery path | Could not sign out |
| Work still running | Loading toast updated from the real operation | Preparing export |
| A consequential decision or focused task | Dialog | Delete this project? |
| A short set of related choices | Menu or popover | Project status |

Never require a response to a disappearing toast. Keep validation with the form. Do not stack a toast over an open dialog to report an error in that dialog. The modal makes outside controls unavailable to keyboard and assistive technology users.

## Types and lifetime

`ToastStackProvider` uses a base duration of 5000ms. Success and info use that duration. Routine warning and error messages use 1.6 times the base, which is 8000ms by default. Loading waits for an explicit update or dismissal. Pass `duration: Infinity` when an actionable failure should remain until addressed. Do not turn every error into a permanent message.

Only the readable front message counts down while the stack is tucked. Hover, keyboard focus, a hidden document or an unfocused window pause the timers. Older messages get their reading time when they reach the front. Escape dismisses the focused toast. Alt+T reaches the stack without moving focus out of an active modal.

The completed queue defaults to twelve records. Active loading records do not consume that allowance and are never removed to make room for a completed message. New messages appear at the front. When loading completes, update its id: the result moves to the front as fresh feedback. Other updates keep their position. Repeated feedback for one operation can reuse an id to avoid duplicates.

```tsx
const { toast, update } = useToastStack()

async function saveChanges() {
  const id = toast({ type: 'loading', title: 'Saving changes' })
  try {
    await save()
    update(id, { type: 'success', title: 'Changes saved', action: undefined })
  } catch {
    update(id, {
      type: 'error',
      title: 'Changes could not be saved',
      description: 'Try saving again.',
      duration: Infinity,
      action: undefined,
    })
  }
}
```

This is an integration example. Connect `save()` to a real confirmed operation. The gallery uses explicit Complete and Fail controls so it never pretends a network task happened. A toast action is synchronous. If it starts asynchronous work, update the toast to loading in the handler then publish the actual result from that work. Do not assume the toast API awaits a returned promise.

## Message writing

1. Name the result or problem in a short sentence case title. Prefer “Profile saved” over “Success!” or “Your profile has been successfully saved”.
2. Add a description only for context that helps with the next step. Avoid repeating the title.
3. State a cause only when it is known. Do not invent a lost connection, rejected payment or backend result from an unknown exception.
4. Offer at most one useful action. Use a concrete label such as Retry or View project. Keep dismissal on the close control.
5. Never imply that sample team actions sent email or granted access. Browser storage failures mean changes last only for the visit and must use a warning rather than an unqualified success.
6. Put destructive consequences in the dialog description. Use Cancel beside a clearly named destructive action such as Delete project.

## Placement and motion

Messages use the existing neutral raised surface and a semantic icon. Titles use the existing 13px body scale and medium weight. Supporting copy uses the same line height with a 4px separation. Text and action labels wrap without hiding the close control.

Desktop toasts sit 24px from the bottom plus the safe area. Phone toasts sit above the dashboard tab bar with 16px clearance. Contained gallery previews use their own local spacing. Coarse pointer close and action targets are at least 44px.

Toast entry has only a small 8px movement. Content updates use a short opacity transition with no blur or text travel. Keep the existing modal timing in the [design contract](design-spec.md#modals-and-pop-ups). Dialog titles and descriptions are immediately readable. Menu rows do not enter on separate delays. Reduced motion removes spatial movement without hiding the state change.

Dialogs keep their header and close control outside the scrolling body. An unusually long title or description has a bounded text area that can be scrolled by pointer or keyboard so actions still fit. Popovers use their available viewport height and collision handling. A select inside a dialog remains part of that keyboard task. Escape closes the top layer first and focus returns to its trigger. When a command opens another dialog, focus belongs to the new task while the first dialog finishes closing.

## Research and decisions

Reviewed 17 October 2026. These sources inform behaviour. Shoot’s current design remains the visual authority.

| Primary source | Guidance used in Shoot |
| --- | --- |
| [Adobe Spectrum toast usage](https://spectrum.adobe.com/fragments/components/toast/usage-guidelines) | Use brief feedback for routine results. Reserve dialogs for attention and decisions. Offer one meaningful action and avoid bursts. |
| [Adobe Spectrum toast behaviour](https://spectrum.adobe.com/fragments/components/toast/behaviors) | Let long messages wrap. Keep only a small visible stack and make additional messages reachable. |
| [Adobe Spectrum content standards](https://spectrum.adobe.com/fragments/components/toast/content-standards) | Keep confirmations concise and error messages useful. Use a neutral tone. |
| [Radix toast](https://www.radix-ui.com/primitives/docs/components/toast) | Pause closing while reading, focusing or leaving the window. Preserve keyboard and swipe dismissal. |
| [W3C modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | Contain focus, name the dialog, support Escape and restore focus after closing. |
| [Radix popover](https://www.radix-ui.com/primitives/docs/components/popover) | Use portal layering, collision handling and available size limits while preserving focus management. |

Shoot’s exact durations, spacing and completed queue policy are local design decisions. The references do not establish them as universal standards.

## Verification scope

Check all five types, real result updates, retry, timer pause, queued messages, a burst above the completed limit and long text. Check modal body scrolling, nested popup keyboard interaction, rapid interruption, dismissal and focus return. Review 320, 390, 768, 1024 and 1440px layouts in both themes with normal and reduced motion.

Automated browser and contrast checks provide local evidence. They do not prove physical device behaviour, screen reader announcements or hosted account delivery. Record any remaining limits with the verification result.

## Local verification result

Verified 17 October 2026. Changes are local.

1. `npm run check` passed with 44 unit tests and 147 browser tests. The final browser run had no failures or retries. Production build, direct route preview, documentation and import boundary checks passed.
2. Contrast passed for 4928 rendered pairs across two themes and eight accents. Loading geometry passed for five sections at four widths with every measured box within 2px.
3. Reviewed toast and dialog captures at 320, 390, 768, 1024 and 1440px in both themes. Checked normal and reduced motion, long messages, touch targets, queue timing, loading completion, retry, short viewports, nested selection and focus return.
4. Repeated the command palette to project dialog focus handoff five times per motion preference. All ten runs passed. A long project name was also checked through the actual create and delete confirmation flow at 390 by 360px.
5. A separate React Doctor scan scored 49/100 with nine advisory findings across the current working branch. These cover component complexity, context identity, navigation subscriptions and Motion imports. Its flagged recovery storage record contains a user id and expiry. This scan remains separate from the passing runtime checks and does not establish a complete security review.

The focused independent review verified the long summary and modal focus fixes. Physical devices, screen readers and hosted account operations remain unverified in this task.
