# Shoot palette research and plan

Research date: 16 October 2026.

Status: research followed by the authorised local implementation on 16 October 2026. The original rationale and plan are retained below. The current [palette contract](palette.md) and [design contract](design-spec.md) govern future changes.

## Implementation decision

The graphite and porcelain direction was retained after comparing all three directions on the actual landing, account, Overview and Settings screens in both themes. The 24 comparison captures used identical content and representative desktop, tablet and phone widths. None showed page overflow. These comparisons informed the visual decision. They were not accessibility approval of the alternative themes.

The implemented default remains neutral with the existing eight optional accent choices. Colour roles, component consumers, focus, chart marks and checks were updated. The clean rendered matrix passed 4,032 pairs across both themes and all eight accents. Its observed minimum was approximately 4.919:1 for text and 3.139:1 for an essential non text cue. These are bounded fixture results, not a full accessibility audit. Use the current checker to reproduce them.

## Recommendation

Keep Shoot's current cool ink neutral foundation as the leading direction. Refine its surface relationships and give each interaction colour a clear role. Use near white and graphite for primary buttons. Offer a restrained blue interaction scale that future products can replace.

This is a design recommendation for a reusable starter. Research does not establish a universally best hue or prove that blue makes a product trustworthy. Exact colours should be selected with the real interface and measured foreground and background pairs.

The previous palette illustration is an exploration. Its individual hex values are not an approved specification. The existing application is the baseline for the comparison below.

## Research coverage

Nine Exa searches surfaced 52 unique result URLs across four research areas: production design systems, accessibility, original product design cases and palette construction with data visualisation. Key sections from 21 primary pages were fetched for closer reading. Findings below use those primary sources.

Imitation templates, palette list articles and unsupported colour psychology claims were excluded from the recommendations. Some original case studies are older. Their methods are useful evidence. Their screenshots and colours are not treated as the products' current appearance.

Refero's live style library returned an inactive subscription error. No live Refero style collection was reviewed. Official documentation, original practitioner articles and Shoot's current source provide the evidence here.

## Findings that matter for Shoot

### Build a system of roles

Radix assigns different scale steps to page backgrounds, component states, borders, solid fills and text. Geist makes similar distinctions between default, hover and active states. The useful common principle is a documented relationship between colour and purpose. Their step numbers are not interchangeable. [Radix scale roles](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale), [Geist colours](https://vercel.com/geist/colors).

For Shoot, define the background and foreground pair for each role before selecting final values. A shade chosen for a filled control must not automatically become a text colour or focus ring.

### Keep the default adaptable

Radix offers pure gray and tinted neutral families. Its guidance describes pure gray as compatible with any hue and warns that saturated dark neutrals can clash with colourful components. That supports a restrained default for a kit that will become many products. A tinted neutral is a deliberate branding choice. [Radix palette composition](https://www.radix-ui.com/colors/docs/palette-composition/composing-a-palette).

Keep the current cool ink family in the comparison. Compare it with deliberately cooler and warmer alternatives instead of introducing unrelated grays across components.

### Put semantic names between values and components

Primer separates base values from functional roles and specific component roles. shadcn documents paired surface and foreground tokens. Radix also allows several roles to share the same hue when their meanings are documented. [Primer token structure](https://primer.style/product/getting-started/foundations/color-usage/), [shadcn theming](https://ui.shadcn.com/docs/theming), [Radix aliases](https://www.radix-ui.com/colors/docs/overview/aliasing).

Shoot should retain its existing semantic API. Add a token only when a real consumer needs a distinct role. For example, accent text and an accent solid fill may require different values. A separate role does not require a different hue.

### Tune layers and themes deliberately

Carbon explicitly pairs layers with fields, borders and states. Material's surface guidance distinguishes containment from literal elevation. Adobe's original colour update describes why meeting a numeric minimum did not always produce readable hierarchy and why dark themes needed independent adjustments. [Carbon layering](https://www.carbondesignsystem.com/building-blocks/foundations/color/guidelines), [Material surfaces](https://m3.material.io/blog/tone-based-surface-color-m3), [Adobe's colour update](https://adobe.design/ideas/reinventing-adobe-spectrum-s-colors).

Borrow the clarity of those roles without importing their whole systems. Tune dark surfaces, supporting text and overlays together. Dark mode should also remain stable during initial load and navigation. Apple's native guidance explains why bright flashes matter for some users. That is a useful usability consideration for this web app. [Apple dark interface guidance](https://developer.apple.com/help/app-store-connect/manage-app-accessibility/dark-interface-evaluation-criteria/).

### Use perceptual tools without treating them as proof

Linear's 2024 redesign describes a theme system based on base colour, accent and contrast using LCH. Stripe's 2019 account describes using perceptual models to improve contrast, distinguishable hues and visual weight. These are original implementation accounts rather than current palette specifications. [Linear case study](https://linear.app/now/how-we-redesigned-the-linear-ui), [Stripe case study](https://stripe.com/blog/accessible-color-systems).

OKLCH makes perceived lightness available during authoring. Leonardo can generate colours against target contrast ratios. Neither removes the need to check the final combinations, display gamut and actual browser output. Use them as authoring tools without adding a runtime dependency to Shoot. [MDN OKLCH](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/oklch), [Adobe Leonardo](https://leonardocolor.io/).

### Test the correct contrast requirement

WCAG 2.2 requires at least 4.5:1 for normal text and 3:1 for qualifying large text, subject to its exceptions. Essential visual information identifying controls, their states and meaningful graphics needs 3:1 against adjacent colours. Decorative separators do not all need that ratio. Colour must have a visible supporting cue when hue carries meaning. [Text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum), [non text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast), [use of colour](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html).

A 2 CSS pixel perimeter with the specified 3:1 change can be adopted as a stronger focus target. The Focus Appearance criterion is level AAA. Do not describe it as an AA requirement. [Focus Appearance](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html).

Radix describes its text scale guarantees using APCA. That statement does not establish WCAG 2 contrast ratios for arbitrary Shoot backgrounds. Check the actual pairs against the chosen WCAG 2 requirements.

### Treat chart colours as a separate decision

ColorBrewer distinguishes sequential palettes for ordered values, diverging palettes around a meaningful centre and qualitative palettes for categories. The data determines the choice. [ColorBrewer scheme types](https://colorbrewer2.org/learnmore/schemes_full.html).

Keep category assignments stable across views. Use labels, line patterns or markers where needed. Verify essential strokes and marks against their actual neighbours. A simulation or colour difference score alone does not establish accessibility.

### Preserve system accessibility preferences

Forced colours mode changes painted colours and removes box shadows. A focus treatment that relies only on shadow can disappear. Use appropriate native semantics and targeted system colour or outline fallbacks when needed. Avoid overriding the user's chosen palette globally. [MDN forced colours](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors).

## Baseline before implementation

The maintained theme is [arc-scope.css](../src/theme/arc-scope.css). At the research baseline it contained early OKLCH defaults plus the effective Shoot palette blocks at the end. It also defined eight accent choices, selection control values, shared focus and chart values. The optional Arc foundation stylesheet was not loaded. The implementation consolidated the effective theme definitions and separated the roles described in [the current contract](palette.md).

| Current role | Light | Dark |
| --- | --- | --- |
| Page | `#FAFAFB` | `#111113` |
| Content surface | `#FFFFFF` | `#17191B` |
| Raised surface | `#FFFFFF` | `#1E2023` |
| Muted fill | `#F1F2F4` | `#212225` |
| Main text | `#101113` | `#F4F5F7` |
| Secondary text | `#4A4F57` | `#B8BDC5` |
| Muted text | `#636972` | `#8B919A` |

Before implementation [check-contrast.mjs](../scripts/check-contrast.mjs) checked three default text roles on three surfaces in both themes by reading the final hex blocks. It did not check every accent, filled control, focus ring, status colour, chart, raised surface or transparent rendered combination. The current checker uses a browser fixture and the expanded role matrix.

As a concrete baseline pair calculation, the amber hue `#F3AD20` against `#FFFFFF` is approximately 1.94:1. The green hue `#0DB879` against that surface is approximately 2.58:1. The former shared focus outline referenced the hue token. Those pairs are below the 3:1 threshold when identifying focus against white. The implementation separated readable text, solid fill and focus from the hue preview. This calculation is not a finding about every use of those hues.

Initial background colours also exist in [index.html](../index.html). The landing contains six saved dashboard captures in [public/images](../public/images/). A later palette change needs to keep first paint and those captures consistent.

## Three directions to compare

These are proposed directions. Their suitability is a design judgment based on Shoot's brief. None is a fully specified or verified theme yet.

| Direction | Foundation | What it offers | Tradeoff | Recommendation |
| --- | --- | --- | --- | --- |
| Graphite and porcelain | Refine the current cool ink neutrals. Neutral primary buttons with a replaceable blue interaction scale | Continuity with Shoot and room for future product branding | Distinction must come from layout, type and interaction quality | Leading default |
| Slate and blue | More visibly tinted slate neutrals with a blue accent scale | A clearer technical character | More brand opinion in every screen and more care needed around colourful data | Compare as a stronger alternative |
| Sand and bronze | Warm neutral and restrained bronze scale families | A warmer editorial character | Less universal for an adaptable product starter | Optional exploration |

The Radix families inform the alternatives. Their presence in a curated system does not make every cross scale pairing valid. Use their documented roles and test final pairs. Preserve curated scales if using them directly. Record a custom scale separately with its own verification.

Do not assign arbitrary colour percentages as acceptance criteria. Visual emphasis depends on placement, area and content. Each screen should have a clear next action and supporting controls that remain easy to discover.

## Proposed implementation plan

### 1. Record the effective baseline

Inventory semantic tokens and the components that consume them. Include the final cascade, accent overrides, control glyphs and thumbs, hover fills, alpha overlays, chart series and initial HTML background. Classify decorative separators separately from essential input and state boundaries.

Capture the landing, account form, Overview, Projects and Settings with intentional demo data in both themes. Record the viewport and state. Preserve current typography, spacing, component shapes and behaviour so the palette comparison has a stable baseline.

Deliverable: a token and consumer inventory plus baseline captures. A future implementer should be able to trace each displayed colour to its role and owner.

### 2. Compare the directions on real screens

Create isolated local previews of all three directions using identical content, layout and states. Compare the landing, account form and representative dashboard views in light and dark mode at narrow, medium and wide widths. Include an open menu, a focused input, a selected control and an error state.

Judge reading order, discoverability, text comfort, separation of surfaces, suitability for dense data and ease of rebranding. Include large text and long labels. Keep screenshots and option labels explicit so a choice is reviewable.

Deliverable: a comparison with a recommended winner and concrete tradeoffs. Confirm the visual direction from those previews before applying persistent palette changes.

### 3. Specify the selected role pairs

Map the selected theme to the existing public semantic tokens. Define main, secondary and muted text against each supported surface. Specify neutral actions, accent text, accent solid fill with its foreground, selection and focus. Keep status and chart roles independent from branding.

Add only roles whose consumers require a separate value. Existing aliases can remain where they are semantically correct. Avoid component specific tokens unless the component genuinely needs them. Do not rename the public theme API casually.

Use curated scales or perceptual authoring with explicit contrast targets. Keep the production notation consistent with the maintained source. Static sRGB values are sufficient for the first pass. Wider gamut enhancements need a working fallback and separate verification. No new colour framework or runtime dependency is required.

Deliverable: a documented pairing matrix for both themes with source or generation provenance and allowed uses. Keep maintained palette definitions clear enough that an LLM can find the effective values without guessing through scattered overrides.

### 4. Apply the theme through existing components

Update shared tokens and the smallest necessary shared component rules. Preserve Arc APIs and current layout. Check default, hover, pressed, selected, focus, open, disabled, pending, success and error states where the component supports them. Do not invent new states or flows.

Tune light and dark themes independently. Preserve visible selection without depending on hue alone. Ensure input identity remains clear before focus. Check menus, dialogs, toasts, autofill, chart tooltips and native controls against their actual backgrounds. Keep the initial HTML background consistent to avoid a bright first paint in dark mode.

Keep the chart palette suitable for the data rather than automatically using brand colours. Preserve chart semantics and stable category assignments.

Deliverable: one coherent theme across the actual application with the existing behaviour intact.

### 5. Expand meaningful verification

Extend the contrast checks to the effective rendered pairs. Cover both themes and all eight supported accents. Include accent text, filled actions with their labels, selection controls and their glyphs or thumbs, focus, meaningful icons, status foreground and fill combinations, relevant overlays and chart marks. Composite transparent colours against the background they actually use.

Apply these thresholds to the relevant roles:

| Role | Requirement or project target |
| --- | --- |
| Normal text, including active supporting text | At least 4.5:1 |
| Qualifying large text | At least 3:1 |
| Essential control, state and graphic cues | At least 3:1 against adjacent colours |
| Main reading text | Aim for 7:1 where practical as a project target |
| Keyboard focus | Visible throughout navigation with required contrast. Prefer the stronger AAA appearance target where practical |
| Decorative dividers | Enough visual separation for the design without applying control contrast rules indiscriminately |
| Inactive controls | Clear inactive treatment. Record the applicable standards exception without making useful content unreadable |

Use unrounded ratios for pass or fail decisions. Publish rounded numbers only for display. Include meaningful fixtures that fail when a role pair regresses. Keep perceptual and colour vision simulations as additional review aids.

Review 320, 390, 768, 1024 and 1440 pixel layouts in both themes. Check keyboard navigation, text enlarged to 200%, long content, grayscale and forced colours. Test initial loading, theme changes and route navigation for flashes. Confirm that controls remain visible when shadows are removed. Use browser emulation for coverage and record any physical device checks separately.

Deliverable: a pairing matrix with observed results and a visual review record. A green default text check alone is not sufficient to describe the complete interface as accessible.

### 6. Document and finish the selected theme

For the later runtime implementation run `npm run check` plus the required rendered review. Preserve assertions and investigate failures. Refresh all six actual dashboard images after the theme is stable. Verify the landing selects the correct captures by theme and device width.

Update the design contract, rebrand instructions and relevant scoped guidance with the final token roles and allowed pairs. Keep the canonical rule in one place and link to task detail. Record what changing an accent does and what still needs separate chart or status verification.

Deliverable: a reusable theme whose rules, captures and checks agree. Pushes, deployment and backend changes remain outside this palette plan.

## Decisions closed by the implementation

1. Graphite and porcelain is the default. Exact active values live in the maintained theme.
2. Neutral remains the active default accent. Blue remains an optional preset. Primary buttons remain neutral for every preset.
3. Focus, accent text and the solid pair have distinct roles. Essential boundaries and chart defaults have explicit owners.
4. Contrast and forced colour preferences are respected without a new settings flow. A separately selectable higher contrast preset remains a future product decision.

## Primary reference index

| Resource | Why it is useful | How to use it here |
| --- | --- | --- |
| [Radix palette composition](https://www.radix-ui.com/colors/docs/palette-composition/composing-a-palette) | Official neutral, accent and semantic scale guidance | Compare scale families and preserve their roles |
| [Radix scale roles](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale) | Official step to purpose mapping | Separate text, fill, border and state decisions |
| [Radix aliases](https://www.radix-ui.com/colors/docs/overview/aliasing) | Official theming and role examples | Give shared primitives distinct semantic names when needed |
| [Geist colours](https://vercel.com/geist/colors) | Production system with explicit interaction steps | Keep state changes predictable and alpha use deliberate |
| [Primer colour usage](https://primer.style/product/getting-started/foundations/color-usage/) | Official token layers and supported background relationships | Preserve the gap between raw values and component roles |
| [Carbon layering](https://www.carbondesignsystem.com/building-blocks/foundations/color/guidelines) | Official explicit and contextual layer model | Pair fields and borders with their containing surface |
| [Spectrum colour](https://spectrum.adobe.com/foundations/color/color) | Official purposeful colour, layers and paired roles | Keep semantic meaning and supported combinations explicit |
| [Adobe colour case study](https://adobe.design/ideas/reinventing-adobe-spectrum-s-colors) | Original practitioner account of a colour system revision | Check perceived hierarchy as well as numerical minimums |
| [Linear redesign](https://linear.app/now/how-we-redesigned-the-linear-ui) | Original 2024 implementation account | Borrow deliberate hierarchy and theme constraints |
| [Stripe colour systems](https://stripe.com/blog/accessible-color-systems) | Original 2019 perceptual palette case study | Evaluate contrast and hue distinction during construction |
| [shadcn theming](https://ui.shadcn.com/docs/theming) | Official foreground and background token pairing | Inform the mapping while retaining Shoot's Arc components |
| [Material surface roles](https://m3.material.io/blog/tone-based-surface-color-m3) | Original 2023 surface model explanation | Distinguish containment from literal elevation |
| [Adobe Leonardo](https://leonardocolor.io/) | Original contrast based authoring tool | Explore and verify custom scales outside the runtime |
| [ColorBrewer scheme types](https://colorbrewer2.org/learnmore/schemes_full.html) | Original data palette guidance | Choose the palette from the meaning of the data |
| [WCAG text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum) | Standards authority with requirements and exceptions | Set the text pass criteria |
| [WCAG non text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast) | Standards authority for essential controls and graphics | Check actual required cues against adjacent colours |
| [WCAG use of colour](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) | Standards authority for visible alternatives to hue | Preserve labels, shape and other useful cues |
| [WCAG focus appearance](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html) | Standards authority for the stronger AAA focus criterion | Keep optional targets distinct from AA requirements |
| [MDN OKLCH](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/oklch) | Technical reference for syntax and perceived lightness | Author consistently without assuming automatic accessibility |
| [MDN forced colours](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors) | Browser behaviour and system colour reference | Check outlines and controls after forced painting |
| [Apple dark interface](https://developer.apple.com/help/app-store-connect/manage-app-accessibility/dark-interface-evaluation-criteria/) | First party native evaluation guidance | Adapt the stable dark appearance principle to the web |

This research and its local implementation do not prove every user's preference, every browser state or physical device behaviour. See the current palette contract for measured coverage and limits.
