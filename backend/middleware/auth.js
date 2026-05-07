const User = require('../models/UserModel')
const { verifyToken } = require('../utils/security')

const adminRoles = ['admin']

const requireAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization || ''
        const fallbackToken = req.headers['x-auth-token'] || req.headers.token || ''
        const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : fallbackToken

        if (!token) {
            return res.status(401).json({ message: 'Authentication required.' })
        }

        const payload = verifyToken(token)
        const user = await User.findById(payload.id)

        if (!user) {
            return res.status(401).json({ message: 'Your account was not found.' })
        }

        if (user.status === 'blocked') {
            return res.status(403).json({ message: 'This account is blocked.' })
        }

        user.lastActiveAt = new Date()
        await user.save()

        req.user = user
        next()
    } catch (error) {
        return res.status(401).json({ message: error.message || 'Authentication failed.' })
    }
}

const requireAdmin = (req, res, next) => {
    if (!req.user || !adminRoles.includes(req.user.role)) {
        return res.status(403).json({ message: 'Admin access only.' })
    }

    next()
}

module.exports = {
    adminRoles,
    requireAuth,
    requireAdmin,
}
