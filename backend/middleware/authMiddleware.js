const jwt = require('jsonwebtoken')

const authMiddleware = (req, res, next) => {
  try {
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: 'Server authentication configuration missing.'
      })
    }

    const authHeader = req.headers.authorization
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.split(' ')[1]
      : null

    if (!token) {
      return res.status(401).json({
        message: 'Access denied. Please login first.'
      })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    if (decoded.role !== 'admin') {
      return res.status(403).json({
        message: 'Admin access only.'
      })
    }

    req.admin = decoded
    next()

  } catch {
    return res.status(401).json({
      message: 'Invalid or expired token. Please login again.'
    })
  }
}

module.exports = authMiddleware