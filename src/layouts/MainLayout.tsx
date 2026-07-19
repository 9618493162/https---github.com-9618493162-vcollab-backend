import { Outlet } from 'react-router-dom'
import AppLayout from './AppLayout'

export default function MainLayout() {
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  )
}
