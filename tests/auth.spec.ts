import { test, expect, type Page } from '@playwright/test'

type Scenario = { session?: boolean; failBootstrap?: boolean; signOutFailure?: boolean; preserveLocalSession?: boolean }

async function authHarness(page: Page, scenario: Scenario = {}, path = '/') {
  await page.route(/\/src\/main\.tsx(?:\?.*)?$/, (route) => route.fulfill({ contentType: 'application/javascript', body: 'export {}' }))
  // Replace the client boundary. These tests cannot contact Supabase or send mail.
  await page.route(/\/src\/lib\/supabase\.ts(?:\?.*)?$/, (route) => route.fulfill({
    contentType: 'application/javascript',
    body: `
      export const configurationError = '';
      export const hasSupabase = true;
      const scenario = ${JSON.stringify(scenario)};
      const session = { access_token: 'recovery-token', expires_at: Math.floor(Date.now()/1000)+3600,
        user: { id: 'user-a', email: 'person@example.com', user_metadata: { full_name: 'Person' } } };
      let current = scenario.session ? session : null;
      window.authBootstrapFails = Boolean(scenario.failBootstrap);
      const listeners = new Set();
      window.authCalls = [];
      window.emitAuth = (event, active = true) => { current = active ? session : null; for (const listener of listeners) listener(event, current); };
      export const supabase = { auth: {
        getSession: async () => window.authBootstrapFails
          ? { data: { session: null }, error: { message: 'Network unavailable' } }
          : { data: { session: current }, error: null },
        onAuthStateChange: (listener) => { listeners.add(listener); return { data: { subscription: { unsubscribe: () => listeners.delete(listener) } } }; },
        signInWithPassword: async (input) => { window.authCalls.push(['signIn', input]); window.emitAuth('SIGNED_IN'); return { data: { session }, error: null }; },
        signUp: async (input) => { window.authCalls.push(['signUp', input]); return { data: { session: null }, error: null }; },
        signOut: async () => { if (!scenario.preserveLocalSession) window.emitAuth('SIGNED_OUT', false); return { error: scenario.signOutFailure ? { message: 'Network unavailable' } : null }; },
        resetPasswordForEmail: async (...input) => { window.authCalls.push(['reset', ...input]); return { error: null }; },
        resend: async (input) => { window.authCalls.push(['resend', input]); return { error: null }; },
        updateUser: async (input) => { window.authCalls.push(['update', input]); return { error: null }; }
      } };
    `,
  }))
  await page.goto(path)
  await page.evaluate(async () => {
    const { default: React } = await import('/node_modules/.vite/deps/react.js')
    const { default: { createRoot } } = await import('/node_modules/.vite/deps/react-dom_client.js')
    const { AuthProvider, useAuth } = await import('/src/auth/auth.tsx')
    const element = document.createElement('div')
    document.body.append(element)
    function Probe() {
      const auth = useAuth()
      Object.assign(window, { authTest: auth })
      return React.createElement('output', { 'data-testid': 'auth-state' }, JSON.stringify({ status: auth.status, error: auth.error, signOutWarning: auth.signOutWarning, recovery: auth.recovery }))
    }
    createRoot(element).render(React.createElement(AuthProvider, null, React.createElement(Probe)))
  })
  await expect(page.getByTestId('auth-state')).not.toContainText('"status":"loading"')
}

test('session bootstrap failures are actionable and retry can recover', async ({ page }) => {
  await authHarness(page, { failBootstrap: true })
  await expect(page.getByTestId('auth-state')).toContainText('Check your connection')
  await page.evaluate('window.authBootstrapFails = false; window.authTest.retrySession()')
  await expect(page.getByTestId('auth-state')).toContainText('"error":""')
  await expect(page.getByTestId('auth-state')).toContainText('"status":"signed-out"')
})

test('a normal signed in session on the reset route is not a recovery session', async ({ page }) => {
  await authHarness(page, { session: true }, '/reset-password')
  await expect(page.getByTestId('auth-state')).toContainText('"recovery":false')
  await page.evaluate("window.emitAuth('PASSWORD_RECOVERY')")
  await expect(page.getByTestId('auth-state')).toContainText('"recovery":false')
})

test('reset and confirmation emails use the explicit local return routes', async ({ page }) => {
  await authHarness(page)
  await page.evaluate("window.authTest.resetPassword('person@example.com')")
  await page.evaluate("window.authTest.resendConfirmation('person@example.com')")
  await page.evaluate("window.authTest.signUp('Person', 'person@example.com', 'new password')")
  const calls = await page.evaluate('window.authCalls')
  const origin = new URL(page.url()).origin
  expect(calls).toContainEqual(['reset', 'person@example.com', { redirectTo: `${origin}/reset-password` }])
  expect(calls).toContainEqual(['resend', { type: 'signup', email: 'person@example.com', options: { emailRedirectTo: `${origin}/sign-in` } }])
  expect(calls).toContainEqual(['signUp', { email: 'person@example.com', password: 'new password', options: { data: { full_name: 'Person' }, emailRedirectTo: `${origin}/sign-in` } }])
})

test('a remote sign out failure preserves the actual local signed out state and reports the limitation', async ({ page }) => {
  await authHarness(page, { session: true, signOutFailure: true })
  const message = await page.evaluate('window.authTest.signOut().then(() => "", (error) => error.message)')
  expect(message).toContain('signed out on this device')
  await expect(page.getByTestId('auth-state')).toContainText('"status":"signed-out"')
  expect(await page.evaluate('window.authTest.error')).toBe('')
  expect(await page.evaluate('window.authTest.signOutWarning')).toContain('We could not confirm sign out on your other devices')
  expect(await page.evaluate('window.authTest.signOutWarning')).toContain('Sign in when your connection returns and sign out again to retry')
  await page.evaluate("window.authTest.signIn('person@example.com', 'password')")
  expect(await page.evaluate('window.authTest.signOutWarning')).toBe('')
})

test('a failed sign out that keeps the local session stays an operation error', async ({ page }) => {
  await authHarness(page, { session: true, signOutFailure: true, preserveLocalSession: true })
  const message = await page.evaluate('window.authTest.signOut().then(() => "", (error) => error.message)')
  expect(message).toContain('Could not sign out')
  await expect(page.getByTestId('auth-state')).toContainText('"status":"signed-in"')
  expect(await page.evaluate('window.authTest.error')).toBe('')
  expect(await page.evaluate('window.authTest.signOutWarning')).toBe('')
})

test('invalid reset link details are removed without exposing them in the error', async ({ page }) => {
  await authHarness(page, {}, '/reset-password#error=access_denied&error_code=otp_expired&error_description=private-detail&access_token=private-token')
  await expect(page.getByTestId('auth-state')).toContainText('This link is invalid or has expired')
  await expect(page.getByTestId('auth-state')).not.toContainText('private-detail')
  expect(page.url()).not.toContain('private-token')
  expect(page.url()).not.toContain('error_code')
})

test('a valid recovery session survives a same tab reload without authorising another tab', async ({ page }) => {
  await authHarness(page, { session: true }, '/reset-password#type=recovery&access_token=recovery-token&refresh_token=placeholder')
  await expect(page.getByTestId('auth-state')).toContainText('"recovery":true')
  const marker = await page.evaluate(() => JSON.parse(sessionStorage.getItem('shoot-password-recovery') ?? 'null'))
  expect(Object.keys(marker).sort()).toEqual(['expires', 'id'])
  expect(marker.id).toBe('user-a')
  expect(typeof marker.expires).toBe('number')
  expect(page.url()).not.toContain('access_token')
  await page.reload()
  // Mount another probe after reload. The recovery marker is scoped to this tab.
  await authHarness(page, { session: true }, '/reset-password')
  await expect(page.getByTestId('auth-state')).toContainText('"recovery":true')
  const other = await page.context().newPage()
  await authHarness(other, { session: true }, '/reset-password')
  await expect(other.getByTestId('auth-state')).toContainText('"recovery":false')
  await other.evaluate("window.emitAuth('PASSWORD_RECOVERY')")
  await expect(other.getByTestId('auth-state')).toContainText('"recovery":false')
  await page.evaluate("window.authTest.updatePassword('new password')")
  await expect(page.getByTestId('auth-state')).toContainText('"recovery":false')
  await other.close()
})
