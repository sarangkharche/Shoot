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

## Speed

- Split by route. Each dashboard section is lazy-loaded from `Dashboard.tsx`.
- Reserve space while loading with `Skeleton` and an accessible label. A loading state never shifts the layout when data arrives.
- A failed read is not an empty list. Show Arc `Alert` with a recovery action such as Try again.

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
- Loading: a `Skeleton`, then the content. Buttons that save show Arc's `loading` state.
- Failed: say what could not be done in plain words and offer the way back. Do not show a raw error code.

## Voice

- Sentence case. No exclamation marks.
- Buttons name the operation: "Create project", not "Submit".
- Errors say what the person can do about it: "Use a password of at least 6 characters."
- Short sentences. One idea per line.
