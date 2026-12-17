
const mongoose = require('mongoose')

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      unique: true
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },

    complaintType: {
      type: String,
      required: true
    },

    fullName: {
      type: String,
      required: true
    },

    mobile: {
      type: String,
      required: true
    },

    category: {
      type: String,
      required: true
    },

    description: {
      type: String,
      required: true
    },

    photo: {
      type: String,
      default: ''
    },

    location: {
      type: String,
      required: true
    },

    status: {
      type: String,
      default: 'Submitted'
    },

    userHidden: {
      type: Boolean,
      default: false
    },

    userHiddenAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
)

module.exports = mongoose.model('Complaint', complaintSchema)
