const router = require('express').Router()
const {
    getOverview,
    getUsers,
    updateUser,
    updateUserStatus,
    deleteUser,
    getAnalytics,
    getTransactions,
    getActivityFeed,
    getNotifications,
} = require('../controllers/admin')
const { requireAuth, requireAdmin } = require('../middleware/auth')

router.use('/admin', requireAuth, requireAdmin)

router.get('/admin/overview', getOverview)
router.get('/admin/users', getUsers)
router.put('/admin/users/:id', updateUser)
router.patch('/admin/users/:id/status', updateUserStatus)
router.delete('/admin/users/:id', deleteUser)
router.get('/admin/analytics', getAnalytics)
router.get('/admin/transactions', getTransactions)
router.get('/admin/activity', getActivityFeed)
router.get('/admin/notifications', getNotifications)

module.exports = router
