
const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/User')

const router = express.Router()

// User Registration
router.post('/register', async (req, res) => {
  try {
    const { fullName, email, mobile, password } = req.body

    if (
      typeof fullName !== 'string' ||
      typeof email !== 'string' ||
      typeof mobile !== 'string' ||
      typeof password !== 'string'
    ) {
      return res.status(400).json({
        message: 'Please enter valid registration details'
      })
    }

    const normalizedName = fullName.trim()
    const normalizedEmail = email.trim().toLowerCase()
    const normalizedMobile = mobile.trim()

    if (!normalizedName || !normalizedEmail ||
        !normalizedMobile || !password) {
      return res.status(400).json({
        message: 'Please fill all required fields'
      })
    }

    if (normalizedName.length < 2 || normalizedName.length > 80) {
      return res.status(400).json({
        message: 'Name must be between 2 and 80 characters'
      })
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(normalizedEmail) ||
        normalizedEmail.length > 254) {
      return res.status(400).json({
        message: 'Please enter a valid email address'
      })
    }

    if (!/^[0-9]{10}$/.test(normalizedMobile)) {
      return res.status(400).json({
        message: 'Please enter a valid 10-digit mobile number'
      })
    }

    if (password.length < 6 || Buffer.byteLength(password, 'utf8') > 72) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters and within 72 bytes'
      })
    }

    const existingUser = await User.findOne({
      email: normalizedEmail
    })

    if (existingUser) {
      return res.status(409).json({
        message: 'Email already registered'
      })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = new User({
      fullName: normalizedName,
      email: normalizedEmail,
      mobile: normalizedMobile,
      password: hashedPassword
    })

    await user.save()

    res.status(201).json({
      message: 'Registration successful'
    })

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Email already registered'
      })
    }

    console.error(error)

    res.status(500).json({
      message: 'Registration failed'
    })
  }
})

// User Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (typeof email !== 'string' ||
        typeof password !== 'string' ||
        !email.trim() || !password) {
      return res.status(400).json({
        message: 'Email and password are required'
      })
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: 'Server authentication configuration missing'
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const user = await User.findOne({
      email: normalizedEmail
    })

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password'
      })
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    )

    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid email or password'
      })
    }

    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: 'user'
      },
      process.env.JWT_SECRET,
      { expiresIn: '2h' }
    )

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email
      }
    })

  } catch (error) {
    console.error(error)

    res.status(500).json({
      message: 'Login failed'
    })
  }
})

module.exports = router
