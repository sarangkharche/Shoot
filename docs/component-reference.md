# Component reference

The public gallery and agent exports use the same maintained reference data. Keep the live example, documented API and source in agreement.

## Where to look

1. [The gallery registry](../src/catalog/catalog.ts) lists visual components and foundations.
2. [Component references](../src/catalog/reference-data.ts) own usage, alternatives, reachable states, keyboard and responsive guidance, key props and complete TSX examples.
3. [Foundation references](../src/catalog/foundation-reference.ts) explain the loaded visual system.
4. [The generator](../scripts/component-reference.mjs) checks coverage, source ownership and examples before writing the public exports.

The key props are a focused guide. The actual component source remains authoritative. Do not promise native props unless the implementation forwards them.

## Working examples

Each code example includes its imports and exports a component. Stateful examples own their local state. TypeScript checks the snippets against the current source and repository aliases. It does not execute them, prove external delivery or establish every documented interaction.

Use existing Arc controls in the preview and example. Preserve Shoot's sentence case, quiet neutral focus edge, motion roles, font and colour system. Do not import another system's component names or timings merely because they appeared in research.

Examples assume the normal Shoot font, theme and shared dashboard styles. Include a required provider when an individual component needs one. Keep examples local and honest about ownership of network requests, uploads, cancellation and confirmed outcomes.

## Public exports

The running app serves `/reference/index.md`, one Markdown page per gallery entry, `/reference/components.json` and `/llms.txt`. These files are derived from maintained source. They contain no environment settings, credentials or customer data.

`npm run reference:generate` validates and writes the exports. `npm run dev` and `npm run build` run generation first. The production build includes the same static files. `npm run check:reference` validates without writing. Generated files stay ignored by Git; edit their source rather than the output.

The schema version is `1`. Each JSON component entry includes its id, title, group, description, source path, guidance, states, key props, code and Markdown URL. Paths under `source` refer to the checkout rather than public browser routes.

## Extending the reference

1. Read the root and applicable scoped instructions.
2. Register the actual preview and add its reference in the same change.
3. Verify the key props, defaults and interaction claims against current source.
4. Write a complete minimal example and run `npm run check:reference`.
5. Run the applicable local quality gate. Review expanded content at desktop, tablet and phone widths in both themes.

Keep collapsed guidance inexpensive. Syntax highlighting mounts only when the disclosure opens. Opening documentation must preserve the preview's local state. Code can scroll horizontally within its own region while the page stays within its viewport.
