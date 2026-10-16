import type { ReactNode } from 'react'
import { BarChart3, FolderKanban, KeyRound, LayoutDashboard, LifeBuoy, Palette, Settings, UserRound, Users, type LucideIcon } from 'lucide-react'
import { AnalyticsSkeleton, OverviewSkeleton, ProjectsSkeleton, SettingsSkeleton, TeamSkeleton } from './sections/skeletons'
import type { SectionProps } from './types'

type SectionDefinition = {
  label: string
  icon: LucideIcon
  load: () => Promise<{ default: (props: SectionProps) => ReactNode }>
  skeleton: () => ReactNode
  mobile: 'tab' | 'more'
  mobileLabel?: string
  views?: readonly string[]
  defaultView?: string
  children?: ReadonlyArray<{ view: string; label: string; icon: LucideIcon }>
}

/** Add a section here once. The shell, palette and skeleton check all read this registry. */
export const sectionRegistry = {
  overview: { label: 'Overview', icon: LayoutDashboard, load: () => import('./sections/overview'), skeleton: OverviewSkeleton, mobile: 'tab', mobileLabel: 'Home' },
  projects: { label: 'Projects', icon: FolderKanban, load: () => import('./sections/projects'), skeleton: ProjectsSkeleton, mobile: 'tab', views: ['new'] },
  analytics: { label: 'Analytics', icon: BarChart3, load: () => import('./sections/analytics'), skeleton: AnalyticsSkeleton, mobile: 'tab' },
  team: { label: 'Team', icon: Users, load: () => import('./sections/team'), skeleton: TeamSkeleton, mobile: 'more', views: ['invite'] },
  settings: {
    label: 'Settings', icon: Settings, load: () => import('./sections/settings'), skeleton: SettingsSkeleton, mobile: 'more', defaultView: 'profile',
    children: [
      { view: 'profile', label: 'Profile', icon: UserRound },
      { view: 'password', label: 'Password', icon: KeyRound },
      { view: 'appearance', label: 'Appearance', icon: Palette },
      { view: 'support', label: 'Support', icon: LifeBuoy },
    ],
  },
} satisfies Record<string, SectionDefinition>

export type SectionId = keyof typeof sectionRegistry
export const sectionIds = Object.keys(sectionRegistry) as SectionId[]
export const sectionEntries = sectionIds.map((id): SectionDefinition & { id: SectionId } => ({ id, ...sectionRegistry[id] }))
export const isSectionId = (value: string): value is SectionId => Object.hasOwn(sectionRegistry, value)
