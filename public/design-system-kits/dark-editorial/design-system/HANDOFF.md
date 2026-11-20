# Dark editorial design system

Use this kit to build research pages, product concept pages and editorial prototypes from the article’s visual language. The reference and the starter use the same local assets. The starter shows the system with new writing and a different header.

## Give this to another model

> Build an editorial landing page for [product or concept] using the attached design system. Read this handoff and open `design-system/index.html`. Reuse `design-system/tokens.css` and `design-system/components.css` directly. Use the section and typography hierarchy from the starter. Keep the black canvas, measured layout, local font and restrained control styles. Replace the starter copy and navigation with content for my product. Use the included hero still for a direct reference study or a new graphic with the same aspect and crop behavior for a new product. Use `index.html` at the root for exact reference markup and assets. Compare renders at 390 and 1440 px and check the 768 and 1024 px layouts. Report any deliberate visual changes.

## Files

| File | Use |
| --- | --- |
| `design-system/index.html` | Working starter with metadata, hero, contents, prose, figure and related cards |
| `design-system/tokens.css` | Reusable type roles, colour roles, spacing, layout and local OpenAI Sans definitions |
| `design-system/components.css` | Reusable component and layout CSS |
| `design-system/source-tokens.json` | 504 computed custom properties from the captured dark theme and spatial overrides seen at four widths |
| `design-system/reference-metrics.json` | Measured boxes and computed styles for reference elements at 390, 768, 1024 and 1440 px |
| `design-system/asset-manifest.json` | Paths, sizes and checksums for the captured styles, fonts, icons and graphics |
| Root `index.html` and `_next/` | Original visual snapshot, including chart markup and source styling |
| `assets/` and `icons/` | Hero stills, related images, fonts and interface icons |

The source token export includes values attached to the root document. Component rules, scoped chart colours and rules for other states remain in the captured styles and markup. The smaller stylesheet gives product prototypes named roles they can use directly. Treat prototype choices such as the header actions or mobile contents placement as examples.

## Visual rules

| Role | Value |
| --- | --- |
| Canvas and foreground | Black `#000` and white `#fff` |
| Muted copy and quiet links | White at 60% opacity |
| Secondary copy | White at 80% opacity |
| Quiet borders and soft controls | `#ffffff1f` |
| Control hover | `#fff3` |
| Opaque raised surface | `#1f1f1f` |
| Typeface | OpenAI Sans. Latin files for 300 through 700 with matching italics |
| Headline | Weight 500, tracking `-.03em`, fluid 32 to 64 px, balanced lines |
| Section heading | Weight 500, tracking `-.01em`, fluid 24 to 30 px |
| Body | Weight 400, 17 px type, 28 px line height, tracking `-.01em` |
| Metadata | 14 px type and 19.6 px line height |
| Caption | 14 px type and 22.96 px line height |
| Spacing | 4 px unit. Layout uses 8, 12, 16, 24, 32, 48 and 64 px steps |

The Latin starter imports the local font files directly. The package also includes the captured fonts for other scripts. Use the reference font rules in the captured CSS when implementing those languages.

## Layout

1. Use a 1440 px maximum frame with 24 px side padding on mobile and 32 px from 768 px.
2. Set the header to 54 px on mobile and 64 px from 768 px. Keep the primary navigation compact and use a pill for the main action.
3. Centre metadata and the headline over the hero. Use a 16 px gap between metadata items and a 32 px gap before the headline.
4. Centre the hero artwork at its 1860 × 686 ratio. Its rendered width follows 22.5 times the headline size up to 1376 px. Clip the sides in narrow viewports.
5. Start the article after a 48 px gap on mobile or a 64 px gap on desktop.
6. Use a 12 column grid from 768 px. Put the contents in the first two columns and start the six column reading area at column four. Use a 16 px gap up to 1279 px and 24 px from 1280 px.
7. Keep metadata and captions close to their content. Use a text link for inline references and reserve pills for actions.
8. Use a dark figure surface or no separate surface. Label the axes, use thin grid lines and put the caption below the figure.
9. Put three related cards across at desktop size and stack them on mobile. Keep the image and title in one link.
10. Keep focus outlines visible. Let the contents and links work on a keyboard. Respect the reduced motion preference.

## Scope of the reference

The clone captures one article in its dark theme. The artwork uses still frames. The original chart visuals are present as captured SVG and HTML. Interactive chart tools and global menus are outside the starter. Use the original page as the visual authority for a direct reproduction. Use the starter to keep the same visual language when the content or product changes.

## More examples

1. Open `index.html` for the article layout.
2. Open `dashboard.html` for metric cards, a chart and a table with sample data.
3. Open `sign-in.html` for a form with browser validation and an inline result. The form runs locally and uses sample details.
4. Open `components.html` for buttons, fields, a metric card, status labels and a data table.

The dashboard, sign in and component examples import the same tokens and component styles as the article. `examples.css` adds the shared layout and controls for the new examples.
