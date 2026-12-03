
import { useState } from 'react'
import {
  Camera,
  Search,
  Video,
  CircleDot,
  CalendarDays,
} from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import './Cameras.css'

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

const areaFilters = [
  'All',
  'Area 1',
  'Area 2',
  'Area 3',
  'Entrance',
]

function Cameras() {
  const [activeTab, setActiveTab] = useState('live')
  const [activeArea, setActiveArea] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')

  return (
    <DashboardLayout items={adminMenuItems} userName="" role="">
      <div className="cameras-page">
        <div className="cameras-heading">
          <div>
            <h1>Cameras</h1>
            <p>Monitor live camera feeds and browse recorded footage.</p>
          </div>
        </div>

        <div className="cameras-toolbar">
          <div className="camera-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search by camera name, ID, or location..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
        </div>

        <div className="camera-area-filters">
          {areaFilters.map((area) => (
            <button
              type="button"
              key={area}
              className={
                activeArea === area
                  ? 'camera-filter active'
                  : 'camera-filter'
              }
              onClick={() => setActiveArea(area)}
            >
              {area}
            </button>
          ))}
        </div>

        <div className="camera-tabs">
          <button
            type="button"
            className={activeTab === 'live' ? 'camera-tab active' : 'camera-tab'}
            onClick={() => setActiveTab('live')}
          >
            <Video size={17} />
            Live Cameras
          </button>

          <button
            type="button"
            className={activeTab === 'recordings' ? 'camera-tab active' : 'camera-tab'}
            onClick={() => setActiveTab('recordings')}
          >
            <CalendarDays size={17} />
            Recordings
          </button>
        </div>

        {activeTab === 'live' ? (
          <section className="camera-results">
            <div className="camera-section-heading">
              <div>
                <h2>Live Camera Feeds</h2>
                <p>View currently available camera streams.</p>
              </div>
              <span className="camera-live-indicator">
                <CircleDot size={13} />
                Live View
              </span>
            </div>

            <div className="camera-empty">
              <div className="camera-empty-icon">
                <Camera size={30} />
              </div>
              <h3>No camera feeds available</h3>
              <p>
                Live camera streams will appear here once cameras are
                registered and connected to the system.
              </p>
            </div>
          </section>
        ) : (
          <section className="camera-results">
            <div className="camera-section-heading">
              <div>
                <h2>Recorded Footage</h2>
                <p>Browse and view previously recorded camera footage.</p>
              </div>
            </div>

            <div className="camera-empty">
              <div className="camera-empty-icon">
                <CalendarDays size={30} />
              </div>
              <h3>No recordings available</h3>
              <p>
                Recorded footage will appear here when recordings are
                available from connected cameras.
              </p>
            </div>
          </section>
        )}
      </div>
    </DashboardLayout>
  )
}

export default Cameras
