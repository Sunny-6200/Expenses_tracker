import React, { useCallback, useEffect, useMemo, useState } from 'react'
import styled, { keyframes } from 'styled-components'
import { Bar, Doughnut, Line } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, BarElement, CategoryScale, Legend, LineElement, LinearScale, PointElement, Tooltip } from 'chart.js'
import { motion, AnimatePresence } from 'framer-motion'
import moment from 'moment'
import { createAuthorizedClient } from '../../utils/adminApi'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend)

const statusOptions = ['all', 'active', 'inactive', 'blocked']

const currency = (value = 0) => new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
}).format(value)

const downloadCsv = (users) => {
    const rows = [
        ['Name', 'Email', 'Access', 'Status', 'Join Date', 'Last Active'],
        ...users.map((user) => [
            user.name,
            user.email,
            'admin',
            user.status,
            user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '',
            user.lastActiveAt ? new Date(user.lastActiveAt).toLocaleDateString() : '',
        ]),
    ]
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'pocket-buddy-admins.csv')
    link.click()
    URL.revokeObjectURL(url)
}

// ─── Animation Variants ──────────────────────────────────────────────────────
const pageVariants = {
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
    exit: { opacity: 0, y: -16, transition: { duration: 0.25 } },
}

const cardVariants = {
    initial: { opacity: 0, y: 32, scale: 0.97 },
    animate: (i) => ({
        opacity: 1, y: 0, scale: 1,
        transition: { delay: i * 0.07, duration: 0.5, ease: [0.22, 1, 0.36, 1] },
    }),
}

const tableRowVariants = {
    initial: { opacity: 0, x: -16 },
    animate: (i) => ({
        opacity: 1, x: 0,
        transition: { delay: i * 0.04, duration: 0.35 },
    }),
}

const flashVariants = {
    initial: { opacity: 0, y: -12, scale: 0.97 },
    animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.3 } },
    exit: { opacity: 0, y: -8, scale: 0.96, transition: { duration: 0.2 } },
}

// ─── Icon Components ──────────────────────────────────────────────────────────
const Icon = ({ name, size = 16 }) => {
    const icons = {
        users: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
        activity: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
        block: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>,
        trending: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>,
        wallet: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M16 10h.01"/><path d="M2 10h20"/></svg>,
        bell: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
        edit: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
        trash: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>,
        save: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>,
        logout: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
        download: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
        check: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
        x: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
        shield: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
        clock: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
        user: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
        key: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>,
        log: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>,
        chart: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
    }
    return icons[name] || null
}

// ─── Main Component ───────────────────────────────────────────────────────────
function AdminPanel({ activeTab, auth, onAuthUpdate, onLogout }) {
    const [overview, setOverview] = useState(null)
    const [users, setUsers] = useState([])
    const [analytics, setAnalytics] = useState(null)
    const [notifications, setNotifications] = useState([])
    const [activity, setActivity] = useState([])
    const [query, setQuery] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const [editingUserId, setEditingUserId] = useState('')
    const [editingUser, setEditingUser] = useState(null)
    const [profileForm, setProfileForm] = useState({
        name: auth.user?.name || '',
        email: auth.user?.email || '',
        phone: auth.user?.phone || '',
    })
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        password: '',
        confirmPassword: '',
    })
    const [feedback, setFeedback] = useState({ error: '', success: '' })
    const [loading, setLoading] = useState(true)
    const [refreshIndex, setRefreshIndex] = useState(0)
    const [activeSettingsTab, setActiveSettingsTab] = useState('profile')

    const client = useMemo(() => createAuthorizedClient(auth.token), [auth.token])

    const handleRequestError = useCallback((error) => {
        const statusCode = error?.response?.status
        const message = error?.response?.data?.message || 'Something went wrong while loading the admin panel.'
        if (statusCode === 401 || statusCode === 403) { onLogout(); return }
        setFeedback({ error: message, success: '' })
    }, [onLogout])

    useEffect(() => {
        setProfileForm({
            name: auth.user?.name || '',
            email: auth.user?.email || '',
            phone: auth.user?.phone || '',
        })
    }, [auth.user])

    useEffect(() => {
        const loadDashboard = async () => {
            setLoading(true)
            setFeedback((c) => ({ ...c, error: '' }))
            try {
                const [overviewResponse, usersResponse, analyticsResponse, notificationsResponse, activityResponse] = await Promise.all([
                    client.get('/admin/overview'),
                    client.get('/admin/users', { params: { search: query || undefined, status: statusFilter !== 'all' ? statusFilter : undefined } }),
                    client.get('/admin/analytics'),
                    client.get('/admin/notifications'),
                    client.get('/admin/activity'),
                ])
                setOverview(overviewResponse.data)
                setUsers(usersResponse.data.users || [])
                setAnalytics(analyticsResponse.data)
                setNotifications(notificationsResponse.data.notifications || [])
                setActivity(activityResponse.data.activity || [])
            } catch (error) { handleRequestError(error) }
            finally { setLoading(false) }
        }
        loadDashboard()
    }, [client, query, statusFilter, refreshIndex, handleRequestError])

    const refreshData = () => setRefreshIndex((v) => v + 1)
    const startEditing = (user) => { setEditingUserId(user.id); setEditingUser({ ...user }) }
    const cancelEditing = () => { setEditingUserId(''); setEditingUser(null) }

    const handleUserSave = async () => {
        if (!editingUser) return
        try {
            const { data } = await client.put(`/admin/users/${editingUser.id}`, { name: editingUser.name, email: editingUser.email, phone: editingUser.phone, status: editingUser.status })
            setFeedback({ error: '', success: data.message }); cancelEditing(); refreshData()
        } catch (error) { handleRequestError(error) }
    }

    const handleStatusChange = async (user, nextStatus) => {
        try {
            const { data } = await client.patch(`/admin/users/${user.id}/status`, { status: nextStatus })
            setFeedback({ error: '', success: data.message }); refreshData()
        } catch (error) { handleRequestError(error) }
    }

    const handleDeleteUser = async (userId) => {
        try {
            const { data } = await client.delete(`/admin/users/${userId}`)
            setFeedback({ error: '', success: data.message }); refreshData()
        } catch (error) { handleRequestError(error) }
    }

    const handleProfileSubmit = async (event) => {
        event.preventDefault()
        try {
            const { data } = await client.put('/auth/profile', profileForm)
            onAuthUpdate({ ...auth, user: data.user }); setFeedback({ error: '', success: data.message })
        } catch (error) { handleRequestError(error) }
    }

    const handlePasswordSubmit = async (event) => {
        event.preventDefault()
        if (passwordForm.password !== passwordForm.confirmPassword) { setFeedback({ error: 'New passwords do not match.', success: '' }); return }
        try {
            const { data } = await client.put('/auth/change-password', { currentPassword: passwordForm.currentPassword, password: passwordForm.password })
            setPasswordForm({ currentPassword: '', password: '', confirmPassword: '' }); setFeedback({ error: '', success: data.message })
        } catch (error) { handleRequestError(error) }
    }

    // Chart Data
    const growthSeries = analytics?.growth?.monthly || []
    const dailyUsage = analytics?.engagement?.usageTrend || []
    const activeInactive = analytics?.engagement?.activeVsInactive || []
    const transactionMix = analytics?.engagement?.transactionMix || []

    const growthChartData = {
        labels: growthSeries.map((i) => i.label),
        datasets: [{ label: 'New Admins', data: growthSeries.map((i) => i.value), borderColor: '#22d3ae', backgroundColor: 'rgba(34, 211, 174, 0.12)', fill: true, tension: 0.42, pointBackgroundColor: '#22d3ae', pointRadius: 4, pointHoverRadius: 7 }],
    }
    const usageChartData = {
        labels: dailyUsage.map((i) => i.label),
        datasets: [{ label: 'Daily Activity', data: dailyUsage.map((i) => i.value), backgroundColor: (ctx) => { const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, 'rgba(34,211,174,0.9)'); g.addColorStop(1, 'rgba(34,211,174,0.2)'); return g }, borderRadius: 8 }],
    }
    const activeInactiveData = {
        labels: activeInactive.map((i) => i.label),
        datasets: [{ data: activeInactive.map((i) => i.value), backgroundColor: ['#22d3ae', '#f97316'], borderWidth: 0, hoverOffset: 8 }],
    }
    const transactionMixData = {
        labels: transactionMix.map((i) => i.label),
        datasets: [{ data: transactionMix.map((i) => i.value), backgroundColor: ['#38bdf8', '#fb7185'], borderWidth: 0, hoverOffset: 8 }],
    }

    const dashboardStats = [
        {
            label: 'Total Admins',
            val: overview?.metrics?.totalUsers || 0,
            icon: 'users',
            bg: '#dbeafe',
            color: '#1e3a8a',
            iconBg: '#bfdbfe',
        },
        {
            label: 'Active Now',
            val: overview?.metrics?.activeUsers || 0,
            icon: 'activity',
            bg: '#dcfce7',
            color: '#166534',
            iconBg: '#bbf7d0',
        },
        {
            label: 'Blocked',
            val: overview?.metrics?.blockedUsers || 0,
            icon: 'block',
            bg: '#ffe4e6',
            color: '#9f1239',
            iconBg: '#fecdd3',
        },
        {
            label: 'Transactions',
            val: overview?.metrics?.totalTransactions || 0,
            icon: 'wallet',
            bg: '#ede9fe',
            color: '#5b21b6',
            iconBg: '#ddd6fe',
        },
        {
            label: 'Growth',
            val: growthSeries.reduce((sum, item) => sum + item.value, 0),
            icon: 'trending',
            bg: '#ffedd5',
            color: '#9a3412',
            iconBg: '#fed7aa',
        },
        {
            label: 'Admin Account Activity',
            val: activity.length || overview?.recentActivity?.length || 0,
            icon: 'bell',
            bg: '#ccfbf1',
            color: '#115e59',
            iconBg: '#99f6e4',
        },
    ]

    return (
        <PanelRoot>
            <AnimatePresence mode="sync">
                {(feedback.error || feedback.success) && (
                    <motion.div
                        key="flash"
                        className={`flash-bar ${feedback.error ? 'err' : 'ok'}`}
                        variants={flashVariants} initial="initial" animate="animate" exit="exit"
                    >
                        <span className="flash-icon">
                            {feedback.error ? <Icon name="x" size={15} /> : <Icon name="check" size={15} />}
                        </span>
                        {feedback.error || feedback.success}
                    </motion.div>
                )}
            </AnimatePresence>

            {loading ? (
                <LoadingState />
            ) : (
                <AnimatePresence mode="wait">
                    {/* ─── TAB 1: DASHBOARD ─────────────────────────────────────── */}
                    {activeTab === 1 && (
                        <motion.section key="tab1" className="tab-page" variants={pageVariants} initial="initial" animate="animate" exit="exit">
                            {/* Hero */}
                            <motion.div className="glass-hero" variants={cardVariants} custom={0} initial="initial" animate="animate">
                                <div className="hero-glow" />
                                <div className="hero-content">
                                    <div className="hero-badge"><Icon name="trending" size={13} /> Live Overview</div>
                                    <h1 className="hero-title">Welcome back,<br /><span className="hero-name">{auth.user?.name?.split(' ')[0] || 'Admin'}</span></h1>
                                    <p className="hero-sub">Track every metric, manage access, and stay ahead from one place.</p>
                                </div>
                                <div className="hero-stat-row">
                                    {dashboardStats.map((s, i) => (
                                        <motion.div
                                            key={s.label}
                                            className="hero-stat"
                                            style={{
                                                '--stat-bg': s.bg,
                                                '--stat-color': s.color,
                                                '--stat-icon-bg': s.iconBg,
                                            }}
                                            variants={cardVariants}
                                            custom={i + 1}
                                            initial="initial"
                                            animate="animate"
                                            whileHover={{ y: -4, scale: 1.015 }}
                                        >
                                            <span className="hero-stat-icon"><Icon name={s.icon} size={22} /></span>
                                            <span className="hero-stat-label">{s.label}</span>
                                            <strong>{s.val.toLocaleString()}</strong>
                                        </motion.div>
                                    ))}
                                </div>
                            </motion.div>

                            {/* Charts row */}
                            <div className="two-col">
                                <motion.div className="glass-card chart-tall" variants={cardVariants} custom={2} initial="initial" animate="animate">
                                    <CardHeader eyebrow="Growth" title="Admin account activity" icon="trending" />
                                    <div className="chart-wrap">
                                        <Line data={growthChartData} options={lineOptions} />
                                    </div>
                                </motion.div>

                                <motion.div className="glass-card" variants={cardVariants} custom={3} initial="initial" animate="animate">
                                    <CardHeader eyebrow="Notifications" title="Admin alerts" icon="bell" />
                                    <div className="item-list">
                                        {notifications.map((note, idx) => (
                                            <motion.div key={note.id} className={`alert-item tone-${note.tone || 'info'}`}
                                                initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.06 }}>
                                                <strong>{note.title}</strong>
                                                <p>{note.message}</p>
                                            </motion.div>
                                        ))}
                                        {notifications.length === 0 && <EmptyState text="No alerts right now" />}
                                    </div>
                                </motion.div>
                            </div>

                            {/* Bottom row */}
                            <div className="two-col">
                                <motion.div className="glass-card" variants={cardVariants} custom={4} initial="initial" animate="animate">
                                    <CardHeader eyebrow="Admins" title="Recent admin activity" icon="users" />
                                    <div className="item-list">
                                        {(overview?.recentUsers || []).map((user, idx) => (
                                            <motion.div key={user.id} className="user-row" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.06 }}>
                                                <Avatar name={user.name} />
                                                <div className="user-info">
                                                    <strong>{user.name}</strong>
                                                    <p>{user.email}</p>
                                                </div>
                                                <span className="time-badge">{moment(user.createdAt).fromNow()}</span>
                                            </motion.div>
                                        ))}
                                    </div>
                                </motion.div>

                                <motion.div className="glass-card" variants={cardVariants} custom={5} initial="initial" animate="animate">
                                    <CardHeader eyebrow="Activity" title="Platform events" icon="activity" />
                                    <div className="item-list">
                                        {(overview?.recentActivity || []).map((item, idx) => (
                                            <motion.div key={item.id} className="timeline-row" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.06 }}>
                                                <div className="timeline-dot" />
                                                <div>
                                                    <strong>{item.title}</strong>
                                                    <p>{item.meta}</p>
                                                    <span className="time-badge">{moment(item.createdAt).fromNow()}</span>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                </motion.div>
                            </div>
                        </motion.section>
                    )}

                    {/* ─── TAB 2: USERS ─────────────────────────────────────────── */}
                    {activeTab === 2 && (
                        <motion.section key="tab2" className="tab-page" variants={pageVariants} initial="initial" animate="animate" exit="exit">
                            <motion.div className="glass-card users-card" variants={cardVariants} custom={0} initial="initial" animate="animate">
                                <div className="users-header">
                                    <div>
                                        <div className="section-eyebrow"><Icon name="users" size={13} /> Admin Management</div>
                                        <h2>Admin accounts <span className="count-badge">{users.length}</span></h2>
                                    </div>
                                    <motion.button className="btn-outline icon-btn" onClick={() => downloadCsv(users)} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                                        <Icon name="download" size={15} /> Export CSV
                                    </motion.button>
                                </div>

                                <div className="filter-bar">
                                    <div className="search-wrap">
                                        <svg className="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                                        <input className="search-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or email..." />
                                    </div>
                                    <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                                        {statusOptions.map((o) => <option key={o} value={o}>{o}</option>)}
                                    </select>
                                </div>

                                <div className="table-scroll">
                                    <table className="data-table">
                                        <thead>
                                            <tr>
                                                <th>Admin</th>
                                                <th>Access</th>
                                                <th>Status</th>
                                                <th>Joined</th>
                                                <th>Last active</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <AnimatePresence>
                                                {users.map((user, i) => {
                                                    const isEditing = editingUserId === user.id
                                                    const activeUser = isEditing ? editingUser : user
                                                    return (
                                                        <motion.tr key={user.id} variants={tableRowVariants} custom={i} initial="initial" animate="animate" exit={{ opacity: 0 }} layout>
                                                            <td>
                                                                <div className="user-cell">
                                                                    <Avatar name={user.name} size={32} />
                                                                    <div>
                                                                        {isEditing ? (
                                                                            <input className="inline-input" value={activeUser.name} onChange={(e) => setEditingUser((c) => ({ ...c, name: e.target.value }))} />
                                                                        ) : <strong>{user.name}</strong>}
                                                                        {isEditing ? (
                                                                            <input className="inline-input sm" value={activeUser.email} onChange={(e) => setEditingUser((c) => ({ ...c, email: e.target.value }))} />
                                                                        ) : <p>{user.email}</p>}
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <span className="pill role">admin</span>
                                                            </td>
                                                            <td>
                                                                {isEditing ? (
                                                                    <select className="inline-select" value={activeUser.status} onChange={(e) => setEditingUser((c) => ({ ...c, status: e.target.value }))}>
                                                                        {statusOptions.filter((i) => i !== 'all').map((o) => <option key={o} value={o}>{o}</option>)}
                                                                    </select>
                                                                ) : <StatusPill status={user.status} />}
                                                            </td>
                                                            <td className="muted">{new Date(user.createdAt).toLocaleDateString()}</td>
                                                            <td className="muted">{user.lastActiveAt ? moment(user.lastActiveAt).fromNow() : '—'}</td>
                                                            <td>
                                                                <div className="action-group">
                                                                    {isEditing ? (
                                                                        <>
                                                                            <motion.button className="btn-icon green" onClick={handleUserSave} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} title="Save"><Icon name="save" size={14} /></motion.button>
                                                                            <motion.button className="btn-icon ghost" onClick={cancelEditing} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} title="Cancel"><Icon name="x" size={14} /></motion.button>
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <motion.button className="btn-icon" onClick={() => startEditing(user)} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} title="Edit"><Icon name="edit" size={14} /></motion.button>
                                                                            <motion.button className="btn-icon warn" onClick={() => handleStatusChange(user, user.status === 'blocked' ? 'active' : 'blocked')} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} title={user.status === 'blocked' ? 'Unblock' : 'Block'}><Icon name="block" size={14} /></motion.button>
                                                                            <motion.button className="btn-icon danger" onClick={() => handleDeleteUser(user.id)} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} title="Delete"><Icon name="trash" size={14} /></motion.button>
                                                                        </>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        </motion.tr>
                                                    )
                                                })}
                                            </AnimatePresence>
                                        </tbody>
                                    </table>
                                    {users.length === 0 && <EmptyState text="No admin accounts found" />}
                                </div>
                            </motion.div>
                        </motion.section>
                    )}

                    {/* ─── TAB 3: ANALYTICS ─────────────────────────────────────── */}
                    {activeTab === 3 && (
                        <motion.section key="tab3" className="tab-page" variants={pageVariants} initial="initial" animate="animate" exit="exit">
                            {/* Stat row */}
                            <div className="stat-row">
                                {[
                                    { title: 'Total Income', val: currency(analytics?.usageStats?.totalIncome), icon: 'trending', color: '#22d3ae' },
                                    { title: 'Total Expenses', val: currency(analytics?.usageStats?.totalExpenses), icon: 'wallet', color: '#fb7185' },
                                    { title: 'Avg Txns / Admin', val: analytics?.usageStats?.averageTransactionsPerUser || 0, icon: 'chart', color: '#38bdf8' },
                                    { title: 'Activity Events', val: activity.length, icon: 'activity', color: '#a78bfa' },
                                ].map((s, i) => (
                                    <motion.div key={s.title} className="glass-card stat-card" variants={cardVariants} custom={i} initial="initial" animate="animate">
                                        <div className="stat-icon-wrap" style={{ color: s.color, background: `${s.color}18` }}>
                                            <Icon name={s.icon} size={20} />
                                        </div>
                                        <div>
                                            <span className="stat-label">{s.title}</span>
                                            <strong className="stat-val">{typeof s.val === 'number' ? s.val.toLocaleString() : s.val}</strong>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>

                            {/* Charts */}
                            <div className="two-col">
                                <motion.div className="glass-card chart-tall" variants={cardVariants} custom={1} initial="initial" animate="animate">
                                    <CardHeader eyebrow="Growth" title="Monthly admin activity" icon="trending" />
                                    <div className="chart-wrap">
                                        <Line data={growthChartData} options={lineOptions} />
                                    </div>
                                </motion.div>
                                <motion.div className="glass-card chart-tall" variants={cardVariants} custom={2} initial="initial" animate="animate">
                                    <CardHeader eyebrow="Usage" title="Daily activity" icon="activity" />
                                    <div className="chart-wrap">
                                        <Bar data={usageChartData} options={barOptions} />
                                    </div>
                                </motion.div>
                            </div>

                            <div className="two-col">
                                <motion.div className="glass-card donut-card" variants={cardVariants} custom={3} initial="initial" animate="animate">
                                    <CardHeader eyebrow="Engagement" title="Active vs Inactive" icon="users" />
                                    <div className="donut-wrap">
                                        <Doughnut data={activeInactiveData} options={donutOptions} />
                                    </div>
                                </motion.div>
                                <motion.div className="glass-card donut-card" variants={cardVariants} custom={4} initial="initial" animate="animate">
                                    <CardHeader eyebrow="Behavior" title="Income vs Expense" icon="wallet" />
                                    <div className="donut-wrap">
                                        <Doughnut data={transactionMixData} options={donutOptions} />
                                    </div>
                                </motion.div>
                            </div>
                        </motion.section>
                    )}

                    {/* ─── TAB 4: SETTINGS ──────────────────────────────────────── */}
                    {activeTab === 4 && (
                        <motion.section key="tab4" className="tab-page" variants={pageVariants} initial="initial" animate="animate" exit="exit">
                            {/* Settings tab selector */}
                            <motion.div className="settings-tabs" variants={cardVariants} custom={0} initial="initial" animate="animate">
                                {[
                                    { key: 'profile', label: 'Profile', icon: 'user' },
                                    { key: 'security', label: 'Security', icon: 'shield' },
                                    { key: 'logs', label: 'Activity Logs', icon: 'log' },
                                    { key: 'session', label: 'Session', icon: 'key' },
                                ].map((tab) => (
                                    <motion.button
                                        key={tab.key}
                                        className={`stab-btn ${activeSettingsTab === tab.key ? 'active' : ''}`}
                                        onClick={() => setActiveSettingsTab(tab.key)}
                                        whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                                    >
                                        <Icon name={tab.icon} size={15} /> {tab.label}
                                        {activeSettingsTab === tab.key && (
                                            <motion.div className="stab-underline" layoutId="stab-underline" />
                                        )}
                                    </motion.button>
                                ))}
                            </motion.div>

                            <AnimatePresence mode="wait">
                                {activeSettingsTab === 'profile' && (
                                    <motion.div key="profile" className="glass-card form-card" variants={pageVariants} initial="initial" animate="animate" exit="exit">
                                        <CardHeader eyebrow="Profile" title="Admin profile" icon="user" />
                                        <div className="form-grid">
                                            <FormField label="Full name" id="pname" value={profileForm.name} onChange={(e) => setProfileForm((c) => ({ ...c, name: e.target.value }))} />
                                            <FormField label="Email address" id="pemail" value={profileForm.email} onChange={(e) => setProfileForm((c) => ({ ...c, email: e.target.value }))} type="email" />
                                            <FormField label="Phone number" id="pphone" value={profileForm.phone} onChange={(e) => setProfileForm((c) => ({ ...c, phone: e.target.value }))} type="tel" />
                                        </div>
                                        <div className="form-actions">
                                            <motion.button className="btn-primary" onClick={handleProfileSubmit} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                                                <Icon name="save" size={15} /> Save profile
                                            </motion.button>
                                        </div>
                                    </motion.div>
                                )}

                                {activeSettingsTab === 'security' && (
                                    <motion.div key="security" className="glass-card form-card" variants={pageVariants} initial="initial" animate="animate" exit="exit">
                                        <CardHeader eyebrow="Security" title="Change password" icon="shield" />
                                        <div className="form-grid">
                                            <FormField label="Current password" id="cpw" value={passwordForm.currentPassword} onChange={(e) => setPasswordForm((c) => ({ ...c, currentPassword: e.target.value }))} type="password" />
                                            <FormField label="New password" id="npw" value={passwordForm.password} onChange={(e) => setPasswordForm((c) => ({ ...c, password: e.target.value }))} type="password" />
                                            <FormField label="Confirm new password" id="cpw2" value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm((c) => ({ ...c, confirmPassword: e.target.value }))} type="password" />
                                        </div>
                                        <div className="form-actions">
                                            <motion.button className="btn-primary" onClick={handlePasswordSubmit} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                                                <Icon name="shield" size={15} /> Update password
                                            </motion.button>
                                        </div>
                                    </motion.div>
                                )}

                                {activeSettingsTab === 'logs' && (
                                    <motion.div key="logs" className="glass-card" variants={pageVariants} initial="initial" animate="animate" exit="exit">
                                        <CardHeader eyebrow="Logs" title="Admin activity logs" icon="log" />
                                        <div className="item-list">
                                            {activity.map((item, i) => (
                                                <motion.div key={item.id} className="timeline-row" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                                                    <div className="timeline-dot" />
                                                    <div>
                                                        <strong>{item.user}</strong>
                                                        <p>{item.description}</p>
                                                        <span className="time-badge"><Icon name="clock" size={11} /> {moment(item.createdAt).fromNow()}</span>
                                                    </div>
                                                </motion.div>
                                            ))}
                                            {activity.length === 0 && <EmptyState text="No activity recorded" />}
                                        </div>
                                    </motion.div>
                                )}

                                {activeSettingsTab === 'session' && (
                                    <motion.div key="session" className="glass-card" variants={pageVariants} initial="initial" animate="animate" exit="exit">
                                        <div className="session-header">
                                            <CardHeader eyebrow="Session" title="Admin access" icon="key" />
                                            <motion.button className="btn-danger" onClick={onLogout} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                                                <Icon name="logout" size={15} /> Sign out
                                            </motion.button>
                                        </div>
                                        <div className="session-grid">
                                            {[
                                                { label: 'Access Level', val: 'admin', icon: 'shield', color: '#22d3ae' },
                                                { label: 'Account Status', val: auth.user?.status, icon: 'activity', color: '#38bdf8' },
                                                { label: 'Last Login', val: auth.user?.lastLoginAt ? moment(auth.user.lastLoginAt).format('lll') : 'First session', icon: 'clock', color: '#a78bfa' },
                                                { label: 'Email', val: auth.user?.email, icon: 'user', color: '#f97316' },
                                            ].map((item, i) => (
                                                <motion.div key={item.label} className="session-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                                                    <div className="session-icon" style={{ color: item.color, background: `${item.color}18` }}>
                                                        <Icon name={item.icon} size={18} />
                                                    </div>
                                                    <span className="session-label">{item.label}</span>
                                                    <strong className="session-val">{item.val || '—'}</strong>
                                                </motion.div>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.section>
                    )}
                </AnimatePresence>
            )}
        </PanelRoot>
    )
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function LoadingState() {
    return (
        <div className="loading-wrap">
            {[...Array(4)].map((_, i) => (
                <motion.div key={i} className="skeleton-card" animate={{ opacity: [0.4, 0.8, 0.4] }} transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.15 }} />
            ))}
        </div>
    )
}

function CardHeader({ eyebrow, title, icon }) {
    return (
        <div className="card-header">
            <div className="card-eyebrow"><Icon name={icon} size={12} /> {eyebrow}</div>
            <h3 className="card-title">{title}</h3>
        </div>
    )
}

function Avatar({ name = '', size = 36 }) {
    const initials = name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    const colors = ['#22d3ae', '#38bdf8', '#a78bfa', '#fb7185', '#f97316', '#facc15']
    const color = colors[name.charCodeAt(0) % colors.length]
    return (
        <div className="avatar" style={{ width: size, height: size, minWidth: size, background: `${color}22`, color, fontSize: size * 0.38, borderColor: `${color}44` }}>
            {initials}
        </div>
    )
}

function StatusPill({ status }) {
    const cfg = { active: { color: '#22d3ae', bg: '#22d3ae18' }, inactive: { color: '#f97316', bg: '#f9731618' }, blocked: { color: '#fb7185', bg: '#fb718518' } }
    const c = cfg[status] || { color: '#94a3b8', bg: '#94a3b818' }
    return <span className="status-pill" style={{ color: c.color, background: c.bg }}>{status}</span>
}

function FormField({ label, id, value, onChange, type = 'text' }) {
    return (
        <div className="form-field">
            <label htmlFor={id}>{label}</label>
            <motion.input id={id} type={type} value={value} onChange={onChange} whileFocus={{ scale: 1.01 }} />
        </div>
    )
}

function EmptyState({ text }) {
    return (
        <div className="empty-state">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.3"><circle cx="12" cy="12" r="10"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
            <p>{text}</p>
        </div>
    )
}

// ─── Chart Options ────────────────────────────────────────────────────────────
const lineOptions = {
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: '#64748b', font: { size: 11 } } } },
    scales: {
        x: { ticks: { color: '#64748b', font: { size: 10 } }, grid: { color: 'rgba(100,116,139,0.08)' }, border: { color: 'rgba(100,116,139,0.12)' } },
        y: { ticks: { color: '#64748b', font: { size: 10 } }, grid: { color: 'rgba(100,116,139,0.08)' }, border: { color: 'rgba(100,116,139,0.12)' } },
    },
}

const barOptions = {
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: '#64748b', font: { size: 11 } } } },
    scales: {
        x: { ticks: { color: '#64748b', font: { size: 10 } }, grid: { display: false }, border: { color: 'rgba(100,116,139,0.12)' } },
        y: { ticks: { color: '#64748b', font: { size: 10 } }, grid: { color: 'rgba(100,116,139,0.08)' }, border: { color: 'rgba(100,116,139,0.12)' } },
    },
}

const donutOptions = {
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: { legend: { position: 'bottom', labels: { color: '#64748b', padding: 16, font: { size: 11 } } } },
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const shimmer = keyframes`
    0% { background-position: -400px 0 }
    100% { background-position: 400px 0 }
`

const PanelRoot = styled.div`
    min-height: 100%;
    font-family: 'Inter', 'Poppins', 'DM Sans', 'Outfit', system-ui, sans-serif;
    color: var(--primary-color2);

    --admin-text: var(--primary-color);
    --admin-muted: var(--primary-color2);
    --admin-soft: var(--primary-color3);
    --admin-card-bg: var(--color-surface);
    --admin-card-bg-strong: var(--color-surface-raised);
    --admin-row-bg: var(--color-card);
    --admin-row-hover: var(--color-card-strong);
    --admin-border: var(--color-border);
    --admin-border-strong: var(--color-border-strong);
    --admin-input-bg: var(--color-input-bg);
    --admin-accent: var(--color-green);
    --admin-accent-soft: rgba(87, 209, 141, 0.12);
    --admin-table-head: var(--color-overlay);

    /* ── Flash bar ── */
    .flash-bar {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        padding: 0.82rem 1.1rem;
        border-radius: 16px;
        font-size: 0.9rem;
        font-weight: 500;
        margin-bottom: 1.2rem;
        backdrop-filter: blur(8px);
        border: 1px solid transparent;
    }
    .flash-bar.err  { background: rgba(251,113,133,0.12); color: #fda4af; border-color: rgba(251,113,133,0.25); }
    .flash-bar.ok   { background: rgba(34,211,174,0.1);  color: #6ee7d3; border-color: rgba(34,211,174,0.22); }
    .flash-icon {
        display: grid; place-items: center;
        width: 22px; height: 22px;
        border-radius: 50%; background: currentColor;
        color: #0f172a;
        flex-shrink: 0;
    }

    /* ── Glass card ── */
    .glass-card {
        background: var(--admin-card-bg);
        border: 1px solid var(--admin-border);
        border-radius: 24px;
        padding: 1.5rem;
        backdrop-filter: blur(12px);
        box-shadow: 0 4px 32px var(--color-shadow), inset 0 1px 0 var(--admin-row-bg);
    }

    /* ── Tab page ── */
    .tab-page { display: flex; flex-direction: column; gap: 1.2rem; }

    /* ── Hero ── */
    .glass-hero {
        position: relative;
        background: var(--gradient-surface);
        border: 1px solid var(--admin-border-strong);
        border-radius: 28px;
        padding: 2rem;
        overflow: hidden;
        box-shadow: 0 8px 48px var(--color-shadow), 0 0 0 1px var(--admin-border);
    }
    .hero-glow {
        position: absolute; top: -60px; right: -60px;
        width: 320px; height: 320px;
        background: radial-gradient(circle, rgba(34,211,174,0.15) 0%, transparent 70%);
        pointer-events: none;
    }
    .hero-content { position: relative; margin-bottom: 1.8rem; }
    .hero-badge {
        display: inline-flex; align-items: center; gap: 0.4rem;
        background: var(--admin-accent-soft); color: var(--admin-accent);
        border: 1px solid var(--admin-border-strong);
        padding: 0.35rem 0.8rem; border-radius: 999px;
        font-size: 0.72rem; font-weight: 700; letter-spacing: 0.06em;
        text-transform: uppercase; margin-bottom: 1rem;
    }
    .hero-title {
        font-size: clamp(1.8rem, 3.5vw, 2.8rem);
        font-weight: 800; line-height: 1.08;
        color: var(--admin-text); margin: 0 0 0.65rem;
    }
    .hero-name { color: var(--admin-accent); }
    .hero-sub { color: var(--admin-muted); max-width: 48ch; font-size: 0.95rem; }
    .hero-stat-row {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 1rem;
    }
    .hero-stat {
        min-height: 150px;
        background: var(--stat-bg);
        color: var(--stat-color);
        border: 1px solid color-mix(in srgb, var(--stat-color) 12%, transparent);
        border-radius: 18px;
        padding: 1.2rem;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 0.65rem;
        box-shadow: 0 16px 34px rgba(15, 23, 42, 0.16);
        transition: box-shadow 0.22s ease, transform 0.22s ease, border-color 0.22s ease;
    }
    .hero-stat:hover {
        box-shadow: 0 22px 44px rgba(15, 23, 42, 0.24);
        border-color: color-mix(in srgb, var(--stat-color) 22%, transparent);
    }
    .hero-stat-icon {
        width: 48px;
        height: 48px;
        display: grid;
        place-items: center;
        border-radius: 14px;
        background: var(--stat-icon-bg);
        color: var(--stat-color);
        box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--stat-color) 8%, transparent);
    }
    .hero-stat strong {
        display: block;
        font-size: clamp(2rem, 4vw, 2.65rem);
        line-height: 1;
        font-weight: 900;
        color: var(--stat-color);
        letter-spacing: 0;
    }
    .hero-stat-label {
        display: block;
        min-height: 2.3em;
        font-size: 0.86rem;
        line-height: 1.15;
        color: var(--stat-color);
        font-weight: 800;
        opacity: 0.88;
    }

    /* ── Layout ── */
    .two-col {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1.2rem;
    }
    .stat-row {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 1rem;
    }
    .stat-card {
        display: flex; align-items: center; gap: 1rem; padding: 1.25rem;
    }
    .stat-icon-wrap {
        width: 44px; height: 44px; border-radius: 14px;
        display: grid; place-items: center; flex-shrink: 0;
    }
    .stat-label { display: block; font-size: 0.78rem; color: var(--admin-muted); margin-bottom: 0.2rem; }
    .stat-val { display: block; font-size: 1.45rem; font-weight: 800; color: var(--admin-text); }

    /* ── Charts ── */
    .chart-tall { min-height: 380px; }
    .chart-wrap { height: 260px; margin-top: 1rem; }
    .donut-card { min-height: 340px; }
    .donut-wrap { height: 240px; margin-top: 1rem; }

    /* ── Card header ── */
    .card-header { margin-bottom: 0.75rem; }
    .card-eyebrow {
        display: inline-flex; align-items: center; gap: 0.4rem;
        background: var(--admin-accent-soft); color: var(--admin-accent);
        border: 1px solid var(--admin-border);
        padding: 0.28rem 0.65rem; border-radius: 999px;
        font-size: 0.7rem; font-weight: 700; letter-spacing: 0.07em;
        text-transform: uppercase; margin-bottom: 0.5rem;
    }
    .card-title { font-size: 1.1rem; font-weight: 700; color: var(--admin-text); margin: 0; }

    /* ── Item lists ── */
    .item-list { display: flex; flex-direction: column; gap: 0.7rem; }
    .alert-item {
        padding: 0.9rem 1rem; border-radius: 16px;
        background: var(--admin-row-bg);
        border: 1px solid var(--admin-border);
    }
    .alert-item strong { color: var(--admin-text); font-size: 0.9rem; }
    .alert-item p { color: var(--admin-muted); font-size: 0.83rem; margin-top: 0.25rem; }
    .tone-warning { border-color: rgba(249,115,22,0.25) !important; }
    .tone-error   { border-color: rgba(251,113,133,0.25) !important; }

    .user-row {
        display: flex; align-items: center; gap: 0.85rem;
        padding: 0.85rem; border-radius: 16px;
        background: var(--admin-row-bg);
        border: 1px solid var(--admin-border);
        transition: background 0.2s;
    }
    .user-row:hover { background: var(--admin-row-hover); }
    .user-info { flex: 1; min-width: 0; }
    .user-info strong { font-size: 0.9rem; color: var(--admin-text); display: block; }
    .user-info p { font-size: 0.78rem; color: var(--admin-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    .timeline-row {
        display: flex; gap: 0.9rem; padding: 0.85rem;
        border-radius: 16px; background: var(--admin-row-bg);
        border: 1px solid var(--admin-border);
    }
    .timeline-dot {
        width: 8px; height: 8px; border-radius: 50%;
        background: #22d3ae; margin-top: 6px; flex-shrink: 0;
        box-shadow: 0 0 8px #22d3ae88;
    }
    .timeline-row strong { font-size: 0.88rem; color: var(--admin-text); }
    .timeline-row p { font-size: 0.8rem; color: var(--admin-muted); margin-top: 0.2rem; }
    .time-badge {
        display: inline-flex; align-items: center; gap: 0.3rem;
        font-size: 0.73rem; color: var(--admin-soft); margin-top: 0.4rem;
    }

    /* ── Avatar ── */
    .avatar {
        border-radius: 12px; display: grid; place-items: center;
        font-weight: 800; border: 1px solid; flex-shrink: 0;
    }

    /* ── Users table ── */
    .users-card { display: flex; flex-direction: column; gap: 1.2rem; }
    .users-header {
        display: flex; align-items: flex-start; justify-content: space-between;
        gap: 1rem; flex-wrap: wrap;
    }
    .users-header h2 { font-size: 1.4rem; font-weight: 800; color: var(--admin-text); margin: 0.5rem 0 0; }
    .section-eyebrow {
        display: inline-flex; align-items: center; gap: 0.4rem;
        font-size: 0.72rem; font-weight: 700; letter-spacing: 0.07em;
        text-transform: uppercase; color: var(--admin-accent);
    }
    .count-badge {
        background: var(--admin-accent-soft); color: var(--admin-accent);
        border: 1px solid var(--admin-border-strong);
        padding: 0.15rem 0.55rem; border-radius: 999px; font-size: 0.78rem;
        margin-left: 0.5rem; vertical-align: middle;
    }

    .filter-bar {
        display: grid;
        grid-template-columns: 1fr 160px 160px;
        gap: 0.75rem;
    }
    .search-wrap { position: relative; }
    .search-icon {
        position: absolute; left: 1rem; top: 50%; transform: translateY(-50%);
        color: var(--admin-soft); pointer-events: none;
    }
    .search-input, .filter-select {
        width: 100%; padding: 0.78rem 1rem;
        background: var(--admin-input-bg);
        border: 1px solid var(--admin-border);
        border-radius: 14px; color: var(--admin-text); font-size: 0.88rem;
        transition: border-color 0.2s, box-shadow 0.2s;
        outline: none;
    }
    .search-input { padding-left: 2.6rem; }
    .search-input:focus, .filter-select:focus {
        border-color: rgba(34,211,174,0.4);
        box-shadow: 0 0 0 3px rgba(34,211,174,0.08);
    }
    .filter-select option { background: var(--color-option-bg); color: var(--color-option-text); }

    .table-scroll { overflow: auto; border-radius: 16px; border: 1px solid var(--admin-border); }
    .data-table { width: 100%; border-collapse: collapse; min-width: 900px; }
    .data-table thead tr { background: var(--admin-table-head); }
    .data-table th {
        padding: 0.9rem 1rem; text-align: left;
        font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.06em;
        color: var(--admin-soft); font-weight: 700; border-bottom: 1px solid var(--admin-border);
    }
    .data-table td {
        padding: 0.9rem 1rem; border-bottom: 1px solid var(--admin-border);
        vertical-align: middle; color: var(--admin-muted); font-size: 0.88rem;
    }
    .data-table tbody tr:hover td { background: var(--admin-row-bg); }
    .data-table tbody tr:last-child td { border-bottom: none; }
    .user-cell { display: flex; align-items: center; gap: 0.75rem; }
    .user-cell strong { color: var(--admin-text); font-size: 0.9rem; }
    .user-cell p { color: var(--admin-muted); font-size: 0.78rem; margin-top: 0.15rem; }
    .muted { color: var(--admin-soft) !important; font-size: 0.82rem !important; }

    .pill { display: inline-flex; align-items: center; padding: 0.3rem 0.65rem; border-radius: 999px; font-size: 0.75rem; font-weight: 700; text-transform: capitalize; }
    .pill.role { background: rgba(56,189,248,0.1); color: #38bdf8; border: 1px solid rgba(56,189,248,0.2); }
    .status-pill { display: inline-flex; align-items: center; padding: 0.3rem 0.65rem; border-radius: 999px; font-size: 0.75rem; font-weight: 700; text-transform: capitalize; }

    .action-group { display: flex; gap: 0.4rem; flex-wrap: wrap; }
    .btn-icon {
        display: grid; place-items: center;
        width: 32px; height: 32px; border-radius: 10px;
        border: 1px solid var(--admin-border);
        background: var(--admin-row-bg);
        color: var(--admin-muted); cursor: pointer; transition: all 0.15s;
    }
    .btn-icon:hover { background: var(--admin-row-hover); color: var(--admin-text); }
    .btn-icon.green { background: rgba(34,211,174,0.12); color: #22d3ae; border-color: rgba(34,211,174,0.2); }
    .btn-icon.warn  { background: rgba(249,115,22,0.1); color: #f97316; border-color: rgba(249,115,22,0.2); }
    .btn-icon.danger { background: rgba(251,113,133,0.1); color: #fb7185; border-color: rgba(251,113,133,0.2); }
    .btn-icon.ghost  { background: transparent; }

    .inline-input, .inline-select {
        padding: 0.42rem 0.65rem;
        background: var(--admin-input-bg);
        border: 1px solid var(--admin-border);
        border-radius: 9px; color: var(--admin-text); font-size: 0.82rem; width: 100%; outline: none;
    }
    .inline-input.sm { margin-top: 0.25rem; }
    .inline-input:focus { border-color: rgba(34,211,174,0.4); }

    /* ── Buttons ── */
    .btn-primary {
        display: inline-flex; align-items: center; gap: 0.5rem;
        padding: 0.82rem 1.4rem; border-radius: 14px;
        background: var(--gradient-accent);
        color: #071210; font-weight: 800; font-size: 0.9rem;
        border: none; cursor: pointer;
        box-shadow: 0 4px 20px rgba(34,211,174,0.28);
        transition: box-shadow 0.2s;
        justify-content: center;
        text-align: center;
    }
    .btn-primary:hover { box-shadow: 0 6px 28px rgba(34,211,174,0.4); }
    .btn-outline {
        display: inline-flex; align-items: center; gap: 0.5rem;
        padding: 0.72rem 1.1rem; border-radius: 14px;
        background: var(--gradient-accent);
        color: #071210; border: 1px solid rgba(87,209,141,0.22);
        font-weight: 800; font-size: 0.88rem; cursor: pointer;
        transition: all 0.15s;
        justify-content: center;
        text-align: center;
    }
    .btn-outline:hover { filter: brightness(1.04); }
    .btn-danger {
        display: inline-flex; align-items: center; gap: 0.5rem;
        padding: 0.72rem 1.1rem; border-radius: 14px;
        background: var(--gradient-accent);
        color: #071210; border: 1px solid rgba(87,209,141,0.22);
        font-weight: 800; font-size: 0.88rem; cursor: pointer;
        transition: all 0.15s;
        justify-content: center;
        text-align: center;
    }
    .btn-danger:hover { filter: brightness(1.04); }
    .icon-btn { }

    /* ── Settings tabs ── */
    .settings-tabs {
        display: flex; gap: 0.4rem;
        background: var(--admin-row-bg);
        border: 1px solid var(--admin-border);
        border-radius: 18px; padding: 0.4rem;
        width: fit-content; flex-wrap: wrap;
    }
    .stab-btn {
        position: relative; display: inline-flex; align-items: center; gap: 0.45rem;
        padding: 0.65rem 1.1rem; border-radius: 13px;
        background: transparent; color: var(--admin-muted);
        border: none; cursor: pointer; font-weight: 600; font-size: 0.86rem;
        transition: color 0.2s;
    }
    .stab-btn:hover { color: var(--admin-text); }
    .stab-btn.active { color: var(--admin-text); background: var(--admin-row-hover); }
    .stab-underline {
        position: absolute; bottom: -1px; left: 10%; right: 10%;
        height: 2px; border-radius: 999px;
        background: linear-gradient(90deg, #22d3ae, #38bdf8);
    }

    /* ── Form ── */
    .form-card { }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin: 1.2rem 0; }
    .form-field { display: flex; flex-direction: column; gap: 0.45rem; }
    .form-field label { font-size: 0.82rem; font-weight: 700; color: var(--admin-muted); }
    .form-field input {
        padding: 0.82rem 1rem;
        background: var(--admin-input-bg);
        border: 1px solid var(--admin-border);
        border-radius: 14px; color: var(--admin-text); font-size: 0.9rem;
        outline: none; transition: border-color 0.2s, box-shadow 0.2s;
    }
    .form-field input:focus {
        border-color: rgba(34,211,174,0.45);
        box-shadow: 0 0 0 3px rgba(34,211,174,0.08);
    }
    .form-actions { display: flex; gap: 0.75rem; }

    /* ── Session ── */
    .session-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.2rem; }
    .session-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; }
    .session-card {
        background: var(--admin-row-bg); border: 1px solid var(--admin-border);
        border-radius: 18px; padding: 1.2rem;
        display: flex; flex-direction: column; gap: 0.4rem;
    }
    .session-icon { width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; margin-bottom: 0.3rem; }
    .session-label { font-size: 0.78rem; color: var(--admin-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
    .session-val { font-size: 1rem; color: var(--admin-text); font-weight: 700; text-transform: capitalize; }

    /* ── Loading ── */
    .loading-wrap { display: grid; gap: 1rem; }
    .skeleton-card {
        height: 120px; border-radius: 20px;
        background: linear-gradient(90deg, var(--admin-row-bg) 25%, var(--admin-row-hover) 50%, var(--admin-row-bg) 75%);
        background-size: 800px 100%;
        animation: ${shimmer} 1.5s infinite;
    }

    /* ── Empty state ── */
    .empty-state {
        display: flex; flex-direction: column; align-items: center;
        padding: 2.5rem; color: var(--admin-soft); gap: 0.5rem; text-align: center;
    }
    .empty-state p { font-size: 0.88rem; }

    /* ── Responsive ── */
    @media (max-width: 1200px) {
        .stat-row { grid-template-columns: repeat(2, 1fr); }
        .hero-stat-row { grid-template-columns: repeat(2, 1fr); }
    }

    @media (max-width: 900px) {
        .two-col { grid-template-columns: 1fr; }
        .filter-bar { grid-template-columns: 1fr; }
        .form-grid { grid-template-columns: 1fr; }
        .session-grid { grid-template-columns: 1fr; }
    }

    @media (max-width: 640px) {
        .glass-card { padding: 1.1rem; }
        .glass-hero { padding: 1.4rem; }
        .stat-row { grid-template-columns: 1fr 1fr; }
        .hero-stat-row { grid-template-columns: 1fr; }
        .hero-stat { min-height: 132px; }
        .hero-title { font-size: 1.8rem; }
        .settings-tabs { width: 100%; }
        .stab-btn { flex: 1; justify-content: center; font-size: 0.78rem; padding: 0.55rem 0.6rem; }
        .users-header { flex-direction: column; }
        .btn-outline, .btn-primary { width: 100%; justify-content: center; }
    }

    @media (max-width: 420px) {
        .stat-row { grid-template-columns: 1fr; }
        .hero-stat-row { grid-template-columns: 1fr; }
    }
`

export default AdminPanel
