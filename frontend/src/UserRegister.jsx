
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './UserRegister.css'

function UserRegister() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [mobile, setMobile] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const navigate = useNavigate()

  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(
        'https://smartcomplaintsystem-api.onrender.com/api/users/register',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            fullName,
            email,
            mobile,
            password
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed')
      }

      setSuccess('Registration successful! Redirecting to login...')

      setTimeout(() => {
        navigate('/user-login')
      }, 1200)

    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="user-register-page">
      <div className="register-decoration register-circle-one"></div>
      <div className="register-decoration register-circle-two"></div>

      <div className="user-register-card">
        <div className="register-logo">SC</div>

        <h2>Create Account</h2>

        <p className="register-subtitle">
          Join us to submit and track complaints
        </p>

        {error && <p className="register-error">{error}</p>}
        {success && <p className="register-success">{success}</p>}

        <form onSubmit={handleRegister}>
          <label>Full Name</label>
          <input
            type="text"
            placeholder="Enter your full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Mobile Number</label>
          <input
            type="tel"
            placeholder="Enter mobile number"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Minimum 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Registering...' : 'Create Account →'}
          </button>
        </form>

        <p className="register-login-text">
          Already have an account? <Link to="/user-login">Login</Link>
        </p>

        <Link to="/" className="register-back-home">
          ← Back to Home
        </Link>
      </div>
    </div>
  )
}

export default UserRegister
