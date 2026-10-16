# Shoot design spec

This is the rulebook for extending Shoot so new screens feel like the ones that ship. Give the whole file to an agent that is adding to the dashboard. If a line here and a source file disagree, the source file wins. The CSS that loads is `src/theme/arc-scope.css` (tokens) and `src/theme/dashboard.css` (the dashboard).

## Look for a component first

1. Use an Arc component from `src/components/arc` before writing a piece of interface. Buttons, inputs, selects, tabs, dialogs, tables, charts, toasts, menus, skeletons and empty states are all there.
2. Import the component. Do not copy its markup into a page, and do not restyle it into something else. If it is missing a feature, extend the component.
3. Write a custom piece only when Arc has nothing for the job, and keep it small.
4. One icon family on a surface: `lucide-react`, stroke 1.5, 16px in the dashboard.

## Colour, as roles

Never write a colour in a component. Use a token from `src/theme/arc-scope.css`. To rebrand, edit that file.

| Role | Token |
| --- | --- |
| Page | `--background` |
| Raised surface, quiet fill | `--surface`, `--surface-muted` |
| Text | `--foreground`, `--text-secondary`, `--text-muted` |
| Hairlines | `--border`, `--border-subtle`, `--border-strong` |
| Brand and selection | `--accent`, `--accent-strong`, `--accent-subtle`, `--accent-foreground` |
| Selected controls | `--control-on`, `--control-glyph` |
| Status | `--success`, `--warning`, `--danger` |
| Chart series | `--series-1` to `--series-4` |

- Greys come from one cool ink family, set at the end of `arc-scope.css`. Dark: ground `#111113`, panel `#17191b`, raised `#1e2023`, fill `#212225`, hairline `#25282c`, text `#f4f5f7`, secondary `#b8bdc5`, muted `#8b919a`. Light: ground `#fafafb`, panel `#ffffff`, fill `#f1f2f4`, hairline `#e4e6ea`, text `#101113`, muted `#636972`. Navigation and page sit on the ground, content sits on the panel. Never introduce a grey that is not one of these.
- The default accent is neutral. `data-accent` on `<html>` swaps it for violet, blue, green, amber, orange, coral or rose, in light and dark.
- Colour is never the only signal. Pair it with a word, an icon or position.
- Dark mode is a full theme, not an inversion. Both are defined in `arc-scope.css`.
- Depth comes from hairlines and `--ad-ring`, not from heavy shadows. Menus, popovers and dialogs sit on `--ad-overlay` and carry no border.

## Type

One face: Schibsted Grotesk Variable, loaded in `src/main.tsx`.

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

## Space and the grid

- One 4px scale: `--ad-1` 4, `--ad-2` 8, `--ad-3` 12, `--ad-4` 16, `--ad-5` 24, `--ad-6` 32, `--ad-7` 56. Do not invent a gap that is not on it.
- The working frame is 1040px and centred. Forms and directories set a narrower width on their own root and stay centred.
- The grid has 2 columns on phones, 6 from 480px and 12 from 1024px. Place groups with `ad-grid` and `ad-c-12`, `ad-c-8`, `ad-c-7`, `ad-c-5`, `ad-c-4`, `ad-c-3`. For a half-width panel that stacks on a phone, use `.half` from `sections.module.css`.
- Rows sit on the page and are not cards. A row is at least 44px tall with a 1px `--border` between rows.
- Key figures are two columns on a phone and four from 1024px, with a hairline between them.
- Breakpoints: 480, 760 (phone shell) and 1024.

## Shape

- Radii: control `0.875rem`, panel `1.5rem`, surface `2rem`, pill `9999px`. Use the tokens.
- Control heights: small 32px, medium 40px, large 48px. Use Arc's `size` prop.
- Resting controls take a quiet fill (`--surface-muted`) and a transparent border. Hover deepens the fill. Keyboard focus and open states draw a 2px `--accent` ring on the control.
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
- Animate `transform`, `opacity`, `color`, `background-color`, `border-color`, `box-shadow` and `grid-template-rows` for a disclosure. Do not animate width or height of controls.
- Respect `prefers-reduced-motion`. Colour may still change. Movement stops.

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

- Split by route. Each dashboard section is lazy-loaded from `Dashboard.tsx`, and the other sections' code is fetched in the background once the first screen is up, so moving between sections does not wait.
- A failed read is not an empty list. Show Arc `Alert` with a recovery action such as Try again.
- Loading states follow the Skeletons rules below.

## Skeletons

A skeleton is a drawing of the content that is about to appear, in the same place and at the same size. When the data arrives the content takes the skeleton's place and nothing on the page moves.

1. **Same boxes.** A skeleton is built from the same layout classes as its content (`ad-grid`, `ad-c-12`, `styles.card`, `styles.stats`, and so on). Every block takes the measured size of what it stands for: a line of text takes the line's `line-height`, a chart takes the chart's height, a table row takes the row's height. Never invent a placeholder height.
2. **One skeleton per section, in one place.** It lives in `src/dashboard/sections/skeletons.tsx`. The dashboard shows it while the section's code loads, and the section shows the same one while its data loads. The person sees one skeleton, never two in a row, and never a generic block followed by a different layout.
3. **Show it for the whole section.** Render the skeleton for the entire section, title and controls included, until the data is ready. Do not mix real content and skeleton blocks inside one region.
4. **Content replaces it in place.** The loaded section fades in over 160ms (`arcdash__reveal`). It does not slide, resize or reorder. Reduced motion shows it with no fade.
5. **Only the first load.** A skeleton appears for the first load of a section. Saving, deleting and reloading keep the current content on screen, and show a busy state on the control that was used.
6. **Say what is loading, once.** Wrap the skeleton in `SkeletonRegion` with a label such as "Loading projects". It sets `role="status"` and `aria-busy`. The blocks are `aria-hidden`, so a screen reader hears one message and not every bar.
7. **Real data decides the count.** When the number of rows is unknown, draw the number the demo data shows (10 project rows, 5 team rows). Where the content wraps by its own text, such as tables between 621px and 1023px wide, the row height depends on the data, so the skeleton uses one line per row and the section settles after the data arrives. At phone width and desktop width the layout is fixed and the skeleton matches it exactly.
8. **Mark both sides.** Put `data-skel="name"` on the same regions in the skeleton and in the content (`title`, `stats`, `chart`, `table`, `form`). `npm run check:skeletons` loads every section at 1280px and 390px, measures the marked boxes in both states, and fails if any position or size differs by more than 2px.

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
- Sections load from `?section=` and `?view=`. The address is the product. Do not invent a second set of routes inside the dashboard.
- Overlays: menus, popovers and dialogs lose their border and take `--ad-overlay`. A dialog holds one task and ends with a primary action on the right.
- Press Cmd+K or Ctrl+K for the command palette. New sections should add themselves to `shell-extras.tsx`.

## Empty, loading and failed

- Empty: `EmptyState` names the situation and the one next step. "No projects yet." is a complete line when it is true.
- Loading: the section's shaped skeleton, then the content in the same place (see Skeletons). Buttons that save show Arc's `loading` state.
- Failed: say what could not be done in plain words and offer the way back. Do not show a raw error code.

## States

Every section handles four states, and none is left to the browser default.

- **Loading:** the shaped skeleton (see Skeletons).
- **Empty:** an `EmptyState` that names the situation and offers the one next step, such as "Invite someone" on an empty team.
- **Failed:** `LoadError` from `sections/states.tsx`. It says what could not be loaded, shows the reason, and offers Try again. A failed read is never drawn as an empty list. In the demo, Settings, Appearance, Demo data has "Simulate a failed load" so every section's error state can be seen.
- **Done:** the content, fading in over the skeleton.

The first-run checklist on Overview (`checklist.ts`) ticks Connect, Create a project and Invite a teammate from real actions, and can be dismissed. Its height is fixed so its skeleton matches.

## Accessibility

- Every control that does not draw its own ring gets a 2px accent ring on keyboard focus, from the rule at the end of `dashboard.css`. Arc clears the browser outline, so never rely on it.
- The dashboard opens with a skip link to the content.
- All text in the palette clears 4.5:1 on the ground, panel and fill, in light and dark. `npm run check:contrast` enforces it. Pick a new brand colour, then run it.
- A dialog traps focus and returns it to the control that opened it. Escape closes it.
- A loading region is one `role="status"` with a label. Blocks inside are `aria-hidden`.
- Colour is never the only signal. Status badges carry a word.

## Voice

- Sentence case. No exclamation marks.
- Buttons name the operation: "Create project", not "Submit".
- Errors say what the person can do about it: "Use a password of at least 6 characters."
- Short sentences. One idea per line.
