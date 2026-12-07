
import { useState, type ReactNode } from 'react'
import Sidebar from '../components/Sidebar/Sidebar'
import './DashboardLayout.css'

type SidebarItem = {
  id: string
  label: string
  path: string
}

type DashboardLayoutProps = {
  items?: SidebarItem[]
  userName: string
  role: string
  children: ReactNode
}

const navigationItems: SidebarItem[] = [
  { id: 'home', label: 'Home', path: '/dashboard' },
  { id: 'users', label: 'Users', path: '/users' },
  { id: 'live-monitoring', label: 'Live Monitoring', path: '/live-monitoring' },
  { id: 'locations', label: 'Locations', path: '/locations' },
  { id: 'cameras', label: 'Cameras', path: '/cameras' },
  { id: 'incidents', label: 'Incidents', path: '/incidents' },
  { id: 'alerts-notifications', label: 'Alerts & Notifications', path: '/alerts-notifications' },
  { id: 'my-assignments', label: 'My Assignments', path: '/my-assignments' },
  { id: 'reports', label: 'Reports', path: '/reports' },
  { id: 'my-profile', label: 'My Profile', path: '/my-profile' },
]

function DashboardLayout({ children }: DashboardLayoutProps) {
  const [isSidebarVisible, setIsSidebarVisible] = useState(true)

  function toggleSidebar() {
    setIsSidebarVisible(!isSidebarVisible)
  }

  return (
    <div className="dashboard-layout">
      <div
        className={
          isSidebarVisible
            ? 'sidebar-container visible'
            : 'sidebar-container hidden'
        }
      >
        <Sidebar items={navigationItems} />
      </div>

      <main className="dashboard-main">
        <button
          type="button"
          className="sidebar-toggle"
          onClick={toggleSidebar}
          aria-label={isSidebarVisible ? 'Hide sidebar' : 'Show sidebar'}
          title={isSidebarVisible ? 'Hide sidebar' : 'Show sidebar'}
        >
          {isSidebarVisible ? '☰' : '☷'}
        </button>

        <div className="dashboard-content">
          {children}
        </div>
      </main>
    </div>
  )
}

export default DashboardLayout
