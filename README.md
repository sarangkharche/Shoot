# Shoot

A minimal dashboard starter for building your own product. React, Vite, Arc components and optional Supabase accounts.

The demo works without keys. Projects and profiles can use your Supabase project. Team, analytics and activity are clearly labelled samples.

## Start here

Use Node.js 24 and npm. Unzip the [Shoot V3 starter](docs/download.md) and open a terminal inside the extracted folder that contains `package.json`. No GitHub account or API keys are needed.

```bash
npm ci
npm run dev
```

If port 3000 is taken, run `npm run dev -- --port 3001` and use the address Vite prints.

Open http://localhost:3000 and choose **Open the demo**. There is no account to create. Demo changes stay in this browser when storage is available. If storage is blocked, changes remain for the current visit and the interface explains that limit.

Account forms remain available to inspect. Demo password and teammate actions never send email or create real accounts.

Open `/components` to browse the actual library. Each preview includes usage guidance, key props and a copyable example. Developers and agents can also use `/reference/index.md`, `/reference/components.json` and `/llms.txt`. Read the [reference contract](docs/component-reference.md) before adding or changing an example.

## Make your first change

Edit the name in [the brand configuration](src/brand/config.ts) and check the header. The starter colour and typeface are saved in [the V3 preset](src/theme/studio-preset.json). A saved browser preference takes priority. See [the extension guide](docs/extending.md) to add a dashboard section.

The optional Dark Editorial kit is hosted separately at [Shoot](https://shoot.tools/design-systems). It is outside the starter licence. This download contains no reference font files. V3 pairs Geist Sans with Geist Mono by default. Select IBM Plex for IBM Plex Sans and IBM Plex Mono. The download remembers your pairing and accent. Both pairs use local font files from Fontsource.

## Connect your own project

Use a fresh disposable Supabase project for your first setup. The initial migration refuses existing starter tables or custom signup hooks so it cannot replace another application's schema. An existing application needs a separately reviewed migration. Do not rerun or edit migration history on an existing installation.

```bash
npm run setup
```

Setup asks for your project URL and public key. Use a publishable key beginning with `sb_publishable_`. Legacy JWT anon keys remain supported. Secret keys and service role keys are rejected. Setup preserves unrelated `.env` entries.

Configuration saved, schema skipped, schema applied and schema failed are separate outcomes. Saving a URL and key does not prove the database is ready.

To configure it by hand, copy `.env.example` to `.env`, set the URL and one public key, then follow [the backend verification guide](docs/backend-verification.md) to apply and verify the schema. Restart the development server after changing environment values.

1. Both URL and public key empty: intentional demo mode.
2. Both valid: connected account mode.
3. Partial, conflicting or invalid values: an actionable setup error.

Setup, runtime configuration and the prebuild check share the same validator. The prebuild check refuses unsafe keys before Vite bundles browser assets. Never put server credentials in a variable starting with `VITE_`.

The starter uses email and password accounts, confirmation resend, password reset and session restoration. Configure your Supabase Site URL and allowed redirects for `/sign-in` and `/reset-password` on each actual development or deployment origin.

## What is real and what is sample

| Capability | Demo mode | Connected mode |
| --- | --- | --- |
| Account | Local sample identity | Supabase Auth |
| Projects and profile | Browser storage with a memory fallback | Your database |
| Team directory | Local sample members | Local sample members scoped to the account |
| Analytics and activity | Sample data | Sample data |
| Email delivery | None | Account emails through your configured Supabase service |

Sample member actions only change the sample directory. They do not send invitations or grant access. Contact email is a profile field. It does not change the sign in email.

Reset demo data and the simulated outage controls are in Settings, Appearance. Recovery remains available when requests fail.

## Make it yours

1. Set the existing product name and resource links in `src/brand/config.ts`. Replace the mark in `src/brand/brand.tsx` and favicon in `public/favicon.svg`. Update the static title and description in `index.html` for the first HTML response. The app uses the shared brand values after loading.
2. Change colours in `src/theme/arc-scope.css`. This is the loaded token source. `src/components/arc/foundation.css` is an optional reference and is not loaded.
3. Use an Arc component before writing a new interface piece. [The component guide](docs/components.md) explains the included inventory.
4. Follow [the extension guide](docs/extending.md) to add or remove sections and connect your own data.
5. Read [the design contract](docs/design-spec.md) for placement, responsive behaviour and interaction states.

The [craft research](docs/craft-research.md) explains the perception, spacing, typography and motion principles behind those rules. The [craft audit](docs/craft-audit.md) records the changes, measured checks and practical limits.

## Work with a coding agent

Start at [AGENTS.md](AGENTS.md) and run `npm run context`. The root rules route an agent to the relevant source and scoped instructions. [The architecture map](docs/architecture.md) explains ownership. [The agent workflow](docs/ai-workflow.md) contains a ready to use startup prompt, task recipes, verification limits and handoff guidance.

The same canonical rules are used by the Claude and Copilot entry files. Cursor can use the root and scoped AGENTS files. [llms.txt](llms.txt) provides a compact repository index. Confirm instruction loading in the tool you use. Documentation and static checks help an agent follow the kit without guaranteeing arbitrary model behaviour.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite on port 3000 |
| `npm run package:v3` | Generate starter archives only in an authorised release checkout with the marker described in [the download guide](docs/download.md) |
| `npm run setup` | Save public backend configuration and optionally apply the initial schema |
| `npm run typecheck` | TypeScript checks |
| `npm run context` | Read current package facts, commands and agent entry points |
| `npm run check:docs` | Validate supported local documentation references and commands |
| `npm run check:boundaries` | Check the declared SDK and theme import boundaries |
| `npm run check:reference` | Validate component guidance, source ownership and complete TSX examples |
| `npm run reference:generate` | Validate and generate public Markdown, JSON and llms.txt |
| `npm test` | Configuration fixtures plus data, auth and browser regressions |
| `npm run build` | Validate browser configuration, type check and build `dist/` |
| `npm run preview -- --host 127.0.0.1` | Inspect the production build locally |
| `npm run check:skeletons` | Compare loading and content geometry |
| `npm run check:contrast` | Check rendered palette roles and Arc states across both themes and eight accents |
| `npm run capture:dashboard` | Refresh six optional actual demo dashboard images |
| `npm run check:preview` | Check built app routes and missing asset responses in local preview |
| `npm run check:quick` | Run docs, boundaries, unit tests and the typed production build for routine edits |
| `npm run check` | Run the full release checks including browser behaviour, preview, contrast and skeletons |

Install the test browser once with `npx playwright install chromium`. The downloaded starter runs the V3 browser cases. The maintainer checkout also has the original style fixtures. The browser suite uses port 3100 and also 3101 when checking both editions. It never sends account email or changes a remote database. CI uses the same commands on Node 24.

The palette check covers supported roles and isolated real Arc states. Read [the palette contract](docs/palette.md) for pairings, report export and limits. It is not a complete accessibility audit. Browser checks also cover keyboard access and responsive behaviour.

## Deploy

On shoot.tools the version control switches the landing page in place. The public website uses `npm run build -- --mode site` from the release checkout. In a Git clone, `npm run dev` starts the same website with V1, V2 and V3. The [downloaded starter](docs/download.md) has no release marker and stays on V3. It does not publish source archives.

Run `npm ci` then `npm run build`. Serve `dist/` using your selected static host. Set the public backend values in that host's build environment. Vite embeds them at build time.

Configure an SPA fallback for application paths so directly opening or refreshing `/design-systems`, `/components`, `/sign-in`, `/sign-up`, `/forgot-password`, `/reset-password` and `/dashboard` serves `index.html`. Asset requests must retain real 404 responses. Component anchors, dashboard section and Settings view query parameters must survive the rewrite.

[vercel.json](vercel.json) supplies these seven application rewrites on Vercel. Static assets keep their normal routing and missing assets return 404.
[.vercelignore](.vercelignore) keeps local environment files, build output and browser test artifacts out of CLI uploads.

`npm run preview` is for local verification. It is not a production server. After deployment, separately verify direct routes, confirmation and reset redirects, session restoration and the two user isolation checks in [backend verification](docs/backend-verification.md).

## Release checks

A release needs a passing quality gate, a clean clone walkthrough and rendered checks on desktop, tablet and mobile. Test both themes, keyboard access, narrow tables, dialogs and failure recovery.

Local fixture tests do not prove email delivery, deployed routing, database migration compatibility or row access isolation. Record those results separately for the actual test project and deployment.

## Licence

MIT. See `LICENSE` and [dependency notices](THIRD_PARTY_NOTICES.md).
