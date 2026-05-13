import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Line, Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { useDarkMode } from '../utils/DarkModeContext';
import {
  LoadingSpinner,
  Card,
  Button,
  EmptyState,
  StatCard,
} from '../components/UI';
import { formatCurrency, formatNumber, downloadCSV } from '../utils/helpers';
import { createAuthorizedClient } from '../../../utils/adminApi';
import { showSuccess, showError } from '../utils/toast';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
);

// Icons
const icons = {
  download: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>,
  income: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>,
  expense: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12a8 8 0 11-16 0 8 8 0 0116 0z" /></svg>,
  users: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-2a6 6 0 0112 0v2zm0 0h6v-2a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>,
};

export const Reports = ({ auth }) => {
  const { isDarkMode } = useDarkMode();
  const [isLoading, setIsLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState(null);

  const client = useMemo(() => createAuthorizedClient(auth.token), [auth.token]);

  const loadReports = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [overviewRes] = await Promise.all([
        client.get('/admin/overview'),
        client.get('/admin/analytics'),
      ]);

      setOverview(overviewRes.data);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to load reports';
      setError(message);
      showError(message);
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  // Chart config
  const chartConfig = useMemo(() => {
    const textColor = isDarkMode ? '#a1a5b4' : '#4b5563';
    const gridColor = isDarkMode ? '#2d3748' : '#e5e7eb';

    return {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          labels: { color: textColor, font: { size: 12, family: "'Inter', sans-serif" } },
        },
        tooltip: {
          backgroundColor: isDarkMode ? '#1f2937' : '#ffffff',
          titleColor: isDarkMode ? '#f3f4f6' : '#111827',
          bodyColor: textColor,
          borderColor: isDarkMode ? '#4b5563' : '#d1d5db',
          borderWidth: 1,
        },
      },
      scales: {
        x: {
          grid: { color: gridColor },
          ticks: { color: textColor, font: { size: 11 } },
        },
        y: {
          grid: { color: gridColor },
          ticks: { color: textColor, font: { size: 11 } },
        },
      },
    };
  }, [isDarkMode]);

  // Income vs Expense chart
  const incomeVsExpenseData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return {
      labels: months,
      datasets: [
        {
          label: 'Income',
          data: [15000, 18000, 16000, 19000, 21000, 20000],
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          tension: 0.4,
          pointBackgroundColor: '#10b981',
        },
        {
          label: 'Expense',
          data: [8000, 9000, 7500, 10000, 9500, 9000],
          borderColor: '#ef4444',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          tension: 0.4,
          pointBackgroundColor: '#ef4444',
        },
      ],
    };
  }, []);

  // Category breakdown
  const categoryBreakdownData = useMemo(() => {
    return {
      labels: ['Salary', 'Freelance', 'Food', 'Transport', 'Entertainment', 'Other'],
      datasets: [
        {
          data: [40, 15, 20, 12, 8, 5],
          backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'],
          borderWidth: 0,
          hoverOffset: 8,
        },
      ],
    };
  }, []);

  // Monthly comparison
  const monthlyComparisonData = useMemo(() => {
    return {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      datasets: [
        {
          label: 'Income',
          data: [15000, 18000, 16000, 19000, 21000, 20000],
          backgroundColor: 'rgba(16, 185, 129, 0.7)',
          borderRadius: 6,
        },
        {
          label: 'Expense',
          data: [8000, 9000, 7500, 10000, 9500, 9000],
          backgroundColor: 'rgba(239, 68, 68, 0.7)',
          borderRadius: 6,
        },
      ],
    };
  }, []);

  const metrics = overview?.metrics || {};

  if (error && isLoading) {
    return (
      <div className="p-6">
        <EmptyState
          icon="❌"
          title="Failed to load reports"
          description={error}
          action={
            <button
              onClick={loadReports}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              Try Again
            </button>
          }
        />
      </div>
    );
  }

  const handleExportReport = () => {
    const reportData = [
      {
        'Report Type': 'Monthly Summary',
        'Period': 'June 2024',
        'Total Income': formatCurrency(metrics.totalIncome || 0),
        'Total Expenses': formatCurrency(metrics.totalExpenses || 0),
        'Net': formatCurrency((metrics.totalIncome || 0) - (metrics.totalExpenses || 0)),
        'Total Users': metrics.totalUsers,
        'Active Users': metrics.activeUsers,
        'Blocked Users': metrics.blockedUsers,
      },
    ];
    downloadCSV(reportData, 'financial-report.csv');
    showSuccess('Report exported successfully');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Reports & Analytics</h1>
        <div className="flex gap-2">
          <Button onClick={handleExportReport} variant="secondary">
            {icons.download}
            Export Report
          </Button>
          <Button onClick={loadReports}>🔄 Refresh</Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" message="Loading reports..." />
        </div>
      ) : (
        <>
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              label="Total Income"
              value={formatCurrency(metrics.totalIncome || 0)}
              icon={icons.income}
              color="success"
            />
            <StatCard
              label="Total Expenses"
              value={formatCurrency(metrics.totalExpenses || 0)}
              icon={icons.expense}
              color="danger"
            />
            <StatCard
              label="Net Profit"
              value={formatCurrency((metrics.totalIncome || 0) - (metrics.totalExpenses || 0))}
              icon={icons.income}
              color="primary"
            />
            <StatCard
              label="Active Users"
              value={formatNumber(metrics.activeUsers || 0)}
              icon={icons.users}
              color="success"
            />
          </div>

          {/* Charts Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Income vs Expense */}
            <Card>
              <h3 className="text-lg font-semibold mb-4">Income vs Expense Trend</h3>
              <div className="relative h-80">
                <Line data={incomeVsExpenseData} options={chartConfig} />
              </div>
            </Card>

            {/* Monthly Comparison */}
            <Card>
              <h3 className="text-lg font-semibold mb-4">Monthly Comparison</h3>
              <div className="relative h-80">
                <Bar data={monthlyComparisonData} options={chartConfig} />
              </div>
            </Card>
          </div>

          {/* Charts Row 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Category Breakdown */}
            <Card>
              <h3 className="text-lg font-semibold mb-4">Transaction Distribution</h3>
              <div className="relative h-80">
                <Pie data={categoryBreakdownData} options={chartConfig} />
              </div>
            </Card>

            {/* Summary Stats */}
            <Card>
              <h3 className="text-lg font-semibold mb-4">Summary</h3>
              <div className="space-y-4">
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-700">
                  <div className="flex items-center justify-between">
                    <span className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                      Total Transactions
                    </span>
                    <span className="font-semibold">
                      {formatNumber(metrics.totalTransactions || 0)}
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-700">
                  <div className="flex items-center justify-between">
                    <span className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                      Avg. Transaction
                    </span>
                    <span className="font-semibold">
                      {formatCurrency(
                        metrics.totalTransactions > 0
                          ? (metrics.totalIncome + metrics.totalExpenses) / metrics.totalTransactions
                          : 0
                      )}
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-green-50 dark:bg-green-900/20">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-green-800 dark:text-green-200">
                      Savings Rate
                    </span>
                    <span className="font-semibold text-green-800 dark:text-green-200">
                      {metrics.totalIncome > 0
                        ? Math.round(
                          ((metrics.totalIncome - metrics.totalExpenses) / metrics.totalIncome) * 100
                        )
                        : 0}
                      %
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-700">
                  <div className="flex items-center justify-between">
                    <span className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                      Expense Ratio
                    </span>
                    <span className="font-semibold">
                      {metrics.totalIncome > 0
                        ? Math.round((metrics.totalExpenses / metrics.totalIncome) * 100)
                        : 0}
                      %
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-700">
                  <div className="flex items-center justify-between">
                    <span className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                      Registered Users
                    </span>
                    <span className="font-semibold">
                      {formatNumber(metrics.totalUsers || 0)}
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Export section */}
          <Card>
            <h3 className="text-lg font-semibold mb-4">Export Data</h3>
            <p className={`text-sm mb-4 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
              Export comprehensive financial and user reports in CSV format for further analysis.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button onClick={handleExportReport}>
                {icons.download}
                Financial Report
              </Button>
              <Button variant="secondary">
                {icons.download}
                User Report
              </Button>
              <Button variant="secondary">
                {icons.download}
                Transaction Report
              </Button>
            </div>
          </Card>
        </>
      )}
    </div>
  );
};
