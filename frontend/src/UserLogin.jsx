
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './UserLogin.css'

function UserLogin() {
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
        'https://smartcomplaintsystem-api.onrender.com/api/users/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email, password })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Login failed')
      }

      sessionStorage.setItem('userToken', data.token)
      sessionStorage.setItem('userData', JSON.stringify(data.user))

      navigate('/my-complaints')
    } catch (error) {
      setError(error.message || 'Unable to connect to server')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="user-login-page">
      <div className="login-decoration decoration-one"></div>
      <div className="login-decoration decoration-two"></div>

      <div className="user-login-card">
        <div className="login-logo">SC</div>

        <h2>Welcome Back!</h2>
        <p className="login-subtitle">
          Login to manage your complaints
        </p>

        {error && (
          <p className="login-error">{error}</p>
        )}

        <form onSubmit={handleLogin}>
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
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
            {loading ? 'Logging in...' : 'Login to Account →'}
          </button>
        </form>

        <p className="register-text">
          Don't have an account? <Link to="/user-register">Register</Link>
        </p>

        <Link to="/" className="back-home">
          ← Back to Home
        </Link>
      </div>
    </div>
  )
}

export default UserLogin
