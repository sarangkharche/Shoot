# Arc component contracts

Read the [root instructions](../../../AGENTS.md) and any applicable ancestor instructions first.

1. Start with the [component guide](../../../docs/components.md). Inspect the actual component props, callers and CSS module before adding custom markup or an override. Included components have different supported options.

2. [arc-scope.css](../../theme/arc-scope.css) is the loaded colour authority. Follow [the palette roles](../../../docs/palette.md). [foundation.css](foundation.css) is an optional reference and is not loaded by the app. Keep public theme changes in the maintained token source.

3. [motion-tokens.ts](motion-tokens.ts) defines `motionTokens`. [lib/motion-tokens.ts](lib/motion-tokens.ts) reexports it for component imports. Do not create a second set of motion constants.

4. Preserve CSS module states, forwarded accessibility props, visible focus, pending feedback and reduced motion behavior when modifying a component. Test keyboard behavior on a fresh route because visiting the dashboard must not be a prerequisite for focus styling.

5. [Dialog](dialog/dialog.tsx) owns its open and close motion, focus behavior and press origin. Keep its prompt opacity response and shorter exit. Do not add backdrop blur or a second animation around its content.

6. [Alert](alert/alert.tsx) renders description content in a paragraph. Use valid inline children rather than nesting another paragraph. Inspect wrapper markup before passing complex children to any component.

7. Use the components in [skeleton-shapes.tsx](skeleton/skeleton-shapes.tsx) for shaped loading regions. Render components through React so hooks keep their own component boundary.

8. Keep edits focused. Do not mass format imported Arc source or restyle unused components as part of a page change. Preserve the existing formatting around the behavior being changed.
