# Build my UI with Shoot's Dark Editorial design system

## Product brief

Product or idea: [describe it in one sentence]
Primary user and task: [who is it for and what should they be able to do?]
Screens: [article, dashboard, sign in or the smallest useful combination]
Required copy, data or actions: [optional]

Use the rest of my message and the current project for any details I leave blank. If there is enough context for a prototype, pick sensible defaults and build it now. Ask one focused question only if a missing decision prevents useful work.

## Get the source kit from Shoot

1. Fetch https://shoot.tools/design-system-kits/dark-editorial/manifest.json. It lists the downloadable kit, the public handoff, all four examples and the files they need. Use it as the source of file paths instead of scraping the showcase.
2. Download and extract https://shoot.tools/design-system-kits/dark-editorial/editorial-design-system.zip to a temporary directory if you have a shell. Read `chip-design-clone/design-system/HANDOFF.md`. Copy only the styles and assets your UI uses. Preserve relative paths or update the CSS URLs when you move files.
3. If you cannot extract a ZIP, fetch the handoff and the files listed in the manifest directly. The handoff is at https://shoot.tools/design-system-kits/dark-editorial/design-system/HANDOFF.md. Use an HTTP client or browser fetch. The URLs are public and require no account.
4. Read `tokens.css` and `components.css`. For dashboards, sign in screens or the component gallery also read `examples.css`. Read the relevant example markup before building. Use `reference-metrics.json` to check measured article geometry and `source-tokens.json` when you need a reference value outside the starter styles.
5. Load the provided font files into the project and use local URLs. Do the same for any example graphic you use. The finished UI should run without fetching its fonts or styles from Shoot. If an essential file is unavailable, say which URL failed and use any available source from the kit.

## Pick the closest example

1. **Article or editorial landing page.** Use `index.html` for centered metadata and headline, hero artwork, a narrow reading column, a contents list and related cards. Keep the reference crop and fade when using your own image. Use editorial layout for actual reading content.
2. **Dashboard.** Use `dashboard.html` for metric cards, chart and data table. Use one clear heading and give metrics enough room to scan. Use the existing project data when available. Label example data as sample data and keep numbers consistent across metrics, tables and charts.
3. **Sign in.** Use `sign-in.html` for the narrow form, visible field labels, focus states and inline feedback. Connect to the project's existing auth only if the brief asks for it and the project supports it. Otherwise keep the form local and make its demo behaviour clear.
4. **Other product screens.** Use `components.html` for buttons, fields, metric cards, status labels and tables. Translate their markup to the project's framework when needed. Keep the semantic elements, keyboard behaviour and token values.

## Build the first usable version

1. Keep the project's framework, routes and dependencies. For a blank prototype, plain HTML, CSS and minimal JavaScript are enough. Reuse the kit CSS and extend it with a small set of scoped styles for the new screen.
2. Preserve the black canvas, white text, muted foreground roles, OpenAI Sans, type hierarchy, spacing scale, quiet borders and visible focus indicators. Use the kit's existing tokens for new components. Let the content determine which layout pattern to use.
3. Use the product's copy and content. Replace demo labels and navigation with actions the user needs. Use original project imagery when provided. Keep the UI small enough to validate the primary task.
4. Wire up the main interaction and give it success, empty or error feedback where relevant. Use local sample data if a backend is outside the brief. Keep navigation, forms and controls operable with the keyboard.

## Check and deliver

1. Run the app. Check 390 and 1440 px first. Check 320, 768 and 1024 px where the layout changes. Compare the relevant example and confirm text, controls, tables and charts fit.
2. Confirm the local fonts and assets load. Test the primary action and keyboard focus. For an article, compare the headline, gutters and reading column against the kit measurements.
3. Deliver the runnable UI. Tell me how to open it, what you verified and which deliberate changes you made for my product.
