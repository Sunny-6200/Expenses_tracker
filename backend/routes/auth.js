const router = require('express').Router()
const {
    loginAdmin,
    registerUser,
    loginUser,
    getCurrentAdmin,
    getCurrentUser,
    updateAdminProfile,
    changeAdminPassword,
} = require('../controllers/auth')
const { requireAuth, requireAdmin } = require('../middleware/auth')

router.post('/auth/login', loginAdmin)
router.post('/auth/user/register', registerUser)
router.post('/auth/user/login', loginUser)
router.get('/auth/me', requireAuth, requireAdmin, getCurrentAdmin)
router.get('/auth/user/me', requireAuth, getCurrentUser)
router.put('/auth/profile', requireAuth, requireAdmin, updateAdminProfile)
router.put('/auth/change-password', requireAuth, requireAdmin, changeAdminPassword)

module.exports = router
