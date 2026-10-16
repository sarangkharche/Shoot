# Database contracts

Read the [root instructions](../AGENTS.md) and any applicable ancestor instructions first.

1. The [initial migration](migrations/20260101000000_shoot_starter.sql) supports a fresh project. Its transaction and preflight refuse existing starter relations, the reserved index, `shoot_private` or any custom INSERT hook on `auth.users`, including disabled hooks. Do not remove unknown objects to force it through.

2. Existing installations need a separately reviewed forward migration. Inspect migration history, data, table definitions, policies, privileges and all signup hook functions first. Replaying or rewriting the initial migration is not an upgrade strategy.

3. Preserve owner isolation on profiles and projects. Review policy conditions and explicit authenticated privileges together. The browser adapter's behavior does not establish that database access rules are correct.

4. The signup trigger creates a profile before a browser session exists. Its function stays in the private schema with a fixed empty search path, qualified table references and direct client execution revoked. Preserve this purpose when changing account creation.

5. Setup and migration fixtures do not prove that a hosted schema was applied. Follow [backend verification](../docs/backend-verification.md) on an explicitly selected disposable project. Never use a live customer project for tests.

6. Record observed migration, authentication and account isolation results separately from local checks. Hosted delivery and deployment proof remain pending until that walkthrough has actually completed. Keep credentials and account links out of reports.
