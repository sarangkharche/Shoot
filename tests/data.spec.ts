import { test, expect } from '@playwright/test'
import { createDemoAdapter, resetDemoData, setDemoFailure } from '../src/data/demo-adapter'
import { storageWarning } from '../src/data/browser-storage'
import { sampleProjects } from '../src/data/sample'
import { createShootStore } from '../src/data/use-shoot-data'
import type { DataAdapter, Profile } from '../src/data/types'

const defaults = { displayName: 'Demo', company: '', contactEmail: 'demo@example.com' }

test.beforeEach(() => {
  const values = new Map<string, string>()
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {
    setTimeout,
    localStorage: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
    },
  } })
  resetDemoData()
  setDemoFailure(false)
})

test('demo edits remain readable for this visit when storage is blocked', async () => {
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {
    setTimeout,
    get localStorage() { throw new Error('Storage blocked') },
  } })
  const adapter = createDemoAdapter(defaults)
  const project = await adapter.createProject({ name: 'Kept during this visit', owner: 'Demo', status: 'active' })
  expect((await adapter.listProjects()).some((item) => item.id === project.id)).toBe(true)
  expect(storageWarning()).toContain('close or reload')
})

test('invalid saved values recover safely while keeping valid existing changes', async () => {
  window.localStorage.setItem('shoot-demo-data', JSON.stringify({ projects: [sampleProjects[0], { id: 'bad-row' }], members: {}, profile: { displayName: 5 } }))
  const adapter = createDemoAdapter(defaults)
  expect(await adapter.listProjects()).toEqual([sampleProjects[0]])
  expect((await adapter.listMembers()).length).toBeGreaterThan(0)
  expect(await adapter.getProfile()).toEqual(defaults)
  window.localStorage.setItem('shoot-demo-data', '{broken json')
  expect((await adapter.listProjects()).length).toBeGreaterThan(0)
})

test('connected sample edits stay scoped to their account and ignore demo outages', async () => {
  const first = createDemoAdapter(defaults, 'account-a')
  const second = createDemoAdapter(defaults, 'account-b')
  await first.inviteMember('sample-only@example.com', 'member')
  setDemoFailure(true)
  expect((await second.listMembers()).some((member) => member.email === 'sample-only@example.com')).toBe(false)
  expect((await createDemoAdapter(defaults, 'account-a').listMembers()).some((member) => member.email === 'sample-only@example.com')).toBe(true)
})

test('one failed resource preserves successful resources and retry clears the scoped error', async () => {
  let failProjects = true
  const demo = createDemoAdapter(defaults, 'partial-read')
  const adapter: DataAdapter = { ...demo, listProjects: async () => { if (failProjects) throw new Error('Projects unavailable'); return [] } }
  const store = createShootStore(adapter)
  store.start()
  await expect.poll(() => store.snapshot().loading).toBe(false)
  expect(store.snapshot().errors).toEqual({ projects: 'Projects unavailable' })
  expect(store.snapshot().profile).toEqual(defaults)
  expect(store.snapshot().members.length).toBeGreaterThan(0)
  failProjects = false
  store.reload()
  expect(store.snapshot().refreshing).toBe(true)
  expect(store.snapshot().loading).toBe(false)
  await expect.poll(() => store.snapshot().refreshing).toBe(false)
  expect(store.snapshot().errors).toEqual({})
})

test('reloads coalesce and an older profile read cannot overwrite a confirmed save', async () => {
  let finishProfile: ((value: Profile) => void) | undefined
  let reads = 0
  const demo = createDemoAdapter(defaults, 'coalesced-read')
  const adapter: DataAdapter = { ...demo, getProfile: () => {
    reads += 1
    return reads === 1 ? new Promise<Profile>((resolve) => { finishProfile = resolve }) : Promise.resolve(defaults)
  } }
  const store = createShootStore(adapter)
  store.start()
  store.start()
  await expect.poll(() => reads).toBe(1)
  const saved = { ...defaults, displayName: 'Saved name' }
  store.setProfile(saved)
  finishProfile?.(defaults)
  await expect.poll(() => store.snapshot().loading).toBe(false)
  expect(store.snapshot().profile).toEqual(saved)
  store.reload()
  store.reload()
  store.reload()
  await expect.poll(() => store.snapshot().refreshing).toBe(false)
  expect(reads).toBe(3)
})

test('a demo outage can be stopped after navigation and refresh', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('shoot-demo-user', JSON.stringify({ id: 'demo-user', email: 'demo@example.com', name: 'Demo' }))
    localStorage.setItem('shoot-demo-notice-closed', '1')
  })
  await page.goto('/dashboard?section=settings&view=appearance')
  await page.getByRole('button', { name: 'Simulate a failed load', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Stop the simulated outage', exact: true }).first()).toBeEnabled()
  const nav = page.getByRole('navigation', { name: 'Dashboard', exact: true })
  await nav.getByRole('button', { name: 'Projects', exact: true }).click()
  await expect(page.getByText('Projects could not be loaded', { exact: true })).toBeVisible()
  await page.goto('/dashboard?section=settings&view=profile')
  await page.reload()
  await page.getByRole('button', { name: 'Stop the simulated outage', exact: true }).first().click()
  await expect(page.getByLabel('Company', { exact: true })).toBeVisible()
  await expect(page.getByText('Your profile could not be loaded', { exact: true })).not.toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('shoot-demo-fail'))).toBeNull()
})

test('a saved profile updates shared data and stays saved after section navigation', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('shoot-demo-user', JSON.stringify({ id: 'demo-user', email: 'demo@example.com', name: 'Demo' }))
    localStorage.setItem('shoot-demo-notice-closed', '1')
  })
  await page.goto('/dashboard?section=settings&view=profile')
  await page.getByLabel('Name', { exact: true }).fill('Updated visitor')
  await page.getByLabel('Company', { exact: true }).fill('Saved company')
  await page.getByRole('button', { name: 'Save profile', exact: true }).click()
  await expect(page.getByText('Profile saved', { exact: true })).toBeVisible()
  const nav = page.getByRole('navigation', { name: 'Dashboard', exact: true })
  await nav.getByRole('button', { name: 'Projects', exact: true }).click()
  await nav.getByRole('button', { name: 'Settings', exact: true }).click()
  await nav.getByRole('button', { name: 'Profile', exact: true }).click()
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Updated visitor')
  await expect(page.getByLabel('Company', { exact: true })).toHaveValue('Saved company')
})

test('a queued refresh never publishes the older in flight result', async () => {
  let reads = 0
  let finishProjects: ((value: typeof sampleProjects) => void) | undefined
  const demo = createDemoAdapter(defaults, 'stale-projects')
  const adapter: DataAdapter = { ...demo, listProjects: () => {
    reads += 1
    if (reads === 1) return Promise.resolve([])
    if (reads === 2) return new Promise((resolve) => { finishProjects = resolve })
    return Promise.resolve([])
  } }
  const store = createShootStore(adapter)
  store.start()
  await expect.poll(() => store.snapshot().loading).toBe(false)
  const seen: number[] = []
  const unsubscribe = store.subscribe(() => seen.push(store.snapshot().projects.length))
  store.reload()
  await expect.poll(() => reads).toBe(2)
  store.reload()
  finishProjects?.(sampleProjects)
  await expect.poll(() => store.snapshot().refreshing).toBe(false)
  unsubscribe()
  expect(seen.every((count) => count === 0)).toBe(true)
  expect(reads).toBe(3)
})
