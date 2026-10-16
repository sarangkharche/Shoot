# Working in Shoot

Shoot is a dashboard starter kit: React, Vite, Arc components, optional Supabase auth.

- Read `docs/design-spec.md` before you change an interface. It holds the tokens, type, spacing, motion and dashboard rules.
- Use an Arc component from `src/components/arc` before writing a custom piece. Import it. Do not copy its markup or restyle it.
- Colours come from tokens in `src/theme/arc-scope.css`. Do not write a colour in a component.
- The dashboard reads and writes only through `DataAdapter` in `src/data/types.ts`. Sections never import Supabase directly.
- New dashboard sections: add a file under `src/dashboard/sections/`, add its id to `SectionId` in `types.ts`, register it in `Dashboard.tsx` (the `loaders` map and `navItems`) and give it a skeleton in `sectionSkeletons`. Add it to `PhoneTabs.tsx` if it needs a tab, and to `shell-extras.tsx` for the command palette.
- Loading states are shaped skeletons that occupy exactly the boxes of the content they stand for. When you add or change a section, update its skeleton in `src/dashboard/sections/skeletons.tsx`, mark matching regions with `data-skel`, and run `npm run check:skeletons`. The rules are in `docs/design-spec.md`, "Skeletons".
- Every section handles loading, empty, failed and done. Reads that can fail use `LoadError`. See "States" in the spec.
- Modals and pop-ups follow the timings in "Modals and pop-ups" in the spec. Do not add backdrop blur, stagger on open, or a long spring.
- Run `npm run build`, `npm run check:skeletons` and `npm run check:contrast` before you finish.
- Never commit `.env`. Only the anon key belongs in the browser. Never ship the service role key.
