const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Admin = require('../models/Admin')

const router = express.Router()

// Admin Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required'
      })
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: 'Server authentication configuration missing'
      })
    }

    const admin = await Admin.findOne({
      email: email.toLowerCase().trim()
    })

    if (!admin) {
      return res.status(401).json({
        message: 'Invalid email or password'
      })
    }

    const isMatch = await bcrypt.compare(
      password,
      admin.password
    )

    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid email or password'
      })
    }

    const token = jwt.sign(
      {
        id: admin._id,
        email: admin.email,
        role: 'admin'
      },
      process.env.JWT_SECRET,
      { expiresIn: '2h' }
    )

    res.status(200).json({
      message: 'Login successful',
      token
    })

  } catch (error) {
    console.error(error)

    res.status(500).json({
      message: 'Login failed'
    })
  }
})

module.exports = router