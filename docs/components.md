# Components

Shoot owns the included Arc source. Use an existing component before adding a custom interface piece. Import the component and use its supported props. Shared styling changes belong in the component or theme.

## Patterns used by the app

| Pattern | Existing example |
| --- | --- |
| Account fields and password visibility | `src/auth/AuthPage.tsx` |
| Section title and action | `src/dashboard/sections/projects.tsx` |
| Search, filtering and sortable rows | `src/dashboard/sections/projects.tsx` |
| Mutation dialog and confirmation | `src/dashboard/sections/projects.tsx` |
| Per resource recovery | `src/dashboard/sections/states.tsx` |
| Profile form and save feedback | `src/dashboard/sections/settings.tsx` |
| Charts and accessible values | `src/dashboard/sections/analytics.tsx` |
| Shaped loading regions | `src/dashboard/sections/skeletons.tsx` |
| Phone navigation and drawer | `src/dashboard/PhoneTabs.tsx` |
| Notifications and command navigation | `src/dashboard/shell-extras.tsx` |

## Optional inventory

Card, checkbox, multi select, number field, pagination, password strength, progress, scroll area and textarea components are included for extension. They are not all used by the default dashboard. Keeping their source does not mean the production app imports them.

Remove an optional component only after checking imports and its supporting styles. Do not claim bundle savings from source deletion without measuring the build.

## Placement and states

Use the spacing and type roles in `docs/design-spec.md`. Show keyboard focus on every route. Keep compact controls visually consistent with adequate space around their hit areas. Each real operation needs pending feedback, a confirmed result and a useful failure path.

Tables adapt to their own available width. Long text can wrap naturally while numeric values stay intact. Horizontal scrolling inside an intentional control is separate from accidental page overflow.
