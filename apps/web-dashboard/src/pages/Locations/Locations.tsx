
import { useEffect, useState, type FormEvent } from 'react'
import {
  MapPin,
  Search,
  Plus,
  X,
  MapPinned,
  Eye,
} from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import { apiRequest } from '../../services/api'
import './Locations.css'

type Location = {
  id: string
  name: string
  latitude: number
  longitude: number
  created_at: string
}

type LocationCreate = {
  name: string
  latitude: number
  longitude: number
}

function Locations() {
  const [locations, setLocations] = useState<Location[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null)
  const [locationName, setLocationName] = useState('')
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const fetchLocations = async () => {
    try {
      setError('')
      const data = await apiRequest<Location[]>('/locations/')
      setLocations(data)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load locations.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLocations()
  }, [])

  const filteredLocations = locations.filter((location) =>
    location.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString()
  }

  const handleCloseForm = () => {
    setShowForm(false)
    setLocationName('')
    setLatitude('')
    setLongitude('')
    setError('')
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const locationData: LocationCreate = {
      name: locationName.trim(),
      latitude: Number(latitude),
      longitude: Number(longitude),
    }

    try {
      setSaving(true)
      setError('')

      await apiRequest<Location>('/locations/', {
        method: 'POST',
        body: JSON.stringify(locationData),
      })

      handleCloseForm()
      await fetchLocations()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to create location.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleViewDetails = async (locationId: string) => {
    try {
      setError('')

      const data = await apiRequest<Location>(`/locations/${locationId}`)
      setSelectedLocation(data)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load location details.'
      )
    }
  }

  return (
    <DashboardLayout userName="" role="">
      <div className="locations-page">
        <div className="locations-heading">
          <div>
            <h1>Locations</h1>
            <p>Manage registered locations.</p>
          </div>

          <button
            type="button"
            className="add-location-button"
            onClick={() => {
              setError('')
              setShowForm(true)
            }}
          >
            <Plus size={18} />
            Add Location
          </button>
        </div>

        {error && (
          <p role="alert" className="location-error">
            {error}
          </p>
        )}

        <div className="locations-toolbar">
          <div className="locations-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search locations..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
        </div>

        <section className="locations-table-section">
          <div className="locations-table-wrapper">
            <table className="locations-table">
              <thead>
                <tr>
                  <th>Location Name</th>
                  <th>Latitude</th>
                  <th>Longitude</th>
                  <th>Date Created</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5}>
                      <div className="locations-empty">
                        <p>Loading locations...</p>
                      </div>
                    </td>
                  </tr>
                ) : filteredLocations.length === 0 ? (
                  <tr>
                    <td colSpan={5}>
                      <div className="locations-empty">
                        <div className="locations-empty-icon">
                          <MapPinned size={30} />
                        </div>
                        <h3>
                          {searchTerm
                            ? 'No matching locations'
                            : 'No locations to display'}
                        </h3>
                        <p>
                          {searchTerm
                            ? 'Try searching with a different location name.'
                            : 'Registered locations will appear here.'}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredLocations.map((location) => (
                    <tr key={location.id}>
                      <td>{location.name}</td>
                      <td>{location.latitude}</td>
                      <td>{location.longitude}</td>
                      <td>{formatDate(location.created_at)}</td>
                      <td>
                        <button
                          type="button"
                          className="location-modal-close"
                          onClick={() => handleViewDetails(location.id)}
                          aria-label="View location details"
                          title="View details"
                        >
                          <Eye size={17} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {showForm && (
          <div className="location-modal-overlay">
            <div
              className="location-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="location-modal-title"
            >
              <div className="location-modal-heading">
                <div>
                  <div className="location-modal-icon">
                    <MapPin size={20} />
                  </div>
                  <h2 id="location-modal-title">Add Location</h2>
                </div>

                <button
                  type="button"
                  className="location-modal-close"
                  onClick={handleCloseForm}
                  aria-label="Close form"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="location-form-field">
                  <label htmlFor="location-name">Location Name</label>
                  <input
                    id="location-name"
                    type="text"
                    placeholder="Enter location name"
                    value={locationName}
                    onChange={(event) => setLocationName(event.target.value)}
                    minLength={1}
                    maxLength={150}
                    required
                  />
                </div>

                <div className="location-form-field">
                  <label htmlFor="location-latitude">Latitude</label>
                  <input
                    id="location-latitude"
                    type="number"
                    step="any"
                    min="-90"
                    max="90"
                    placeholder="Enter latitude"
                    value={latitude}
                    onChange={(event) => setLatitude(event.target.value)}
                    required
                  />
                </div>

                <div className="location-form-field">
                  <label htmlFor="location-longitude">Longitude</label>
                  <input
                    id="location-longitude"
                    type="number"
                    step="any"
                    min="-180"
                    max="180"
                    placeholder="Enter longitude"
                    value={longitude}
                    onChange={(event) => setLongitude(event.target.value)}
                    required
                  />
                </div>

                <div className="location-form-actions">
                  <button
                    type="button"
                    className="location-cancel-button"
                    onClick={handleCloseForm}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="location-save-button"
                    disabled={saving}
                  >
                    {saving ? 'Saving...' : 'Save Location'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {selectedLocation && (
          <div className="location-modal-overlay">
            <div
              className="location-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="location-details-title"
            >
              <div className="location-modal-heading">
                <div>
                  <div className="location-modal-icon">
                    <MapPin size={20} />
                  </div>
                  <h2 id="location-details-title">Location Details</h2>
                </div>

                <button
                  type="button"
                  className="location-modal-close"
                  onClick={() => setSelectedLocation(null)}
                  aria-label="Close details"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="location-form-field">
                <label>Location Name</label>
                <p>{selectedLocation.name}</p>
              </div>

              <div className="location-form-field">
                <label>Latitude</label>
                <p>{selectedLocation.latitude}</p>
              </div>

              <div className="location-form-field">
                <label>Longitude</label>
                <p>{selectedLocation.longitude}</p>
              </div>

              <div className="location-form-field">
                <label>Date Created</label>
                <p>{formatDate(selectedLocation.created_at)}</p>
              </div>

              <div className="location-form-actions">
                <button
                  type="button"
                  className="location-cancel-button"
                  onClick={() => setSelectedLocation(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default Locations
