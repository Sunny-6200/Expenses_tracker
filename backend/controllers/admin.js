const User = require('../models/UserModel')
const Income = require('../models/IncomeModel')
const Expense = require('../models/ExpenseModel')
const { adminRoles } = require('../middleware/auth')

const ACTIVE_WINDOW_DAYS = 7

const formatUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    phone: user.phone || '',
    avatar: user.avatar || '',
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    lastLoginAt: user.lastLoginAt,
    lastActiveAt: user.lastActiveAt,
})

const isActiveUser = (user) => {
    const pivot = Date.now() - ACTIVE_WINDOW_DAYS * 24 * 60 * 60 * 1000
    const lastTouch = user.lastActiveAt || user.lastLoginAt || user.updatedAt || user.createdAt
    return lastTouch && new Date(lastTouch).getTime() >= pivot
}

const prependActivityLog = (user, entry) => {
    user.activityLogs = user.activityLogs || []
    user.activityLogs.unshift(entry)
    user.activityLogs = user.activityLogs.slice(0, 20)
}

const startOfDay = (value) => {
    const date = new Date(value)
    date.setHours(0, 0, 0, 0)
    return date
}

const getWeekKey = (value) => {
    const date = startOfDay(value)
    const day = date.getDay() || 7
    date.setDate(date.getDate() + 1 - day)
    return date.toISOString().slice(0, 10)
}

const getMonthKey = (value) => {
    const date = new Date(value)
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

const buildSeries = (items, keyBuilder) => {
    const grouped = items.reduce((acc, item) => {
        const key = keyBuilder(item.createdAt)
        acc[key] = (acc[key] || 0) + 1
        return acc
    }, {})

    return Object.entries(grouped)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([label, value]) => ({ label, value }))
}

const userQuery = {}

const createNotificationFeed = ({ totalUsers, blockedUsers, activeUsers, recentUsers, transactionsCount }) => {
    const notifications = [
        {
            id: 'note-total-users',
            title: 'Admin access snapshot',
            message: `${totalUsers} user accounts are in the system right now.`,
            tone: 'info',
        },
        {
            id: 'note-active-users',
            title: 'Activity pulse',
            message: `${activeUsers} user accounts have been active in the last ${ACTIVE_WINDOW_DAYS} days.`,
            tone: 'success',
        },
        {
            id: 'note-transactions',
            title: 'Website usage',
            message: `${transactionsCount} total transactions are available for analytics.`,
            tone: 'neutral',
        },
    ]

    if (blockedUsers > 0) {
        notifications.push({
            id: 'note-blocked-users',
            title: 'Attention needed',
            message: `${blockedUsers} user accounts are currently blocked.`,
            tone: 'warning',
        })
    }

    if (recentUsers.length > 0) {
        notifications.push({
            id: 'note-new-users',
            title: 'Recent user activity',
            message: `${recentUsers.length} user accounts were created in the last 7 days.`,
            tone: 'info',
        })
    }

    return notifications
}

exports.getOverview = async (req, res) => {
    try {
        const [users, incomes, expenses] = await Promise.all([
            User.find(userQuery).sort({ createdAt: -1 }),
            Income.find().sort({ createdAt: -1 }),
            Expense.find().sort({ createdAt: -1 }),
        ])

        const totalUsers = users.length
        const adminCount = users.filter((user) => adminRoles.includes(user.role)).length
        const blockedUsers = users.filter((user) => user.status === 'blocked').length
        const activeUsers = users.filter(isActiveUser).length
        const inactiveUsers = totalUsers - activeUsers
        const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
        const recentUsers = users.filter((user) => new Date(user.createdAt).getTime() >= sevenDaysAgo)
        const transactions = [...incomes, ...expenses].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        const recentActivity = [
            ...users.slice(0, 5).map((user) => ({
                id: `user-${user._id}`,
                type: 'admin',
                title: `${user.name} account created`,
                meta: user.email,
                createdAt: user.createdAt,
            })),
            ...transactions.slice(0, 7).map((item) => ({
                id: `${item.type}-${item._id}`,
                type: item.type,
                title: item.title,
                description: item.description,
                amount: item.amount,
                category: item.category,
                createdAt: item.createdAt,
            })),
        ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 8)

        const totalIncome = incomes.reduce((sum, item) => sum + item.amount, 0)
        const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0)

        return res.status(200).json({
            metrics: {
                totalUsers,
                activeUsers,
                inactiveUsers,
                blockedUsers,
                adminCount,
                totalIncome,
                totalExpenses,
                totalTransactions: transactions.length,
            },
            recentUsers: users.slice(0, 6).map(formatUser),
            recentActivity,
            notifications: createNotificationFeed({
                totalUsers,
                blockedUsers,
                activeUsers,
                recentUsers,
                transactionsCount: transactions.length,
            }),
        })
    } catch (error) {
        return res.status(500).json({ message: error.message || 'Unable to load overview data.' })
    }
}

exports.getUsers = async (req, res) => {
    const search = req.query.search?.trim()
    const status = req.query.status?.trim()
    try {
        const users = await User.find(userQuery).sort({ createdAt: -1 })

        const filteredUsers = users.filter((user) => {
            const matchesSearch = !search || [user.name, user.email].some((value) =>
                value.toLowerCase().includes(search.toLowerCase())
            )
            const matchesStatus = !status || user.status === status

            return matchesSearch && matchesStatus
        })

        return res.status(200).json({
            users: filteredUsers.map((user) => ({
                ...formatUser(user),
                isActive: isActiveUser(user),
            })),
        })
    } catch (error) {
        return res.status(500).json({ message: error.message || 'Unable to load user accounts.' })
    }
}

exports.updateUser = async (req, res) => {
    const { id } = req.params
    const { name, email, status, phone } = req.body

    try {
        const user = await User.findById(id)

        if (!user) {
            return res.status(404).json({ message: 'User account not found.' })
        }

        if (name?.trim()) {
            user.name = name.trim()
        }

        if (email?.trim()) {
            user.email = email.trim().toLowerCase()
        }

        if (phone !== undefined) {
            user.phone = phone.trim()
        }

        if (status && ['active', 'inactive', 'blocked'].includes(status)) {
            user.status = status
        }

        prependActivityLog(user, {
            action: 'profile-updated',
            description: `Profile updated by ${req.user.email}`,
        })

        await user.save()

        return res.status(200).json({
            message: 'User account updated.',
            user: formatUser(user),
        })
    } catch (error) {
        return res.status(500).json({ message: error.message || 'Unable to update admin account.' })
    }
}

exports.updateUserStatus = async (req, res) => {
    const { id } = req.params
    const { status } = req.body

    try {
        const user = await User.findById(id)

        if (!user) {
            return res.status(404).json({ message: 'User account not found.' })
        }

        if (!['active', 'inactive', 'blocked'].includes(status)) {
            return res.status(400).json({ message: 'Choose a valid status.' })
        }

        user.status = status
        prependActivityLog(user, {
            action: 'status-updated',
            description: `Status set to ${status} by ${req.user.email}`,
        })

        await user.save()

        return res.status(200).json({
            message: 'User account status updated.',
            user: formatUser(user),
        })
    } catch (error) {
        return res.status(500).json({ message: error.message || 'Unable to update admin account status.' })
    }
}

exports.deleteUser = async (req, res) => {
    const { id } = req.params

    try {
        const user = await User.findById(id)

        if (!user) {
            return res.status(404).json({ message: 'User account not found.' })
        }

        if (String(user._id) === String(req.user._id)) {
            return res.status(400).json({ message: 'You cannot delete your own admin account.' })
        }

        await User.findByIdAndDelete(id)

        return res.status(200).json({ message: 'User account deleted successfully.' })
    } catch (error) {
        return res.status(500).json({ message: error.message || 'Unable to delete admin account.' })
    }
}

exports.getAnalytics = async (req, res) => {
    try {
        const [users, incomes, expenses] = await Promise.all([
            User.find(userQuery).sort({ createdAt: 1 }),
            Income.find().sort({ createdAt: 1 }),
            Expense.find().sort({ createdAt: 1 }),
        ])

        const transactions = [...incomes, ...expenses].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        const activeUsers = users.filter(isActiveUser).length
        const inactiveUsers = users.length - activeUsers

        return res.status(200).json({
            growth: {
                daily: buildSeries(users, (value) => startOfDay(value).toISOString().slice(0, 10)),
                weekly: buildSeries(users, getWeekKey),
                monthly: buildSeries(users, getMonthKey),
            },
            engagement: {
                activeVsInactive: [
                    { label: 'Active', value: activeUsers },
                    { label: 'Inactive', value: inactiveUsers },
                ],
                transactionMix: [
                    { label: 'Income', value: incomes.length },
                    { label: 'Expense', value: expenses.length },
                ],
                usageTrend: buildSeries(transactions, (value) => startOfDay(value).toISOString().slice(0, 10)),
            },
            usageStats: {
                totalTransactions: transactions.length,
                totalIncome: incomes.reduce((sum, item) => sum + item.amount, 0),
                totalExpenses: expenses.reduce((sum, item) => sum + item.amount, 0),
                averageTransactionsPerUser: users.length ? Number((transactions.length / users.length).toFixed(2)) : 0,
            },
        })
    } catch (error) {
        return res.status(500).json({ message: error.message || 'Unable to load analytics.' })
    }
}

exports.getTransactions = async (req, res) => {
    try {
        const [incomes, expenses] = await Promise.all([
            Income.find().sort({ createdAt: -1 }),
            Expense.find().sort({ createdAt: -1 }),
        ])

        const transactions = [...incomes, ...expenses]
            .map((item) => ({
                id: `${item.type}-${item._id}`,
                type: item.type || 'expense',
                amount: item.amount || 0,
                category: item.category || 'Uncategorized',
                description: item.description || item.title || 'Transaction',
                title: item.title || '',
                userName: 'System',
                date: item.date || item.createdAt,
                createdAt: item.createdAt,
            }))
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

        return res.status(200).json({ transactions })
    } catch (error) {
        return res.status(500).json({ message: error.message || 'Unable to load transactions.' })
    }
}

exports.getActivityFeed = async (req, res) => {
    try {
        const users = await User.find(userQuery).sort({ updatedAt: -1 }).limit(20)
        const activity = users.flatMap((user) =>
            (user.activityLogs || []).map((log, index) => ({
                id: `${user._id}-${index}-${log.createdAt}`,
                user: user.name,
                email: user.email,
                action: log.action,
                description: log.description,
                createdAt: log.createdAt,
            }))
        ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 20)

        return res.status(200).json({ activity })
    } catch (error) {
        return res.status(500).json({ message: error.message || 'Unable to load activity feed.' })
    }
}

exports.getNotifications = async (req, res) => {
    try {
        const [users, incomes, expenses] = await Promise.all([
            User.find(userQuery),
            Income.find(),
            Expense.find(),
        ])

        const notifications = createNotificationFeed({
            totalUsers: users.length,
            blockedUsers: users.filter((user) => user.status === 'blocked').length,
            activeUsers: users.filter(isActiveUser).length,
            recentUsers: users.filter((user) => new Date(user.createdAt).getTime() >= Date.now() - 7 * 24 * 60 * 60 * 1000),
            transactionsCount: incomes.length + expenses.length,
        })

        return res.status(200).json({ notifications })
    } catch (error) {
        return res.status(500).json({ message: error.message || 'Unable to load notifications.' })
    }
}
