
import './App.css'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'

import SubmitComplaint from './SubmitComplaint'
import TrackComplaint from './TrackComplaint'
import AdminLogin from './AdminLogin'
import AdminDashboard from './AdminDashboard'
import UserRegister from './UserRegister'
import UserLogin from './UserLogin'
import UserDashboard from './UserDashboard'

function Home() {
  return (
    <div className="app">
      <nav className="navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">SC</span>
          <span className="brand-name">
            Smart<span className="brand-highlight">Complaint</span>
          </span>
        </Link>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/track-complaint">Track Complaint</Link>
          <Link to="/user-login">User Login</Link>
          <Link to="/user-register">Register</Link>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
          <Link to="/admin-login">Admin Login</Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">
            SMART COMPLAINT MANAGEMENT SYSTEM
          </span>

          <h1>
            Your Complaint.
            <br />
            <span>Our Responsibility.</span>
          </h1>

          <p>
            Report, track and resolve college and civic complaints
            easily through one simple platform for a better community.
          </p>

          <div className="hero-buttons">
            <Link to="/user-login" className="main-btn">
              Login to Submit Complaint
            </Link>

            <Link to="/track-complaint" className="secondary-btn">
              Track Complaint
            </Link>
          </div>

          <div className="hero-points">
            <span>✓ Fast Processing</span>
            <span>✓ Transparent Process</span>
            <span>✓ Real-Time Updates</span>
          </div>
        </div>

        <div className="hero-visual">
          <img
            src="/hero-illustration.png"
            alt="Smart Complaint Management"
            className="hero-illustration"
          />
        </div>
      </section>

      <section className="services" id="services">
        <div className="section-heading">
          <span>OUR SERVICES</span>
          <h2>What Can You Report?</h2>
          <p>
            One platform for educational institutions and public communities.
          </p>
        </div>

        <div className="service-cards">
          <div className="service-card">
            <div className="service-icon">🎓</div>
            <h3>College Complaints</h3>
            <p>
              Report campus facilities, classroom, IT support,
              infrastructure and administration-related issues.
            </p>
            <Link to="/user-login">Report College Issue</Link>
          </div>

          <div className="service-card">
            <div className="service-icon">🏙️</div>
            <h3>Civic Complaints</h3>
            <p>
              Report damaged roads, garbage, drainage,
              streetlights and other public issues.
            </p>
            <Link to="/user-login">Report Civic Issue</Link>
          </div>
        </div>
      </section>

      <section className="how-it-works" id="about">
        <div className="section-heading">
          <span>SIMPLE PROCESS</span>
          <h2>How It Works</h2>
          <p>Three simple steps to report and track your complaint.</p>
        </div>

        <div className="steps">
          <div className="step-card">
            <span>01</span>
            <h3>Create Account</h3>
            <p>Register or log in to your account.</p>
          </div>

          <div className="step-card">
            <span>02</span>
            <h3>Submit Complaint</h3>
            <p>Enter the details and upload a photo if needed.</p>
          </div>

          <div className="step-card">
            <span>03</span>
            <h3>Track Progress</h3>
            <p>Check your complaint status using its reference ID.</p>
          </div>
        </div>
      </section>

      <section className="home-cta">
        <h2>Together for a Better Community</h2>
        <p>A smarter way to raise and resolve complaints.</p>
        <Link to="/user-register" className="main-btn">
          Get Started
        </Link>
      </section>

      <footer className="home-footer" id="contact">
        <h3>
          Smart<span>Complaint</span>
        </h3>

        <p>
          Making complaint management simpler, smarter and transparent.
        </p>

        <div className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/track-complaint">Track Complaint</Link>
          <Link to="/user-login">User Login</Link>
          <Link to="/user-register">Register</Link>
          <Link to="/admin-login">Admin Login</Link>
        </div>

        <p className="copyright">
          © 2026 Smart Complaint Management System. All rights reserved.
        </p>
      </footer>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/user-register" element={<UserRegister />} />
        <Route path="/user-login" element={<UserLogin />} />
        <Route path="/my-complaints" element={<UserDashboard />} />
        <Route path="/submit-complaint" element={<SubmitComplaint />} />
        <Route path="/track-complaint" element={<TrackComplaint />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
