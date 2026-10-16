# Data contracts

Read the [root instructions](../../AGENTS.md) and any applicable ancestor instructions first.

1. [DataAdapter](types.ts) is the dashboard backend boundary. [create-adapter.ts](create-adapter.ts) selects Supabase for a configured client with a signed in user and selects the browser demo otherwise. Extend these contracts together when adding real data.

2. [supabase-adapter.ts](supabase-adapter.ts) persists profiles and projects. Members, metrics and activity still use sample operations. Do not describe those operations as server persistence, delivered invitations or account access.

3. Keep saved value validation in [demo-adapter.ts](demo-adapter.ts). Preserve valid existing demo entries where safe. Invalid JSON or missing fields must not become trusted arrays or profiles through a TypeScript cast.

4. [browser-storage.ts](browser-storage.ts) retains the latest values in memory when browser storage fails. Keep the `storageWarning` and `subscribeStorage` feedback accurate. A successful change must remain readable during the visit even when it cannot survive a reload.

5. Connected samples use the authenticated user id as their storage scope. The unconnected demo keeps its existing demo storage key. Only the demo scope observes the simulated outage flag. Keep those boundaries separate.

6. `createShootStore` in [use-shoot-data.ts](use-shoot-data.ts) keeps successful resource reads and exposes individual errors. One load runs at a time. Repeated reloads queue one newer read and older results are not published over it.

7. Preserve the profile revision check when changing loading code. `setProfile` must protect a confirmed save from an older pending profile read. Initial `loading` and later `refreshing` have different interface behavior.

8. Use [data regression tests](../../tests/data.spec.ts) for storage failure, saved value validation, sample account separation, partial reads and stale result protection. These tests do not prove hosted database persistence.
