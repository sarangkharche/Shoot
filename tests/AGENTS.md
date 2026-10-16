# Test contracts

Read the [root instructions](../AGENTS.md) and any applicable ancestor instructions first.

1. [package.json](../package.json) separates Node fixtures in `*.test.mjs` from Playwright cases in `*.spec.ts`. `npm test` runs both. Use the smallest relevant regression while changing behavior then complete the applicable repository checks.

2. [setup.test.mjs](setup.test.mjs) injects temporary environment files, answers and CLI outcomes. Keep those fixtures isolated. They must not execute real Supabase commands or change a developer's environment file.

3. [playwright.config.ts](../playwright.config.ts) uses a local server on port 3100. It blanks `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` and `VITE_SUPABASE_ANON_KEY`. Preserve that isolation even when the developer has real credentials configured.

4. Use real local interface interactions for browser claims. [starter.spec.ts](starter.spec.ts) checks fresh entry and keyboard focus. [layout.spec.ts](layout.spec.ts) exercises responsive pages and project changes. Seeded sessions alone do not prove the first visit journey works.

5. Wait for confirmed mutation completion before reloading or checking persistence. Prefer an observed result or a condition assertion over a fixed delay. Keep pending, failure and recovery checks meaningful.

6. Give concurrent Playwright processes distinct `--output` directories outside each other's output trees. One runner cleans its output directory and can otherwise delete another runner's traces.

7. [auth.spec.ts](auth.spec.ts) replaces the auth client boundary and sends no email. [data.spec.ts](data.spec.ts) checks storage failures, partial reads, stale results and local interface recovery. Do not describe these tests as real email delivery or hosted database proof.

8. Use the separate [backend walkthrough](../docs/backend-verification.md) for authorised disposable account and database verification. Keep real tokens, customer data and emailed links out of fixtures and test artifacts.

9. [The palette fixture](fixtures/palette.html) imports real Arc components without App or an account provider. Extend its measured roles when introducing a new pairing. Keep supported contrast, category distinction, browser emulation and physical device evidence separate. Read [the palette contract](../docs/palette.md) for limits.
