import { useState } from 'react'
import {
  Search,
  Bell,
  Video,
  AlertTriangle,
} from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import './AlertsNotifications.css'

type IncidentAlert = {
  id: string
  incidentType: string
  severity: 'High' | 'Medium' | 'Low'
  timeAgo: string
  recordingUrl: string
}

const adminMenuItems = [
  { id: 'home', label: 'Home', path: '/dashboard' },
  { id: 'roles-permissions', label: 'Roles & Permissions', path: '/roles-permissions' },
  { id: 'users', label: 'Users', path: '/users' },
  { id: 'live-monitoring', label: 'Live Monitoring', path: '/live-monitoring' },
  { id: 'cameras', label: 'Cameras', path: '/cameras' },
  { id: 'incidents', label: 'Incidents', path: '/incidents' },
  { id: 'alerts-notifications', label: 'Alerts & Notifications', path: '/alerts-notifications' },
  { id: 'my-assignments', label: 'My Assignments', path: '/my-assignments' },
  { id: 'reports', label: 'Reports', path: '/reports' },
  { id: 'my-profile', label: 'My Profile', path: '/my-profile' },
]

const severityFilters = ['All', 'High', 'Medium', 'Low']

function AlertsNotifications() {
  const [searchTerm, setSearchTerm] = useState('')
  const [activeSeverity, setActiveSeverity] = useState('All')
  const [activeTab, setActiveTab] = useState('alerts')

  const alerts: IncidentAlert[] = []

  const filteredAlerts = alerts.filter((alert) => {
    const matchesSeverity =
      activeSeverity === 'All' || alert.severity === activeSeverity

    const matchesSearch = alert.incidentType
      .toLowerCase()
      .includes(searchTerm.toLowerCase())

    return matchesSeverity && matchesSearch
  })

  return (
    <DashboardLayout items={adminMenuItems} userName="" role="">
      <div className="alerts-page">
        <div className="alerts-heading">
          <h1>Alerts & Notifications</h1>
          <p>Stay informed about detected incidents and system updates.</p>
        </div>

        <div className="alerts-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search alerts..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <div className="alerts-tabs">
          <button
            type="button"
            className={activeTab === 'alerts' ? 'alerts-tab active' : 'alerts-tab'}
            onClick={() => setActiveTab('alerts')}
          >
            <AlertTriangle size={17} />
            Incident Alerts
          </button>

          <button
            type="button"
            className={activeTab === 'notifications' ? 'alerts-tab active' : 'alerts-tab'}
            onClick={() => setActiveTab('notifications')}
          >
            <Bell size={17} />
            Notifications
          </button>
        </div>

        {activeTab === 'alerts' ? (
          <section className="incident-alerts-section">
            <div className="alerts-section-heading">
              <div>
                <h2>Incident Alerts</h2>
                <p>Recent incident detections and their recordings.</p>
              </div>
            </div>

            <div className="alerts-filter-options">
              {severityFilters.map((severity) => (
                <button
                  type="button"
                  key={severity}
                  className={
                    activeSeverity === severity
                      ? 'alerts-filter active'
                      : 'alerts-filter'
                  }
                  onClick={() => setActiveSeverity(severity)}
                >
                  {severity}
                </button>
              ))}
            </div>

            <div className="incident-alert-list">
              {filteredAlerts.length > 0 ? (
                filteredAlerts.map((alert) => (
                  <article className="incident-alert-card" key={alert.id}>
                    <div className="alert-recording">
                      {alert.recordingUrl ? (
                        <video
                          controls
                          preload="metadata"
                          src={alert.recordingUrl}
                        >
                          Your browser does not support video playback.
                        </video>
                      ) : (
                        <div className="alert-recording-empty">
                          <Video size={32} />
                          <span>Recording unavailable</span>
                        </div>
                      )}
                    </div>

                    <div className="alert-card-details">
                      <h3>{alert.incidentType}</h3>

                      <div className="alert-card-meta">
                        <span
                          className={`alert-severity ${alert.severity.toLowerCase()}`}
                        >
                          {alert.severity}
                        </span>

                        <span className="alert-time">
                          {alert.timeAgo}
                        </span>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <div className="alerts-empty">
                  <Video size={32} />
                  <h3>No active alerts</h3>
                  <p>
                    New incident alerts and their recordings will
                    appear here when detected by the system.
                  </p>
                </div>
              )}
            </div>
          </section>
        ) : (
          <section className="notifications-section">
            <div className="alerts-section-heading">
              <div>
                <h2>Notifications</h2>
                <p>General updates about assignments and system activity.</p>
              </div>
            </div>

            <div className="notifications-empty">
              <Bell size={32} />
              <h3>No notifications available</h3>
              <p>
                New assignments, incident updates and other
                system notifications will appear here.
              </p>
            </div>
          </section>
        )}
      </div>
    </DashboardLayout>
  )
}

export default AlertsNotifications