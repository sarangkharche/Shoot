# Account contracts

Read the [root instructions](../../AGENTS.md) and any applicable ancestor instructions first.

1. [auth.tsx](auth.tsx) owns account operations and session state. Forms and Settings call `useAuth` methods. `openDemo` is the explicit sample entry point and does not accept arbitrary account credentials.

2. [AuthPage.tsx](AuthPage.tsx) handles sign in, sign up, requesting recovery and setting a new password. Preserve pending controls, confirmation resend and actionable invalid link guidance. A successful API request alone does not prove an email reached an inbox.

3. Confirmation and resend return to the current origin plus `/sign-in`. Password recovery returns to the current origin plus `/reset-password`. Keep these paths aligned with [the router](../lib/router.tsx) and the configured Supabase redirect allowlist.

4. A normal existing session does not establish recovery intent. Recovery needs this tab's link evidence or its valid recovery marker. Do not let an unrelated `PASSWORD_RECOVERY` event from another tab enable the recovery form.

5. The `shoot-password-recovery` marker in session storage contains only user id and expiry. It contains no access or refresh token. Keep it tied to the current user and clear it after password update or sign out. Clean sensitive link parameters without displaying their values.

6. Keep bootstrap and link failures in `error`. Sign out operation failures throw for the dashboard notification. `signOutWarning` carries uncertain or device only outcomes across navigation. `retrySession` is not a retry of remote session revocation.

7. The current client uses the implicit email link flow. [Auth regressions](../../tests/auth.spec.ts) replace the client boundary and never send mail. PKCE or server callbacks need their own implementation and verification before claiming support.

8. Hosted confirmation, recovery, sign out and account isolation remain separate checks in [backend verification](../../docs/backend-verification.md). Keep that distinction when reporting test results.
