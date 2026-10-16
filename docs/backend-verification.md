# Backend verification

Local tests use isolated fixtures and a mocked auth boundary. They do not prove a hosted Supabase installation works. Complete this walkthrough on a disposable project before releasing a connected product.

## Prepare

1. Select a fresh disposable project. Record its ref and the application revision being tested. Use no customer data.
2. Review `supabase/migrations/20260101000000_shoot_starter.sql`. Its preflight refuses existing starter tables and custom signup hooks. Existing applications need a separate migration review.
3. Run `npm run setup` with the project's URL and publishable key. Apply the schema only after confirming the target project.
4. Confirm setup reports the actual schema result. Verify both tables exist, row security is enabled and the authenticated role has the intended grants.
5. Configure the account Site URL and allowed redirects. Include the actual origin's `/sign-in` and `/reset-password` paths.
6. Restart the app. Confirm the configuration is recognised and successful profile and project reads establish readiness.

## Account journey

1. Create account A using an inbox you control. Verify the confirmation notice and email link. Open it and sign in.
2. Refresh a protected route and confirm the session restores. Open a second tab and confirm the expected session behaviour.
3. Save profile fields. Navigate away and return. Confirm the saved fields and displayed name agree.
4. Create, edit and delete a project. Refresh after each action and confirm persistence.
5. Sign out. Confirm protected routes return to the account page. Test an unavailable account service and check that the outcome is accurately explained.
6. Request password recovery. Open the emailed link on `/reset-password`, save a new password and sign in with it. Verify an expired or reused link gives a recovery action.
7. Test confirmation resend using an unconfirmed test account. Do not infer delivery from a successful API response alone.
8. Check that Team, analytics and activity remain marked as samples. A sample member action must not claim that an invitation was delivered.

The current browser client uses Supabase's implicit email link flow. PKCE and server rendered callback handlers are outside this starter's verified contract. Verify the actual email template, redirect settings and link flow together before changing them.

## Access isolation

1. Create account B. Give A and B separate projects and profile values.
2. Using each user's authenticated client, verify that only their own project rows are returned.
3. Attempt to read, update and delete the other account's project by its known id. Verify no other user's row is returned or changed.
4. Attempt to read or update the other profile. Verify the same isolation.
5. Verify unauthenticated requests cannot read either account's private rows.
6. Sign into A and B in separate browser contexts. Confirm local sample edits are scoped to their respective accounts.

## Deployment journey

1. Open and refresh each account route and a dashboard section directly on the selected preview host.
2. Verify a nonexistent asset returns 404 rather than the app HTML.
3. Repeat confirmation and password recovery using that deployment's configured redirects.
4. Record the tested revision, project, host, date, results and any failures. Keep credentials and reset links out of reports and commits.

## Migration compatibility

The bundled migration supports a fresh project. Its refusal on an existing application is deliberate. Test refusal against disposable fixtures containing an unrelated signup hook or conflicting tables. Verify the transaction leaves those objects unchanged.

For an existing Shoot installation, inspect its migration history, table definitions, policies and signup hooks first. Prepare a reviewed forward migration. A new trigger name alone does not prove safe coexistence with an existing handler.
