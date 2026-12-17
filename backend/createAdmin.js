require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const Admin = require('./models/Admin')

async function createAdmin() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/SmartComplaintDB')

    const email = process.env.ADMIN_EMAIL
    const password = process.env.ADMIN_PASSWORD

    if (!email || !password) {
      throw new Error('Admin credentials missing in .env')
    }

    const existingAdmin = await Admin.findOne({
      email: email.toLowerCase().trim()
    })

    if (existingAdmin) {
      console.log('Admin account already exists')
      return
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    await Admin.create({
      email,
      password: hashedPassword
    })

    console.log('Admin created successfully')

  } catch (error) {
    console.log('Error:', error.message)
  } finally {
    await mongoose.disconnect()
  }
}

createAdmin()