
import { useEffect, useState, type FormEvent } from 'react'
import {
  Camera,
  Search,
  Plus,
  Eye,
  Power,
  X,
} from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import { apiRequest } from '../../services/api'
import './Cameras.css'

type CameraRecord = {
  id: string
  name: string
  camera_code: string
  location_id: string
  is_active: boolean
  connection_status: string
  last_seen_at: string | null
  last_health_check_at: string | null
  created_at: string
}

type LocationOption = {
  id: string
  name: string
}

function Cameras() {
  const [cameras, setCameras] = useState<CameraRecord[]>([])
  const [locations, setLocations] = useState<LocationOption[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedCamera, setSelectedCamera] = useState<CameraRecord | null>(null)

  const [cameraName, setCameraName] = useState('')
  const [cameraCode, setCameraCode] = useState('')
  const [locationId, setLocationId] = useState('')
  const [sourceUrl, setSourceUrl] = useState('')

  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [updatingCameraId, setUpdatingCameraId] = useState<string | null>(null)
  const [cameraError, setCameraError] = useState('')
  const [locationError, setLocationError] = useState('')
  const [formError, setFormError] = useState('')

  const fetchCameras = async () => {
    setIsLoading(true)
    setCameraError('')

    try {
      const response = await apiRequest<CameraRecord[]>('/cameras/')
      setCameras(response)
    } catch (err) {
      setCameraError(
        err instanceof Error ? err.message : 'Unable to retrieve cameras.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  const fetchLocations = async () => {
    setLocationError('')

    try {
      const response = await apiRequest<LocationOption[]>('/locations/')
      setLocations(response)
    } catch (err) {
      setLocationError(
        err instanceof Error ? err.message : 'Unable to retrieve locations.'
      )
    }
  }

  useEffect(() => {
    fetchCameras()
    fetchLocations()
  }, [])

  const filteredCameras = cameras.filter((camera) => {
    const locationName =
      locations.find((location) => location.id === camera.location_id)?.name ?? ''

    const searchValue = searchTerm.toLowerCase()

    return (
      camera.name.toLowerCase().includes(searchValue) ||
      camera.camera_code.toLowerCase().includes(searchValue) ||
      locationName.toLowerCase().includes(searchValue)
    )
  })

  const resetForm = () => {
    setCameraName('')
    setCameraCode('')
    setLocationId('')
    setSourceUrl('')
    setFormError('')
  }

  const closeAddModal = () => {
    setShowAddModal(false)
    resetForm()
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError('')
    setIsSaving(true)

    try {
      await apiRequest<CameraRecord>('/cameras/', {
        method: 'POST',
        body: JSON.stringify({
          name: cameraName,
          camera_code: cameraCode,
          location_id: locationId,
          source_url: sourceUrl,
        }),
      })

      closeAddModal()
      await fetchCameras()
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to register camera.'
      )
    } finally {
      setIsSaving(false)
    }
  }

  const handleStatusChange = async (camera: CameraRecord) => {
    setUpdatingCameraId(camera.id)
    setCameraError('')

    try {
      await apiRequest<CameraRecord>(`/cameras/${camera.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          is_active: !camera.is_active,
        }),
      })

      await fetchCameras()
      setSelectedCamera((current) =>
        current?.id === camera.id
          ? { ...current, is_active: !camera.is_active }
          : current
      )
    } catch (err) {
      setCameraError(
        err instanceof Error ? err.message : 'Unable to update camera status.'
      )
    } finally {
      setUpdatingCameraId(null)
    }
  }

  const getLocationName = (id: string) => {
    return locations.find((location) => location.id === id)?.name ?? '—'
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString()
  }

  return (
    <DashboardLayout userName="" role="">
      <div className="cameras-page">
        <div className="cameras-heading">
          <div>
            <h1>Cameras</h1>
            <p>Register and manage surveillance cameras.</p>
          </div>
        </div>

        {cameraError && (
          <p className="user-form-error" role="alert">
            Camera error: {cameraError}
          </p>
        )}

        {locationError && (
          <p className="user-form-error" role="alert">
            Location error: {locationError}
          </p>
        )}

        <div className="cameras-toolbar">
          <div className="camera-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search by camera name, code, or location..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <button
            type="button"
            className="camera-add-button"
            onClick={() => {
              setFormError('')
              setShowAddModal(true)
            }}
          >
            <Plus size={18} />
            Add Camera
          </button>
        </div>

        <section className="camera-results">
          <div className="camera-section-heading">
            <div>
              <h2>Registered Cameras</h2>
              <p>Camera registration and connection information.</p>
            </div>
            <span className="camera-count">
              {filteredCameras.length} Cameras
            </span>
          </div>

          {isLoading ? (
            <div className="camera-empty">
              <p>Loading cameras...</p>
            </div>
          ) : filteredCameras.length > 0 ? (
            <div className="camera-table-wrapper">
              <table className="camera-table">
                <thead>
                  <tr>
                    <th>Camera Name</th>
                    <th>Camera Code</th>
                    <th>Location</th>
                    <th>Connection</th>
                    <th>Account Status</th>
                    <th>Date Added</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCameras.map((camera) => (
                    <tr key={camera.id}>
                      <td>{camera.name}</td>
                      <td>{camera.camera_code}</td>
                      <td>{getLocationName(camera.location_id)}</td>
                      <td>
                        <span className={`camera-connection ${camera.connection_status.toLowerCase()}`}>
                          {camera.connection_status}
                        </span>
                      </td>
                      <td>
                        <span className={camera.is_active ? 'camera-status active' : 'camera-status inactive'}>
                          {camera.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>{formatDate(camera.created_at)}</td>
                      <td>
                        <button
                          type="button"
                          className="camera-action-button"
                          title="View details"
                          onClick={() => setSelectedCamera(camera)}
                        >
                          <Eye size={17} />
                        </button>
                        <button
                          type="button"
                          className="camera-action-button"
                          title={camera.is_active ? 'Deactivate camera' : 'Activate camera'}
                          onClick={() => handleStatusChange(camera)}
                          disabled={updatingCameraId === camera.id}
                        >
                          <Power size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="camera-empty">
              <div className="camera-empty-icon">
                <Camera size={30} />
              </div>
              <h3>
                {searchTerm ? 'No matching cameras found' : 'No cameras registered'}
              </h3>
              <p>
                {searchTerm
                  ? 'Try searching with a different camera name, code, or location.'
                  : 'Registered cameras will appear here once they are added to the system.'}
              </p>
            </div>
          )}
        </section>

        {showAddModal && (
          <div className="camera-modal-overlay">
            <div className="camera-modal">
              <div className="camera-modal-header">
                <div>
                  <h2>Register Camera</h2>
                </div>
                <button
                  type="button"
                  className="camera-modal-close"
                  onClick={closeAddModal}
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                {formError && (
                  <p className="user-form-error" role="alert">
                    {formError}
                  </p>
                )}

                <div className="camera-form-group">
                  <label htmlFor="camera-name">Camera Name</label>
                  <input
                    id="camera-name"
                    type="text"
                    value={cameraName}
                    onChange={(event) => setCameraName(event.target.value)}
                    minLength={1}
                    maxLength={150}
                    required
                    placeholder="Enter camera name"
                  />
                </div>

                <div className="camera-form-group">
                  <label htmlFor="camera-code">Camera Code</label>
                  <input
                    id="camera-code"
                    type="text"
                    value={cameraCode}
                    onChange={(event) => setCameraCode(event.target.value)}
                    minLength={1}
                    maxLength={100}
                    required
                    placeholder="Enter unique camera code"
                  />
                </div>

                <div className="camera-form-group">
                  <label htmlFor="camera-location">Location</label>
                  <select
                    id="camera-location"
                    value={locationId}
                    onChange={(event) => setLocationId(event.target.value)}
                    required
                    disabled={locations.length === 0}
                  >
                    <option value="">
                      {locations.length === 0
                        ? 'No registered locations available'
                        : 'Select a location'}
                    </option>
                    {locations.map((location) => (
                      <option key={location.id} value={location.id}>
                        {location.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="camera-form-group">
                  <label htmlFor="camera-source">Source URL</label>
                  <input
                    id="camera-source"
                    type="text"
                    value={sourceUrl}
                    onChange={(event) => setSourceUrl(event.target.value)}
                    minLength={1}
                    maxLength={500}
                    required
                    placeholder="Enter camera source URL"
                  />
                </div>

                <div className="camera-modal-actions">
                  <button
                    type="button"
                    className="camera-cancel-button"
                    onClick={closeAddModal}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="camera-submit-button"
                    disabled={isSaving || locations.length === 0}
                  >
                    {isSaving ? 'Registering...' : 'Register Camera'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {selectedCamera && (
          <div className="camera-modal-overlay">
            <div className="camera-modal">
              <div className="camera-modal-header">
                <h2>Camera Details</h2>
                <button
                  type="button"
                  className="camera-modal-close"
                  onClick={() => setSelectedCamera(null)}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="camera-details">
                <div>
                  <span>Camera Name</span>
                  <strong>{selectedCamera.name}</strong>
                </div>
                <div>
                  <span>Camera Code</span>
                  <strong>{selectedCamera.camera_code}</strong>
                </div>
                <div>
                  <span>Location</span>
                  <strong>{getLocationName(selectedCamera.location_id)}</strong>
                </div>
                <div>
                  <span>Connection Status</span>
                  <strong>{selectedCamera.connection_status}</strong>
                </div>
                <div>
                  <span>Account Status</span>
                  <strong>{selectedCamera.is_active ? 'Active' : 'Inactive'}</strong>
                </div>
                <div>
                  <span>Last Seen</span>
                  <strong>
                    {selectedCamera.last_seen_at
                      ? formatDate(selectedCamera.last_seen_at)
                      : 'Not available'}
                  </strong>
                </div>
                <div>
                  <span>Last Health Check</span>
                  <strong>
                    {selectedCamera.last_health_check_at
                      ? formatDate(selectedCamera.last_health_check_at)
                      : 'Not available'}
                  </strong>
                </div>
                <div>
                  <span>Date Added</span>
                  <strong>{formatDate(selectedCamera.created_at)}</strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default Cameras
