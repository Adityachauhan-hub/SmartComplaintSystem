
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './AdminLogin.css'

function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()

    setLoading(true)
    setError('')

    try {
      const response = await fetch(
        'https://smartcomplaintsystem-api.onrender.com/api/auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email,
            password
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Login failed')
      }

      sessionStorage.setItem('adminToken', data.token)

      navigate('/admin-dashboard')

    } catch (error) {
      setError(error.message || 'Unable to connect to server')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-login-page">

      <div className="admin-decoration admin-circle-one"></div>
      <div className="admin-decoration admin-circle-two"></div>

      <div className="admin-login-card">

        <div className="admin-login-logo">
          <span>SC</span>
          <div className="admin-shield">✓</div>
        </div>

        <span className="admin-login-tag">ADMINISTRATOR PORTAL</span>

        <h2>Admin Login</h2>

        <p className="admin-login-subtitle">
          Login to manage and monitor complaints
        </p>

        {error && (
          <p className="admin-login-error">{error}</p>
        )}

        <form onSubmit={handleLogin}>

          <label>Admin Email</label>

          <input
            type="email"
            placeholder="Enter admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Secure Login →'}
          </button>

        </form>

        <div className="admin-security-note">
          <span>🔒</span>
          Authorized administrator access only
        </div>

        <Link to="/" className="admin-back-home">
          ← Back to Home
        </Link>

      </div>
    </div>
  )
}

export default AdminLogin
