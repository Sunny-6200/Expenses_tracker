import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useDarkMode } from '../utils/DarkModeContext';
import {
  LoadingSpinner,
  Card,
  Button,
  Badge,
  Pagination,
  Modal,
  EmptyState,
  Alert,
} from '../components/UI';
import {
  formatDate,
  debounce,
  downloadCSV,
  getInitials,
  getAvatarColor,
  getTotalPages,
  paginate,
} from '../utils/helpers';
import { createAuthorizedClient } from '../../../utils/adminApi';
import { showSuccess, showError, showConfirm } from '../utils/toast';

// Icons
const icons = {
  search: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>,
  edit: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>,
  trash: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>,
  download: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>,
  plus: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>,
  block: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>,
};

const ITEMS_PER_PAGE = 10;

export const UserManagement = ({ auth }) => {
  const { isDarkMode } = useDarkMode();
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const client = useMemo(() => createAuthorizedClient(auth.token), [auth.token]);

  // Load users
  const loadUsers = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const params = {};
      if (searchQuery) params.search = searchQuery;
      if (statusFilter !== 'all') params.status = statusFilter;

      const res = await client.get('/admin/users', { params });
      setUsers(res.data.users || []);
      setCurrentPage(1);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to load users';
      setError(message);
      showError(message);
    } finally {
      setIsLoading(false);
    }
  }, [client, searchQuery, statusFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Debounced search
  const debouncedSearch = useMemo(
    () => debounce((query) => {
      setSearchQuery(query);
    }, 500),
    []
  );

  // Filter and paginate users
  const paginatedUsers = useMemo(() => {
    return paginate(users, ITEMS_PER_PAGE, currentPage);
  }, [users, currentPage]);

  const totalPages = getTotalPages(users.length, ITEMS_PER_PAGE);

  // Handle user edit
  const handleEditClick = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      status: user.status,
    });
    setIsEditModalOpen(true);
  };

  const handleSaveUser = async () => {
    if (!editingUser) return;

    try {
      setIsSubmitting(true);
      const res = await client.put(`/admin/users/${editingUser.id}`, formData);
      showSuccess(res.data.message);
      setIsEditModalOpen(false);
      loadUsers();
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update user';
      showError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle status change
  const handleStatusChange = async (user, newStatus) => {
    showConfirm(
      `Are you sure you want to ${newStatus} this user?`,
      async () => {
        try {
          const res = await client.patch(`/admin/users/${user.id}/status`, {
            status: newStatus,
          });
          showSuccess(res.data.message);
          loadUsers();
        } catch (err) {
          const message = err.response?.data?.message || 'Failed to update status';
          showError(message);
        }
      }
    );
  };

  // Handle delete
  const handleDelete = (user) => {
    showConfirm(
      `Delete user "${user.name}"? This cannot be undone.`,
      async () => {
        try {
          const res = await client.delete(`/admin/users/${user.id}`);
          showSuccess(res.data.message);
          loadUsers();
        } catch (err) {
          const message = err.response?.data?.message || 'Failed to delete user';
          showError(message);
        }
      }
    );
  };

  // Handle export
  const handleExport = () => {
    const exportData = users.map(user => ({
      'Name': user.name,
      'Email': user.email,
      'Role': user.role || 'user',
      'Phone': user.phone || '-',
      'Status': user.status,
      'Joined': formatDate(user.createdAt, 'short'),
      'Last Active': formatDate(user.lastActiveAt, 'short'),
    }));
    downloadCSV(exportData, 'users.csv');
    showSuccess('Users exported successfully');
  };

  if (error && isLoading) {
    return (
      <div className="p-6">
        <EmptyState
          icon="❌"
          title="Failed to load users"
          description={error}
          action={
            <button
              onClick={loadUsers}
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
        <h1 className="text-3xl font-bold">User Management</h1>
        <Button
          onClick={handleExport}
          variant="secondary"
          disabled={users.length === 0}
        >
          {icons.download}
          Export CSV
        </Button>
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search input */}
            <div className="relative">
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400">
                {icons.search}
              </div>
              <input
                type="text"
                placeholder="Search users by name or email..."
                className="input-field pl-10"
                onChange={(e) => debouncedSearch(e.target.value)}
              />
            </div>

            {/* Status filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="blocked">Blocked</option>
            </select>
          </div>

          {/* Results count */}
          <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            Found {users.length} user{users.length !== 1 ? 's' : ''}
          </p>
        </div>
      </Card>

      {/* Users Table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" message="Loading users..." />
        </div>
      ) : users.length === 0 ? (
        <EmptyState
          icon="👥"
          title="No users found"
          description="Try adjusting your search or filter criteria"
        />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={`border-b ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}`}>
                  <th className="text-left py-3 px-4 font-semibold text-sm">User</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Email</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Role</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Phone</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Joined</th>
                  <th className="text-right py-3 px-4 font-semibold text-sm">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.map((user) => (
                  <tr
                    key={user.id}
                    className={`border-b transition-colors ${isDarkMode ? 'border-slate-700 hover:bg-slate-700/50' : 'border-slate-200 hover:bg-slate-50'}`}
                  >
                    {/* User */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold"
                          style={{ backgroundColor: getAvatarColor(user.name) }}
                        >
                          {getInitials(user.name)}
                        </div>
                        <span className="font-medium text-sm">{user.name}</span>
                      </div>
                    </td>

                    {/* Email */}
                    <td className="py-3 px-4">
                      <span className="text-sm">{user.email}</span>
                    </td>

                    {/* Role */}
                    <td className="py-3 px-4">
                      <Badge variant={user.role === 'admin' ? 'info' : 'primary'}>
                        {user.role || 'user'}
                      </Badge>
                    </td>

                    {/* Phone */}
                    <td className="py-3 px-4">
                      <span className="text-sm">{user.phone || '-'}</span>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4">
                      <Badge
                        variant={
                          user.status === 'active'
                            ? 'success'
                            : user.status === 'blocked'
                              ? 'danger'
                              : 'warning'
                        }
                      >
                        {user.status}
                      </Badge>
                    </td>

                    {/* Joined */}
                    <td className="py-3 px-4">
                      <span className="text-sm">{formatDate(user.createdAt, 'short')}</span>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEditClick(user)}
                          className="p-1.5 rounded hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-600 transition-colors"
                          title="Edit"
                        >
                          {icons.edit}
                        </button>

                        <button
                          onClick={() =>
                            handleStatusChange(
                              user,
                              user.status === 'blocked' ? 'active' : 'blocked'
                            )
                          }
                          className={`p-1.5 rounded transition-colors ${user.status === 'blocked' ? 'hover:bg-green-100 dark:hover:bg-green-900/30 text-green-600' : 'hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600'}`}
                          title={user.status === 'blocked' ? 'Unblock' : 'Block'}
                        >
                          {icons.block}
                        </button>

                        <button
                          onClick={() => handleDelete(user)}
                          className="p-1.5 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 transition-colors"
                          title="Delete"
                        >
                          {icons.trash}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className={`flex items-center justify-center pt-6 border-t ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}`}>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </Card>
      )}

      {/* Edit User Modal */}
      <Modal
        isOpen={isEditModalOpen}
        title="Edit User"
        onClose={() => setIsEditModalOpen(false)}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsEditModalOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveUser}
              isLoading={isSubmitting}
            >
              Save Changes
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input
              type="text"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input-field"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              value={formData.email || ''}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="input-field"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium mb-1">Phone</label>
            <input
              type="tel"
              value={formData.phone || ''}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="input-field"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium mb-1">Status</label>
            <select
              value={formData.status || ''}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="input-field"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="blocked">Blocked</option>
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );
};
