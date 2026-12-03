
import { useState } from 'react'
import {
  Search,
  ClipboardList,
  MapPin,
  CalendarDays,
  Clock,
  AlertTriangle,
} from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import './MyAssignments.css'

type Assignment = {
  id: string
  incidentType: string
  severity: 'High' | 'Medium' | 'Low'
  location: string
  assignedDate: string
  dueDate: string
  status: 'Pending' | 'In Progress' | 'Completed'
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

const assignmentStatuses = [
  'All',
  'Pending',
  'In Progress',
  'Completed',
]

function MyAssignments() {
  const [searchTerm, setSearchTerm] = useState('')
  const [activeStatus, setActiveStatus] = useState('All')

  const assignments: Assignment[] = []

  const filteredAssignments = assignments.filter((assignment) => {
    const matchesStatus =
      activeStatus === 'All' || assignment.status === activeStatus

    const searchValue = searchTerm.toLowerCase()

    const matchesSearch = [
      assignment.id,
      assignment.incidentType,
      assignment.location,
    ].some((value) => value.toLowerCase().includes(searchValue))

    return matchesStatus && matchesSearch
  })

  return (
    <DashboardLayout items={adminMenuItems} userName="" role="">
      <div className="assignments-page">
        <div className="assignments-heading">
          <h1>My Assignments</h1>
          <p>View and manage incidents assigned to you.</p>
        </div>

        <div className="assignments-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search by assignment ID, incident, or location..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <div className="assignment-status-filters">
          {assignmentStatuses.map((status) => (
            <button
              type="button"
              key={status}
              className={
                activeStatus === status
                  ? 'assignment-filter active'
                  : 'assignment-filter'
              }
              onClick={() => setActiveStatus(status)}
            >
              {status}
            </button>
          ))}
        </div>

        <section className="assignments-results">
          <div className="assignments-results-heading">
            <div>
              <h2>Assigned Incidents</h2>
              <p>Incidents assigned to your account.</p>
            </div>
          </div>

          <div className="assignment-list">
            {filteredAssignments.length > 0 ? (
              filteredAssignments.map((assignment) => (
                <article className="assignment-card" key={assignment.id}>
                  <div className="assignment-card-heading">
                    <div>
                      <span className="assignment-id">{assignment.id}</span>
                      <h3>{assignment.incidentType}</h3>
                    </div>

                    <span
                      className={`assignment-status ${assignment.status.toLowerCase().replace(' ', '-')}`}
                    >
                      {assignment.status}
                    </span>
                  </div>

                  <div className="assignment-severity">
                    <AlertTriangle size={15} />
                    <span>{assignment.severity} Severity</span>
                  </div>

                  <div className="assignment-metadata">
                    <div>
                      <MapPin size={16} />
                      <span>{assignment.location}</span>
                    </div>

                    <div>
                      <CalendarDays size={16} />
                      <span>Assigned: {assignment.assignedDate}</span>
                    </div>

                    <div>
                      <Clock size={16} />
                      <span>Due: {assignment.dueDate}</span>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="assignments-empty">
                <div className="assignments-empty-icon">
                  <ClipboardList size={30} />
                </div>

                <h3>No assignments available</h3>

                <p>
                  Incidents assigned to you will appear here when
                  they are allocated by the system.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </DashboardLayout>
  )
}

export default MyAssignments
