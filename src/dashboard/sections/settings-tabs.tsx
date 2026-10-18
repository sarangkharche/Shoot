import { TabsList, TabsTrigger } from '@/components/arc/tabs/tabs'

export function SettingsTabs() {
  return <TabsList aria-label="Settings sections">
    <TabsTrigger value="profile">Profile</TabsTrigger>
    <TabsTrigger value="password">Password</TabsTrigger>
    <TabsTrigger value="appearance">Appearance</TabsTrigger>
    <TabsTrigger value="support">Support</TabsTrigger>
  </TabsList>
}
