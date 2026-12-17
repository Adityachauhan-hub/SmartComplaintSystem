
const express = require('express')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const crypto = require('crypto')

const Complaint = require('../models/Complaint')
const authMiddleware = require('../middleware/authMiddleware')
const userAuthMiddleware = require('../middleware/userAuthMiddleware')

const router = express.Router()

const uploadDir = path.join(__dirname, '../uploads')
fs.mkdirSync(uploadDir, { recursive: true })

const allowedMimeTypes = [
  'image/jpeg',
  'image/png',
  'image/webp'
]

const allowedExtensions = [
  '.jpg',
  '.jpeg',
  '.png',
  '.webp'
]

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir)
  },

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() + '-' + crypto.randomBytes(8).toString('hex')

    cb(null, uniqueName + path.extname(file.originalname).toLowerCase())
  }
})

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1
  },

  fileFilter: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase()

    if (
      allowedMimeTypes.includes(file.mimetype) &&
      allowedExtensions.includes(extension)
    ) {
      return cb(null, true)
    }

    cb(new Error('Only JPEG, PNG and WebP images are allowed'))
  }
})

// Actual image content validation
const validateImage = async (req, res, next) => {
  if (!req.file) return next()

  try {
    const { fileTypeFromFile } = await import('file-type')
    const fileType = await fileTypeFromFile(req.file.path)

    if (
      !fileType ||
      !allowedMimeTypes.includes(fileType.mime) ||
      fileType.mime !== req.file.mimetype
    ) {
      fs.unlink(req.file.path, () => {})

      return res.status(400).json({
        message: 'Invalid image file. Upload a genuine JPEG, PNG or WebP image.'
      })
    }

    next()

  } catch (error) {
    fs.unlink(req.file.path, () => {})

    return res.status(400).json({
      message: 'Unable to validate image file'
    })
  }
}

// Submit Complaint
router.post(
  '/submit',
  userAuthMiddleware,
  upload.single('photo'),
  validateImage,
  async (req, res) => {
    try {
      const {
        complaintType,
        fullName,
        mobile,
        category,
        description,
        location
      } = req.body

      if (
        !complaintType ||
        !fullName ||
        !mobile ||
        !category ||
        !description ||
        !location
      ) {
        if (req.file) fs.unlink(req.file.path, () => {})

        return res.status(400).json({
          message: 'Please fill all required fields'
        })
      }

      const complaint = new Complaint({
        complaintId:
          'SC-' + crypto.randomBytes(4).toString('hex').toUpperCase(),

        userId: req.user.id,
        complaintType,
        fullName,
        mobile,
        category,
        description,
        location,
        photo: req.file ? `/uploads/${req.file.filename}` : ''
      })

      await complaint.save()

      res.status(201).json({
        message: 'Complaint submitted successfully',
        complaintId: complaint.complaintId
      })

    } catch (error) {
      if (req.file) fs.unlink(req.file.path, () => {})

      console.error(error)

      res.status(500).json({
        message: 'Something went wrong'
      })
    }
  }
)

// User: Get My Complaints
router.get('/my', userAuthMiddleware, async (req, res) => {
  try {
    const complaints = await Complaint.find({
      userId: req.user.id,
      userHidden: false
    }).sort({ createdAt: -1 })

    const total = complaints.length

    const resolved = complaints.filter(
      complaint => complaint.status === 'Resolved'
    ).length

    const pending = total - resolved

    res.status(200).json({
      total,
      pending,
      resolved,
      complaints
    })

  } catch (error) {
    console.error(error)

    res.status(500).json({
      message: 'Unable to fetch your complaints'
    })
  }
})

// User: Soft Delete Own Complaint
router.delete('/my/:complaintId', userAuthMiddleware, async (req, res) => {
  try {
    const complaint = await Complaint.findOneAndUpdate(
      {
        complaintId: req.params.complaintId,
        userId: req.user.id,
        userHidden: false
      },
      {
        userHidden: true,
        userHiddenAt: new Date()
      },
      {
        new: true
      }
    )

    if (!complaint) {
      return res.status(404).json({
        message: 'Complaint not found'
      })
    }

    res.status(200).json({
      message: 'Complaint removed from your dashboard successfully'
    })

  } catch (error) {
    console.error(error)

    res.status(500).json({
      message: 'Unable to remove complaint'
    })
  }
})

// Public Complaint Tracking
router.get('/track/:complaintId', async (req, res) => {
  try {
    const complaint = await Complaint.findOne({
      complaintId: req.params.complaintId.trim().toUpperCase()
    }).select(
      'complaintId complaintType category status createdAt updatedAt'
    )

    if (!complaint) {
      return res.status(404).json({
        message: 'Complaint not found'
      })
    }

    res.status(200).json(complaint)

  } catch (error) {
    console.error(error)

    res.status(500).json({
      message: 'Something went wrong'
    })
  }
})

// Admin: Get All Complaints
router.get('/admin/all', authMiddleware, async (req, res) => {
  try {
    const complaints = await Complaint.find().sort({ createdAt: -1 })

    res.status(200).json({
      total: complaints.length,
      complaints
    })

  } catch (error) {
    console.error(error)

    res.status(500).json({
      message: 'Unable to fetch complaints'
    })
  }
})

// Admin: Update Complaint Status
router.put('/admin/update/:complaintId', authMiddleware, async (req, res) => {
  try {
    const { status } = req.body

    const allowedStatuses = [
      'Submitted',
      'Under Review',
      'In Progress',
      'Resolved'
    ]

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: 'Invalid complaint status'
      })
    }

    const complaint = await Complaint.findOneAndUpdate(
      { complaintId: req.params.complaintId },
      { status },
      { new: true, runValidators: true }
    )

    if (!complaint) {
      return res.status(404).json({
        message: 'Complaint not found'
      })
    }

    res.status(200).json({
      message: 'Complaint status updated successfully',
      complaint
    })

  } catch (error) {
    console.error(error)

    res.status(500).json({
      message: 'Unable to update complaint status'
    })
  }
})

// Upload error handler
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      message: error.code === 'LIMIT_FILE_SIZE'
        ? 'Image size must not exceed 5 MB'
        : 'Invalid file upload'
    })
  }

  if (error) {
    return res.status(400).json({
      message: error.message || 'File upload failed'
    })
  }

  next()
})

module.exports = router
