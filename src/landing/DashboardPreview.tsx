import { useMemo } from 'react'
import Overview from '@/dashboard/sections/overview'
import { createDemoAdapter } from '@/data/demo-adapter'
import { useShootData } from '@/data/use-shoot-data'

/** A separate sample scope keeps the public preview away from account and demo records. */
export default function DashboardPreview({ onOpenDashboard, opening }: { onOpenDashboard: () => void; opening: boolean }) {
  const adapter = useMemo(() => createDemoAdapter({ displayName: 'Demo visitor', company: '', contactEmail: '' }, 'landing-preview'), [])
  const data = useShootData(adapter)

  return <Overview data={data} go={onOpenDashboard} opening={opening} embedded />
}
