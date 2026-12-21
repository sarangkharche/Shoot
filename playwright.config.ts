import { existsSync } from 'node:fs'
import { defineConfig } from '@playwright/test'

// Separate origins keep the archived fixtures independent of V3, even with storage blocked.
const studioOnly = process.env.SHOOT_STUDIO_TESTS === '1' || !existsSync('.shoot-v3-release')
const origin = (port: number) => 'http://127.0.0.1:' + port
const server = (port: number, legacy: boolean, site = false) => ({
  command: 'npx --no-install vite --host 127.0.0.1 --port ' + port + ' --strictPort' + (site ? ' --mode site' : ''),
  url: origin(port),
  reuseExistingServer: false,
  env: { SHOOT_LEGACY_FIXTURES: legacy ? '1' : '0', VITE_SUPABASE_URL: '', VITE_SUPABASE_PUBLISHABLE_KEY: '', VITE_SUPABASE_ANON_KEY: '' },
})
const studioPort = studioOnly ? 3100 : 3101
const studio = {
  name: 'studio',
  testMatch: ['**/*-v3.spec.ts', '**/auth.spec.ts', '**/data.spec.ts', '**/catalog-reference.spec.ts', '**/component-reference.spec.ts'],
  use: { baseURL: origin(studioPort) },
}

export default defineConfig({
  testDir: './tests',
  projects: studioOnly ? [studio] : [
    { name: 'classic', testMatch: '**/*.spec.ts', testIgnore: ['**/*-v3.spec.ts', '**/version-switch.spec.ts'], use: { baseURL: origin(3100) } },
    studio,
    { name: 'website', testMatch: ['**/version-switch.spec.ts', '**/visual-style.spec.ts', '**/settings-skeleton.spec.ts', '**/starter.spec.ts', '**/design-systems.spec.ts'], use: { baseURL: origin(3102) } },
  ],
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    viewport: { width: 1280, height: 900 },
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: studioOnly ? server(studioPort, false) : [server(3100, true), server(studioPort, false), server(3102, false, true)],
})
