# Palette contract

## V3

The default combines cool grey surfaces with deep teal. The active style changes links, focus, the primary download and chart highlights. Semantic statuses and the four data series keep stable roles. In dark mode, lighter accents sit on charcoal. Keep the text and solid fill tokens separate. See the [Radix colour scale](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale) and [Carbon colour guidance](https://carbondesignsystem.com/elements/color/overview/) for the role model.

Use `data-style="studio"` with `data-pairing="geist"` or `data-pairing="plex"`. The downloaded [preset](../src/theme/studio-preset.json) supplies the default. The [token source](../src/theme/arc-scope.css) defines all eight accents. The sections below document the original palette and checks.

## Original styles

The original app offers Reference and Shoot visual styles. Reference is the initial choice. Shoot retains graphite and porcelain as its foundation. Primary actions stay neutral. The existing eight accent presets change interaction roles without recolouring every surface or rotating the categorical chart palette. Fonts, placement and component geometry remain part of the [design contract](design-spec.md).

[arc-scope.css](../src/theme/arc-scope.css) is the maintained colour source. Each style has explicit light and dark role mappings. The Reference mappings follow the supplied palette primitives and override Shoot accents without erasing the saved accent choice. The optional Arc foundation stylesheet is not loaded. Use [the research record](palette-research.md) for the source rationale and comparison decision.

## Reference style

The supplied local reference at `http://127.0.0.1:5173/` uses xVf for interface text and Geist Mono for code. The original font files are in public/fonts/reference in the legacy checkout, with provenance in [dependency notices](../THIRD_PARTY_NOTICES.md). [reference-fonts.css](../src/theme/reference-fonts.css) keeps the supplied weights and fallback metrics.

`data-style` on the document selects `reference` or `shoot`. The choice persists under `shoot-style`, independently of `shoot-theme` and `shoot-accent`. Missing, invalid or unavailable saved style selects Reference. The landing and Settings Appearance share the same Arc control. Switching styles keeps the active route, demo data and drafts intact.

Reference primitives are copied without changing their HSL values. Light uses white ground, ivory panels and jet text. Dark uses jet ground, charcoal panels and white text. Controls stay neutral as on the reference. Its named blue, purple and warm swatches supply chart series and code colours. Light state ink uses the reference's dark neutrals; status words and icons keep the meaning. Supporting text uses ink and evenfall in light mode and dove and pewter in dark mode. These are existing reference swatches rather than new colours made to meet contrast. The original fog value is retained for essential control edges rather than small reading text.

The Reference style wins over every saved Shoot accent. Returning to Shoot restores that accent. Its accent picker appears only in Shoot style. Both styles keep the same component geometry and motion.

## Roles and pairings

| Role | Tokens | Contract |
| --- | --- | --- |
| Page and content | `--background`, `--surface` | Keep navigation and the page distinct from content where the layout uses that relationship |
| Additional surfaces | `--surface-raised`, `--surface-muted` | Use a supported surface for containment, fills and hover states |
| Reading | `--foreground`, `--text-secondary`, `--text-muted` | At least 4.5:1 on the four supported surfaces for active normal text |
| Decorative edges | `--border`, `--border-subtle` | Quiet separators. Do not borrow these for an essential control boundary |
| Essential edges | `--control-border`, `--border-strong` | The latter aliases the former. Check against the control's actual background |
| Representative hue | `--accent`, `--accent-swatch-*` | A preview of the hue, not a promise of readable text or focus contrast |
| Accent text | `--accent-text` | Use for links, info icons and selected text. Check on every surface the consumer uses |
| Accent fill and label | `--accent-solid`, `--accent-on-solid` | Use as a pair. Never assume every fill takes white text |
| Accent tint | `--accent-subtle` | A supported surface tint. Its text still needs an explicit readable role |
| Keyboard focus | `--focus-color`, `--focus-error-color` | A thin neutral edge, with an error variant. A shell or inner visual may own that target |
| Selection | `--control-on`, `--control-glyph`, `--control-border-on` | Fill, glyph and identifying border are separate roles |
| Switch | `--control-track`, `--control-track-hover`, `--control-thumb`, `--control-thumb-on` | Thumb and track stay distinguishable in both states. The perimeter identifies the control |
| Status | `--success`, `--warning`, `--danger` | Foreground roles. Check the actual tint behind a badge or message. Include a word or icon |
| One measure | `--chart-primary` | Quiet default for a single series or bar chart |
| Categories | `--series-1` through `--series-4` | Stable categorical colours within a theme, independent of product accent |
| Chart fallback | `--chart-other` | Readable neutral for grouped parts and additional categories |

Compatibility aliases are explicit: `--accent-strong` points to accent text, `--accent-foreground` to the on solid label and `--focus-ring` to the focus colour. `--focus-ring` is a colour value. Compose an outline with it rather than treating it as a complete shadow declaration.

## Components and states

Use the shared Arc component. Do not copy markup or add a page specific colour override. Check default, hover, pressed, selected, focus, open, invalid and pending states that the component actually supports.

Primary Button uses neutral foreground and background roles. Changing the product accent does not recolour its primary action. Label width morphing still works and labels can wrap when the available width requires it.

Checkboxes, table selection and switches have an identifying boundary independent of a bright fill. A switch's thumb and its position remain visible. Fields have readable placeholders and a visible boundary before focus. Keyboard focus uses a single 1px neutral outline so removing shadows does not erase it. Fields place that stroke on their existing edge using `--focus-field-offset`. Borderless controls use the small `--focus-outline-offset`. The focus colour stays neutral when the product accent changes.

The theme supplies a low specificity focus fallback on every route. A composed field can suppress its inner input outline when its shell owns the visible outline. Do not add a second competing ring in dashboard overrides.

Status text must be checked on the component's actual tinted fill. A value that passes on white is not automatically valid on every tint. Text selection uses the solid and on solid pair. The caret uses readable accent text.

## Charts

Choose sequential, diverging or categorical scales from the meaning of the data. The existing four series defaults are categorical. Do not use them as an ordered heat map scale without an explicit mapping and verification.

Multi series LineChart defaults have matching stroke patterns in the plot, legend and tooltip. Explicit `color` and `dashed` props remain available. A custom colour needs its own verification against the actual surface and any area tint.

Bar scrubbing and donut preview retain readable essential marks. Grouped donut parts use the neutral fallback. Categories beyond the four defaults can share that fallback, so do not rely on hue alone. Keep the labelled legend, keyboard preview and accessible data table. Add a deliberately reviewed palette or another visible distinction when a future product needs more categories.

Chart contrast and category distinction are separate checks. A contrast pass or colour vision simulation alone does not prove that every series can be distinguished.

## Theme preferences and first paint

Light and dark values are tuned separately. `prefers-contrast: more` strengthens supporting text, edges and focus without adding a new theme picker option. Forced colours mode keeps native semantics and uses targeted system colours for internal controls and outlines. Do not disable the user's palette globally.

The initial background in [index.html](../index.html) must match the maintained page colour. Check initial loading, theme changes and route navigation for bright flashes when changing the palette.

## Rebrand and verify

1. Edit the maintained theme. Preserve token meanings and public aliases. Add a role only when a real consumer needs a distinct value.
2. Use curated scales with their documented pairings or record how a custom scale was generated. Mixing arbitrary values from several systems removes their original guarantees.
3. Keep production values in sRGB unless a wider gamut enhancement has an explicit fallback and separate checks. OKLCH or Leonardo can help author scales without adding a runtime dependency.
4. Run `npm run check:contrast`. It uses Chromium and an isolated fixture containing real Arc components in both themes and all eight accents.
5. Inspect the real pages at relevant narrow, medium and wide widths. Include keyboard focus, an open overlay, selected controls, error feedback and long text. Check enlarged text and forced colours separately from the ratio report.
6. Run the runtime quality gate and refresh the actual landing captures with `npm run capture:dashboard` when the dashboard appearance changes.

To export observed pairs for investigation:

```sh
npm run check:contrast -- --report .playwright-cli/palette-report.json
```

The report records theme, accent, state, role, resolved foreground and background, unrounded ratio, threshold and result. Generated reports are local artifacts. They are not another maintained palette definition.

## What the checks establish

The role matrix checks normal text at 4.5:1 and required non text cues at 3:1. It measures supported text and fill roles plus actual consumer styles, tinted status badges, control boundaries, glyphs, thumbs, focus outlines, selected table content, open select options and chart marks. Transparent paints are composited against the fixture's rendered backgrounds.

The checker fails missing or unsupported colour values. Decorative separators and inactive controls are excluded from inappropriate thresholds. Browser regressions cover fresh account keyboard focus, modern colour resolution, deliberate consumer regressions, forced colours, increased contrast in both themes and enlarged text in narrow layouts. Enlarged labels must remain readable within words and changing labels must be able to grow beyond their previous width.

This is bounded Chromium coverage. It does not prove all custom consumers, arbitrary backgrounds, every browser, physical devices or complete WCAG conformance. Preserve manual review and extend the fixture when a new pairing or control role is introduced.

## Local verification record

On 16 October 2026 `npm run check` passed on Node 24: 44 Node tests, 42 Chromium browser tests, documentation and boundary checks, the production build, local preview, 4,032 rendered contrast pairs and skeleton geometry for five sections at four widths within the existing 2px tolerance. Responsive browser tests covered 320, 390, 768, 1024 and 1440 pixels in both themes.

The final visual review captured 22 actual landing, account, Analytics, Projects, dialog and Appearance scenes in both themes. No page overflow or page errors were observed. All six landing image selections loaded the expected theme and device capture. `npm run capture:dashboard` refreshed the six actual demo images after the final component changes.

Additional review covered enlarged controls, forced colours, increased contrast, grayscale and three colour vision simulations. The actual in app WebKit landing was also checked after correcting fractional label sizing. Button regressions check readable words, label growth and stable height during motion. These observations remain specific to the reviewed content and environments. Physical devices and hosted account or database delivery were not checked.
