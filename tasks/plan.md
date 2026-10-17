# Shoot product craft plan

16 October 2026. Requested outcome: a polished, minimal dashboard starter that a developer or coding agent can understand, reuse and extend with confidence. This plan covers local implementation and verification. Publication and hosted account checks remain separate.

## Direction and reference lock

The primary visual authority is the current Shoot interface. Preserve its neutral light and dark themes, Schibsted Grotesk, compact 13px / 20px interface type, 12px / 16px supporting type, 4px spacing scale, 1040px working frame and quiet controls. Preserve the recently corrected single 1px focus edge. Stronger system focus remains available in forced colours and increased contrast.

Borrow specific principles from research rather than another product's visual identity. Keep navigation quieter than the working content. Group actions with the content they affect. Give repeated operations predictable positions. Reveal implementation detail when requested. Keep feedback immediate and let motion explain a change without making text hard to read.

Reject decorative gradients in working surfaces, gratuitous blur, delayed menu rows, large focus halos, competing icon families, dashboard cards added merely for decoration, arbitrary page transitions and unverified promises about real accounts or payments. No new font, component framework, hosted service or dependency is needed for this pass.

## What makes an interface feel well made

| Area | Practical rule | Shoot acceptance criterion |
| --- | --- | --- |
| Hierarchy | The task receives more attention than navigation or supporting metadata. | One clear page title and a predictable primary action. Metadata uses the existing secondary roles. |
| Space | Small gaps join related elements. Larger gaps separate tasks. | Use the established 8px, 16px, 24px and 32px relationships. Check actual optical alignment rather than applying equal padding everywhere. |
| Type | A few consistent roles make dense information easy to scan. | Keep one family, existing sizes, tabular figures and readable wrapping. No new decorative type treatment. |
| Controls | Familiar behaviour matters as much as shape. | Labels, help, errors, keyboard access, disabled states and pointer targets work in the real component. |
| Focus | Focus identifies the active control without becoming an extra surface. | One neutral 1px edge in normal themes, with no accent halo or added shadow. |
| Motion | Feedback begins immediately and remains interruptible. | Frequent count and sorting feedback is short, legible and free of blur. Navigation and overlays retain their current continuity. |
| Layout | A stable frame preserves orientation and input. | No page overflow at 320px. Tablet layouts respond to their available container. Resizing does not discard a draft. |
| Reliability | A control shows the operation actually taking place. | Pending writes protect submitted values, prevent duplicate requests and recover after failure. |
| Reuse | A component is usable when its contract is easy to find. | Every visual entry has a valid example, canonical source location and copyable context. |
| Honesty | Sample behaviour and connected capabilities are distinguishable. | Copy and examples never promise email delivery, account access, payments or a hosted result they do not provide. |

## Research and decision ledger

| Source inspected | Finding | Bounded application |
| --- | --- | --- |
| [Linear, A calmer interface for a product in motion](https://linear.app/now/behind-the-latest-design-refresh), 12 March 2026 | Consistent control placement, subdued supporting navigation and softer structural boundaries reduce distraction. | Preserve Shoot's current visual system. Review repeated positions and avoid introducing new competing chrome. |
| [Atlassian spacing](https://atlassian.design/foundations/spacing/) | Spacing communicates semantic relationships and optical adjustments still matter within a scale. | Keep existing spacing roles. Check labels, filters, actions and stacked layouts as groups. The exact Shoot pixel values are product choices. |
| [Nielsen Norman Group, Proximity Principle](https://www.nngroup.com/articles/gestalt-proximity/) | Responsive rearrangement can break grouping even when individual elements still fit. | Review mobile reading order and keep an action beside the content it changes. |
| [Apple Human Interface Guidelines, Motion](https://developer.apple.com/design/human-interface-guidelines/motion?changes=l_9_3) | Purposeful feedback supports understanding. Excessive motion competes with the task. | Remove blur and travel from frequent table count feedback. Preserve meaningful row reordering and current overlay behaviour. |
| [Carbon data table guidelines](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines) | Tables combine relevant controls, clear labels, consistent sizing and optional features based on the task. | Preserve the existing search, filtering, sorting and responsive row structure. Do not attach unrelated features merely to increase the component count. |
| [Radix Select documentation](https://www.radix-ui.com/primitives/docs/components/select) | Live examples, source, public API and keyboard behaviour make a component easier to adopt. | Add progressive usage disclosure and actual typed examples to Shoot's existing gallery. |

These are design references, not measured improvements for Shoot. Refero's connected library returned an inactive subscription error. The plan uses the primary sources above, the existing [craft research](../docs/craft-research.md) and current source. It does not claim access to unavailable references or a universal formula for taste.

## Current findings

1. Shoot already has the essential foundations, responsive shell, tables, charts, forms, menus, overlays, notifications, task rows and failure states. Preserve working behaviour instead of replacing the system.
2. The visual gallery does not currently show how to import and use an entry. A visitor has to search source after choosing a component.
3. The five foundation entries do not expose the icons actually used by the kit or a complete direct dependency reference.
4. The table footer animates count text with travel and blur. Its clear action and sorting icon also use blur. These are frequent operations where legibility should lead.
5. Project and sample member forms leave editable controls available while a request is pending. A request can finish after dismissal and affect a replacement draft. This needs an explicit operation boundary.
6. Existing project rules, source maps and LLM instructions are useful. Extend their concrete component paths and recipes rather than adding a competing agent system.
7. Button suppresses activation while loading but still invokes its click handler when explicitly marked `aria-disabled`. The shared component must make that accessible state agree with actual pointer, keyboard and form behaviour.

## Implementation order

### 1. Complete the component handoff

Add one quiet Usage disclosure below each live preview. Keep the preview mounted so opening code never resets example state. Load example text on request. Show the existing CodeBlock, source location and a Copy LLM context action. Loading failure has a retry and never hides the live example.

Examples live as small, self contained TSX modules under `src/catalog/recipes`. The normal TypeScript build checks their real imports and props. Vite imports them as raw text only when requested by the gallery. There is one recipe per gallery id. A coverage check detects missing, extra or stale entries. Each recipe is an independently verifiable work item. Keep each recipe change to its own file and inspect the matching real component API first.

The copied context includes the example, canonical source path and links to repository rules and design guidance. It contains no session data or configuration values. It helps an LLM with repository access; it does not claim to enforce arbitrary model behaviour.

Acceptance: every current entry can disclose and copy a valid example. Keyboard focus, deep links, browser history, mobile navigation and example state keep working. Long source scrolls within its region without widening the page.

### 2. Make the included foundations discoverable

Add Icons and Libraries entries using the existing foundation presentation. Derive used Lucide icon names from current named imports, preserving aliases and excluding the generated inventory and recipe text. Generate explicit imports for those glyphs so the gallery does not pull in the entire icon library.

Generate direct library metadata from package declarations and installed package metadata. Identify runtime and development roles and link the package or authoritative project. Treat a missing licence value as unknown instead of inventing one. Do not list transitive packages as though they were direct product choices.

Provide an explicit update command and a check for metadata drift. Keep the source and gallery inventories canonical. Update the strict foundation expectation rather than loosening component coverage tests.

Acceptance: every used icon appears once. Every direct declared package appears with its actual role and version. No new backend or external image request is required to view the page.

### 3. Quiet the frequent data feedback

Change table count and clear feedback to a short local opacity change without blur or vertical text travel. Remove blur from the sort glyph. Keep readable state, direction, selection, responsive rows and useful row position continuity. Preserve global springs and the Button's existing label behaviour.

Acceptance: sorting and selection update immediately, rapid presses leave the correct result and reduced motion has no travel or blur. Focus never moves because a feedback label changes.

### 4. Protect pending operations

Make project and sample member operation boundaries explicit. Freeze submitted controls during a pending write. Prevent duplicate requests. A response must never dismiss or overwrite a different draft. Keep failure feedback and retry inside the relevant operation.

Preserve ordinary dismissal. Associate completion with the operation and draft that initiated it, so an older response cannot close, reset or attach an error to a later draft. Protect submitted fields while their operation remains open. Do not trap someone in a modal while a slow request runs. Review the exact operation identity contract before implementation.

Acceptance: held success and failure fixtures prove the pending state, duplicate protection, focus, recovery and draft preservation. Member examples continue to state that no email or access is granted.

The shared Button must also respect explicit `aria-disabled` activation while remaining focusable. Check both boolean and string values, pointer presses, Enter, Space and submit behaviour. Preserve native disabled and loading behaviour.

### 5. Review the complete result

An agent implements each assigned slice. A separate agent reviews the resulting implementation and source against this plan. The root integrates the work and makes the final corrections. Preserve preexisting dirty changes. No worker may revert another worker's edits or expand into unrelated formatting.

Review the landing, account forms, gallery, five dashboard sections and Settings views. Use current source and rendered evidence. Record a no change decision where an existing pattern already meets the requirement. Do not keep adding effects to make the audit look substantial.

## Verification and completion

1. Run focused regressions while implementing each behaviour. Use held local promises for pending operations and actual clipboard values for copy behaviour. Never send email or touch a hosted database.
2. Run the required `npm run check` with Node 24. It covers documentation, source boundaries, unit and browser tests, build, preview, supported contrast roles and shaped loading layouts.
3. Review 320, 390, 768, 1024 and 1440 CSS pixel layouts in both themes. Check long names, copied source, focus, scroll containment and touch sized actions.
4. Check normal and reduced motion, rapid repeated actions, keyboard navigation, browser history, pending success and recovery. Retain the existing focus and navigation regressions.
5. Compare rendered geometry and visual grouping against the reference lock. Correct confirmed defects in one integrated batch and confirm the changed paths again.
6. Refresh landing dashboard captures if the dashboard appearance has changed. Keep their existing sample data and frame contract.
7. Record actual results and limitations. Local Chromium emulation does not prove physical devices, complete accessibility conformance, field latency or hosted account behaviour. Keep existing live checks in the backend guide.
8. Leave the finished version running on localhost. Changes remain local until separately published.

Task progress is recorded in [todo.md](todo.md).
