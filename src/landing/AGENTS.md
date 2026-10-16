# Landing preview contracts

Read the [root instructions](../../AGENTS.md) and any applicable ancestor instructions first.

1. [Landing.tsx](Landing.tsx) displays saved PNG captures of the real demo dashboard. The preview is neither a live dashboard embed nor a separately drawn imitation. Its six files use `dashboard-{desktop,tablet,mobile}-{light,dark}.png` in [public/images](../../public/images).

2. Capture desktop at 1440 × 1000, tablet at 768 × 960 and phone at 390 × 844 CSS pixels with device scale 2. Both light and dark themes are required at each size. The saved dimensions are 2880 × 2000, 1536 × 1920 and 780 × 1688 respectively.

3. Run `npm run capture:dashboard` for the six actual sample dashboard captures. It uses isolated demo entry, dismisses the existing checklist with `Dismiss` and the reminder with `Close reminder` through the interface and waits for data, fonts and the chart. Keep sample labels visible and exclude personal or live account data.

4. The `<picture>` uses the active theme. Its mobile source applies through 759px, its tablet source through 1023px and its fallback image is desktop. Keep each `srcSet`, filename and intrinsic `width` and `height` matched to the correct capture.

5. A dashboard appearance change that alters the preview needs fresh actual captures for every affected size and theme. Do not edit the saved images to invent a different interface. Review the rendered landing result after replacing them.

6. Keep responsive sizing in [landing.css](landing.css). The preview image fills its available width while retaining its aspect ratio. Check the full page at narrow phone, tablet and desktop sizes after changing its layout.

7. Preserve the existing entry behavior: a signed in visitor opens the dashboard, intentional demo entry calls `openDemo` and a connected signed out visitor reaches sign up. Public identity and resource links come from [brand/config.ts](../brand/config.ts).
