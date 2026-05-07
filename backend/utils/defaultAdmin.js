const User = require('../models/UserModel')
const { hashPassword } = require('./security')

const DEFAULT_ADMIN_EMAIL = process.env.DEFAULT_ADMIN_EMAIL || 'admin@pocketbuddy.com'
const DEFAULT_ADMIN_PASSWORD = process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@12345'
const DEFAULT_ADMIN_NAME = process.env.DEFAULT_ADMIN_NAME || 'Pocket Buddy Admin'

const seedDefaultAdmin = async () => {
    const email = DEFAULT_ADMIN_EMAIL.trim().toLowerCase()
    const existingAdmin = await User.findOne({ email })

    if (existingAdmin) {
        return existingAdmin
    }

    return User.create({
        name: DEFAULT_ADMIN_NAME,
        email,
        password: hashPassword(DEFAULT_ADMIN_PASSWORD),
        role: 'admin',
        status: 'active',
        activityLogs: [{
            action: 'default-admin-seeded',
            description: 'Default admin account created on startup',
        }],
    })
}

module.exports = {
    DEFAULT_ADMIN_EMAIL,
    DEFAULT_ADMIN_PASSWORD,
    seedDefaultAdmin,
}
