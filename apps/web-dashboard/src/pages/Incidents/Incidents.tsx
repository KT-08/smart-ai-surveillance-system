import { useState } from 'react'
import {
  Search,
  SlidersHorizontal,
  AlertTriangle,
  CalendarDays,
  MapPin,
  Clock,
  Camera,
  Video,
} from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import './Incidents.css'

type Incident = {
  id: string
  incidentType: string
  description: string
  severity: 'High' | 'Medium' | 'Low'
  location: string
  cameraId: string
  cameraName: string
  date: string
  time: string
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

const incidentFilters = [
  'All',
  'Fall',
  'Gun Shooting',
  'Crowd',
  'Fight/Abuse',
]

function Incidents() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')

  const incidents: Incident[] = []

  const filteredIncidents = incidents.filter((incident) => {
    const matchesCategory =
      activeCategory === 'All' ||
      incident.incidentType === activeCategory

    const searchValue = searchTerm.toLowerCase()

    const matchesSearch = [
      incident.id,
      incident.incidentType,
      incident.location,
      incident.cameraId,
      incident.cameraName,
      incident.description,
    ].some((value) => value.toLowerCase().includes(searchValue))

    return matchesCategory && matchesSearch
  })

  return (
    <DashboardLayout items={adminMenuItems} userName="" role="">
      <div className="incidents-page">
        <div className="incidents-heading">
          <div>
            <h1>Incidents</h1>
            <p>Review detected incidents and their investigation details.</p>
          </div>
        </div>

        <div className="incidents-toolbar">
          <div className="incidents-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search by incident ID, camera, or location..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <button type="button" className="incidents-date-filter">
            <CalendarDays size={17} />
            Date range
          </button>

          <button type="button" className="incidents-advanced-filter">
            <SlidersHorizontal size={17} />
            Filters
          </button>
        </div>

        <div className="incident-category-filters">
          {incidentFilters.map((category) => (
            <button
              type="button"
              key={category}
              className={
                activeCategory === category
                  ? 'incident-filter active'
                  : 'incident-filter'
              }
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <section className="incidents-results">
          <div className="incidents-results-heading">
            <div>
              <h2>Incident Records</h2>
              <p>Recordings and detailed information for detected incidents.</p>
            </div>
          </div>

          <div className="incident-list">
            {filteredIncidents.length > 0 ? (
              filteredIncidents.map((incident) => (
                <article className="incident-card" key={incident.id}>
                  <div className="incident-recording">
                    {incident.recordingUrl ? (
                      <video
                        controls
                        preload="metadata"
                        src={incident.recordingUrl}
                      >
                        Your browser does not support video playback.
                      </video>
                    ) : (
                      <div className="incident-recording-empty">
                        <Video size={36} />
                        <span>Recording unavailable</span>
                      </div>
                    )}
                  </div>

                  <div className="incident-details">
                    <div className="incident-card-heading">
                      <div>
                        <span className="incident-id">{incident.id}</span>
                        <h3>{incident.incidentType}</h3>
                      </div>

                      <span
                        className={`incident-severity ${incident.severity.toLowerCase()}`}
                      >
                        {incident.severity}
                      </span>
                    </div>

                    <p className="incident-description">
                      {incident.description}
                    </p>

                    <div className="incident-metadata">
                      <div>
                        <MapPin size={16} />
                        <span>{incident.location}</span>
                      </div>

                      <div>
                        <Camera size={16} />
                        <span>
                          {incident.cameraId} — {incident.cameraName}
                        </span>
                      </div>

                      <div>
                        <CalendarDays size={16} />
                        <span>{incident.date}</span>
                      </div>

                      <div>
                        <Clock size={16} />
                        <span>{incident.time}</span>
                      </div>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="incidents-empty">
                <div className="incidents-empty-icon">
                  <AlertTriangle size={30} />
                </div>

                <h3>No incidents available</h3>

                <p>
                  Incident recordings and their details will appear here
                  when incidents are detected and saved by the system.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </DashboardLayout>
  )
}

export default Incidents