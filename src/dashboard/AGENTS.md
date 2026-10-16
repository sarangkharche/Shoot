# Dashboard contracts

Read the [root instructions](../../AGENTS.md) and any applicable ancestor instructions first.

1. [section-registry.tsx](section-registry.tsx) owns section ids, labels, navigation, command destinations, lazy loaders, skeletons, phone placement and accepted views. `SectionId` derives from this registry. Check contextual actions when removing a destination.

2. Each section default exports a component accepting [SectionProps](types.ts). Use its `go(section, view)` function for section changes and Settings tabs. [navigation.ts](navigation.ts) keeps the URL, selected view and browser history together.

3. A query that opens a dialog must be cleared on cancel, dismissal and successful completion. Follow `closeDraft` in [Projects](sections/projects.tsx) and `closeSampleMember` in [Team](sections/team.tsx). Otherwise a remount can reopen the dialog.

4. Render the registry skeleton as a React component, such as `<Skeleton />`. Do not call `Skeleton()` directly because a skeleton can use hooks. The shell and section use the same component from [skeletons.tsx](sections/skeletons.tsx).

5. Read the relevant `data.errors` resource in each section. Aggregate `data.error` belongs to the shell notice. Preserve successful resources and keep Settings appearance controls and demo outage recovery reachable when reads fail.

6. `data.loading` is the initial load. Use `data.refreshing` for later retries without replacing content with another full skeleton. [LoadError](sections/states.tsx) already connects its action to this pending state.

7. After a confirmed profile save call `data.setProfile(profile)`. The form and displayed user name share this cache. Collection mutations call `data.reload()`. Follow [Settings](sections/settings.tsx) and the [data contract](../data/AGENTS.md).

8. Layout changes need matching `data-skel` regions in the section and its shaped skeleton. Use the geometry rules in the [design spec](../../docs/design-spec.md) and check the actual responsive result.
