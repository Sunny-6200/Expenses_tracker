import React, { useEffect, useMemo, useRef, useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import {
    Chart as ChartJs,
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Tooltip,
    Legend,
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import { useGlobalContext } from '../../context/globalContext';
import { InnerLayout } from '../../styles/Layouts';
import { dollar } from '../../utils/Icons';
import { dateFormat } from '../../utils/dateFormat';

ChartJs.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
];

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 7 }, (_, index) => currentYear - 3 + index);

const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(Number(amount) || 0);

const getTransactionDate = (item) => new Date(item.date || item.createdAt);

const escapeHtml = (value) =>
    String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

const downloadBlob = (content, type, fileName) => {
    const blob = new Blob([content], { type });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(link.href);
};

function MonthlyReport() {
    const {
        incomes = [],
        expenses = [],
        getIncomes,
        getExpenses,
        loading,
        error,
    } = useGlobalContext();
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
    const [selectedYear, setSelectedYear] = useState(currentYear);
    const [isGenerating, setIsGenerating] = useState(false);
    const [exporting, setExporting] = useState('');
    const barChartRef = useRef(null);
    const pieChartRef = useRef(null);

    useEffect(() => {
        getIncomes();
        getExpenses();
    }, [getIncomes, getExpenses]);

    const reportData = useMemo(() => {
        const selectedTransactions = [
            ...incomes.map((item) => ({ ...item, reportType: 'Income' })),
            ...expenses.map((item) => ({ ...item, reportType: 'Expense' })),
        ]
            .filter((item) => {
                const date = getTransactionDate(item);
                return date.getMonth() === Number(selectedMonth) && date.getFullYear() === Number(selectedYear);
            })
            .sort((a, b) => getTransactionDate(b) - getTransactionDate(a));

        const totalIncome = selectedTransactions
            .filter((item) => item.reportType === 'Income')
            .reduce((sum, item) => sum + Number(item.amount || 0), 0);
        const totalExpenses = selectedTransactions
            .filter((item) => item.reportType === 'Expense')
            .reduce((sum, item) => sum + Number(item.amount || 0), 0);

        const weeklyIncome = Array(5).fill(0);
        const weeklyExpenses = Array(5).fill(0);
        const expenseCategories = {};

        selectedTransactions.forEach((item) => {
            const date = getTransactionDate(item);
            const weekIndex = Math.min(Math.floor((date.getDate() - 1) / 7), 4);

            if (item.reportType === 'Income') {
                weeklyIncome[weekIndex] += Number(item.amount || 0);
                return;
            }

            weeklyExpenses[weekIndex] += Number(item.amount || 0);
            const category = item.category || 'Other';
            expenseCategories[category] = (expenseCategories[category] || 0) + Number(item.amount || 0);
        });

        return {
            transactions: selectedTransactions,
            totalIncome,
            totalExpenses,
            netSavings: totalIncome - totalExpenses,
            weeklyIncome,
            weeklyExpenses,
            expenseCategories,
        };
    }, [expenses, incomes, selectedMonth, selectedYear]);

    const barData = {
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'],
        datasets: [
            {
                label: 'Income',
                data: reportData.weeklyIncome,
                backgroundColor: 'rgba(22, 163, 74, 0.78)',
                borderRadius: 8,
            },
            {
                label: 'Expenses',
                data: reportData.weeklyExpenses,
                backgroundColor: 'rgba(220, 38, 38, 0.74)',
                borderRadius: 8,
            },
        ],
    };

    const categoryLabels = Object.keys(reportData.expenseCategories);
    const pieData = {
        labels: categoryLabels.length ? categoryLabels : ['No expenses'],
        datasets: [
            {
                data: categoryLabels.length ? Object.values(reportData.expenseCategories) : [1],
                backgroundColor: [
                    '#2563eb',
                    '#16a34a',
                    '#dc2626',
                    '#f59e0b',
                    '#7c3aed',
                    '#0891b2',
                    '#db2777',
                ],
                borderColor: '#ffffff',
                borderWidth: 3,
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: {
                    color: '#334155',
                    boxWidth: 12,
                    font: { family: 'Nunito', weight: '700' },
                },
            },
            tooltip: {
                callbacks: {
                    label: (context) => `${context.dataset.label || context.label}: ${formatCurrency(context.raw)}`,
                },
            },
        },
        scales: {
            x: {
                grid: { color: 'rgba(148, 163, 184, 0.16)' },
                ticks: { color: '#64748b' },
            },
            y: {
                beginAtZero: true,
                grid: { color: 'rgba(148, 163, 184, 0.18)' },
                ticks: {
                    color: '#64748b',
                    callback: (value) => `Rs. ${value}`,
                },
            },
        },
    };

    const pieOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: chartOptions.plugins,
    };

    const handleGenerate = () => {
        setIsGenerating(true);
        window.setTimeout(() => setIsGenerating(false), 650);
    };

    const buildReportHtml = () => {
        const period = `${months[selectedMonth]} ${selectedYear}`;
        const barImage = barChartRef.current?.toBase64Image?.() || '';
        const pieImage = pieChartRef.current?.toBase64Image?.() || '';
        const tableRows = reportData.transactions.map((item) => `
            <tr>
                <td>${escapeHtml(dateFormat(item.date || item.createdAt))}</td>
                <td>${escapeHtml(item.reportType)}</td>
                <td>${escapeHtml(item.category || item.title || 'Uncategorized')}</td>
                <td>${escapeHtml(formatCurrency(item.amount))}</td>
            </tr>
        `).join('');

        return `
            <!doctype html>
            <html>
                <head>
                    <meta charset="utf-8" />
                    <title>Monthly Financial Report - ${escapeHtml(period)}</title>
                    <style>
                        body { font-family: Arial, sans-serif; color: #0f172a; margin: 32px; }
                        h1 { margin: 0 0 4px; color: #0f172a; }
                        .period { color: #475569; margin-bottom: 24px; }
                        .summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 24px; }
                        .card { border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; }
                        .card span { display: block; color: #64748b; font-size: 13px; margin-bottom: 6px; }
                        .card strong { font-size: 22px; }
                        .income strong { color: #166534; }
                        .expense strong { color: #991b1b; }
                        .saving strong { color: #1e40af; }
                        .charts { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 24px; }
                        .chart-box { border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px; }
                        .chart-box h2 { font-size: 16px; margin: 0 0 10px; }
                        .chart-box img { width: 100%; max-height: 280px; object-fit: contain; }
                        table { width: 100%; border-collapse: collapse; }
                        th, td { padding: 10px 12px; border-bottom: 1px solid #e2e8f0; text-align: left; }
                        th { background: #f8fafc; color: #334155; font-size: 13px; }
                        tr:nth-child(even) td { background: #f8fafc; }
                    </style>
                </head>
                <body>
                    <h1>Monthly Financial Report</h1>
                    <div class="period">${escapeHtml(period)}</div>
                    <section class="summary">
                        <div class="card income"><span>Total Income</span><strong>${escapeHtml(formatCurrency(reportData.totalIncome))}</strong></div>
                        <div class="card expense"><span>Total Expenses</span><strong>${escapeHtml(formatCurrency(reportData.totalExpenses))}</strong></div>
                        <div class="card saving"><span>Net Savings</span><strong>${escapeHtml(formatCurrency(reportData.netSavings))}</strong></div>
                    </section>
                    <section class="charts">
                        <div class="chart-box"><h2>Income vs Expenses</h2>${barImage ? `<img src="${barImage}" alt="Income vs Expenses chart" />` : ''}</div>
                        <div class="chart-box"><h2>Expense Distribution</h2>${pieImage ? `<img src="${pieImage}" alt="Expense distribution chart" />` : ''}</div>
                    </section>
                    <table>
                        <thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Amount</th></tr></thead>
                        <tbody>${tableRows || '<tr><td colspan="4">No transactions found for this period.</td></tr>'}</tbody>
                    </table>
                </body>
            </html>
        `;
    };

    const handlePdfDownload = () => {
        setExporting('pdf');
        const reportWindow = window.open('', '_blank');
        window.setTimeout(() => {
            if (reportWindow) {
                reportWindow.document.write(buildReportHtml());
                reportWindow.document.close();
                reportWindow.focus();
                reportWindow.print();
            }
            setExporting('');
        }, 350);
    };

    const handleWordDownload = () => {
        setExporting('word');
        window.setTimeout(() => {
            const period = `${months[selectedMonth]}-${selectedYear}`.toLowerCase();
            downloadBlob(
                buildReportHtml(),
                'application/msword;charset=utf-8;',
                `monthly-financial-report-${period}.doc`
            );
            setExporting('');
        }, 350);
    };

    const isBusy = loading || isGenerating;

    return (
        <ReportStyled>
            <InnerLayout>
                <motion.div
                    className="report-header"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                >
                    <div>
                        <span className="eyebrow">User Report</span>
                        <h1>Monthly Financial Report</h1>
                    </div>
                    <div className="period-pill">
                        <i className="fa-solid fa-calendar-days" />
                        {months[selectedMonth]} {selectedYear}
                    </div>
                </motion.div>

                {error && <div className="report-alert">{error}</div>}

                <section className="summary-grid" aria-label="Financial summary">
                    <article className="summary-card income-card">
                        <span className="summary-icon"><i className="fa-solid fa-arrow-trend-up" /></span>
                        <div>
                            <p>Total Income</p>
                            <strong>{dollar} {reportData.totalIncome.toLocaleString('en-IN')}</strong>
                        </div>
                    </article>
                    <article className="summary-card expense-card">
                        <span className="summary-icon"><i className="fa-solid fa-arrow-trend-down" /></span>
                        <div>
                            <p>Total Expenses</p>
                            <strong>{dollar} {reportData.totalExpenses.toLocaleString('en-IN')}</strong>
                        </div>
                    </article>
                    <article className="summary-card saving-card">
                        <span className="summary-icon"><i className="fa-solid fa-piggy-bank" /></span>
                        <div>
                            <p>Net Savings</p>
                            <strong>{dollar} {reportData.netSavings.toLocaleString('en-IN')}</strong>
                        </div>
                    </article>
                </section>

                <section className="control-panel" aria-label="Report filters and exports">
                    <div className="filters">
                        <label>
                            <span>Month</span>
                            <select value={selectedMonth} onChange={(event) => setSelectedMonth(Number(event.target.value))}>
                                {months.map((month, index) => (
                                    <option key={month} value={index}>{month}</option>
                                ))}
                            </select>
                        </label>
                        <label>
                            <span>Year</span>
                            <select value={selectedYear} onChange={(event) => setSelectedYear(Number(event.target.value))}>
                                {years.map((year) => (
                                    <option key={year} value={year}>{year}</option>
                                ))}
                            </select>
                        </label>
                        <button className="generate-btn" type="button" onClick={handleGenerate} disabled={isBusy}>
                            {isBusy ? <span className="mini-spinner" /> : <i className="fa-solid fa-wand-magic-sparkles" />}
                            {isBusy ? 'Generating...' : 'Generate Report'}
                        </button>
                    </div>
                    <div className="download-actions">
                        <button className="pdf-btn" type="button" onClick={handlePdfDownload} disabled={Boolean(exporting)}>
                            <i className="fa-solid fa-file-pdf" />
                            {exporting === 'pdf' ? 'Preparing...' : 'Download as PDF'}
                        </button>
                        <button className="word-btn" type="button" onClick={handleWordDownload} disabled={Boolean(exporting)}>
                            <i className="fa-solid fa-file-word" />
                            {exporting === 'word' ? 'Preparing...' : 'Download as Word'}
                        </button>
                    </div>
                </section>

                <section className="chart-grid">
                    <article className="chart-card">
                        <div className="section-title">
                            <h2>Income vs Expenses</h2>
                            <span>Weekly comparison</span>
                        </div>
                        <div className="chart-frame">
                            <Bar ref={barChartRef} data={barData} options={chartOptions} />
                        </div>
                    </article>
                    <article className="chart-card">
                        <div className="section-title">
                            <h2>Expense Distribution</h2>
                            <span>By category</span>
                        </div>
                        <div className="chart-frame">
                            <Pie ref={pieChartRef} data={pieData} options={pieOptions} />
                        </div>
                    </article>
                </section>

                <section className="table-card">
                    <div className="section-title">
                        <h2>Transaction Details</h2>
                        <span>{reportData.transactions.length} records</span>
                    </div>
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Type</th>
                                    <th>Category</th>
                                    <th>Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reportData.transactions.length ? (
                                    reportData.transactions.map((item) => (
                                        <tr key={`${item.reportType}-${item._id || item.date}-${item.amount}`}>
                                            <td>{dateFormat(item.date || item.createdAt)}</td>
                                            <td>
                                                <span className={`type-badge ${item.reportType.toLowerCase()}`}>
                                                    {item.reportType}
                                                </span>
                                            </td>
                                            <td>{item.category || item.title || 'Uncategorized'}</td>
                                            <td>{formatCurrency(item.amount)}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td className="empty-state" colSpan="4">No transactions found for this period.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </InnerLayout>
        </ReportStyled>
    );
}

const ReportStyled = styled.div`
    color: #1e293b;

    .report-header {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        align-items: flex-start;
        margin-bottom: 1rem;
    }

    .eyebrow {
        display: inline-flex;
        margin-bottom: 0.3rem;
        color: var(--color-green);
        font-weight: 900;
        font-size: 0.74rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
    }

    h1 {
        font-size: clamp(1.75rem, 4vw, 2.6rem);
        color: var(--primary-color);
        line-height: 1.05;
    }

    .period-pill {
        display: inline-flex;
        align-items: center;
        gap: 0.55rem;
        min-height: 42px;
        padding: 0.7rem 0.9rem;
        border-radius: 14px;
        background: rgba(37, 99, 235, 0.1);
        border: 1px solid rgba(37, 99, 235, 0.18);
        color: var(--primary-color);
        font-weight: 800;
        white-space: nowrap;
    }

    .report-alert {
        margin-bottom: 1rem;
        padding: 0.85rem 1rem;
        border-radius: 14px;
        background: rgba(220, 38, 38, 0.12);
        border: 1px solid rgba(220, 38, 38, 0.2);
        color: #fecaca;
    }

    .summary-grid,
    .chart-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 1rem;
    }

    .summary-card,
    .control-panel,
    .chart-card,
    .table-card {
        border-radius: 20px;
        background: rgba(255, 255, 255, 0.94);
        border: 1px solid rgba(226, 232, 240, 0.9);
        box-shadow: 0 18px 38px rgba(15, 23, 42, 0.12);
    }

    .summary-card {
        display: flex;
        align-items: center;
        gap: 0.9rem;
        padding: 1.1rem;
        min-height: 118px;
    }

    .summary-icon {
        width: 48px;
        height: 48px;
        flex: 0 0 48px;
        display: grid;
        place-items: center;
        border-radius: 16px;
        font-size: 1.05rem;
    }

    .summary-card p {
        margin-bottom: 0.28rem;
        color: #475569;
        font-size: 0.86rem;
        font-weight: 800;
    }

    .summary-card strong {
        display: block;
        color: inherit;
        font-size: clamp(1.55rem, 2.5vw, 2.1rem);
        line-height: 1.1;
    }

    .income-card {
        background: #dcfce7;
        color: #14532d;
    }

    .expense-card {
        background: #ffe4e6;
        color: #991b1b;
    }

    .saving-card {
        background: #dbeafe;
        color: #1e3a8a;
    }

    .income-card .summary-icon { background: rgba(22, 101, 52, 0.12); }
    .expense-card .summary-icon { background: rgba(153, 27, 27, 0.12); }
    .saving-card .summary-icon { background: rgba(30, 64, 175, 0.12); }

    .control-panel {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        margin: 1rem 0;
        padding: 1rem;
    }

    .filters,
    .download-actions {
        display: flex;
        align-items: end;
        gap: 0.8rem;
        flex-wrap: wrap;
    }

    label {
        display: grid;
        gap: 0.35rem;
        color: #475569;
        font-weight: 800;
        font-size: 0.78rem;
    }

    select {
        min-width: 142px;
        min-height: 42px;
        padding: 0.6rem 0.78rem;
        border-radius: 12px;
        border: 1px solid #cbd5e1;
        background: #ffffff;
        color: #0f172a;
        font-weight: 800;
        outline: none;
    }

    button {
        min-height: 42px;
        border: none;
        border-radius: 12px;
        padding: 0.68rem 0.95rem;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        color: #ffffff;
        font-weight: 900;
        cursor: pointer;
        transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
        white-space: nowrap;
    }

    button:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 12px 24px rgba(15, 23, 42, 0.18);
    }

    button:disabled {
        cursor: not-allowed;
        opacity: 0.68;
    }

    .generate-btn {
        background: linear-gradient(135deg, #16a34a, #0f766e);
    }

    .pdf-btn {
        background: linear-gradient(135deg, #ef4444, #b91c1c);
    }

    .word-btn {
        background: linear-gradient(135deg, #2563eb, #1d4ed8);
    }

    .mini-spinner {
        width: 16px;
        height: 16px;
        border-radius: 999px;
        border: 2px solid rgba(255, 255, 255, 0.4);
        border-top-color: #ffffff;
        animation: spin 0.75s linear infinite;
    }

    @keyframes spin {
        to { transform: rotate(360deg); }
    }

    .chart-grid {
        grid-template-columns: minmax(0, 1.25fr) minmax(280px, 0.75fr);
    }

    .chart-card,
    .table-card {
        padding: 1rem;
    }

    .section-title {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        margin-bottom: 0.9rem;
    }

    .section-title h2 {
        color: #0f172a;
        font-size: 1.05rem;
    }

    .section-title span {
        color: #64748b;
        font-weight: 800;
        font-size: 0.82rem;
    }

    .chart-frame {
        height: 320px;
        min-height: 320px;
        border-radius: 16px;
        background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
        border: 1px solid #eef2f7;
        padding: 0.8rem;
    }

    .table-card {
        margin-top: 1rem;
    }

    .table-wrap {
        overflow-x: auto;
        border-radius: 14px;
        border: 1px solid #e2e8f0;
    }

    table {
        width: 100%;
        min-width: 640px;
        border-collapse: collapse;
        background: #ffffff;
    }

    th,
    td {
        padding: 0.85rem 1rem;
        text-align: left;
        border-bottom: 1px solid #e2e8f0;
        color: #334155;
    }

    th {
        background: #f8fafc;
        color: #475569;
        font-size: 0.78rem;
        text-transform: uppercase;
        letter-spacing: 0.04em;
    }

    tbody tr:nth-child(even) td {
        background: #f8fafc;
    }

    tbody tr {
        transition: background 0.18s ease;
    }

    tbody tr:hover td {
        background: #eef6ff;
    }

    .type-badge {
        display: inline-flex;
        align-items: center;
        min-width: 76px;
        justify-content: center;
        padding: 0.32rem 0.55rem;
        border-radius: 999px;
        font-size: 0.76rem;
        font-weight: 900;
    }

    .type-badge.income {
        background: #dcfce7;
        color: #166534;
    }

    .type-badge.expense {
        background: #ffe4e6;
        color: #991b1b;
    }

    .empty-state {
        text-align: center;
        color: #64748b;
        padding: 2rem;
    }

    @media (max-width: 1000px) {
        .summary-grid,
        .chart-grid {
            grid-template-columns: 1fr;
        }

        .control-panel {
            align-items: stretch;
            flex-direction: column;
        }
    }

    @media (max-width: 640px) {
        .report-header,
        .section-title {
            flex-direction: column;
            align-items: flex-start;
        }

        .summary-card,
        .control-panel,
        .chart-card,
        .table-card {
            border-radius: 16px;
        }

        .filters,
        .download-actions,
        .filters label,
        .filters button,
        .download-actions button {
            width: 100%;
        }

        select,
        button {
            width: 100%;
        }

        .chart-frame {
            height: 280px;
            min-height: 280px;
        }
    }
`;

export default MonthlyReport;
