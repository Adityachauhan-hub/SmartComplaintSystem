const jwt = require('jsonwebtoken')

const userAuthMiddleware = (req, res, next) => {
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
        message: 'Please login first.'
      })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    if (decoded.role !== 'user') {
      return res.status(403).json({
        message: 'User access only.'
      })
    }

    req.user = decoded
    next()

  } catch {
    return res.status(401).json({
      message: 'Invalid or expired token. Please login again.'
    })
  }
}

module.exports = userAuthMiddleware