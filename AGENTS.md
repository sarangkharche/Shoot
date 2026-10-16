# Working in Shoot

Shoot is a dashboard starter kit: React, Vite, Arc components, optional Supabase auth.

- Read `docs/design-spec.md` before you change an interface. It holds the tokens, type, spacing, motion and dashboard rules.
- Use an Arc component from `src/components/arc` before writing a custom piece. Import it. Do not copy its markup or restyle it.
- Colours come from tokens in `src/theme/arc-scope.css`. Do not write a colour in a component.
- The dashboard reads and writes only through `DataAdapter` in `src/data/types.ts`. Sections never import Supabase directly.
- New dashboard sections: add a file under `src/dashboard/sections/`, register it in `Dashboard.tsx` (the `sections` map and `navItems`), the phone tabs in `PhoneTabs.tsx` if it needs one, and `shell-extras.tsx` for the command palette.
- Run `npm run build` before you finish. It type-checks and builds.
- Never commit `.env`. Only the anon key belongs in the browser. Never ship the service role key.
