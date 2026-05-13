import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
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
import { StatCard, LoadingSpinner, Card, EmptyState } from '../components/UI';
import { formatCurrency, formatDate, formatNumber } from '../utils/helpers';
import { createAuthorizedClient } from '../../../utils/adminApi';
import { showError } from '../utils/toast';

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
  users: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-2a6 6 0 0112 0v2zm0 0h6v-2a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>,
  transactions: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
  income: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>,
  expense: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12a8 8 0 11-16 0 8 8 0 0116 0z" /></svg>,
  arrowUp: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" /></svg>,
  arrowDown: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5l-3 3m0 0l-3-3m3 3V1m0 0a5 5 0 110 10h-5a5 5 0 010-10h5z" /></svg>,
};

export const Dashboard = ({ auth }) => {
  const { isDarkMode } = useDarkMode();
  const [isLoading, setIsLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [error, setError] = useState(null);

  const client = useMemo(() => createAuthorizedClient(auth.token), [auth.token]);

  const loadDashboard = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [overviewRes, analyticsRes] = await Promise.all([
        client.get('/admin/overview'),
        client.get('/admin/analytics'),
      ]);

      setOverview(overviewRes.data);
      setAnalytics(analyticsRes.data);
      setRecentTransactions(overviewRes.data?.recentActivity?.slice(0, 5) || []);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to load dashboard data';
      setError(message);
      showError(message);
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Chart configurations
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

  // Monthly growth chart
  const monthlyGrowth = useMemo(() => {
    const growth = analytics?.growth?.monthly || [];
    return {
      labels: growth.map(item => item.label),
      datasets: [
        {
          label: 'Monthly Income',
          data: growth.map(item => item.value),
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#10b981',
          pointRadius: 4,
          pointHoverRadius: 6,
        },
      ],
    };
  }, [analytics]);

  // Daily usage chart
  const dailyUsage = useMemo(() => {
    const usage = analytics?.engagement?.usageTrend || [];
    return {
      labels: usage.map(item => item.label),
      datasets: [
        {
          label: 'Daily Activity',
          data: usage.map(item => item.value),
          backgroundColor: 'rgba(59, 130, 246, 0.5)',
          borderColor: '#3b82f6',
          borderRadius: 6,
        },
      ],
    };
  }, [analytics]);

  // Transaction mix chart
  const transactionMix = useMemo(() => {
    const mix = analytics?.engagement?.transactionMix || [];
    return {
      labels: mix.map(item => item.label),
      datasets: [
        {
          data: mix.map(item => item.value),
          backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'],
          borderWidth: 0,
          hoverOffset: 8,
        },
      ],
    };
  }, [analytics]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="lg" message="Loading dashboard..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <EmptyState
          icon="❌"
          title="Failed to load dashboard"
          description={error}
          action={
            <button
              onClick={loadDashboard}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              Try Again
            </button>
          }
        />
      </div>
    );
  }

  const metrics = overview?.metrics || {};

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <button
          onClick={loadDashboard}
          className="px-4 py-2 rounded-lg transition-all duration-200 hover:opacity-70"
        >
          🔄 Refresh
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          label="Total Users"
          value={formatNumber(metrics.totalUsers || 0)}
          icon={icons.users}
          color="primary"
        />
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
          label="Total Transactions"
          value={formatNumber(metrics.totalTransactions || 0)}
          icon={icons.transactions}
          color="primary"
        />
        <StatCard
          label="Active Users"
          value={formatNumber(metrics.activeUsers || 0)}
          icon={icons.users}
          color="success"
        />
        <StatCard
          label="Blocked Users"
          value={formatNumber(metrics.blockedUsers || 0)}
          icon={icons.users}
          color="danger"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Growth Chart */}
        <Card>
          <h3 className="text-lg font-semibold mb-4">Monthly Growth</h3>
          {monthlyGrowth.labels.length > 0 ? (
            <div className="relative h-80">
              <Line data={monthlyGrowth} options={chartConfig} />
            </div>
          ) : (
            <EmptyState
              icon="📊"
              title="No data available"
              description="No monthly growth data to display"
            />
          )}
        </Card>

        {/* Daily Activity Chart */}
        <Card>
          <h3 className="text-lg font-semibold mb-4">Daily Activity</h3>
          {dailyUsage.labels.length > 0 ? (
            <div className="relative h-80">
              <Bar data={dailyUsage} options={chartConfig} />
            </div>
          ) : (
            <EmptyState
              icon="📊"
              title="No data available"
              description="No daily activity data to display"
            />
          )}
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Transaction Mix */}
        <Card>
          <h3 className="text-lg font-semibold mb-4">Transaction Mix</h3>
          {transactionMix.labels.length > 0 ? (
            <div className="relative h-80">
              <Doughnut data={transactionMix} options={chartConfig} />
            </div>
          ) : (
            <EmptyState
              icon="📊"
              title="No data available"
              description="No transaction data to display"
            />
          )}
        </Card>

        {/* Recent Transactions */}
        <Card>
          <h3 className="text-lg font-semibold mb-4">Recent Transactions</h3>
          {recentTransactions.length > 0 ? (
            <div className="space-y-3">
              {recentTransactions.map((transaction, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-lg ${isDarkMode ? 'bg-slate-700' : 'bg-slate-50'} flex items-center justify-between`}
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium">{transaction.title}</p>
                    <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      {transaction.category || 'Uncategorized'} • {formatDate(transaction.createdAt, 'short')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">
                      {formatCurrency(transaction.amount)}
                    </p>
                    <div className="flex items-center gap-1 justify-end text-xs">
                      {transaction.type === 'income' ? (
                        <span className="flex items-center gap-1 text-green-600">
                          {icons.arrowUp} Income
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-red-600">
                          {icons.arrowDown} Expense
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon="📝"
              title="No transactions"
              description="No recent transactions to display"
            />
          )}
        </Card>
      </div>
    </div>
  );
};
