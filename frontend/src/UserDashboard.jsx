
import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import './UserDashboard.css'

function UserDashboard() {
  const navigate = useNavigate()

  const [complaints, setComplaints] = useState([])
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    resolved: 0
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [deletingId, setDeletingId] = useState('')

  const userData = JSON.parse(
    sessionStorage.getItem('userData') || '{}'
  )

  useEffect(() => {
    const fetchComplaints = async () => {
      const token = sessionStorage.getItem('userToken')

      if (!token) {
        navigate('/user-login')
        return
      }

      try {
        const response = await fetch(
          'https://smartcomplaintsystem-api.onrender.com/api/complaints/my',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (response.status === 401) {
          sessionStorage.removeItem('userToken')
          sessionStorage.removeItem('userData')
          navigate('/user-login')
          return
        }

        if (!response.ok) {
          throw new Error(data.message || 'Unable to fetch complaints')
        }

        setComplaints(data.complaints || [])
        setStats({
          total: data.total || 0,
          pending: data.pending || 0,
          resolved: data.resolved || 0
        })
      } catch (error) {
        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    fetchComplaints()
  }, [navigate])

  const handleDeleteComplaint = async (complaintId) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove complaint ${complaintId} from your dashboard?`
    )

    if (!confirmed) return

    const token = sessionStorage.getItem('userToken')

    setDeletingId(complaintId)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(
        `https://smartcomplaintsystem-api.onrender.com/api/complaints/my/${encodeURIComponent(complaintId)}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (response.status === 401) {
        sessionStorage.removeItem('userToken')
        sessionStorage.removeItem('userData')
        navigate('/user-login')
        return
      }

      if (!response.ok) {
        throw new Error(data.message || 'Unable to remove complaint')
      }

      const updatedComplaints = complaints.filter(
        complaint => complaint.complaintId !== complaintId
      )

      setComplaints(updatedComplaints)

      const resolvedCount = updatedComplaints.filter(
        complaint => complaint.status?.toLowerCase() === 'resolved'
      ).length

      setStats({
        total: updatedComplaints.length,
        pending: updatedComplaints.length - resolvedCount,
        resolved: resolvedCount
      })

      setSuccess(data.message || 'Complaint removed successfully.')

    } catch (error) {
      setError(error.message)
    } finally {
      setDeletingId('')
    }
  }

  const handleLogout = () => {
    sessionStorage.removeItem('userToken')
    sessionStorage.removeItem('userData')
    navigate('/user-login')
  }

  const getStatusClass = (status) => {
    const value = status?.toLowerCase()

    if (value === 'resolved') return 'user-status-resolved'
    if (value === 'in progress') return 'user-status-progress'
    if (value === 'under review') return 'user-status-review'

    return 'user-status-pending'
  }

  return (
    <div className="user-dashboard">
      <div className="dashboard-container">

        <div className="dashboard-header">
          <div className="dashboard-welcome">
            <span className="dashboard-greeting">PERSONAL DASHBOARD</span>
            <h1>Welcome, {userData.fullName || 'User'}!</h1>
            <p>Manage and track all your complaints in one place.</p>
          </div>

          <button className="dashboard-logout" onClick={handleLogout}>
            <span>↪</span> Logout
          </button>
        </div>

        {error && <p className="dashboard-error">{error}</p>}
        {success && <p className="dashboard-success">{success}</p>}

        <div className="dashboard-stats">

          <div className="stat-card stat-total">
            <div className="stat-icon">📋</div>
            <div>
              <p>Total Complaints</p>
              <h2>{stats.total}</h2>
            </div>
          </div>

          <div className="stat-card stat-pending">
            <div className="stat-icon">⏳</div>
            <div>
              <p>Pending Complaints</p>
              <h2>{stats.pending}</h2>
            </div>
          </div>

          <div className="stat-card stat-resolved">
            <div className="stat-icon">✓</div>
            <div>
              <p>Resolved Complaints</p>
              <h2>{stats.resolved}</h2>
            </div>
          </div>

        </div>

        <div className="dashboard-content">

          <div className="complaints-heading">
            <div>
              <h2>My Complaints</h2>
              <p>View your submitted complaints and their latest status.</p>
            </div>

            <Link to="/submit-complaint" className="dashboard-submit">
              + Submit New Complaint
            </Link>
          </div>

          {loading ? (
            <div className="dashboard-message">
              <p>Loading your complaints...</p>
            </div>
          ) : complaints.length === 0 ? (
            <div className="dashboard-empty">
              <div className="empty-icon">📭</div>
              <h3>No Complaints Yet</h3>
              <p>You have not submitted any complaints yet.</p>
              <Link to="/submit-complaint" className="dashboard-submit">
                Submit Your First Complaint
              </Link>
            </div>
          ) : (
            <div className="dashboard-table-wrapper">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>Reference ID</th>
                    <th>Type</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {complaints.map((complaint) => (
                    <tr key={complaint._id}>
                      <td className="complaint-reference">
                        {complaint.complaintId}
                      </td>
                      <td>{complaint.complaintType}</td>
                      <td>{complaint.category}</td>
                      <td>
                        <span className={`user-status-badge ${getStatusClass(complaint.status)}`}>
                          {complaint.status}
                        </span>
                      </td>
                      <td>
                        {new Date(complaint.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        <Link
                          to="/track-complaint"
                          state={{ complaintId: complaint.complaintId }}
                          className="dashboard-track"
                        >
                          Track →
                        </Link>

                        <button
                          type="button"
                          className="dashboard-delete"
                          onClick={() => handleDeleteComplaint(complaint.complaintId)}
                          disabled={deletingId === complaint.complaintId}
                        >
                          {deletingId === complaint.complaintId
                            ? 'Deleting...'
                            : 'Delete'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>

        <div className="dashboard-footer-note">
          💡 Keep your Complaint Reference ID safe for future tracking.
        </div>

      </div>
    </div>
  )
}

export default UserDashboard
