# Shoot craft audit

Reviewed on 16 October 2026. Scope: the landing, account and recovery pages, the component gallery, all five dashboard sections, all Settings views and the shared controls they use. The [research](craft-research.md) records the sources, reasoning and limits behind this work.

## What the audit found

| Priority | Finding and user impact | Change | Regression evidence |
| --- | --- | --- | --- |
| P1 | Settings remounted after each tab change. Keyboard focus disappeared and repeated arrow navigation stopped. | Keep sections mounted across view changes and retain URL based navigation. | [Interaction checks](../tests/craft-interactions.spec.ts) cover repeated keyboard navigation and history. |
| P1 | Controlled project and team dialogs had no explicit trigger to restore focus to. Reopening a closing command palette could also replace its original focus target with its own input. | The owned Dialog records a suitable external opener, retains it during interrupted exits and respects explicit triggers and caller focus overrides. | Ordinary closure, query dismissal, interrupted reopening and command palette handoff have separate interaction checks. |
| P2 | A profile save could replace text entered while the older request was pending. | Guard the editable fields during the confirmed save operation. Account and password forms use the same pending principle. | A deferred local save fixture verifies field protection. No hosted write is performed. |
| P2 | Multi select moved a visual highlight without an accessible active option. Option Tab stops broke the keyboard model. | Keep focus on a combobox trigger with linked option identifiers, selected state, disabled option skipping and consistent Escape, Tab and clear behavior. | Keyboard, pointer and focus recovery checks use the real component. |
| P2 | Crossing the phone breakpoint replaced the dashboard tree and could discard an unsaved draft. | Keep one split panel tree and change the shell through its public panel classes. Hide the phone navigation pane and its separator from interaction. | [Audit checks](../tests/craft-audit.spec.ts) retain the same input nodes and values across widths and preserve desktop split state. |
| P2 | Dashboard controls, labels, cells and portal content used different type sizes. The gallery showed a different version of the same components. | Share default 13px / 20px body and control roles plus 12px / 16px metadata roles. Shared tokens use relative units to retain text scaling. Match the shaped loading regions. | [Layout checks](../tests/craft-layout.spec.ts) measure real labels, fields, cells, helpers and a portalled option. Existing [palette checks](../tests/palette.spec.ts) verify shared controls and growing button labels with larger text. |
| P2 | Appearance labels sat farther from their controls than adjacent preference groups. | Use an 8px internal preference gap and 24px between groups. Keep ordinary field spacing at 16px. | Layout checks measure the actual grouping relationships. |
| P2 | The Analytics range changed daily charts while source totals still covered the full sample window. | Show the independent source period beside the chart and in its accessible name. | Audit checks preserve the source totals while changing the daily range. |
| P2 | A shared error said figures failed even when the failed resource was a profile, member list or project list. | Say which general resource class failed accurately and retain specific section recovery. | Existing data failure and recovery checks remain part of the full suite. |
| P2 | Frequent copy, tab and command feedback used long local transitions. Phone account menus added delayed child entrances. Drawer backdrops also used blur. | Use short local transitions, show menu rows with their panel and dim the backdrop. Preserve prompt Dialog motion and global chart springs. | [Motion checks](../tests/craft-motion.spec.ts) cover normal and reduced motion, rapid input, interruption, long labels and copy feedback. |
| P2 | Account form code loaded on the landing even when it was not needed. Gallery navigation also rendered unchanged live previews again. | Split account code by route. Reuse memoized gallery examples and defer filtering work while keeping the search input immediate. | Account loading, failure recovery, gallery filtering and history checks cover the changed paths. Production asset measurements are recorded below. |
| P2 | Initial gallery anchor restoration could finish after a person opened a control and steal focus, closing that control. | Check for an active task control both before scheduling and immediately before initial focus restoration. Explicit history and hash navigation retain their focus behavior. | Two held font readiness fixtures cover interaction before readiness and between scheduling and focus. Both reproduce the relevant failure before the complete fix. Existing deep link and history checks remain. |
| P3 | Account spacing relied on negative margins and some landing copy promised more than a starter provides. Small adjacent touch actions had little room. | Group the account heading explicitly, use readable account input text, soften the unsupported setup promises and enlarge targeted coarse pointer hit areas. | Account, narrow layout and coarse pointer checks cover the affected surfaces. |

## Verified strengths to retain

1. The maintained palette already separates text, controls, focus and decorative roles. Both themes and all supported accents have an existing rendered contrast check.
2. Data reads preserve successful resources when another resource fails. Later refreshes retain content and expose pending actions. Existing regressions cover stale responses, storage failures and recovery.
3. Dialog already has prompt opacity, a shorter exit and an interruptible movement path. This audit preserves those timings.
4. The 1040px dashboard content frame, 1080px landing frame and narrower account and Settings forms form a coherent hierarchy. No replacement visual system is needed.
5. Setup examples already contain real line breaks. An initial source reading incorrectly treated escaped tool output as literal content. The audit excludes that false positive and checks rendered and copied text through the interface.
6. The mechanical source scan flagged the shared image wrapper for a missing source. Its required `ArcImageProps.src` is forwarded through `{...props}` to the image. Source inspection confirmed this is a scanner false positive, so the valid wrapper is unchanged.

## Verification record

The final `CI=1 npm run check` passed under Node 24.22.0 after the complete source and asset changes. It includes 44 Node tests and 93 Chromium browser tests with no final failures or retries, the production build, direct route and missing asset checks, 4,784 rendered contrast pairs across both themes and all eight accents and the loading layout comparison for five sections at four widths. Every measured loading box stayed within the maintained 2px tolerance. Documentation and import boundary checks also passed.

The gallery race checks passed across three repeated focused runs before the final suite. Final visual captures show the actual local landing, component gallery, desktop Overview, tablet Projects and mobile Analytics. Account forms and Appearance were reviewed in light and dark. The landing's six saved demo images were refreshed through the existing capture script.

| Area | Evidence | Scope |
| --- | --- | --- |
| Type and grouping | Real computed sizes, line heights and gaps | Dashboard, gallery, forms, a portalled option and Appearance |
| Responsive layout | Browser checks at 320, 390, 768, 1024 and 1440 CSS pixels in both themes | Public pages, dashboard sections and Settings views |
| Input continuity | Keyboard, pointer, pending state and responsive draft checks | Local sample data and isolated fixtures |
| Adaptation | Text spacing overrides, shared controls at doubled root text size and 200 percent CSS enlargement | Local stress checks rather than certification of every assistive technology |
| Motion | Normal motion and reduced motion checks with rapid interaction | Chromium emulation and real owned components |
| Loading layout | Maintained geometry comparison | Five sections at four widths with the existing 2px tolerance |
| Data and accounts | Existing isolated browser and Node tests | No live account, email or database operation |

## Performance measurement

The initial production landing loaded 635,204 bytes of JavaScript across its entry and shared button chunks before this audit. The final production entry and shared chunk total 623,835 bytes, a reduction of 11,369 bytes or 1.79 percent. Both measurements count the entry and JavaScript preload files in production `index.html` rather than development modules.

| Initial JavaScript | Before | After | Reduction |
| --- | --- | --- | --- |
| File bytes | 635,204 | 623,835 | 1.79 percent |
| Local gzip bytes | 188,222 | 185,220 | 1.59 percent |

Both gzip totals use the same local function under Node 24.22.0. This is a modest asset saving, not evidence of a large speed improvement. Account form code now has its own route chunk. The complete application still has shared dependencies.

Fresh local Chromium contexts at 1440 by 1000 CSS pixels and four times CPU slowdown were also collected for the landing, gallery and sign in. Each waited for its heading, fonts and network idle. All three final routes completed without page errors.

| Route JavaScript observed in the browser | Before | After |
| --- | --- | --- |
| Landing | 635,204 bytes | 623,835 bytes |
| Components | 1,003,494 bytes | 1,001,717 bytes |
| Sign in | 635,204 bytes | 636,027 bytes |

The sign in route loads its form chunk on demand and its total is slightly larger. Moving work off the landing does not remove it from the application. In the final gallery sample a search for Task rows completed in 183.2ms including automation overhead with no observed long task during that interaction.

These samples help find work on the main thread. They do not establish field INP, a production percentile or a result on a physical device. A single sample with other local activity is not a controlled timing benchmark, so this report does not claim a percentage latency improvement.

## Practical limits

This is a local interface and behavior audit. It does not establish complete WCAG conformance or prove how every screen reader behaves. Touch enabled browser checks do not replace testing a physical phone or tablet. The [backend verification guide](backend-verification.md) remains the source for disposable account, schema, email and access isolation checks.

The changes stay local until separately published. The reviewed product identity and [design contract](design-spec.md) remain the authority for future screens.
