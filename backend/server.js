
require('dotenv').config()

const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const path = require('path')

const complaintRoutes = require('./routes/complaintRoutes')
const authRoutes = require('./routes/authRoutes')
const userRoutes = require('./routes/userRoutes')
const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// API Routes
app.use('/api/complaints', complaintRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
// Uploaded Photos
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// MongoDB Connection
mongoose.connect('mongodb://127.0.0.1:27017/SmartComplaintDB')
  .then(() => console.log('MongoDB Connected Successfully'))
  .catch((error) => console.log('MongoDB Connection Error:', error))

// Home Route
app.get('/', (req, res) => {
  res.send('Smart Complaint System Backend is Running!')
})

// Server
const PORT = 5000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
