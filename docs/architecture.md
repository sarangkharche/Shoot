# Architecture map

Read [the root rules](../AGENTS.md) first. This map describes current source. It does not expand a task or replace the design contract. Follow the linked implementation before changing a contract.

## Product boundary

Shoot is a browser application and reusable dashboard starter. It includes a landing page, account forms, a responsive shell and five example sections. It does not include a server rendered application, a billing system, real team invitations or an application API server.

Demo mode works without keys. The connected adapter uses Supabase for profiles and projects. Team, analytics and activity remain samples in both modes. The [README capability table](../README.md#what-is-real-and-what-is-sample) is the public summary.

## Find the owner

| Concern | Source and responsibility |
| --- | --- |
| Browser entry | [main.tsx](../src/main.tsx) loads the font, scoped theme and application |
| Page composition | [App.tsx](../src/App.tsx) composes providers, configuration errors and lazy account, gallery and dashboard routes |
| Page URLs | [router.tsx](../src/lib/router.tsx) owns supported paths and History API links |
| Account state | [auth.tsx](../src/auth/auth.tsx) owns demo entry, sessions, recovery intent and account operations |
| Account interface | [AuthPage.tsx](../src/auth/AuthPage.tsx) owns forms and visible results |
| Section contract | [SectionProps](../src/dashboard/types.ts) carries shared data and navigation |
| Section metadata | [section-registry.tsx](../src/dashboard/section-registry.tsx) owns ids, labels, loaders, skeletons, phone placement and views |
| Dashboard address | [navigation.ts](../src/dashboard/navigation.ts) interprets section and view query values and responds to history |
| Dashboard composition | [Dashboard.tsx](../src/dashboard/Dashboard.tsx), [PhoneTabs.tsx](../src/dashboard/PhoneTabs.tsx) and [shell-extras.tsx](../src/dashboard/shell-extras.tsx) derive destinations from the registry |
| Data types and adapter choice | [types.ts](../src/data/types.ts) defines `DataAdapter`; [create-adapter.ts](../src/data/create-adapter.ts) chooses its implementation |
| Shared reads | [use-shoot-data.ts](../src/data/use-shoot-data.ts) owns loading, refreshing, resource errors and shared snapshots |
| Demo persistence | [demo-adapter.ts](../src/data/demo-adapter.ts) and [browser-storage.ts](../src/data/browser-storage.ts) validate saved values and retain current visit edits when storage fails |
| Connected persistence | [supabase-adapter.ts](../src/data/supabase-adapter.ts) maps rows and scopes local samples to the account |
| Public configuration | [supabase-config.mjs](../src/lib/supabase-config.mjs) validates public settings; [supabase.ts](../src/lib/supabase.ts) creates the client |
| Setup and build guard | [setup.mjs](../scripts/setup.mjs) preserves unrelated environment entries; [check-env.mjs](../scripts/check-env.mjs) validates build settings |
| Database | [Initial migration](../supabase/migrations/20260101000000_shoot_starter.sql) creates owner protected profiles and projects on a fresh project |
| Appearance | [arc-scope.css](../src/theme/arc-scope.css) owns loaded tokens; [theme.tsx](../src/theme/theme.tsx) selects theme and accent; [dashboard.css](../src/theme/dashboard.css) owns the shell scale |
| Controls | [Arc source](../src/components/arc/) owns control APIs and CSS modules; [motion-tokens.ts](../src/components/arc/motion-tokens.ts) owns shared JavaScript motion values |
| Identity | [config.ts](../src/brand/config.ts), [brand.tsx](../src/brand/brand.tsx), [favicon](../public/favicon.svg) and [initial HTML](../index.html) hold brand values and assets |
| Landing preview | [V3](../src/landing/StudioLanding.tsx) uses [the shared entry and preview](../src/landing/Landing.tsx). [DashboardPreview](../src/landing/DashboardPreview.tsx) uses the actual Overview in a separate demo scope. |
| Source download | [Packaging](../scripts/package-v3.mjs) includes one [colour and type preset](../src/theme/studio-preset.json) per ZIP. Read [the distribution guide](download.md) before building a release. |
| Public component gallery | [Components.tsx](../src/catalog/Components.tsx) browses live examples from [the catalog registry](../src/catalog/catalog.ts) without dashboard data or an account |
| Component reference | [Reference data](../src/catalog/reference-data.ts) and [foundation guidance](../src/catalog/foundation-reference.ts) supply the gallery and [generated agent exports](../scripts/component-reference.mjs); [the reference guide](component-reference.md) owns their contract |
| Failure recovery | [LoadBoundary](../src/components/LoadBoundary.tsx) handles render and lazy loading failures; [section states](../src/dashboard/sections/states.tsx) provides resource recovery |

## Follow a request

1. A visitor opens the landing. In demo mode its primary action calls `openDemo`, stores a sample identity and uses the page router to open the dashboard. Account forms do not create fake accounts.
2. Dashboard creates an adapter for the current user. Connected mode selects the Supabase adapter. Demo mode selects browser sample data.
3. `useShootData` loads projects, members, metrics, activity and profile independently with `Promise.allSettled`. A resource failure is recorded in `errors` without discarding successful resources.
4. A section reads the shared snapshot and renders a shaped skeleton for its initial load. Later refreshes retain content and expose pending feedback.
5. A confirmed project mutation triggers `reload`. A profile save calls `setProfile` so the form and shell name agree. The store coalesces reload requests and protects a newer profile write from an older read.

The adapter is a data boundary. Authentication belongs to the auth provider. Sections use domain types instead of SDK response shapes. A new collection needs a deliberately extended contract and implementations for each supported mode.

## URLs and navigation

Page routes are `/`, `/components`, `/design-systems`, `/sign-in`, `/sign-up`, `/forgot-password`, `/reset-password` and `/dashboard`. An unknown path is interpreted as the landing view. The current router is browser only.

Dashboard uses `?section=` and optional `?view=`. Registry views cover Settings tabs and example create actions. Invalid query values are interpreted using valid defaults. Do not assume the address is rewritten merely because a fallback view appears.

Use the page router for page changes and dashboard `go(section, view)` for section changes. Back and Forward must restore meaningful destinations. When a query opened a dialog, close, cancel and success must clear that action through navigation so resizing or revisiting does not reopen it unexpectedly.

The dashboard keeps one split panel tree across desktop and phone widths. Responsive CSS controls pane visibility without replacing the active section. Section identity changes only with `section`, so Settings view navigation retains keyboard continuity. Project and member sections react to their supported action queries directly. Preserve these boundaries when adding a view so resizing and history do not discard unsaved work.

## Data truth and units

| Data | Demo | Connected |
| --- | --- | --- |
| Identity | Sample visitor | Supabase session |
| Profile and projects | Validated browser storage with memory fallback | Owner protected database rows |
| Members | Sample directory | Local sample directory scoped to user id |
| Metrics and activity | Samples | Samples |
| Confirmation and recovery emails | No delivery | Requires the configured account service and real verification |

The current `Project` contract stores revenue in whole dollars. [format.ts](../src/dashboard/format.ts) renders whole USD values. Visits are counts and dates cross the adapter boundary as strings. Do not reinterpret money as cents or change units on one side of an adapter.

The profile contact address is not the login address. A sample member mutation does not invite a user or grant access. An SDK response is not evidence that an email reached an inbox.

## Auth and schema limits

Recovery requires explicit link intent or a valid marker for the current tab. A normal signed in session alone does not permit the recovery screen. The supported browser email link flow is currently implicit. A server callback or PKCE flow needs its own implementation and verification.

Both public settings empty select demo, valid public settings select connected accounts and invalid settings display a setup error. Configuration validity does not prove a connection or schema exists.

The bundled migration is an initial installation. It refuses conflicts instead of replacing unknown objects. Local fixtures and mocked account tests do not prove migration execution, access isolation or hosted account delivery. Use [backend verification](backend-verification.md) on a disposable project for that evidence.

## Loading and design ownership

The loaded palette is the scoped theme. The theme provider owns a shared persisted visual style alongside light or dark mode and the saved Shoot accent. Reference and Shoot affect every route and portalled control. [index.html](../index.html) also supplies initial background colours before React loads. Review those colours with a palette change. Arc foundation CSS is a reference only. Controls use their component props and CSS module states. Shared values are not duplicated in sections.

Brand config updates the running title and description, but the initial HTML metadata is maintained separately. Literal product copy remains in Landing and Settings. A complete rename needs a source search and refreshed screenshots rather than a config edit alone. Follow [the rebrand recipe](ai-workflow.md#rebrand-or-change-appearance).

Skeletons are explicit components in [skeletons.tsx](../src/dashboard/sections/skeletons.tsx). They are used during code and initial data loading. The registry points to those components. A component that uses hooks must be rendered as a component rather than invoked as an ordinary function.

The landing preview renders the actual Overview section with its date controls and chart. It uses a separate sample adapter scope and omits setup tasks. Viewing it does not create a session or select the connected adapter. [Landing scope rules](../src/landing/AGENTS.md) record entry behavior, responsive checks and the optional saved captures.

## Verification limits

Read [the verification matrix](ai-workflow.md#verification). [package.json](../package.json) is authoritative for scripts. The import checker protects specific boundaries. It does not prove security or inspect arbitrary runtime indirection. The documentation checker validates supported local references. It does not prove every sentence or editor configuration is correct.
