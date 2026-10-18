# Components

Shoot owns the included Arc source. Use an existing component before adding a custom interface piece. Import the component and use its supported props. Shared styling changes belong in the component or theme.

## Visual gallery

Open `/components` from the landing page to browse every visual Arc component without signing in. The sidebar groups the library by purpose and filters previews by name or description. Component anchors support direct links and browser history. On a phone the same navigation opens in an Arc drawer.

Keep the selected navigation item while its preview remains visible, including when two previews share a grid row. When it leaves the content viewport, scroll tracking selects a visible preview. Observer callbacks report changes rather than the full visible set, so determine visibility from all current previews before changing the highlight.

Desktop navigation carries one shared selection surface between current rows. It never follows hover or changes `aria-current` on an animation timer. A pointer selection briefly fades the destination content after positioning it. Initial links, history and keyboard selection keep immediate positioning without that fade. The phone drawer keeps its own stationary selection surface. See [navigation continuity](design-spec.md#navigation-continuity) for motion and reduced motion rules.

[The gallery registry](../src/catalog/catalog.ts) combines controls, display components, surfaces and foundations. Each entry renders the actual Arc source with isolated example state. Examples do not change dashboard records or call a backend. Colours, typography, dividers, surfaces and gradients demonstrate existing theme foundations rather than a separate visual system.

Each preview has a collapsed Usage and code reference with supported states, keyboard and responsive guidance, key props, source ownership and a complete example. The [reference guide](component-reference.md) explains its maintained data, type checking and generated Markdown and JSON. Opening a reference preserves the preview's state.

Gallery category and search live in `category` and `q` query parameters. Search replaces the current history entry while explicit category changes add one. Existing component fragments keep working. Navigation preserves unrelated query parameters and never writes a preview draft into the address.

The category tabs and reference link share a responsive toolbar below the introduction. Preview columns depend on available content width rather than the browser width alone. Foundation swatches keep their actual token names readable. Usage and code aligns with the example edge and opens with a brief opacity change that respects reduced motion.

When adding a visual component, add its live preview to the appropriate gallery module with its directory name as the entry id. [Gallery checks](../tests/catalog.spec.ts) compare the rendered inventory with visual component directories. Helpers in `arc/lib` are implementation support rather than standalone visual entries. Skeleton shapes are shown with the Skeleton component.

## Patterns used by the app

| Pattern | Existing example |
| --- | --- |
| Account fields and password visibility | `src/auth/AuthPage.tsx` |
| Section title and action | `src/dashboard/sections/projects.tsx` |
| Search, filtering and sortable rows | `src/dashboard/sections/projects.tsx` |
| Mutation dialog and confirmation | `src/dashboard/sections/projects.tsx` |
| Per resource recovery | `src/dashboard/sections/states.tsx` |
| Profile form and save feedback | `src/dashboard/sections/settings.tsx` |
| Charts and accessible values | `src/dashboard/sections/analytics.tsx` |
| Shaped loading regions | `src/dashboard/sections/skeletons.tsx` |
| Phone navigation and drawer | `src/dashboard/PhoneTabs.tsx` |
| Notifications and command navigation | `src/dashboard/shell-extras.tsx` |
| Task status and setup milestones | `src/components/arc/task-rows/task-rows.tsx`, `src/dashboard/sections/Checklist.tsx` |

## Task rows

`TaskRows` takes a labelled list of rows with stable `id`, `label` and `status` values. Status is `pending`, `running`, `completed` or `failed`. Optional `meta`, `details` and `action` slots keep the summary small. Supply an existing Arc Button for an action. Details use a keyboard accessible disclosure while actions stay directly available beside the summary.

The caller owns task state and operations. The component never advances a task on a timer or retries an operation. Overview uses the existing Get started milestones and confirmed completion flags. Its setup actions and dismissal keep their existing behaviour.

Rows inherit Shoot's theme, type and motion tokens. Labels wrap and compact rows reorganise within their available container width. Closed details are removed from keyboard and accessibility navigation. Keep status words visible so colour is never the only signal.

## AI Native

`PromptComposer`, `Conversation` and `ToolActivity` are controlled interface components. They use the same Arc controls, type and theme as the rest of Shoot. Their [API and examples](ai-components.md) explain draft ownership, message states and progress callbacks.

The gallery's AI Native tab groups all three components. It shows local sample interactions for sending, stopping, attachments, streaming and retry. Those examples never contact a model, upload a file or execute a tool. A consuming application owns requests, cancellation, persistence and confirmed results.

## Optional inventory

Card, checkbox, multi select, number field, pagination, password strength, progress, scroll area and textarea components are included for extension. They are not all used by the default dashboard. Keeping their source does not mean the production app imports them.

Remove an optional component only after checking imports and its supporting styles. Do not claim bundle savings from source deletion without measuring the build.

## Placement and states

Use the spacing and type roles in `docs/design-spec.md`. Show keyboard focus on every route. Keep compact controls visually consistent with adequate space around their hit areas. Each real operation needs pending feedback, a confirmed result and a useful failure path.

Tables adapt to their own available width. Long text can wrap naturally while numeric values stay intact. Horizontal scrolling inside an intentional control is separate from accidental page overflow.

## Feedback and overlays

Use the [feedback guide](feedback-and-overlays.md) to choose a toast type, write a short message and handle recovery. The gallery includes all five toast types plus manual loading, failure and retry examples. They operate only on local preview state.

Keep form failures inside the open dialog so they remain visible and reachable. Toasts describe confirmed results outside that task. Dialog titles and close controls stay visible while their body scrolls. Menus and popovers constrain their content to the available viewport and preserve keyboard access inside dialogs.
