
import { useState, useEffect, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import './TrackComplaint.css'

function TrackComplaint() {
  const location = useLocation()
  const initialComplaintId = location.state?.complaintId || ''

  const [complaintId, setComplaintId] = useState(initialComplaintId)
  const [complaint, setComplaint] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchComplaint = useCallback(async (id) => {
    if (!id.trim()) return

    setLoading(true)
    setError('')
    setComplaint(null)

    try {
      const response = await fetch(
        `https://smartcomplaintsystem-api.onrender.com/api/complaints/track/${encodeURIComponent(id.trim())}`
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Complaint not found')
      }

      setComplaint(result)
    } catch (err) {
      setError(err.message || 'Backend connection failed')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const id = location.state?.complaintId

    if (id) {
      Promise.resolve().then(() => fetchComplaint(id))
    }
  }, [location.state?.complaintId, fetchComplaint])

  const handleTrack = (e) => {
    e.preventDefault()
    fetchComplaint(complaintId)
  }

  const getStatusClass = (status) => {
    const value = status?.toLowerCase()

    if (value === 'resolved') return 'status-resolved'
    if (value === 'in progress') return 'status-progress'
    if (value === 'under review') return 'status-review'

    return 'status-pending'
  }

  const formatDate = (date) => {
    if (!date) return 'Not available'

    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="track-page">
      <div className="track-decoration track-decoration-one"></div>
      <div className="track-decoration track-decoration-two"></div>

      <div className="track-container">
        <div className="track-heading">
          <div className="track-icon">🔎</div>
          <h1>Track Your Complaint</h1>
          <p>
            Stay updated and check the latest status of your complaint.
          </p>
        </div>

        <div className="track-search-card">
          <h3>Enter Complaint ID</h3>
          <p>Enter your unique complaint reference number below.</p>

          <form onSubmit={handleTrack}>
            <input
              type="text"
              placeholder="Example: SC-A08F2B37"
              value={complaintId}
              onChange={(e) => setComplaintId(e.target.value)}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? 'Searching...' : 'Track Complaint →'}
            </button>
          </form>

          {error && (
            <div className="track-error">{error}</div>
          )}
        </div>

        {complaint && (
          <div className="complaint-result">
            <div className="result-heading">
              <div>
                <h2>Complaint Details</h2>
                <p>
                  Your complaint information is shown below.
                </p>
              </div>

              <span className={`status-badge ${getStatusClass(complaint.status)}`}>
                {complaint.status}
              </span>
            </div>

            <div className="complaint-info-grid">
              <div className="info-box">
                <span>Complaint ID</span>
                <strong>{complaint.complaintId}</strong>
              </div>

              <div className="info-box">
                <span>Complaint Type</span>
                <strong>{complaint.complaintType}</strong>
              </div>

              <div className="info-box">
                <span>Category</span>
                <strong>{complaint.category}</strong>
              </div>

              <div className="info-box">
                <span>Current Status</span>
                <strong>{complaint.status}</strong>
              </div>

              <div className="info-box full-width">
                <span>Submission Date</span>
                <strong>{formatDate(complaint.createdAt)}</strong>
              </div>

              <div className="info-box full-width">
                <span>Last Updated</span>
                <strong>{formatDate(complaint.updatedAt)}</strong>
              </div>
            </div>
          </div>
        )}

        <div className="track-help">
          <span>💡</span>
          Make sure you enter the correct Complaint ID to view your details.
        </div>
      </div>
    </div>
  )
}

export default TrackComplaint
