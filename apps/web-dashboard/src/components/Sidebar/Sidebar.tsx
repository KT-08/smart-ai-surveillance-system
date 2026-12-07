
import { NavLink } from 'react-router-dom'
import {
  House,
  ShieldCheck,
  Users,
  Monitor,
  MapPin,
  Camera,
  AlertCircle,
  Bell,
  ClipboardList,
  FileChartColumn,
  UserRound,
} from 'lucide-react'
import './Sidebar.css'

type SidebarItem = {
  id: string
  label: string
  path: string
}

type SidebarProps = {
  items: SidebarItem[]
}

const sidebarIcons = {
  home: House,
  roles: ShieldCheck,
  users: Users,
  'live-monitoring': Monitor,
  locations: MapPin,
  cameras: Camera,
  incidents: AlertCircle,
  'alerts-notifications': Bell,
  'my-assignments': ClipboardList,
  reports: FileChartColumn,
  'my-profile': UserRound,
}

function Sidebar({ items }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <span>CM</span>
        </div>

        <h2>Civic Monitor</h2>
      </div>

      <nav className="sidebar-nav">
        {items.map((item) => {
          const Icon =
            sidebarIcons[item.id as keyof typeof sidebarIcons]

          return (
            <NavLink
              to={item.path}
              key={item.id}
              className={({ isActive }) =>
                isActive ? 'sidebar-link active' : 'sidebar-link'
              }
            >
              {Icon && <Icon size={19} strokeWidth={1.8} />}
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>
    </aside>
  )
}

export default Sidebar
