
import { useState, useEffect, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Line
} from 'recharts'
import './AdminDashboard.css'

const COLORS = ['#f59e0b', '#10b981']

function AdminDashboard() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState('')
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedComplaint, setSelectedComplaint] = useState(null)

  const navigate = useNavigate()

  const logout = useCallback(() => {
    sessionStorage.removeItem('adminToken')
    navigate('/admin-login', { replace: true })
  }, [navigate])

  const fetchComplaints = useCallback(async () => {
    const token = sessionStorage.getItem('adminToken')

    if (!token) {
      logout()
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        'https://smartcomplaintsystem-api.onrender.com/api/complaints/admin/all',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const result = await response.json()

      if (response.status === 401) {
        logout()
        return
      }

      if (!response.ok) {
        setError(result.message || 'Unable to load complaints.')
        return
      }

      setComplaints(result.complaints || [])
      setError('')
    } catch {
      setError('Backend connection failed.')
    } finally {
      setLoading(false)
    }
  }, [logout])

  useEffect(() => {
    Promise.resolve().then(fetchComplaints)
  }, [fetchComplaints])

  const updateStatus = async (complaintId, status) => {
    const token = sessionStorage.getItem('adminToken')

    if (!token) {
      logout()
      return
    }

    setUpdatingId(complaintId)

    try {
      const response = await fetch(
        `https://smartcomplaintsystem-api.onrender.com/api/complaints/admin/update/${complaintId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      )

      const result = await response.json()

      if (response.status === 401) {
        logout()
        return
      }

      if (response.ok) {
        setComplaints((previous) =>
          previous.map((item) =>
            item.complaintId === complaintId
              ? { ...item, status: result.complaint.status }
              : item
          )
        )

        setSelectedComplaint((previous) =>
          previous?.complaintId === complaintId
            ? { ...previous, status: result.complaint.status }
            : previous
        )
      } else {
        alert(result.message || 'Status update failed.')
      }
    } catch {
      alert('Backend connection failed.')
    } finally {
      setUpdatingId('')
    }
  }

  const filteredComplaints = complaints.filter((item) => {
    const searchText = search.toLowerCase()

    const matchesSearch =
      (item.complaintId || '').toLowerCase().includes(searchText) ||
      (item.fullName || '').toLowerCase().includes(searchText)

    const matchesType =
      typeFilter === 'All' || item.complaintType === typeFilter

    const matchesStatus =
      statusFilter === 'All' || item.status === statusFilter

    return matchesSearch && matchesType && matchesStatus
  })

  const total = complaints.length

  const resolved = complaints.filter(
    (item) => item.status === 'Resolved'
  ).length

  const pending = total - resolved

  const pieData = [
    { name: 'Pending', value: pending },
    { name: 'Resolved', value: resolved }
  ]

  const trendData = useMemo(() => {
    const months = []
    const now = new Date()

    for (let i = 5; i >= 0; i--) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - i,
        1
      )

      months.push({
        month: date.toLocaleString('en-US', { month: 'short' }),
        year: date.getFullYear(),
        count: 0
      })
    }

    complaints.forEach((item) => {
      if (!item.createdAt) return

      const complaintDate = new Date(item.createdAt)

      const monthData = months.find(
        (month) =>
          month.month === complaintDate.toLocaleString('en-US', {
            month: 'short'
          }) &&
          month.year === complaintDate.getFullYear()
      )

      if (monthData) {
        monthData.count++
      }
    })

    return months
  }, [complaints])

  return (
    <div className="dashboard">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-logo">🛡️</div>

          <div className="brand-title">
            Smart Complaint
            <span>System</span>
          </div>
        </div>

        <a href="#dashboard" className="active">
          📊 Dashboard
        </a>

        <a href="#complaints">
          📋 All Complaints
        </a>

        <button className="logout" onClick={logout}>
          ↪ Logout
        </button>

        <div className="sidebar-version">
          Admin Panel
          <br />
          Version 1.0.0
        </div>

      </aside>

      {/* Main Content */}
      <main className="main-content" id="dashboard">

        {/* Header */}
        <header className="dashboard-header">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Manage and monitor all registered complaints.</p>
          </div>

          <div className="admin-profile">
            👤 Admin
          </div>
        </header>

        {/* Statistics Cards */}
        <section className="stats-grid">

          <div className="stat-card">
            <h3>Total Complaints</h3>
            <h2>{total}</h2>
          </div>

          <div className="stat-card pending">
            <h3>Pending Complaints</h3>
            <h2>{pending}</h2>
          </div>

          <div className="stat-card resolved">
            <h3>Resolved Complaints</h3>
            <h2>{resolved}</h2>
          </div>

        </section>

        {/* Analytics Charts */}
        <section className="charts-grid">

          {/* Pie Chart */}
          <div className="chart-card">
            <h2>📊 Complaint Overview</h2>

            {total === 0 ? (
              <p className="chart-empty">
                No complaint data available yet.
              </p>
            ) : (
              <div className="pie-chart-container">
                <div className="pie-chart">
                  <ResponsiveContainer width="100%" height={270}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={65}
                        outerRadius={105}
                        paddingAngle={3}
                      >
                        {pieData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={COLORS[index]}
                          />
                        ))}
                      </Pie>

                      <Tooltip />
                      <Legend verticalAlign="bottom" />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="pie-center">
                    <strong>{total}</strong>
                    <span>Total</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Monthly Trend Chart */}
          <div className="chart-card">
            <h2>📈 Complaints Trend</h2>

            {total === 0 ? (
              <p className="chart-empty">
                No complaint data available yet.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart
                  data={trendData}
                  margin={{
                    top: 15,
                    right: 15,
                    left: 0,
                    bottom: 5
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#e8edf5"
                  />
                  <XAxis dataKey="month" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />

                  <Line
                    type="monotone"
                    dataKey="count"
                    name="Complaints Received"
                    stroke="#3478f6"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

        </section>

        {/* Complaints Panel */}
        <section className="complaint-panel" id="complaints">

          <div className="panel-heading">
            <h2>📋 All Complaints</h2>

            <button
              className="primary-btn"
              onClick={fetchComplaints}
              disabled={loading}
            >
              ↻ Refresh
            </button>
          </div>

          {/* Search and Filters */}
          <div className="filter-bar">

            <input
              type="text"
              placeholder="Search Complaint ID or Name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="All">All Types</option>
              <option value="College">College</option>
              <option value="Civic">Civic</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Submitted">Submitted</option>
              <option value="Under Review">Under Review</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>

          </div>

          {loading ? (
            <p>Loading complaints...</p>
          ) : error ? (
            <p style={{ color: 'red' }}>{error}</p>
          ) : filteredComplaints.length === 0 ? (
            <p>No matching complaints found.</p>
          ) : (

            <div className="table-wrapper">
              <table className="complaints-table">

                <thead>
                  <tr>
                    <th>#</th>
                    <th>Complaint ID</th>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredComplaints.map((item, index) => (
                    <tr key={item._id}>

                      <td>{index + 1}</td>
                      <td>{item.complaintId}</td>
                      <td>{item.fullName}</td>
                      <td>{item.complaintType}</td>
                      <td>{item.category}</td>

                      <td>
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleDateString()
                          : 'N/A'}
                      </td>

                      <td>
                        <select
                          className="status-select"
                          value={item.status}
                          disabled={updatingId === item.complaintId}
                          onChange={(e) =>
                            updateStatus(item.complaintId, e.target.value)
                          }
                        >
                          <option value="Submitted">Submitted</option>
                          <option value="Under Review">Under Review</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </td>

                      <td>
                        <button
                          className="details-btn"
                          onClick={() => setSelectedComplaint(item)}
                        >
                          View Details
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

          {!loading && !error && (
            <p style={{
              marginTop: '18px',
              color: '#64748b',
              fontSize: '14px'
            }}>
              Showing {filteredComplaints.length} of {complaints.length} complaints
            </p>
          )}

        </section>
      </main>

      {/* Complaint Details Popup */}
      {selectedComplaint && (
        <div
          className="complaint-modal-overlay"
          onClick={() => setSelectedComplaint(null)}
        >
          <div
            className="complaint-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="modal-header">
              <h2>Complaint Details</h2>

              <button
                className="close-btn"
                onClick={() => setSelectedComplaint(null)}
              >
                ×
              </button>
            </div>

            <hr />

            {[
              ['Complaint ID', selectedComplaint.complaintId],
              ['Full Name', selectedComplaint.fullName],
              ['Mobile Number', selectedComplaint.mobile],
              ['Complaint Type', selectedComplaint.complaintType],
              ['Category', selectedComplaint.category],
              ['Location', selectedComplaint.location],
              ['Description', selectedComplaint.description],
              ['Date', selectedComplaint.createdAt
                ? new Date(selectedComplaint.createdAt).toLocaleString()
                : 'N/A'],
              ['Current Status', selectedComplaint.status]
            ].map(([label, value]) => (
              <div key={label} style={{ margin: '15px 0' }}>
                <strong>{label}</strong>
                <p style={{ overflowWrap: 'anywhere' }}>
                  {value || 'Not provided'}
                </p>
              </div>
            ))}

            {selectedComplaint.photo && (
              <div>
                <strong>Complaint Photo</strong>

                <img
                  className="complaint-photo"
                  src={`https://smartcomplaintsystem-api.onrender.com${selectedComplaint.photo}`}
                  alt="Complaint"
                />
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  )
}

export default AdminDashboard
