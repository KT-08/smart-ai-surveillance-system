
import DashboardLayout from '../../layouts/DashboardLayout'
import './Dashboard.css'

const adminMenuItems = [
  { id: 'home', label: 'Home', path: '/dashboard' },
  { id: 'roles-permissions', label: 'Roles & Permissions', path: '/roles-permissions' },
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

const statistics = [
  { id: 'active-alerts', label: 'Active Alerts' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'resolved', label: 'Resolved' },
  { id: 'my-assignments', label: 'My Assignments' },
]

function Dashboard() {
  return (
    <DashboardLayout items={adminMenuItems} userName="" role="">
      <div className="dashboard-home">
        <div className="dashboard-heading">
          <h1>Home</h1>
          <p>Welcome to your workspace. Monitor activity and stay up to date.</p>
        </div>

        <div className="dashboard-statistics">
          {statistics.map((stat) => (
            <section className="dashboard-stat-card" key={stat.id}>
              <h2>{stat.label}</h2>
              <p className="dashboard-stat-value">—</p>
            </section>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}

export default Dashboard
