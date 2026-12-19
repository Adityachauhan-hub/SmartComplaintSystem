
require('dotenv').config()

const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const Admin = require('./models/Admin')

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI)

    const email = process.env.ADMIN_EMAIL?.toLowerCase().trim()
    const password = process.env.ADMIN_PASSWORD

    if (!email || !password) {
      throw new Error('Admin credentials missing in .env')
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const existingAdmin = await Admin.findOne({ email })

    if (existingAdmin) {
      existingAdmin.password = hashedPassword
      await existingAdmin.save()

      console.log('Admin password updated successfully')
    } else {
      await Admin.create({
        email,
        password: hashedPassword
      })

      console.log('Admin created successfully')
    }

  } catch (error) {
    console.log('Error:', error.message)
  } finally {
    await mongoose.disconnect()
  }
}

createAdmin()
