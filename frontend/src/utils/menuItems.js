import { dashboard, info, trend, users, settings, transactions, expenses } from '../utils/Icons'

export const adminMenuItems = [
    {
        id: 1,
        title: 'Dashboard',
        icon: dashboard,
        link: '/dashboard'
    },
    {
        id: 2,
        title: 'Admins',
        icon: users,
        link: '/admins',
    },
    {
        id: 3,
        title: 'Analytics',
        icon: trend,
        link: '/analytics',
    },
    {
        id: 4,
        title: 'Settings',
        icon: settings,
        link: '/settings',
    },
    {
        id: 5,
        title: 'About',
        icon: info,
        link: '/about',
    },
]

export const userMenuItems = [
    {
        id: 1,
        title: 'Dashboard',
        icon: dashboard,
        link: '/dashboard',
    },
    {
        id: 2,
        title: 'Income',
        icon: trend,
        link: '/income',
    },
    {
        id: 3,
        title: 'Expenses',
        icon: expenses,
        link: '/expenses',
    },
    {
        id: 4,
        title: 'About',
        icon: info,
        link: '/about',
    },
    {
        id: 5,
        title: 'Report',
        icon: transactions,
        link: '/reports',
    },
]
