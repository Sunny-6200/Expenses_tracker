import React, { useEffect, useMemo, useState } from 'react'
import styled from 'styled-components'
import { motion } from 'framer-motion'
import { useGlobalContext } from '../../context/globalContext'
import { InnerLayout } from '../../styles/Layouts'
import { dollar, expenses as expensesIcon, plus, trend } from '../../utils/Icons'
import { dateFormat } from '../../utils/dateFormat'
import Chart from '../Chart/Chart'

const containerVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.08, delayChildren: 0.05 },
    },
}

const fadeUp = {
    hidden: { opacity: 0, y: 18 },
    show: { opacity: 1, y: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] } },
}

const filterByRange = (items, range) => {
    if (range === 'all') return items

    const now = new Date()
    const days = range === 'year' ? 365 : Number(range)
    const start = new Date(now)
    start.setDate(now.getDate() - days)

    return items.filter((item) => {
        const itemDate = new Date(item.date || item.createdAt)
        return !Number.isNaN(itemDate.getTime()) && itemDate >= start
    })
}

const sumAmount = (items) => items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)

function Dashboard({ pageTitle = 'Dashboard', onNavigate }) {
    const {
        incomes,
        expenses,
        getIncomes,
        getExpenses,
        loading,
        error,
    } = useGlobalContext()

    const [range, setRange] = useState('90')
    const [category, setCategory] = useState('all')

    useEffect(() => {
        getIncomes()
        getExpenses()
    }, [getIncomes, getExpenses])

    const allTransactions = useMemo(() => {
        return [
            ...incomes.map((item) => ({ ...item, type: 'income' })),
            ...expenses.map((item) => ({ ...item, type: 'expense' })),
        ].sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt))
    }, [incomes, expenses])

    const categories = useMemo(() => {
        return [...new Set(allTransactions.map((item) => item.category).filter(Boolean))].sort()
    }, [allTransactions])

    const filteredTransactions = useMemo(() => {
        return filterByRange(allTransactions, range).filter((item) => {
            return category === 'all' || item.category === category
        })
    }, [allTransactions, range, category])

    const recentTransactions = useMemo(() => allTransactions.slice(0, 6), [allTransactions])
    const allIncomes = allTransactions.filter((item) => item.type === 'income')
    const allExpenses = allTransactions.filter((item) => item.type === 'expense')
    const filteredIncomes = filteredTransactions.filter((item) => item.type === 'income')
    const filteredExpenses = filteredTransactions.filter((item) => item.type === 'expense')
    const totalIncome = sumAmount(allIncomes)
    const totalExpenses = sumAmount(allExpenses)
    const totalBalance = totalIncome - totalExpenses
    const spendingRatio = totalIncome > 0 ? Math.min((totalExpenses / totalIncome) * 100, 100) : 0
    const savingsRatio = totalIncome > 0 ? Math.max(((totalIncome - totalExpenses) / totalIncome) * 100, 0) : 0

    const categoryBreakdown = useMemo(() => {
        const expenseCategories = new Map()

        filteredExpenses.forEach((item) => {
            const key = item.category || 'Other'
            expenseCategories.set(key, (expenseCategories.get(key) || 0) + (Number(item.amount) || 0))
        })

        const maxAmount = Math.max(...expenseCategories.values(), 1)

        return [...expenseCategories.entries()]
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([name, amount]) => ({
                name,
                amount,
                width: (amount / maxAmount) * 100,
            }))
    }, [filteredExpenses])

    const summaryCards = [
        {
            title: 'Total Balance',
            value: totalBalance,
            tone: 'dashboard',
            helper: `${Math.round(savingsRatio)}% income retained`,
            icon: dollar,
        },
        {
            title: 'Income',
            value: totalIncome,
            tone: 'income',
            helper: `${filteredIncomes.length} entries`,
            icon: trend,
        },
        {
            title: 'Expenses',
            value: totalExpenses,
            tone: 'expense',
            helper: `${Math.round(spendingRatio)}% of income used`,
            icon: expensesIcon,
        },
    ]

    return (
        <DashboardStyled>
            <InnerLayout>
                <motion.div className="dashboard-head" variants={fadeUp} initial="hidden" animate="show">
                    <div>
                        <span className="eyebrow">Financial Workspace</span>
                        <h1>{pageTitle}</h1>
                        <p>Track balance, cash flow, spending patterns, and recent activity in one consistent view.</p>
                    </div>

                    <div className="quick-actions" aria-label="Quick actions">
                        <button type="button" className="income-action" onClick={() => onNavigate?.(2)}>
                            {plus}
                            <span>Add Income</span>
                        </button>
                        <button type="button" className="expense-action" onClick={() => onNavigate?.(3)}>
                            {plus}
                            <span>Add Expense</span>
                        </button>
                    </div>
                </motion.div>

                {error && (
                    <motion.div className="error-banner" variants={fadeUp} initial="hidden" animate="show">
                        {error}
                    </motion.div>
                )}

                <motion.div className="filters" variants={fadeUp} initial="hidden" animate="show">
                    <label>
                        <span>Date range</span>
                        <select value={range} onChange={(event) => setRange(event.target.value)}>
                            <option value="30">Last 30 days</option>
                            <option value="90">Last 90 days</option>
                            <option value="year">Last year</option>
                            <option value="all">All time</option>
                        </select>
                    </label>

                    <label>
                        <span>Category</span>
                        <select value={category} onChange={(event) => setCategory(event.target.value)}>
                            <option value="all">All categories</option>
                            {categories.map((item) => (
                                <option value={item} key={item}>{item}</option>
                            ))}
                        </select>
                    </label>
                </motion.div>

                <motion.div className="summary-grid" variants={containerVariants} initial="hidden" animate="show">
                    {summaryCards.map((card) => (
                        <motion.article className={`summary-card ${card.tone}`} variants={fadeUp} key={card.title}>
                            <div className="card-top">
                                <span className="card-icon">{card.icon}</span>
                                <span>{card.helper}</span>
                            </div>
                            <h2>{card.title}</h2>
                            <p>{dollar} {card.value}</p>
                        </motion.article>
                    ))}
                </motion.div>

                <motion.div className="analytics-grid" variants={containerVariants} initial="hidden" animate="show">
                    <motion.section className="chart-panel" variants={fadeUp}>
                        <div className="panel-title">
                            <div>
                                <span>Monthly Trends</span>
                                <h2>Income vs Expenses</h2>
                            </div>
                        </div>
                        <Chart incomes={filteredIncomes} expenses={filteredExpenses} />
                    </motion.section>

                    <motion.section className="insight-panel" variants={fadeUp}>
                        <div className="panel-title">
                            <div>
                                <span>Visual Analytics</span>
                                <h2>Cash Flow Health</h2>
                            </div>
                        </div>

                        <div className="progress-list">
                            <div className="progress-item">
                                <div>
                                    <strong>Savings Rate</strong>
                                    <span>{Math.round(savingsRatio)}%</span>
                                </div>
                                <div className="track"><span className="income-track" style={{ width: `${savingsRatio}%` }} /></div>
                            </div>
                            <div className="progress-item">
                                <div>
                                    <strong>Spending Load</strong>
                                    <span>{Math.round(spendingRatio)}%</span>
                                </div>
                                <div className="track"><span className="expense-track" style={{ width: `${spendingRatio}%` }} /></div>
                            </div>
                        </div>

                        <div className="category-list">
                            <h3>Category Breakdown</h3>
                            {categoryBreakdown.length ? categoryBreakdown.map((item) => (
                                <div className="category-row" key={item.name}>
                                    <div>
                                        <span>{item.name}</span>
                                        <strong>{dollar} {item.amount}</strong>
                                    </div>
                                    <div className="mini-track"><span style={{ width: `${item.width}%` }} /></div>
                                </div>
                            )) : <p className="empty-state">No expense categories in this filter.</p>}
                        </div>
                    </motion.section>
                </motion.div>

                <motion.section className="transactions-panel" variants={fadeUp} initial="hidden" animate="show">
                    <div className="panel-title">
                        <div>
                            <span>Recent Transactions</span>
                            <h2>Latest Activity</h2>
                        </div>
                    </div>

                    <div className="transaction-list">
                        {recentTransactions.map((item) => (
                            <article className={`transaction-item ${item.type}`} key={item._id}>
                                <div>
                                    <strong>{item.title}</strong>
                                    <span>{item.category || 'Uncategorized'} - {dateFormat(item.date || item.createdAt)}</span>
                                </div>
                                <p>{item.type === 'expense' ? '-' : '+'}{dollar} {Math.max(Number(item.amount) || 0, 0)}</p>
                            </article>
                        ))}

                        {!recentTransactions.length ? (
                            <p className="empty-state">No recent transactions yet.</p>
                        ) : null}
                    </div>
                </motion.section>

                {loading && (
                    <motion.div className="loading-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <span className="spinner" />
                    </motion.div>
                )}
            </InnerLayout>
        </DashboardStyled>
    )
}

const DashboardStyled = styled.div`
    position: relative;

    .dashboard-head {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        align-items: flex-start;
        margin-bottom: 1rem;
    }

    .eyebrow,
    .panel-title span,
    label span {
        color: #60a5fa;
        font-size: 0.76rem;
        font-weight: 900;
        letter-spacing: 0.08em;
        text-transform: uppercase;
    }

    h1 {
        font-size: clamp(1.8rem, 3vw, 2.65rem);
        font-weight: 900;
        margin: 0.2rem 0 0.35rem;
        color: var(--primary-color);
    }

    .dashboard-head p {
        color: var(--primary-color2);
        line-height: 1.55;
        max-width: 64ch;
    }

    .quick-actions,
    .filters,
    .summary-grid,
    .analytics-grid {
        display: grid;
        gap: 1rem;
    }

    .quick-actions {
        grid-template-columns: repeat(2, minmax(132px, 1fr));
        min-width: min(100%, 330px);
    }

    button,
    select {
        min-height: 42px;
        border-radius: 12px;
        border: 1px solid var(--color-border);
        cursor: pointer;
        transition: transform 0.2s ease, border-color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
    }

    button:hover,
    select:hover {
        transform: translateY(-1px);
        border-color: var(--color-border-strong);
    }

    .quick-actions button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        padding: 0.75rem 0.9rem;
        color: #ffffff;
        font-weight: 900;
    }

    .income-action {
        background: linear-gradient(135deg, #16a34a, #22c55e);
        box-shadow: 0 16px 32px rgba(34, 197, 94, 0.18);
    }

    .expense-action {
        background: linear-gradient(135deg, #ea580c, #f97316);
        box-shadow: 0 16px 32px rgba(249, 115, 22, 0.18);
    }

    .filters {
        grid-template-columns: repeat(2, minmax(180px, 260px));
        margin-bottom: 1rem;
    }

    label {
        display: grid;
        gap: 0.45rem;
    }

    select {
        width: 100%;
        background: var(--color-input-bg);
        color: var(--primary-color);
        padding: 0 0.85rem;
    }

    .summary-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        margin-bottom: 1rem;
    }

    .summary-card,
    .chart-panel,
    .insight-panel,
    .transactions-panel {
        background: rgba(255, 255, 255, 0.045);
        border: 1px solid var(--color-border);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.18);
        border-radius: 18px;
        padding: 1rem;
    }

    .summary-card {
        overflow: hidden;
        position: relative;
    }

    .summary-card::before {
        content: '';
        position: absolute;
        inset: 0 auto 0 0;
        width: 4px;
        background: #3b82f6;
    }

    .summary-card.income::before {
        background: #22c55e;
    }

    .summary-card.expense::before {
        background: #f97316;
    }

    .card-top {
        display: flex;
        justify-content: space-between;
        gap: 0.75rem;
        color: var(--primary-color3);
        font-weight: 800;
        font-size: 0.8rem;
        margin-bottom: 0.8rem;
    }

    .card-icon {
        width: 38px;
        height: 38px;
        display: grid;
        place-items: center;
        border-radius: 12px;
        color: #93c5fd;
        background: rgba(59, 130, 246, 0.14);
    }

    .summary-card.income .card-icon {
        color: #86efac;
        background: rgba(34, 197, 94, 0.14);
    }

    .summary-card.expense .card-icon {
        color: #fdba74;
        background: rgba(249, 115, 22, 0.14);
    }

    .summary-card h2 {
        font-size: 0.98rem;
        color: var(--primary-color2);
        margin-bottom: 0.35rem;
    }

    .summary-card p {
        color: var(--primary-color);
        font-size: clamp(1.65rem, 3vw, 2.25rem);
        font-weight: 900;
    }

    .summary-card.income p {
        color: #22c55e;
    }

    .summary-card.expense p {
        color: #fb923c;
    }

    .analytics-grid {
        grid-template-columns: minmax(0, 1.55fr) minmax(310px, 0.85fr);
        align-items: stretch;
        margin-bottom: 1rem;
    }

    .panel-title {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        margin-bottom: 1rem;
    }

    .panel-title h2 {
        font-size: 1.1rem;
        margin-top: 0.2rem;
    }

    .chart-panel {
        min-height: 390px;
    }

    .chart-panel > div:last-child {
        height: calc(100% - 62px);
    }

    .insight-panel {
        display: flex;
        flex-direction: column;
        gap: 1.2rem;
    }

    .progress-list,
    .category-list {
        display: grid;
        gap: 1rem;
    }

    .progress-item > div:first-child,
    .category-row > div:first-child,
    .transaction-item {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        align-items: center;
    }

    .progress-item strong,
    .category-row span,
    .transaction-item strong {
        color: var(--primary-color);
    }

    .progress-item span,
    .transaction-item span {
        color: var(--primary-color3);
        font-weight: 800;
    }

    .track,
    .mini-track {
        height: 10px;
        border-radius: 999px;
        background: rgba(148, 163, 184, 0.16);
        overflow: hidden;
        margin-top: 0.55rem;
    }

    .track span,
    .mini-track span {
        display: block;
        height: 100%;
        border-radius: inherit;
        transition: width 0.3s ease;
    }

    .income-track {
        background: linear-gradient(90deg, #2563eb, #22c55e);
    }

    .expense-track,
    .mini-track span {
        background: linear-gradient(90deg, #ef4444, #f97316);
    }

    .category-list h3 {
        font-size: 0.95rem;
    }

    .category-row strong {
        color: #fb923c;
    }

    .transactions-panel {
        padding-bottom: 0.6rem;
    }

    .transaction-list {
        display: grid;
        gap: 0.75rem;
    }

    .transaction-item {
        border: 1px solid var(--color-border);
        background: var(--color-card);
        border-radius: 14px;
        padding: 0.8rem 0.9rem;
    }

    .transaction-item > div {
        display: grid;
        gap: 0.24rem;
    }

    .transaction-item p {
        color: #22c55e;
        font-weight: 900;
        white-space: nowrap;
    }

    .transaction-item.expense p {
        color: #fb923c;
    }

    .error-banner,
    .empty-state {
        background: rgba(255, 107, 107, 0.12);
        border: 1px solid rgba(255, 107, 107, 0.22);
        color: #ffb4b4;
        border-radius: 12px;
        padding: 0.75rem 1rem;
        margin-bottom: 1rem;
        font-size: 0.95rem;
    }

    .empty-state {
        background: rgba(148, 163, 184, 0.08);
        border-color: var(--color-border);
        color: var(--primary-color2);
        margin: 0;
    }

    .loading-overlay {
        position: absolute;
        inset: 0;
        background: rgba(9, 20, 19, 0.55);
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 12px;
        z-index: 10;
    }

    .spinner {
        width: 36px;
        height: 36px;
        border: 3px solid rgba(255, 255, 255, 0.16);
        border-top-color: #60a5fa;
        border-radius: 50%;
        animation: spin 0.7s linear infinite;
    }

    @keyframes spin {
        to { transform: rotate(360deg); }
    }

    @media (max-width: 1080px) {
        .dashboard-head {
            flex-direction: column;
        }

        .quick-actions {
            width: 100%;
        }

        .analytics-grid {
            grid-template-columns: 1fr;
        }
    }

    @media (max-width: 800px) {
        .summary-grid {
            grid-template-columns: 1fr;
        }

        .filters {
            grid-template-columns: 1fr;
        }
    }

    @media (max-width: 560px) {
        .quick-actions {
            grid-template-columns: 1fr;
        }

        .transaction-item,
        .category-row > div:first-child {
            align-items: flex-start;
            flex-direction: column;
        }
    }
`

export default Dashboard
