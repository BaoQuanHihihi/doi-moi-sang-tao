import { createFileRoute } from '@tanstack/react-router'
import { SettingsPage } from '@/features/settings/SettingsPage'

export const Route = createFileRoute('/_app/cai-dat')({
  head: () => ({ meta: [{ title: 'Cài đặt | Lumath' }] }),
  component: function SettingsRoute() {
    const { tutor } = Route.useRouteContext()
    return <SettingsPage tutor={tutor} />
  },
})
