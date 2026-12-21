# Shoot design spec

This is the rulebook for extending Shoot so new screens feel like the ones that ship. Read the relevant sections before changing an interface. Source establishes current behaviour while this guide states design requirements. Report disagreements and resolve them against the requested outcome. Do not loosen a requirement to match a regression. The CSS that loads is `src/theme/arc-scope.css` (tokens) and `src/theme/dashboard.css` (the dashboard).

The [craft research](craft-research.md) explains the perception, typography and motion principles behind these choices. The [craft audit](craft-audit.md) records implemented corrections and the limits of local verification.

## Look for a component first

1. Use an Arc component from `src/components/arc` before writing a piece of interface. Buttons, inputs, selects, tabs, dialogs, tables, charts, toasts, menus, skeletons and empty states are all there.
2. Import the component. Do not copy its markup into a page, and do not restyle it into something else. If it is missing a feature, extend the component.
3. Write a custom piece only when Arc has nothing for the job, and keep it small.
4. One icon family on a surface: `lucide-react`, stroke 1.5, 16px in the dashboard.

## Colour, as roles

Never write a colour in a component. Use a token from `src/theme/arc-scope.css`. To rebrand, edit that file.

Follow [the palette contract](palette.md) for verified role pairings, state coverage and rebranding checks.

| Role | Token |
| --- | --- |
| Page | `--background` |
| Raised surface, quiet fill | `--surface`, `--surface-muted` |
| Text | `--foreground`, `--text-secondary`, `--text-muted` |
| Hairlines | `--border`, `--border-subtle`, `--border-strong` |
| Hue preview | `--accent`, `--accent-swatch-*` |
| Accent text and tint | `--accent-text`, `--accent-subtle` |
| Filled accent and label | `--accent-solid`, `--accent-on-solid` |
| Focus and essential boundaries | `--focus-color`, `--control-border`, `--control-border-on` |
| Selected controls | `--control-on`, `--control-glyph`, `--control-thumb-on` |
| Status | `--success`, `--warning`, `--danger` |
| Chart series | `--chart-primary`, `--chart-other`, `--series-1` to `--series-4` |

- Greys come from one cool ink family, set at the end of `arc-scope.css`. Dark: ground `#111113`, panel `#17191b`, raised `#1e2023`, fill `#212225`, hairline `#25282c`, text `#f4f5f7`, secondary `#b8bdc5`, muted `#8b919a`. Light: ground `#fafafb`, panel `#ffffff`, fill `#f1f2f4`, hairline `#e4e6ea`, text `#101113`, muted `#636972`. Navigation and page sit on the ground, content sits on the panel. Never introduce a grey that is not one of these.
- The default accent for V3 is green with a teal tint. The original Shoot style uses neutral. `data-accent` on `<html>` swaps it for violet, blue, green, amber, orange, coral or rose, in light and dark.
- Colour is never the only signal. Pair it with a word, an icon or position.
- Dark mode is a full theme, not an inversion. Both are defined in `arc-scope.css`.
- Depth comes from hairlines and `--ad-ring`, not from heavy shadows. Menus, popovers and dialogs sit on `--ad-overlay` and carry no border.

## Type

V3 pairs Geist Sans with Geist Mono or IBM Plex Sans with IBM Plex Mono. The sans face covers the interface and the mono face covers code and paths. The preset in `src/theme/studio-preset.json` sets the initial accent and pairing. Visitors can change either without changing appearance. V3 follows system appearance until the user chooses a theme. The legacy styles below remain in the maintainer test fixtures.

The original visual styles are shared across the landing, accounts, gallery and dashboard in legacy tests. Reference uses the supplied xVf variable font and Geist Mono for code. Shoot uses Schibsted Grotesk Variable and the original system code font. Both use the existing type scale below. The landing and Appearance settings share a style switch. Reference is the initial choice while a saved choice takes precedence.

| Use | Size and line | Weight |
| --- | --- | --- |
| Page title (`h1`) | 20 / 28 | 600 |
| Section heading (`h2`) | 13 / 20 | 600 |
| Body, controls, table cells | 13 / 20 | 400 |
| Labels, buttons | 13 / 20 | 500 |
| Meta, helper text | 12 / 16 | 400, `--text-muted` |
| Key figure | 22 / 28 | 600 |

- Regular for reading, medium for controls, semibold only for titles and figures.
- Sentence case everywhere. Figures use tabular numerals.
- Landing and sign-in pages use a larger scale in their own stylesheets. The dashboard scale stays small and quiet.
- Shared compact roles apply to the dashboard, its portalled content and the public gallery. At the default root size `--line-body` is 20px and `--line-meta` is 16px. Shared `--text-*` and `--line-*` roles use relative units so control text follows enlarged text settings. Do not create a separate gallery scale or let a field label inherit a different size from its input.
- Account input text uses 16px / 24px. Its heading and supporting sentence form an explicit group with an 8px gap. Keep the 400px form frame and allow vertical scrolling when content grows.

## Space and the grid

- One 4px scale: `--ad-1` 4, `--ad-2` 8, `--ad-3` 12, `--ad-4` 16, `--ad-5` 24, `--ad-6` 32, `--ad-7` 56. Do not invent a gap that is not on it.
- The working frame is 1040px and centred. Settings forms use a narrower width within the section and share its left edge. The account page has its own centred form layout.
- The grid has 2 columns on phones, 6 from 480px and 12 from 1024px. Place groups with `arcdash-grid` and `ad-c-12`, `ad-c-8`, `ad-c-7`, `ad-c-5`, `ad-c-4`, `ad-c-3`. For a half-width panel that stacks on a phone, use `.half` from `sections.module.css`.
- Rows sit on the page and are not cards. A row is at least 44px tall with a 1px `--border` between rows.
- Key figures are two columns on a phone and four from 1024px, with a hairline between them.
- Breakpoints: 480, 760 (phone shell) and 1024.

### Grouping and readable space

1. Related items sit closer together than separate tasks. A preference heading and control use an 8px gap. Ordinary form fields use 16px. Preference groups use 24px and section groups use 32px.
2. Remove an inherited heading margin when a parent gap already defines that relationship. Do not accidentally add the two values together.
3. Explanatory prose generally stays within 65ch. A short label, a data table and marketing display text have different measure needs.
4. On coarse pointers give small adjacent navigation and action targets more room. A compact icon can stay 16px inside a 44px target. Desktop density should not change just because touch targets need more room.
5. Responsive layout must preserve task state. Keep the main content mounted when switching between the desktop and phone shell so a draft or pending operation survives a resize.

Dashboard content starts 32px below the top bar on desktop, 24px on tablet and 16px in the phone shell. Leave another 24px between the final content and the phone tab clearance. Section title rows share a 40px minimum height, including Settings. A panel's own top padding must not add a second gap to the section grid or tab panel.

Overview summary rows use a 56px minimum height with 8px vertical padding and 4px between the primary and supporting lines. Key figures use 8px between their text roles. Loading shapes share these layout classes so the content arrives in place.

The component gallery separates the introduction, category toolbar and examples into clear groups. Preview columns respond to the main pane's available width. Colour tokens keep enough room for readable names; a wide foundation should not leave an isolated half row beside it. Example titles, previews and reference disclosures share one left edge.

## Shape

- Radii: control `0.875rem`, panel `1.5rem`, surface `2rem`, pill `9999px`. Use the tokens.
- Control heights: small 32px, medium 40px, large 48px. Use Arc's `size` prop.
- Resting actions can use a quiet fill. Essential field boundaries use `--control-border`. Hover deepens the fill. Focus uses one neutral 1px stroke from the shared focus tokens. Fields place it on the existing edge with a negative 1px offset. Other controls use a 1px separation. Do not add an accent halo, a second ring or a shadow to focus.
- Invalid fields keep their error border. Their focused edge uses `--focus-error-color` so focus remains distinguishable without an extra ring. Increased contrast and forced colours keep the stronger system focus treatment.
- Top bar icon buttons carry no ring, only a fill on hover.

## Motion

Motion explains a change. It is never decoration.

| Token | Value | Use |
| --- | --- | --- |
| `--duration-instant` | 120ms | Press feedback |
| `--duration-fast` | 160ms | Colour, hover, fill |
| `--duration-standard` | 240ms | Enter, exit, a row opening |
| `--duration-considered` | 480ms | A first reveal |
| `--duration-spring` | 580ms | A spring settle |

- Easing tokens: `--ease-enter`, `--ease-standard`, `--ease-exit`, `--ease-in-out`, `--ease-spring`. Never `transition: all`. Name the properties.
- Prefer `transform`, `opacity`, `color`, `background-color`, `border-color`, `box-shadow` and `grid-template-rows` for a disclosure. Do not add page specific width or height animations to controls. The existing Arc Button deliberately morphs its label slot when the label changes. Reuse that component behaviour and preserve its reduced motion handling.
- Respect `prefers-reduced-motion`. Colour may still change. Movement stops.
- Frequent selection, copy and command feedback uses brief local motion, generally 160ms to 260ms. Update the state immediately. Do not wait for an exit animation, delay menu rows or impose a minimum loading duration.
- Preserve useful chart and layout springs independently. Shortening every shared spring to make one small control faster changes unrelated behavior.

Gallery reference disclosures use the fast timing for their chevron, hover feedback and a small opacity change on opening. Content and keyboard actions are available immediately. Do not animate the native disclosure height or delay code interaction. Reduced motion removes the fade and chevron movement, including when the preference changes during the transition.

### Navigation continuity

The page frame stays steady while the current row highlight moves. This follows [Arc's motion principles](https://uiarc.dev/docs/motion) within Shoot's existing visual design.

1. Dashboard and desktop gallery sidebars share a highlight within each navigation instance. Use the existing responsive spring with no entry travel. Its surface and radius match the current row. Hover changes only the hovered row's colour, never the selected destination.
2. Selected state, URLs and keyboard focus update immediately. Do not capture the whole dashboard in a View Transition or wait for an animation before accepting another action. Section content uses its existing 160ms fade without a second stagger on figures.
3. A changed gallery destination selected with a pointer gets a cancellable 160ms opacity transition from 0.65 to 1. Anchor positioning remains immediate so browsing does not sweep through distant previews. Initial links, history, scroll tracking, keyboard selection and repeated selection do not replay the fade.
4. Measure shared highlights within their real scrolling ancestor using `layoutScroll`. Keep each navigation's layout identity isolated. The phone gallery retains a stationary current row inside its moving drawer.
5. Reduced motion shows the destination immediately. A preference change during navigation cancels the running highlight and content fade. Content stays fully opaque and the current row remains selected.

### Modals and pop-ups

A modal or pop-up must answer the press at once and still read as movement, never as a flash. Timings, measured on the real components:

| Surface | In | Out | How |
| --- | --- | --- | --- |
| Dialog | opacity 90ms, movement 220ms | 120ms | Grows out of the control that was pressed, from 94% scale and 4px low |
| Dialog backdrop | 120ms | 100ms | Dims only. No backdrop blur |
| Menu, select, popover | 150-170ms | 80-130ms | Grows from the trigger edge, opacity leads |
| Notification panel | 160ms | 100ms | Rows arrive with the panel, never one after another |

The rules behind the numbers:

1. **Opacity leads.** It reaches full in about 90ms while the movement runs on underneath, so the content is readable on the first frames.
2. **Start fast.** Use `--ease-enter`, which has a high initial velocity. A spring that settles over 500ms feels slow even when it is visible early.
3. **Grow from the press.** A dialog sets its transform origin to where the last pointer press landed, measured before the first frame. With no press (a keyboard shortcut) it grows from the centre.
4. **Never animate a blur.** Fading a backdrop blur re-blurs the whole page each frame, which shows as a blink. Dim with colour instead.
5. **Leave faster than you arrive,** and quieter: a shorter fade with a smaller scale, so the next action is never held up.
6. **No stagger on open.** Rows that arrive one by one add the wait they are meant to hide. A dialog inside another animated surface does not animate again.
7. **Retarget, do not restart.** Closing mid-entrance leaves from wherever the panel is.

## Speed

- Split by route. Dashboard section loaders are registered in `section-registry.tsx`. The other sections are prefetched after the first screen loads. Prefetch failures stay recoverable when the person visits the section.
- Account forms and the component gallery load through their own recoverable route boundaries. Gallery search keeps input immediate while filtering proceeds without an arbitrary debounce delay. Stable previews should not render again merely because the navigation highlight changes.
- A failed read is not an empty list. Show Arc `Alert` with a recovery action such as Try again.
- Loading states follow the Skeletons rules below.

## Skeletons

A skeleton is a drawing of the content that is about to appear, in the same place and at the same size. When the data arrives the content takes the skeleton's place and nothing on the page moves.

1. **Same boxes.** A skeleton is built from the same layout classes as its content (`arcdash-grid`, `ad-c-12`, `styles.card`, `styles.stats`, and so on). Every block takes the measured size of what it stands for: a line of text takes the line's `line-height`, a chart takes the chart's height, a table row takes the row's height. Never invent a placeholder height.
2. **One skeleton per section, in one place.** It lives in `src/dashboard/sections/skeletons.tsx`. The dashboard shows it while the section's code loads, and the section shows the same one while its data loads. The person sees one skeleton, never two in a row, and never a generic block followed by a different layout.
3. **Show it for the whole section.** Render the skeleton for the entire section, title and controls included, until the data is ready. Do not mix real content and skeleton blocks inside one region.
4. **Content replaces it in place.** The loaded section fades in over 160ms (`arcdash__reveal`). It does not slide, resize or reorder. Reduced motion shows it with no fade.
5. **Only the first load.** A skeleton appears for the first load of a section. Saving, deleting and reloading keep the current content on screen, and show a busy state on the control that was used.
6. **Say what is loading, once.** Wrap the skeleton in `SkeletonRegion` with a label such as "Loading projects". It sets `role="status"` and `aria-busy`. The blocks are `aria-hidden`, so a screen reader hears one message and not every bar.
7. **Real data decides the count.** When the number of rows is unknown, draw the number the demo data shows (10 project rows, 5 team rows). Tables and their skeletons adapt to their own available container width. At narrow widths their rows stack using the same measured layout. Long content can change row height, so keep the representative data and skeleton checks aligned.
8. **Mark both sides.** Put `data-skel="name"` on the same regions in the skeleton and in the content (`title`, `stats`, `chart`, `table`, `form`). `npm run check:skeletons` loads every section at 1280, 768, 390 and 320 pixels, measures the marked boxes in both states and fails if any position or size differs by more than 2px.

Building blocks, from `src/components/arc/skeleton/skeleton-shapes.tsx`:

| Component | Use |
| --- | --- |
| `SkeletonRegion` | The labelled wrapper. Put the section's grid class on it. |
| `SkeletonText` | One line of text. Give it the line's `line-height`. A shorter bar is drawn inside, so the box matches the real line. |
| `SkeletonBlock` | A solid box: a chart, an input, a button, a circle. Give it the exact width and height. |

Arc's plain `Skeleton` (a few grey lines) is only for a small region whose shape is not known. Do not use it for a section or a page.

When you add or change a section, update its skeleton in the same change and run `npm run check:skeletons`.

## The dashboard

- Desktop is a `ResizablePanels` pair. The nav defaults to 17%, minimum 208px, maximum 340px, and can collapse. The content panel takes the rest.
- The nav is a column: brand, one primary action, then the list. Groups open by height with a turning chevron. The current item takes `--surface-muted` and a heavier weight.
- The top bar is 56px, with notifications and the user menu at the end. The bar has no border.
- A phone gets its own shell below 760px: a bottom tab bar for the three main sections and a drawer for everything else. Do not squeeze the sidebar into a strip.
- The responsive shells share one mounted content tree. On phones hide the navigation pane and its resize separator, leaving the main pane at full width. Returning to desktop preserves the split and collapsed state.
- Sections load from `?section=` and `?view=`. The address is the product. Do not invent a second set of routes inside the dashboard.
- Overlays: menus, popovers and dialogs lose their border and take `--ad-overlay`. A dialog holds one task and ends with a primary action on the right.
- Press Cmd+K or Ctrl+K for the command palette. It reads section destinations from `section-registry.tsx`.

## Empty, loading and failed

- Empty: `EmptyState` names the situation and the one next step. "No projects yet." is a complete line when it is true.
- Loading: the section's shaped skeleton, then the content in the same place (see Skeletons). Buttons that save show Arc's `loading` state.
- Failed: say what could not be done in plain words and offer the way back. Do not show a raw error code.

## States

Every section handles four states, and none is left to the browser default.

- **Loading:** the shaped skeleton (see Skeletons).
- **Empty:** an `EmptyState` that names the situation and offers the next step, such as "Add sample member" on an empty sample team.
- **Failed:** `LoadError` from `sections/states.tsx`. It says what could not be loaded, shows the reason, and offers Try again. A failed read is never drawn as an empty list. In the demo, Settings, Appearance, Demo data has "Simulate a failed load" so every section's error state can be seen.
- **Done:** the content, fading in over the skeleton.

The first run checklist on Overview (`checklist.ts`) tracks successful backend reads, project creation and adding a sample teammate. It can be dismissed. Its height matches its skeleton.

## Accessibility

- Shared keyboard focus is defined in `arc-scope.css` and works before a dashboard visit. Dashboard controls use the same quiet neutral focus tokens. A composed field owns one visible edge on its outer shell.
- The dashboard opens with a skip link to the content.
- `npm run check:contrast` checks supported text pairs at 4.5:1 and essential control, focus and chart cues at 3:1 across both themes and all eight accents. Read [the coverage limits](palette.md#what-the-checks-establish) before extending a pairing.
- A dialog traps focus and returns it to the control that opened it. Escape closes it.
- A loading region is one `role="status"` with a label. Blocks inside are `aria-hidden`.
- Colour is never the only signal. Status badges carry a word.

## Voice

- Sentence case. No exclamation marks.
- Buttons name the operation: "Create project", not "Submit".
- Errors say what the person can do about it: "Use a password of at least 6 characters."
- Short sentences. One idea per line.

## Starter placement contract

The landing uses a 1080px content frame. Dashboard sections use a 1040px maximum frame. Account forms use a 400px maximum width. Settings forms use a 440px maximum width and share the section's left edge.

Keep the reading order clear: title and primary action, relevant controls, main content then supporting information. Related items share spacing roles. Allow titles and actions to wrap into deliberate rows when necessary.

Tables adapt to their own container width, including beside the tablet sidebar. Values remain readable and numeric cells stay intact. Intentional scrolling controls keep keyboard navigation and visible affordances. Every page must fit a 320px viewport.

The scoped token file is maintained directly and is the loaded authority. The optional Arc foundation reference is not loaded. Shared focus styling lives in the scoped theme so it works on the first route. Accent swatches use the same token definitions as the interface.

## Starter extension contract

Register section metadata, loaders, skeletons and phone placement in `src/dashboard/section-registry.tsx`. The shell and command palette derive their destinations from it. The skeleton checker discovers the same registry. Keep shaped skeleton components explicit.

Use the section navigation function for both section and view changes. The URL is authoritative for tabs and navigation. Browser history follows meaningful moves. Remove contextual example actions when removing their destinations.

Account recovery uses `/forgot-password` and `/reset-password`. A normal authenticated session alone does not establish password recovery intent. Sample directory changes never promise an email invitation or account access.

Local verification covers configuration fixtures and isolated demo behaviour. Hosted email delivery, migration execution, account isolation and deployed routes require the separate backend verification guide.
