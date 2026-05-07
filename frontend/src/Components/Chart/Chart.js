import React, { useMemo } from 'react'
import {Chart as ChartJs, 
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js'

import {Line} from 'react-chartjs-2'
import styled from 'styled-components'
import { useGlobalContext } from '../../context/globalContext'

ChartJs.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
)

function Chart({ incomes: incomeProp, expenses: expenseProp }) {
    const {incomes, expenses} = useGlobalContext()

    const chartIncomes = incomeProp || incomes
    const chartExpenses = expenseProp || expenses

    const chartData = useMemo(() => {
        const monthFormatter = new Intl.DateTimeFormat('en-IN', {
            month: 'short',
            year: '2-digit',
        })

        const buckets = new Map()

        const addToBucket = (item, type) => {
            const date = new Date(item.date || item.createdAt)
            if (Number.isNaN(date.getTime())) return

            const key = `${date.getFullYear()}-${String(date.getMonth()).padStart(2, '0')}`
            const current = buckets.get(key) || {
                date,
                income: 0,
                expense: 0,
            }

            current[type] += Number(item.amount) || 0
            buckets.set(key, current)
        }

        chartIncomes.forEach((item) => addToBucket(item, 'income'))
        chartExpenses.forEach((item) => addToBucket(item, 'expense'))

        const rows = [...buckets.values()].sort((a, b) => a.date - b.date).slice(-6)

        return {
            labels: rows.map((row) => monthFormatter.format(row.date)),
            income: rows.map((row) => row.income),
            expense: rows.map((row) => row.expense),
        }
    }, [chartIncomes, chartExpenses])

    const data = {
        labels: chartData.labels.length ? chartData.labels : ['No data'],
        datasets: [
            {
                label: 'Income',
                data: chartData.income.length ? chartData.income : [0],
                borderColor: '#22c55e',
                backgroundColor: 'rgba(34, 197, 94, 0.16)',
                pointBackgroundColor: '#22c55e',
                pointBorderColor: '#ffffff',
                fill: true,
                tension: .35
            },
            {
                label: 'Expenses',
                data: chartData.expense.length ? chartData.expense : [0],
                borderColor: '#f97316',
                backgroundColor: 'rgba(249, 115, 22, 0.14)',
                pointBackgroundColor: '#f97316',
                pointBorderColor: '#ffffff',
                fill: true,
                tension: .35
            }
        ]
    }

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
            intersect: false,
            mode: 'index',
        },
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    color: 'rgba(226, 232, 240, 0.78)',
                    boxWidth: 10,
                    usePointStyle: true,
                },
            },
            tooltip: {
                callbacks: {
                    label: (context) => `${context.dataset.label}: Rs ${context.parsed.y}`,
                },
            },
        },
        scales: {
            x: {
                grid: {
                    display: false,
                },
                ticks: {
                    color: 'rgba(148, 163, 184, 0.9)',
                },
            },
            y: {
                beginAtZero: true,
                grid: {
                    color: 'rgba(148, 163, 184, 0.12)',
                },
                ticks: {
                    color: 'rgba(148, 163, 184, 0.9)',
                    callback: (value) => `Rs ${value}`,
                },
            },
        },
    }


    return (
        <ChartStyled >
            <Line data={data} options={options} />
        </ChartStyled>
    )
}

const ChartStyled = styled.div`
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid var(--color-border);
    box-shadow: 0px 8px 24px rgba(0, 0, 0, 0.18);
    padding: 1rem;
    border-radius: 18px;
    height: 100%;
    min-height: 280px;
`;

export default Chart
