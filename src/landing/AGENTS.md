# Landing preview contracts

Read the [root instructions](../../AGENTS.md) and any applicable ancestor instructions first.

1. [Landing.tsx](Landing.tsx) displays [DashboardPreview.tsx](DashboardPreview.tsx), which renders the actual dashboard Overview section. Keep its date range, metrics and chart interactive. Do not draw a separate imitation of the dashboard.

2. The preview uses the existing demo adapter with the separate `landing-preview` scope. It never selects the connected adapter, creates a session or changes dashboard records. Keep sample labels visible. Setup tasks are omitted in embedded Overview and its matching skeleton.

3. Preserve the existing entry behavior: a signed in visitor opens the dashboard, intentional demo entry calls `openDemo` and a connected signed out visitor reaches sign up. The preview's Open dashboard control uses that same flow. Public identity and resource links come from [brand/config.ts](../brand/config.ts).

4. Keep responsive sizing in [landing.css](landing.css). The preview uses the dashboard's compact roles scoped to `.arcdash-preview` without applying dashboard layout to the whole document. Check the full page at 320, 390, 768, 1024 and 1440 pixels in both themes. Keep chart keyboard access and reduced motion intact.

5. The six saved dashboard images in [public/images](../../public/images) remain optional captures of the real demo, rather than the landing preview. Run `npm run capture:dashboard` to refresh them when needed. Capture desktop at 1440 × 1000, tablet at 768 × 960 and phone at 390 × 844 CSS pixels with device scale 2 in both themes. Do not edit captures to invent an interface or include personal or live account data.

6. The Style control uses [StyleSwitch](../theme/StyleSwitch.tsx) and the shared theme provider. Reference and Shoot apply to both the landing and dashboard. Keep that choice separate from light and dark mode. Palette values belong in the maintained token source, not landing overrides.
