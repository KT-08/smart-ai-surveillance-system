import { useState } from 'react'
import {
  UserRound,
  Mail,
  Phone,
  ShieldCheck,
  LockKeyhole,
  LogOut,
  Pencil,
  Save,
  X,
  Eye,
  EyeOff,
} from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import './MyProfile.css'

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

function MyProfile() {
  const [isEditing, setIsEditing] = useState(false)
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmLogout, setShowConfirmLogout] = useState(false)

  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    userId: '',
    role: '',
  })

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  function handleProfileChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const { name, value } = event.target
    setProfile((previous) => ({ ...previous, [name]: value }))
  }

  function handlePasswordChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const { name, value } = event.target
    setPasswords((previous) => ({ ...previous, [name]: value }))
  }

  function handleProfileSave() {
    setIsEditing(false)
  }

  function handlePasswordSave() {
    if (
      !passwords.currentPassword ||
      !passwords.newPassword ||
      passwords.newPassword !== passwords.confirmPassword
    ) {
      return
    }

    setPasswords({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    })
    setShowPasswordForm(false)
  }

  function handleLogout() {
    setShowConfirmLogout(false)
  }

  return (
    <DashboardLayout items={adminMenuItems} userName="" role="">
      <div className="profile-page">
        <div className="profile-heading">
          <h1>My Profile</h1>
          <p>Manage your personal information and account security.</p>
        </div>

        <section className="profile-card">
          <div className="profile-section-heading">
            <div className="profile-section-icon">
              <UserRound size={21} />
            </div>
            <div>
              <h2>Personal Information</h2>
              <p>Your account details</p>
            </div>
          </div>

          <div className="profile-fields">
            <div className="profile-field">
              <label htmlFor="profile-name">Full Name</label>
              <div className="profile-input">
                <UserRound size={17} />
                <input
                  id="profile-name"
                  name="name"
                  value={profile.name}
                  onChange={handleProfileChange}
                  placeholder="Name will appear here"
                  disabled={!isEditing}
                />
              </div>
            </div>

            <div className="profile-field">
              <label htmlFor="profile-email">Email Address</label>
              <div className="profile-input">
                <Mail size={17} />
                <input
                  id="profile-email"
                  name="email"
                  type="email"
                  value={profile.email}
                  onChange={handleProfileChange}
                  placeholder="Email will appear here"
                  disabled={!isEditing}
                />
              </div>
            </div>

            <div className="profile-field">
              <label htmlFor="profile-phone">Phone Number</label>
              <div className="profile-input">
                <Phone size={17} />
                <input
                  id="profile-phone"
                  name="phone"
                  value={profile.phone}
                  onChange={handleProfileChange}
                  placeholder="Phone number will appear here"
                  disabled={!isEditing}
                />
              </div>
            </div>
          </div>

          <div className="profile-actions">
            {isEditing ? (
              <>
                <button
                  type="button"
                  className="profile-save-button"
                  onClick={handleProfileSave}
                >
                  <Save size={16} />
                  Save Changes
                </button>

                <button
                  type="button"
                  className="profile-cancel-button"
                  onClick={() => setIsEditing(false)}
                >
                  <X size={16} />
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                className="profile-edit-button"
                onClick={() => setIsEditing(true)}
              >
                <Pencil size={16} />
                Edit Profile
              </button>
            )}
          </div>
        </section>

        <section className="profile-card">
          <div className="profile-section-heading">
            <div className="profile-section-icon">
              <ShieldCheck size={21} />
            </div>
            <div>
              <h2>Account Information</h2>
              <p>Your system account details</p>
            </div>
          </div>

          <div className="profile-fields">
            <div className="profile-field">
              <label>User ID</label>
              <div className="profile-input">
                <UserRound size={17} />
                <input value={profile.userId} placeholder="User ID" disabled />
              </div>
            </div>

            <div className="profile-field">
              <label>Assigned Role</label>
              <div className="profile-input">
                <ShieldCheck size={17} />
                <input value={profile.role} placeholder="Assigned role" disabled />
              </div>
            </div>
          </div>
        </section>

        <section className="profile-card">
          <div className="profile-section-heading">
            <div className="profile-section-icon">
              <LockKeyhole size={21} />
            </div>
            <div>
              <h2>Security</h2>
              <p>Manage your account password</p>
            </div>
          </div>

          {!showPasswordForm ? (
            <button
              type="button"
              className="profile-edit-button"
              onClick={() => setShowPasswordForm(true)}
            >
              <LockKeyhole size={16} />
              Change Password
            </button>
          ) : (
            <div className="password-form">
              <div className="profile-field">
                <label htmlFor="current-password">Current Password</label>
                <input
                  id="current-password"
                  name="currentPassword"
                  type={showPassword ? 'text' : 'password'}
                  value={passwords.currentPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter current password"
                />
              </div>

              <div className="profile-field">
                <label htmlFor="new-password">New Password</label>
                <input
                  id="new-password"
                  name="newPassword"
                  type={showPassword ? 'text' : 'password'}
                  value={passwords.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter new password"
                />
              </div>

              <div className="profile-field">
                <label htmlFor="confirm-password">Confirm New Password</label>
                <input
                  id="confirm-password"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  value={passwords.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="Confirm new password"
                />
              </div>

              <button
                type="button"
                className="password-visibility-button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                {showPassword ? 'Hide Passwords' : 'Show Passwords'}
              </button>

              <div className="profile-actions">
                <button
                  type="button"
                  className="profile-save-button"
                  onClick={handlePasswordSave}
                >
                  <Save size={16} />
                  Update Password
                </button>

                <button
                  type="button"
                  className="profile-cancel-button"
                  onClick={() => setShowPasswordForm(false)}
                >
                  <X size={16} />
                  Cancel
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="profile-logout-card">
          <div>
            <h2>Log Out</h2>
            <p>Sign out of your Civic Monitor account.</p>
          </div>

          <button
            type="button"
            className="profile-logout-button"
            onClick={() => setShowConfirmLogout(true)}
          >
            <LogOut size={17} />
            Log Out
          </button>
        </section>

        {showConfirmLogout && (
          <div className="profile-modal-overlay">
            <div className="profile-confirm-modal">
              <h2>Confirm Logout</h2>
              <p>Are you sure you want to log out of your account?</p>

              <div className="profile-actions">
                <button
                  type="button"
                  className="profile-logout-button"
                  onClick={handleLogout}
                >
                  Yes, Log Out
                </button>

                <button
                  type="button"
                  className="profile-cancel-button"
                  onClick={() => setShowConfirmLogout(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default MyProfile