import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useDarkMode } from '../utils/DarkModeContext';
import {
  LoadingSpinner,
  Card,
  Badge,
  EmptyState,
  Alert,
} from '../components/UI';
import {
  formatDate,
  formatCurrency,
  debounce,
  downloadCSV,
  getTotalPages,
  paginate,
} from '../utils/helpers';
import { createAuthorizedClient } from '../../../utils/adminApi';
import { showError } from '../utils/toast';

// Icons
const icons = {
  search: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>,
  download: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>,
  sort: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 016 0v12h6V4a1 1 0 10-6 0v12H3V4z" /></svg>,
};

const ITEMS_PER_PAGE = 15;

export const TransactionManagement = ({ auth }) => {
  const { isDarkMode } = useDarkMode();
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState(null);

  const client = useMemo(() => createAuthorizedClient(auth.token), [auth.token]);

  // Load transactions
  const loadTransactions = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const res = await client.get('/admin/transactions');
      const normalizedTransactions = (res.data?.transactions || []).map((transaction, idx) => ({
        id: transaction.id || `trans-${idx}`,
        type: transaction.type === 'income' ? 'income' : 'expense',
        amount: Number(transaction.amount) || 0,
        category: transaction.category || 'Uncategorized',
        description: transaction.description || transaction.title || 'Transaction',
        userName: transaction.userName || 'System',
        date: transaction.date || transaction.createdAt || new Date(),
      }));

      setTransactions(normalizedTransactions);
      setCurrentPage(1);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to load transactions';
      setError(message);
      showError(message);
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  // Debounced search
  const debouncedSearch = useMemo(
    () => debounce((query) => {
      setSearchQuery(query);
    }, 500),
    []
  );

  // Filter and sort transactions
  const filteredTransactions = useMemo(() => {
    let filtered = transactions.filter((trans) => {
      const matchesSearch = !searchQuery ||
        trans.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        trans.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        trans.userName?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesType = typeFilter === 'all' || trans.type === typeFilter;

      return matchesSearch && matchesType;
    });

    // Sort
    if (sortBy === 'date-desc') {
      filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else if (sortBy === 'date-asc') {
      filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
    } else if (sortBy === 'amount-desc') {
      filtered.sort((a, b) => b.amount - a.amount);
    } else if (sortBy === 'amount-asc') {
      filtered.sort((a, b) => a.amount - b.amount);
    }

    return filtered;
  }, [transactions, searchQuery, typeFilter, sortBy]);

  // Paginate
  const paginatedTransactions = useMemo(() => {
    return paginate(filteredTransactions, ITEMS_PER_PAGE, currentPage);
  }, [filteredTransactions, currentPage]);

  const totalPages = getTotalPages(filteredTransactions.length, ITEMS_PER_PAGE);

  // Handle export
  const handleExport = () => {
    const exportData = filteredTransactions.map(trans => ({
      'Date': formatDate(trans.date, 'short'),
      'Type': trans.type,
      'Category': trans.category,
      'Description': trans.description,
      'Amount': formatCurrency(trans.amount),
      'User': trans.userName,
    }));
    downloadCSV(exportData, 'transactions.csv');
  };

  if (error && isLoading) {
    return (
      <div className="p-6">
        <EmptyState
          icon="❌"
          title="Failed to load transactions"
          description={error}
          action={
            <button
              onClick={loadTransactions}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              Try Again
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Transaction Management</h1>
      </div>

      {error && (
        <Alert
          type="error"
          title="Error"
          message={error}
          onClose={() => setError(null)}
        />
      )}

      {/* Filters Card */}
      <Card>
        <div className="space-y-4">
          {/* Search and filters row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search input */}
            <div className="relative md:col-span-2">
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400">
                {icons.search}
              </div>
              <input
                type="text"
                placeholder="Search by description, category, or user..."
                className="input-field pl-10"
                onChange={(e) => debouncedSearch(e.target.value)}
              />
            </div>

            {/* Type filter */}
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="input-field"
            >
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>

          {/* Sort and stats row */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Sort by:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="input-field text-sm py-1.5"
              >
                <option value="date-desc">Date (Newest)</option>
                <option value="date-asc">Date (Oldest)</option>
                <option value="amount-desc">Amount (High to Low)</option>
                <option value="amount-asc">Amount (Low to High)</option>
              </select>
            </div>

            <button
              onClick={handleExport}
              className="px-4 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 transition-colors flex items-center gap-2 text-sm font-medium"
              disabled={filteredTransactions.length === 0}
            >
              {icons.download}
              Export
            </button>
          </div>

          {/* Results count */}
          <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            Found {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''}
          </p>
        </div>
      </Card>

      {/* Transactions Table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" message="Loading transactions..." />
        </div>
      ) : filteredTransactions.length === 0 ? (
        <EmptyState
          icon="💳"
          title="No transactions found"
          description="Try adjusting your search or filter criteria"
        />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={`border-b ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}`}>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Type</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Category</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Description</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">User</th>
                  <th className="text-right py-3 px-4 font-semibold text-sm">Amount</th>
                </tr>
              </thead>
              <tbody>
                {paginatedTransactions.map((trans) => (
                  <tr
                    key={trans.id}
                    className={`border-b transition-colors ${isDarkMode ? 'border-slate-700 hover:bg-slate-700/50' : 'border-slate-200 hover:bg-slate-50'}`}
                  >
                    {/* Date */}
                    <td className="py-3 px-4">
                      <span className="text-sm">{formatDate(trans.date, 'short')}</span>
                    </td>

                    {/* Type */}
                    <td className="py-3 px-4">
                      <Badge variant={trans.type === 'income' ? 'success' : 'danger'}>
                        {trans.type.charAt(0).toUpperCase() + trans.type.slice(1)}
                      </Badge>
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4">
                      <span className="text-sm">{trans.category}</span>
                    </td>

                    {/* Description */}
                    <td className="py-3 px-4">
                      <span className="text-sm">{trans.description}</span>
                    </td>

                    {/* User */}
                    <td className="py-3 px-4">
                      <span className="text-sm">{trans.userName}</span>
                    </td>

                    {/* Amount */}
                    <td className="py-3 px-4 text-right">
                      <span
                        className={`font-semibold text-sm ${trans.type === 'income' ? 'text-green-600' : 'text-red-600'}`}
                      >
                        {trans.type === 'income' ? '+' : '-'}{formatCurrency(trans.amount)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className={`flex items-center justify-center pt-6 border-t ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}`}>
              {/* Simple pagination */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className={`px-3 py-1 rounded border transition-colors ${isDarkMode ? 'border-slate-600 hover:bg-slate-700 disabled:opacity-50' : 'border-slate-300 hover:bg-slate-100 disabled:opacity-50'}`}
                >
                  ←
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-3 py-1 rounded border transition-colors ${currentPage === page ? 'bg-primary-600 text-white border-primary-600' : isDarkMode ? 'border-slate-600 hover:bg-slate-700' : 'border-slate-300 hover:bg-slate-100'}`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className={`px-3 py-1 rounded border transition-colors ${isDarkMode ? 'border-slate-600 hover:bg-slate-700 disabled:opacity-50' : 'border-slate-300 hover:bg-slate-100 disabled:opacity-50'}`}
                >
                  →
                </button>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
};
