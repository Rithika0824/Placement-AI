

const jwt = require("jsonwebtoken")

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Please log in to access this resource."
    })
  }

  const token = authHeader.slice(7)

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      message: "Authentication is not configured."
    })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    req.userId = decoded.userId
    next()
  } catch (error) {
    return res.status(401).json({
      message: "Your session is invalid or expired. Please log in again."
    })
  }
}

module.exports = authenticateToken
