
import { useState, type ReactNode } from 'react'
import Sidebar from '../components/Sidebar/Sidebar'
import './DashboardLayout.css'

type SidebarItem = {
  id: string
  label: string
  path: string
}

type DashboardLayoutProps = {
  items: SidebarItem[]
  userName: string
  role: string
  children: ReactNode
}

function DashboardLayout({
  items,
  children,
}: DashboardLayoutProps) {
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
        <Sidebar items={items} />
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
