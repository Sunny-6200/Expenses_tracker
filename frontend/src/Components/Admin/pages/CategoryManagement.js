import React, { useEffect, useState, useCallback } from 'react';
import { useDarkMode } from '../utils/DarkModeContext';
import {
  LoadingSpinner,
  Card,
  Button,
  Modal,
  EmptyState,
  Alert,
} from '../components/UI';
import { showSuccess, showError, showConfirm } from '../utils/toast';

// Icons
const icons = {
  plus: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>,
  edit: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>,
  trash: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>,
};

export const CategoryManagement = () => {
  const { isDarkMode } = useDarkMode();
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', color: '#3b82f6' });
  const [error, setError] = useState(null);

  // Mock categories data - replace with actual API call when available
  const loadCategories = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Mock data - replace with actual endpoint
      const mockCategories = [
        { id: '1', name: 'Salary', color: '#10b981', type: 'income', transactionCount: 12 },
        { id: '2', name: 'Freelance', color: '#3b82f6', type: 'income', transactionCount: 8 },
        { id: '3', name: 'Food', color: '#f59e0b', type: 'expense', transactionCount: 45 },
        { id: '4', name: 'Transport', color: '#ef4444', type: 'expense', transactionCount: 23 },
        { id: '5', name: 'Entertainment', color: '#8b5cf6', type: 'expense', transactionCount: 18 },
        { id: '6', name: 'Utilities', color: '#06b6d4', type: 'expense', transactionCount: 7 },
      ];

      setCategories(mockCategories);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to load categories';
      setError(message);
      showError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleOpenModal = (category = null) => {
    if (category) {
      setEditingId(category.id);
      setFormData({ name: category.name, color: category.color });
    } else {
      setEditingId(null);
      setFormData({ name: '', color: '#3b82f6' });
    }
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      showError('Category name is required');
      return;
    }

    try {
      setIsSubmitting(true);

      if (editingId) {
        // Update existing
        setCategories(categories.map(cat =>
          cat.id === editingId ? { ...cat, ...formData } : cat
        ));
        showSuccess('Category updated successfully');
      } else {
        // Add new
        const newCategory = {
          id: Date.now().toString(),
          ...formData,
          type: 'custom',
          transactionCount: 0,
        };
        setCategories([...categories, newCategory]);
        showSuccess('Category created successfully');
      }

      setIsModalOpen(false);
      setEditingId(null);
      setFormData({ name: '', color: '#3b82f6' });
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to save category';
      showError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (id) => {
    showConfirm('Delete this category?', () => {
      setCategories(categories.filter(cat => cat.id !== id));
      showSuccess('Category deleted successfully');
    });
  };

  // Group by type
  const incomeCategories = categories.filter(cat => cat.type === 'income');
  const expenseCategories = categories.filter(cat => cat.type === 'expense');

  if (error && isLoading) {
    return (
      <div className="p-6">
        <EmptyState
          icon="❌"
          title="Failed to load categories"
          description={error}
          action={
            <button
              onClick={loadCategories}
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
        <h1 className="text-3xl font-bold">Category Management</h1>
        <Button onClick={() => handleOpenModal()}>
          {icons.plus}
          New Category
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

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" message="Loading categories..." />
        </div>
      ) : (
        <div className="space-y-8">
          {/* Income Categories */}
          {incomeCategories.length > 0 && (
            <div>
              <h2 className="text-xl font-bold mb-4">Income Categories</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {incomeCategories.map((category) => (
                  <Card key={category.id} className="relative overflow-hidden">
                    <div
                      className="absolute top-0 left-0 w-1 h-full"
                      style={{ backgroundColor: category.color }}
                    />
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-semibold"
                          style={{ backgroundColor: category.color }}
                        >
                          {category.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-semibold">{category.name}</h3>
                          <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                            {category.transactionCount} transactions
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenModal(category)}
                          className="p-1.5 rounded hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-600 transition-colors"
                        >
                          {icons.edit}
                        </button>
                        <button
                          onClick={() => handleDelete(category.id)}
                          className="p-1.5 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 transition-colors"
                        >
                          {icons.trash}
                        </button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Expense Categories */}
          {expenseCategories.length > 0 && (
            <div>
              <h2 className="text-xl font-bold mb-4">Expense Categories</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {expenseCategories.map((category) => (
                  <Card key={category.id} className="relative overflow-hidden">
                    <div
                      className="absolute top-0 left-0 w-1 h-full"
                      style={{ backgroundColor: category.color }}
                    />
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-semibold"
                          style={{ backgroundColor: category.color }}
                        >
                          {category.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-semibold">{category.name}</h3>
                          <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                            {category.transactionCount} transactions
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenModal(category)}
                          className="p-1.5 rounded hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-600 transition-colors"
                        >
                          {icons.edit}
                        </button>
                        <button
                          onClick={() => handleDelete(category.id)}
                          className="p-1.5 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 transition-colors"
                        >
                          {icons.trash}
                        </button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {categories.length === 0 && (
            <EmptyState
              icon="🏷️"
              title="No categories found"
              description="Create your first category to get started"
              action={
                <Button onClick={() => handleOpenModal()}>
                  {icons.plus}
                  Create Category
                </Button>
              }
            />
          )}
        </div>
      )}

      {/* Category Modal */}
      <Modal
        isOpen={isModalOpen}
        title={editingId ? 'Edit Category' : 'New Category'}
        onClose={() => setIsModalOpen(false)}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              isLoading={isSubmitting}
            >
              {editingId ? 'Update' : 'Create'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium mb-2">Category Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input-field"
              placeholder="e.g., Groceries, Salary, etc."
            />
          </div>

          {/* Color */}
          <div>
            <label className="block text-sm font-medium mb-2">Color</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                className="w-16 h-10 rounded cursor-pointer border border-slate-300 dark:border-slate-600"
              />
              <div className="flex gap-2">
                {['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'].map(color => (
                  <button
                    key={color}
                    onClick={() => setFormData({ ...formData, color })}
                    className={`w-8 h-8 rounded-lg transition-transform ${formData.color === color ? 'ring-2 ring-offset-2 ring-primary-500 scale-110' : ''}`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
