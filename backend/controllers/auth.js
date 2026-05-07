const User = require('../models/UserModel')
const { adminRoles } = require('../middleware/auth')
const { hashPassword, isLegacySha256Hash, signToken, verifyPassword } = require('../utils/security')

const formatUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    phone: user.phone || '',
    avatar: user.avatar || '',
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
    lastActiveAt: user.lastActiveAt,
})

const prependActivityLog = (user, entry) => {
    user.activityLogs = user.activityLogs || []
    user.activityLogs.unshift(entry)
    user.activityLogs = user.activityLogs.slice(0, 20)
}

const createAuthResponse = (user, message) => ({
    message,
    token: signToken({
        id: user._id,
        email: user.email,
        role: user.role,
    }),
    user: formatUser(user),
})

const createScopedAuthResponse = (user, message, portal) => ({
    ...createAuthResponse(user, message),
    portal,
})

exports.loginAdmin = async (req, res) => {
    const email = req.body?.email?.trim().toLowerCase()
    const password = req.body?.password?.trim()

    try {
        if (!email || !password) {
            return res.status(400).json({ message: 'Enter your email and password to continue.' })
        }

        const user = await User.findOne({ email })

        if (!user || !verifyPassword(password, user.password)) {
            return res.status(401).json({ message: 'No admin account matched those credentials.' })
        }

        if (!adminRoles.includes(user.role)) {
            return res.status(403).json({ message: 'Admin access only.' })
        }

        if (user.status === 'blocked') {
            return res.status(403).json({ message: 'Your account is blocked. Contact a super admin.' })
        }

        if (isLegacySha256Hash(user.password)) {
            user.password = hashPassword(password)
        }

        user.status = 'active'
        user.lastLoginAt = new Date()
        user.lastActiveAt = new Date()
        prependActivityLog(user, {
            action: 'admin-login',
            description: 'Signed into the admin dashboard',
        })
        await user.save()

        return res.status(200).json(createScopedAuthResponse(user, 'Login successful.', 'admin'))
    } catch (error) {
        return res.status(500).json({ message: error.message || 'Server Error' })
    }
}

exports.getCurrentAdmin = async (req, res) => {
    return res.status(200).json({ user: formatUser(req.user) })
}

exports.registerUser = async (req, res) => {
    const name = req.body?.name?.trim()
    const email = req.body?.email?.trim().toLowerCase()
    const password = req.body?.password?.trim()
    const phone = req.body?.phone?.trim() || ''

    try {
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Name, email, and password are required.' })
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'Use at least 6 characters for your password.' })
        }

        const existingUser = await User.findOne({ email })

        if (existingUser) {
            return res.status(409).json({ message: 'An account with that email already exists. Please sign in instead.' })
        }

        const user = await User.create({
            name,
            email,
            password: hashPassword(password),
            phone,
            role: 'user',
            status: 'active',
            activityLogs: [{
                action: 'user-registered',
                description: 'User account created',
            }],
        })

        return res.status(201).json({
            message: 'Account created successfully. Please sign in to continue.',
            user: formatUser(user),
            redirectTo: '/login',
        })
    } catch (error) {
        return res.status(500).json({ message: error.message || 'Server Error' })
    }
}

exports.loginUser = async (req, res) => {
    const email = req.body?.email?.trim().toLowerCase()
    const password = req.body?.password?.trim()

    try {
        if (!email || !password) {
            return res.status(400).json({ message: 'Enter your email and password to continue.' })
        }

        const user = await User.findOne({ email })

        if (!user || !verifyPassword(password, user.password)) {
            return res.status(401).json({ message: 'No account matched those credentials.' })
        }

        if (adminRoles.includes(user.role)) {
            return res.status(403).json({ message: 'This is an admin account. Use admin login instead.' })
        }

        if (user.status === 'blocked') {
            return res.status(403).json({ message: 'Your account is blocked. Please contact support.' })
        }

        if (isLegacySha256Hash(user.password)) {
            user.password = hashPassword(password)
        }

        user.role = 'user'
        user.status = 'active'
        user.lastLoginAt = new Date()
        user.lastActiveAt = new Date()
        prependActivityLog(user, {
            action: 'user-login',
            description: 'Signed into the user workspace',
        })
        await user.save()

        return res.status(200).json(createScopedAuthResponse(user, 'Login successful.', 'user'))
    } catch (error) {
        return res.status(500).json({ message: error.message || 'Server Error' })
    }
}

exports.getCurrentUser = async (req, res) => {
    return res.status(200).json({ user: formatUser(req.user) })
}

exports.updateAdminProfile = async (req, res) => {
    const name = req.body?.name?.trim()
    const email = req.body?.email?.trim().toLowerCase()
    const phone = req.body?.phone?.trim() || ''

    try {
        if (!name || !email) {
            return res.status(400).json({ message: 'Name and email are required.' })
        }

        const duplicateUser = await User.findOne({
            email,
            _id: { $ne: req.user._id },
        })

        if (duplicateUser) {
            return res.status(409).json({ message: 'Another account is already using that email.' })
        }

        req.user.name = name
        req.user.email = email
        req.user.phone = phone
        prependActivityLog(req.user, {
            action: 'profile-updated',
            description: 'Admin profile updated',
        })
        await req.user.save()

        return res.status(200).json({
            message: 'Profile updated successfully.',
            user: formatUser(req.user),
        })
    } catch (error) {
        return res.status(500).json({ message: error.message || 'Server Error' })
    }
}

exports.changeAdminPassword = async (req, res) => {
    const currentPassword = req.body?.currentPassword?.trim()
    const password = req.body?.password?.trim()

    try {
        if (!currentPassword || !password) {
            return res.status(400).json({ message: 'Enter your current password and your new password.' })
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'Use at least 6 characters for your new password.' })
        }

        if (!verifyPassword(currentPassword, req.user.password)) {
            return res.status(401).json({ message: 'Your current password is incorrect.' })
        }

        req.user.password = hashPassword(password)
        prependActivityLog(req.user, {
            action: 'password-changed',
            description: 'Admin password changed',
        })
        await req.user.save()

        return res.status(200).json({
            message: 'Password updated successfully.',
        })
    } catch (error) {
        return res.status(500).json({ message: error.message || 'Server Error' })
    }
}
