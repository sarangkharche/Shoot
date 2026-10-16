# Shoot

A dashboard starter kit. Clone it, run it, make it yours.

It ships with a full dashboard built from [Arc](https://uiarc.dev) components, sign-in and sign-up, a landing page, light and dark themes, a phone layout, and demo data. It runs with no setup. Add two environment variables and it uses your own Supabase project for accounts.

## Quickstart

```bash
git clone https://github.com/sarangkharche/Shoot.git
cd Shoot
npm install
npm run dev
```

Open http://localhost:3000. Click **Try the demo**, enter any email and password, and the dashboard opens with sample data. Your edits are kept in the browser. **Settings, Appearance, Reset demo data** clears them.

## Connect your Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. Copy `.env.example` to `.env` and fill in the project URL and the **anon** key from Project Settings, API.
3. Apply the schema. Either run `npx supabase link` then `npx supabase db push`, or paste `supabase/migrations/20260101000000_shoot_starter.sql` into the SQL editor.
4. Restart `npm run dev`.

Sign-up and sign-in now use Supabase auth. Profiles and the Projects table are stored in your project, protected by row-level security so each person sees only their own rows. If email confirmation is on in your project, sign-up asks the person to open the link before signing in.

Team, analytics and activity are still sample data. See below to replace them.

## What is inside

```
src/
  components/arc/     the Arc components the dashboard uses
  dashboard/          shell, phone tabs, command palette and the five sections
  data/               DataAdapter interface, demo adapter, Supabase adapter, sample data
  auth/               sign-in, sign-up, sign-out, demo session
  landing/            the landing page
  theme/              arc-scope.css (all colours), dashboard.css (the dashboard)
supabase/migrations/  profiles and projects tables with row-level security
docs/design-spec.md   the rules for extending the interface
```

## Make it yours

- **Brand colours.** Edit `src/theme/arc-scope.css`. Every colour in the app resolves to a token there. Replace the mark and name in `src/brand/brand.tsx` and `index.html`.
- **Add a section.** Create `src/dashboard/sections/yours.tsx` that default-exports a component taking `{ data, go }`. Register it in `Dashboard.tsx`. `docs/design-spec.md` covers the layout rules.
- **Your own data.** The dashboard only talks to the `DataAdapter` in `src/data/types.ts`. To move team, metrics or activity into Supabase, copy the `listProjects` pattern in `src/data/supabase-adapter.ts`. To use another backend, return your own adapter from `src/data/create-adapter.ts`.
- **Loading states.** Every section has a shaped skeleton in `src/dashboard/sections/skeletons.tsx` that occupies the same boxes as the loaded content. Keep them in step with `npm run check:skeletons`. The rules are in `docs/design-spec.md`.
- **Routes.** `src/lib/router.tsx` is a small History API router for four routes. Swap in React Router when you need more.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts Vite on port 3000 |
| `npm run build` | Type-checks and builds to `dist/` |
| `npm run preview` | Serves the build |
| `npm run check:skeletons` | Fails if a skeleton does not match the layout of its content. Run `npx playwright install chromium` once first |

## Working with an AI agent

`AGENTS.md` and `docs/design-spec.md` tell an agent how to extend Shoot consistently. Point your agent at them first.

## Notes

- Shoot reads only the anon key in the browser. Never put the service role key in `.env`.
- Arc is copied into `src/components/arc`, so you own and can edit those files.
