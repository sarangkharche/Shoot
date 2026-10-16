# Shoot

A dashboard starter kit. Clone it, run it, make it yours.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/dashboard-dark.png">
  <img alt="The Shoot dashboard overview, with key figures, a visits chart, top projects and recent activity" src="docs/images/dashboard-light.png">
</picture>

Sign-in and sign-up, a full dashboard with a command palette and notifications, light and dark themes, a phone layout, and demo data. It runs with no setup. One command connects it to your own Supabase project.

## Quickstart

```bash
git clone https://github.com/sarangkharche/Shoot.git
cd Shoot
npm install
npm run dev
```

Open http://localhost:3000, choose **Open the demo**, and sign in with any email and password. Your edits are kept in the browser.

## Connect Supabase

```bash
npm run setup
```

It asks for your project URL and anon key (Project Settings, API), checks them, writes `.env`, and offers to apply the schema. It refuses a service role key, which must never reach the browser. Restart `npm run dev` and sign up.

If you would rather do it by hand, copy `.env.example` to `.env`, fill in the two values, then run `npx supabase link --project-ref <ref>` and `npx supabase db push`. The migration is `supabase/migrations/20260101000000_shoot_starter.sql`. It creates `profiles` and `projects`, protected by row-level security so each person sees only their own rows.

Team, analytics and activity stay sample data until you move them into tables of your own.

## What is inside

```
src/
  components/arc/     the Arc components the dashboard uses
  dashboard/          shell, phone tabs, command palette, checklist, sections
  data/               DataAdapter interface, demo adapter, Supabase adapter, sample data
  auth/               sign-in, sign-up, sign-out, demo session
  landing/            the home page
  theme/              arc-scope.css (every colour), dashboard.css (the dashboard)
scripts/              setup, skeleton check, contrast check
supabase/migrations/  profiles and projects with row-level security
docs/design-spec.md   the rules for extending the interface
```

## Make it yours

- **Colours and brand.** Edit `src/theme/arc-scope.css`. Every colour resolves to a token there, in light and dark. Replace the mark and name in `src/brand/brand.tsx` and `index.html`.
- **Add a section.** Create `src/dashboard/sections/yours.tsx` that default-exports a component taking `{ data, go }`. Register it in `Dashboard.tsx`, and give it a skeleton in `sections/skeletons.tsx`.
- **Your own data.** The dashboard only talks to the `DataAdapter` in `src/data/types.ts`. Copy the `listProjects` pattern in `src/data/supabase-adapter.ts` to move more into Supabase, or return your own adapter from `src/data/create-adapter.ts`.
- **Routes.** `src/lib/router.tsx` is a small History API router for four routes. Swap in React Router when you need more.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts Vite on port 3000 |
| `npm run build` | Type-checks and builds to `dist/` |
| `npm run preview` | Serves the build |
| `npm run setup` | Connects Supabase: writes `.env` and can apply the schema |
| `npm run check:skeletons` | Fails if a loading skeleton does not match the layout of its content |
| `npm run check:contrast` | Fails if text in the palette is under 4.5:1 contrast |

The skeleton check needs a browser: run `npx playwright install chromium` once.

## Working with an AI agent

`AGENTS.md` and `docs/design-spec.md` tell an agent how to extend Shoot consistently. Point your agent at them first.

## Notes

- The browser only ever holds the anon key. Never put the service role key in `.env`.
- Arc is copied into `src/components/arc`, so you own and can edit every file.

## Licence

MIT. See `LICENSE`.
