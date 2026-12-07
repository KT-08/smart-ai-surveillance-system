
import { ShieldCheck, Smartphone } from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import './Roles.css'

const roles = [
  {
    id: 'admin',
    name: 'Administrator',
    description: 'Manages and oversees the Civic Monitor website.',
    details: [
      'Access to all website modules',
      'Create and manage security officer accounts',
      'Monitor incidents, alerts and cameras',
      'Manage locations and generate reports',
    ],
    icon: ShieldCheck,
  },
  {
    id: 'security',
    name: 'Security Officer',
    description: 'Uses the Civic Monitor mobile application.',
    details: [
      'Log in to the mobile application',
      'View assigned tasks and incidents',
      'Perform assigned duties through the application',
    ],
    icon: Smartphone,
  },
]

function Roles() {
  return (
    <DashboardLayout userName="" role="">
      <div className="roles-page">
        <div className="roles-heading">
          <div>
            <h1>Roles</h1>
            <p>Manage and view system roles.</p>
          </div>
        </div>

        <div className="roles-grid">
          {roles.map((role) => {
            const Icon = role.icon

            return (
              <section className="role-card" key={role.id}>
                <div className="role-card-heading">
                  <div className="role-icon">
                    <Icon size={23} />
                  </div>
                </div>

                <h2>{role.name}</h2>
                <p className="role-description">{role.description}</p>

                <div className="role-details">
                  <ul>
                    {role.details.map((detail) => (
                      <li key={detail}>{detail}</li>
                    ))}
                  </ul>
                </div>
              </section>
            )
          })}
        </div>
      </div>
    </DashboardLayout>
  )
}

export default Roles
