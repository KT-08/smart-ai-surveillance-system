
import {
  Video,
  BrainCircuit,
  Activity,
  MapPin,
  CircleDot,
  Clock,
} from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import './LiveMonitoring.css'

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

function LiveMonitoring() {
  return (
    <DashboardLayout items={adminMenuItems} userName="" role="">
      <div className="live-monitoring-page">
        <div className="live-monitoring-heading">
          <div>
            <h1>Live Monitoring</h1>
            <p>
              Monitor real-time camera activity and AI-generated detections.
            </p>
          </div>
        </div>

        <div className="monitoring-main-grid">
          <section className="monitoring-feed-section">
            <div className="monitoring-section-heading">
              <div>
                <h2>Multi-Camera Monitoring</h2>
                <p>Live surveillance feeds from connected cameras.</p>
              </div>

              <span className="monitoring-live-label">
                <CircleDot size={13} />
                Live Monitoring
              </span>
            </div>

            <div className="monitoring-feed-empty">
              <Video size={38} strokeWidth={1.5} />
              <h3>No live feeds available</h3>
              <p>
                Camera feeds will appear here when connected streams
                become available.
              </p>
            </div>
          </section>

          <section className="monitoring-ai-section">
            <div className="monitoring-section-heading">
              <div>
                <h2>AI Detection</h2>
                <p>Real-time detection information.</p>
              </div>
              <BrainCircuit size={22} />
            </div>

            <div className="monitoring-panel-empty">
              <BrainCircuit size={30} strokeWidth={1.5} />
              <h3>No detections available</h3>
              <p>
                Verified AI detection results will appear here when
                events are generated.
              </p>
            </div>
          </section>
        </div>

        <section className="monitoring-timeline-section">
          <div className="monitoring-section-heading">
            <div>
              <h2>Real-Time Event Timeline</h2>
              <p>Follow incoming surveillance events.</p>
            </div>
            <Activity size={22} />
          </div>

          <div className="monitoring-timeline-empty">
            <Clock size={27} strokeWidth={1.5} />
            <h3>No recent events</h3>
            <p>
              Incoming verified events will be displayed here.
            </p>
          </div>
        </section>

        <section className="monitoring-zones-section">
          <div className="monitoring-section-heading">
            <div>
              <h2>Monitoring Zones</h2>
              <p>Overview of camera locations and surveillance areas.</p>
            </div>
            <MapPin size={22} />
          </div>

          <div className="monitoring-zones-empty">
            <MapPin size={27} strokeWidth={1.5} />
            <h3>No monitoring zones available</h3>
            <p>
              Zone information will appear here once it is provided
              by the system.
            </p>
          </div>
        </section>
      </div>
    </DashboardLayout>
  )
}

export default LiveMonitoring
