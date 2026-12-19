
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './SubmitComplaint.css'

function SubmitComplaint() {
  const navigate = useNavigate()

  const [location, setLocation] = useState('')
  const [loading, setLoading] = useState(false)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [submittedComplaintId, setSubmittedComplaintId] = useState('')
  const [complaintType, setComplaintType] = useState('')
  const [category, setCategory] = useState('')

  useEffect(() => {
    if (!sessionStorage.getItem('userToken')) {
      navigate('/user-login')
    }
  }, [navigate])

  const collegeCategories = [
    'Facilities', 'IT Support', 'Administration',
    'Academics', 'Library', 'Hostel', 'Other'
  ]

  const civicCategories = [
    'Garbage', 'Road Damage', 'Drainage',
    'Streetlight', 'Water Supply', 'Sanitation', 'Other'
  ]

  const categories =
    complaintType === 'College'
      ? collegeCategories
      : complaintType === 'Civic'
        ? civicCategories
        : []

  const handleComplaintTypeChange = (e) => {
    setComplaintType(e.target.value)
    setCategory('')
  }

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Your browser does not support GPS location.')
      return
    }

    setLoading(true)

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords
        setLocation(`${latitude}, ${longitude}`)
        setLoading(false)
      },
      () => {
        alert('Location access denied. Please enter address manually.')
        setLoading(false)
      }
    )
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files[0]

    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file.')
        e.target.value = ''
        return
      }

      setPhotoPreview(URL.createObjectURL(file))
    } else {
      setPhotoPreview(null)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const token = sessionStorage.getItem('userToken')

    if (!token) {
      navigate('/user-login')
      return
    }

    try {
      const formData = new FormData(e.target)

      const response = await fetch(
        'https://smartcomplaintsystem-api.onrender.com/api/complaints/submit',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      )

      const result = await response.json()

      if (response.ok) {
        e.target.reset()
        setLocation('')
        setPhotoPreview(null)
        setComplaintType('')
        setCategory('')
        setSubmittedComplaintId(result.complaintId)
      } else {
        if (response.status === 401) {
          sessionStorage.removeItem('userToken')
          sessionStorage.removeItem('userData')
          navigate('/user-login')
          return
        }

        alert(result.message || 'Complaint submission failed')
      }
    } catch (error) {
      console.error(error)
      alert('Backend connection failed. Please try again.')
    }
  }

  const copyComplaintId = async () => {
    try {
      await navigator.clipboard.writeText(submittedComplaintId)
      alert('Reference ID copied successfully!')
    } catch{
      alert('Please copy your Reference ID manually.')
    }
  }

  if (submittedComplaintId) {
    return (
      <div className="complaint-page">
        <div className="complaint-container success-container">
          <div className="success-icon">✓</div>

          <h2>Complaint Submitted Successfully!</h2>

          <p>
            Your complaint has been registered successfully.
            Please save your Reference ID for future tracking.
          </p>

          <h3>Your Complaint Reference ID</h3>

          <div className="reference-id">
            {submittedComplaintId}
          </div>

          <button
            type="button"
            className="primary-btn"
            onClick={copyComplaintId}
          >
            Copy Reference ID
          </button>

          <div className="success-links">
            <Link to="/track-complaint">Track Your Complaint</Link>
            <Link to="/my-complaints">Go to My Dashboard</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="complaint-page">
      <div className="complaint-container">

        <div className="complaint-heading">
          <span className="heading-icon">📝</span>
          <h1>Submit a Complaint</h1>
          <p>Tell us about the problem you are facing.</p>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label>Complaint Type</label>
            <select
              name="complaintType"
              value={complaintType}
              onChange={handleComplaintTypeChange}
              required
            >
              <option value="">Select Type</option>
              <option value="College">College Complaint</option>
              <option value="Civic">Civic Complaint</option>
            </select>
          </div>

          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="fullName"
              placeholder="Enter your name"
              required
            />
          </div>

          <div className="form-group">
            <label>Mobile Number</label>
            <input
              type="tel"
              name="mobile"
              placeholder="Enter mobile number"
              required
            />
          </div>

          <div className="form-group">
            <label>Complaint Category</label>
            <select
              name="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              disabled={!complaintType}
            >
              <option value="">
                {complaintType
                  ? 'Select Category'
                  : 'Select Complaint Type First'}
              </option>

              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Complaint Description</label>
            <textarea
              name="description"
              placeholder="Describe your problem..."
              rows="5"
              required
            />
          </div>

          <div className="form-group">
            <label>Upload Complaint Photo</label>
            <input
              type="file"
              name="photo"
              accept="image/*"
              onChange={handlePhotoChange}
            />

            {photoPreview && (
              <div className="photo-preview">
                <p>Selected Photo Preview</p>
                <img src={photoPreview} alt="Complaint Preview" />
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Complaint Location</label>
            <input
              type="text"
              name="location"
              placeholder="Enter address or area"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
            />

            <button
              type="button"
              className="location-btn"
              onClick={getCurrentLocation}
              disabled={loading}
            >
              {loading ? 'Getting Location...' : '📍 Use Current Location'}
            </button>
          </div>

          <button type="submit" className="primary-btn submit-btn">
            Submit Complaint
          </button>

        </form>

        <div className="back-dashboard">
          <Link to="/my-complaints">← Back to Dashboard</Link>
        </div>
      </div>
    </div>
  )
}

export default SubmitComplaint
