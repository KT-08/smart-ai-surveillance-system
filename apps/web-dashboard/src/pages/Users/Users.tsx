
import { useEffect, useState, type FormEvent } from 'react'
import {
  Users as UsersIcon,
  Search,
  UserPlus,
  Eye,
  EyeOff,
  X,
  MoreVertical,
  UserRound,
} from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import { apiRequest } from '../../services/api'
import './Users.css'

type ApiUser = {
  id: string
  name: string
  email: string
  role_id: string
  is_active: boolean
  created_at: string
}

type User = {
  id: string
  name: string
  email: string
  role: string
  isActive: boolean
  createdAt: string
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString()
}

function mapUser(user: ApiUser): User {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role_id,
    isActive: user.is_active,
    createdAt: formatDate(user.created_at),
  }
}

function Users() {
  const [searchTerm, setSearchTerm] = useState('')
  const [users, setUsers] = useState<User[]>([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [viewUser, setViewUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const fetchUsers = async () => {
    try {
      setError('')
      const response = await apiRequest<ApiUser[]>('/users/')
      setUsers(response.map(mapUser))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to retrieve users.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const filteredUsers = users.filter((user) =>
    `${user.name} ${user.email}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  )

  const closeAddModal = () => {
    setShowAddModal(false)
    setFormData({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    })
    setShowPassword(false)
    setShowConfirmPassword(false)
  }

  const handleAddUser = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setIsSaving(true)
    setError('')

    try {
      await apiRequest<ApiUser>('/users/', {
        method: 'POST',
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        }),
      })

      closeAddModal()
      await fetchUsers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create user.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleStatusChange = async () => {
    if (!selectedUser) return

    try {
      setError('')

      await apiRequest<ApiUser>(`/users/${selectedUser.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          is_active: !selectedUser.isActive,
        }),
      })

      setSelectedUser(null)
      await fetchUsers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update account status.')
    }
  }

  return (
    <DashboardLayout userName="" role="">
      <div className="users-page">
        <div className="users-heading">
          <div>
            <h1>Users</h1>
            <p>Manage security personnel accounts and their access status.</p>
          </div>

          <button
            type="button"
            className="add-user-button"
            onClick={() => {
              setError('')
              setShowAddModal(true)
            }}
          >
            <UserPlus size={18} />
            Add User
          </button>
        </div>

        {error && (
          <p role="alert" className="user-form-error">
            {error}
          </p>
        )}

        <div className="users-toolbar">
          <div className="users-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
        </div>

        <section className="users-table-section">
          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role ID</th>
                  <th>Account Status</th>
                  <th>Date Created</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={6}>
                      <div className="users-empty">
                        <p>Loading users...</p>
                      </div>
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <div className="users-empty">
                        <div className="users-empty-icon">
                          <UsersIcon size={30} />
                        </div>
                        <h3>
                          {searchTerm ? 'No matching users' : 'No users to display'}
                        </h3>
                        <p>
                          {searchTerm
                            ? 'Try searching with a different name or email address.'
                            : 'User accounts will appear here once they are retrieved from the system.'}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user.id}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>{user.role}</td>
                      <td>
                        <span
                          className={
                            user.isActive
                              ? 'user-status active'
                              : 'user-status inactive'
                          }
                        >
                          {user.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>{user.createdAt}</td>
                      <td>
                        <div className="user-actions">
                          <button
                            type="button"
                            onClick={() => setViewUser(user)}
                            aria-label="View user"
                            title="View details"
                          >
                            <Eye size={17} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedUser(user)}
                            aria-label="Change account status"
                            title={user.isActive ? 'Deactivate user' : 'Activate user'}
                          >
                            <MoreVertical size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {showAddModal && (
          <div className="user-modal-overlay">
            <div className="user-modal" role="dialog" aria-modal="true" aria-labelledby="add-user-title">
              <div className="user-modal-heading">
                <div>
                  <div className="user-modal-icon">
                    <UserPlus size={20} />
                  </div>
                  <h2 id="add-user-title">Add User</h2>
                </div>

                <button
                  type="button"
                  className="user-modal-close"
                  onClick={closeAddModal}
                  aria-label="Close"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAddUser}>
                <div className="user-form-field">
                  <label htmlFor="user-name">Full Name</label>
                  <input
                    id="user-name"
                    type="text"
                    placeholder="Enter full name"
                    minLength={2}
                    maxLength={100}
                    value={formData.name}
                    onChange={(event) =>
                      setFormData({ ...formData, name: event.target.value })
                    }
                    required
                  />
                </div>

                <div className="user-form-field">
                  <label htmlFor="user-email">Email Address</label>
                  <input
                    id="user-email"
                    type="email"
                    placeholder="Enter email address"
                    value={formData.email}
                    onChange={(event) =>
                      setFormData({ ...formData, email: event.target.value })
                    }
                    required
                  />
                </div>

                <div className="user-form-field">
                  <label htmlFor="user-password">Password</label>
                  <div className="user-password-input">
                    <input
                      id="user-password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter password"
                      minLength={12}
                      maxLength={128}
                      value={formData.password}
                      onChange={(event) =>
                        setFormData({ ...formData, password: event.target.value })
                      }
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="user-form-field">
                  <label htmlFor="user-confirm-password">Confirm Password</label>
                  <div className="user-password-input">
                    <input
                      id="user-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirm password"
                      value={formData.confirmPassword}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          confirmPassword: event.target.value,
                        })
                      }
                      required
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {formData.confirmPassword &&
                    formData.password !== formData.confirmPassword && (
                      <span className="user-form-error">
                        Passwords do not match.
                      </span>
                    )}
                </div>

                <div className="user-role-display">
                  <span>Assigned Role</span>
                  <strong>Security Officer</strong>
                </div>

                <div className="user-form-actions">
                  <button
                    type="button"
                    className="user-cancel-button"
                    onClick={closeAddModal}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="user-save-button"
                    disabled={
                      isSaving ||
                      formData.password !== formData.confirmPassword ||
                      formData.password.length < 12
                    }
                  >
                    {isSaving ? 'Creating...' : 'Create User'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {viewUser && (
          <div className="user-modal-overlay">
            <div
              className="user-modal user-details-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="user-details-title"
            >
              <div className="user-modal-heading">
                <div>
                  <div className="user-modal-icon">
                    <UserRound size={20} />
                  </div>
                  <h2 id="user-details-title">User Details</h2>
                </div>
                <button
                  type="button"
                  className="user-modal-close"
                  onClick={() => setViewUser(null)}
                  aria-label="Close"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="user-detail-list">
                <div>
                  <span>Full Name</span>
                  <strong>{viewUser.name}</strong>
                </div>
                <div>
                  <span>Email Address</span>
                  <strong>{viewUser.email}</strong>
                </div>
                <div>
                  <span>Role ID</span>
                  <strong>{viewUser.role}</strong>
                </div>
                <div>
                  <span>Account Status</span>
                  <strong>{viewUser.isActive ? 'Active' : 'Inactive'}</strong>
                </div>
                <div>
                  <span>Date Created</span>
                  <strong>{viewUser.createdAt}</strong>
                </div>
              </div>

              <div className="user-form-actions">
                <button
                  type="button"
                  className="user-cancel-button"
                  onClick={() => setViewUser(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {selectedUser && (
          <div className="user-modal-overlay">
            <div
              className="user-modal user-confirm-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="user-status-title"
            >
              <div className="user-modal-heading">
                <div>
                  <h2 id="user-status-title">
                    {selectedUser.isActive ? 'Deactivate User?' : 'Activate User?'}
                  </h2>
                  <p>
                    Are you sure you want to{' '}
                    {selectedUser.isActive ? 'deactivate' : 'activate'}{' '}
                    {selectedUser.name}'s account?
                  </p>
                </div>
                <button
                  type="button"
                  className="user-modal-close"
                  onClick={() => setSelectedUser(null)}
                  aria-label="Close"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="user-form-actions">
                <button
                  type="button"
                  className="user-cancel-button"
                  onClick={() => setSelectedUser(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="user-save-button"
                  onClick={handleStatusChange}
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default Users
