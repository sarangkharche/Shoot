# Extend Shoot

## Add a section

1. Create a default exported section component accepting `SectionProps`. Use the existing Projects section as the example for real reads, mutations, pending feedback and recovery.
2. Add a shaped skeleton in `src/dashboard/sections/skeletons.tsx`. Use the same layout classes and mark matching regions with `data-skel`.
3. Add one entry in `src/dashboard/section-registry.tsx` with its label, icon, lazy loader, skeleton and phone navigation placement. Section ids, shell destinations, command entries and skeleton validation read this registry.
4. Use `go(section, view)` for navigation. Keep the address, selected navigation and visible content consistent.
5. Add the smallest meaningful regression for its behaviour. Run the quality gate and inspect it at desktop, tablet and phone widths.

## Remove an example

Remove its registry entry and section component. Remove its shaped skeleton when nothing uses it. Check contextual actions in Overview, Checklist and the account menu for references to that section. Then run the quality gate. Do not hide a destination while leaving its actions behind.

## Replace sample data

All section data goes through `DataAdapter` in `src/data/types.ts`. The Supabase adapter's Projects methods are the canonical example. Define the table and owner access rules, map its rows into the interface and implement the adapter operations.

Use the per resource errors and pending state from `useShootData`. Keep successful data available when an unrelated request fails. Update the shared cache after confirmed writes. A profile write uses `setProfile`; a collection mutation triggers the appropriate reload.

Team, metrics and activity are samples until replaced deliberately. Keep them labelled as samples and never describe a local sample action as real delivery or access.

## Rebrand

Set public name and resource destinations in `src/brand/config.ts`. Replace the mark in `src/brand/brand.tsx`, favicon in `public/favicon.svg` and the initial metadata in `index.html`. Review the existing landing copy for your actual product.

Search literal product text in Landing, Settings, package identity and clone instructions. Review saved dashboard captures because their branding is baked into the image. Leave storage keys alone unless the task includes a persisted data migration. Follow [the complete rebrand recipe](ai-workflow.md#rebrand-or-change-appearance).

Change colours in `src/theme/arc-scope.css`. Its accent swatches and component colours use the same tokens. The scoped theme is maintained directly. The optional Arc foundation reference is not loaded.

Follow [the palette contract](palette.md). A hue preview, readable accent text, solid fill, on fill label and focus colour are separate roles. Keep the neutral primary action and the categorical chart palette independent of the interaction accent. Verify actual tinted backgrounds and all supported states after a change.

Keep the initial background colours in `index.html` consistent with the chosen palette so the first paint agrees with the loaded theme.

Run `npm run capture:dashboard` to refresh all six real demo dashboard captures after the appearance is stable. The command uses an isolated local server and intentional demo entry. Review the rendered landing afterwards.

Do not add credentials to brand configuration. Browser environment validation belongs at the configuration boundary.
