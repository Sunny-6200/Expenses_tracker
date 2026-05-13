/**
 * Utility function to format currency values
 */
export const formatCurrency = (value = 0, currency = 'INR') => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);
};

/**
 * Format date to readable format
 */
export const formatDate = (date, format = 'short') => {
  if (!date) return '-';
  const d = new Date(date);
  if (format === 'short') return d.toLocaleDateString('en-IN');
  if (format === 'long') return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
  if (format === 'time') return d.toLocaleTimeString('en-IN');
  return d.toLocaleString('en-IN');
};

/**
 * Format number with commas
 */
export const formatNumber = (num) => {
  return new Intl.NumberFormat('en-IN').format(num);
};

/**
 * Truncate text to specified length
 */
export const truncateText = (text, length = 30) => {
  if (!text || text.length <= length) return text;
  return text.substring(0, length) + '...';
};

/**
 * Get status badge color
 */
export const getStatusColor = (status) => {
  const colors = {
    active: 'badge-success',
    inactive: 'badge-warning',
    blocked: 'badge-danger',
    pending: 'badge-info',
  };
  return colors[status] || 'badge-info';
};

/**
 * Download CSV file
 */
export const downloadCSV = (data, filename = 'export.csv') => {
  const headers = Object.keys(data[0] || {});
  const rows = [
    headers,
    ...data.map(row => headers.map(header => {
      const value = row[header];
      return `"${String(value).replaceAll('"', '""')}"`;
    })),
  ];
  const csv = rows.map(row => row.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  link.click();
  URL.revokeObjectURL(url);
};

/**
 * Check if user is active in last N days
 */
export const isActiveUser = (lastActiveAt, days = 7) => {
  if (!lastActiveAt) return false;
  const pivot = Date.now() - days * 24 * 60 * 60 * 1000;
  return new Date(lastActiveAt).getTime() >= pivot;
};

/**
 * Debounce function
 */
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * Paginate array
 */
export const paginate = (array, pageSize, pageNumber) => {
  const startIndex = (pageNumber - 1) * pageSize;
  return array.slice(startIndex, startIndex + pageSize);
};

/**
 * Calculate total pages
 */
export const getTotalPages = (totalItems, pageSize) => {
  return Math.ceil(totalItems / pageSize);
};

/**
 * Get initials from name
 */
export const getInitials = (name = '') => {
  return name
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
};

/**
 * Get random color for avatar
 */
export const getAvatarColor = (name = '') => {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A',
    '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2',
  ];
  return colors[name.length % colors.length];
};
