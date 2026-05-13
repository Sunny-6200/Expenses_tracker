import React from 'react';
import { useDarkMode } from '../utils/DarkModeContext';

/**
 * Loading spinner component
 */
export const LoadingSpinner = ({ size = 'md', message = null }) => {
  const { isDarkMode } = useDarkMode();
  const sizes = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className={`${sizes[size]} border-slate-300 ${isDarkMode ? 'border-t-primary-400' : 'border-t-primary-600'} rounded-full animate-spin`} />
      {message && (
        <p className={`text-sm font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
          {message}
        </p>
      )}
    </div>
  );
};

/**
 * Loading page overlay
 */
export const LoadingPage = ({ message = 'Loading...' }) => {
  const { isDarkMode } = useDarkMode();

  return (
    <div className={`flex items-center justify-center min-h-screen ${isDarkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
      <LoadingSpinner size="lg" message={message} />
    </div>
  );
};

/**
 * Empty state component
 */
export const EmptyState = ({ icon, title, description, action = null }) => {
  const { isDarkMode } = useDarkMode();

  return (
    <div className="flex flex-col items-center justify-center py-12 px-6">
      <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${isDarkMode ? 'bg-slate-700' : 'bg-slate-100'}`}>
        {icon}
      </div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className={`text-sm text-center max-w-md mb-6 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
        {description}
      </p>
      {action && action}
    </div>
  );
};

/**
 * Error alert component
 */
export const Alert = ({ type = 'error', title = null, message, onClose = null }) => {
  const { isDarkMode } = useDarkMode();

  const typeConfig = {
    error: {
      bg: isDarkMode ? 'bg-red-900/20' : 'bg-red-50',
      border: 'border-red-200 dark:border-red-900',
      icon: '❌',
      textColor: 'text-red-800 dark:text-red-200',
    },
    success: {
      bg: isDarkMode ? 'bg-green-900/20' : 'bg-green-50',
      border: 'border-green-200 dark:border-green-900',
      icon: '✅',
      textColor: 'text-green-800 dark:text-green-200',
    },
    warning: {
      bg: isDarkMode ? 'bg-yellow-900/20' : 'bg-yellow-50',
      border: 'border-yellow-200 dark:border-yellow-900',
      icon: '⚠️',
      textColor: 'text-yellow-800 dark:text-yellow-200',
    },
    info: {
      bg: isDarkMode ? 'bg-blue-900/20' : 'bg-blue-50',
      border: 'border-blue-200 dark:border-blue-900',
      icon: 'ℹ️',
      textColor: 'text-blue-800 dark:text-blue-200',
    },
  };

  const config = typeConfig[type] || typeConfig.info;

  return (
    <div className={`p-4 rounded-lg border ${config.bg} ${config.border} ${config.textColor} flex items-start gap-3`}>
      <span className="text-lg flex-shrink-0">{config.icon}</span>
      <div className="flex-1">
        {title && <h4 className="font-semibold text-sm mb-1">{title}</h4>}
        <p className="text-sm">{message}</p>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="flex-shrink-0 hover:opacity-70 transition-opacity"
        >
          ✕
        </button>
      )}
    </div>
  );
};

/**
 * Card component
 */
export const Card = ({ children, className = '', ...props }) => {
  const { isDarkMode } = useDarkMode();

  return (
    <div
      className={`rounded-lg shadow-card admin-card ${isDarkMode ? 'bg-slate-800' : 'bg-white'} p-6 hover:shadow-card-lg transition-shadow duration-200 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

/**
 * Stat card component
 */
export const StatCard = ({
  label,
  value,
  icon,
  change = null,
  color = 'primary',
  isLoading = false,
}) => {
  const { isDarkMode } = useDarkMode();

  const colorConfig = {
    primary: { bg: 'from-primary-600 to-primary-400', light: 'bg-primary-100 dark:bg-primary-900/30' },
    success: { bg: 'from-green-600 to-green-400', light: 'bg-green-100 dark:bg-green-900/30' },
    warning: { bg: 'from-yellow-600 to-yellow-400', light: 'bg-yellow-100 dark:bg-yellow-900/30' },
    danger: { bg: 'from-red-600 to-red-400', light: 'bg-red-100 dark:bg-red-900/30' },
  };

  const config = colorConfig[color] || colorConfig.primary;

  return (
    <Card>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className={`text-sm font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            {label}
          </p>
          <p className="text-3xl font-bold mt-2">
            {isLoading ? <span className="text-lg">-</span> : value}
          </p>
          {change && (
            <p className={`text-xs mt-2 font-medium ${change.positive ? 'text-green-600' : 'text-red-600'}`}>
              {change.positive ? '↑' : '↓'} {change.value}% vs last period
            </p>
          )}
        </div>
        {icon && (
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-white stat-icon ${config.light}`}>
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
};

/**
 * Button component
 */
export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  className = '',
  ...props
}) => {
  const { isDarkMode } = useDarkMode();

  const variants = {
    primary: 'bg-primary-600 text-white hover:bg-primary-700',
    secondary: `${isDarkMode ? 'bg-slate-700 hover:bg-slate-600' : 'bg-slate-200 hover:bg-slate-300'} text-${isDarkMode ? 'slate-50' : 'slate-900'}`,
    danger: 'bg-red-600 text-white hover:bg-red-700',
    success: 'bg-green-600 text-white hover:bg-green-700',
    warning: 'bg-yellow-600 text-white hover:bg-yellow-700',
    info: 'bg-blue-600 text-white hover:bg-blue-700',
    ghost: `${isDarkMode ? 'hover:bg-slate-700' : 'hover:bg-slate-100'} text-${isDarkMode ? 'slate-50' : 'slate-900'}`,
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <button
      disabled={disabled || isLoading}
      className={`${variants[variant]} ${sizes[size]} rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 admin-btn admin-btn-${variant} ${className}`}
      {...props}
    >
      {isLoading && <LoadingSpinner size="sm" />}
      {children}
    </button>
  );
};

/**
 * Badge component
 */
export const Badge = ({ children, variant = 'primary', className = '' }) => {
  const variants = {
    primary: 'bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-200',
    success: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200',
    warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200',
    danger: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200',
    info: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200',
  };

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold admin-badge admin-badge-${variant} ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

export const Skeleton = ({ className = '' }) => (
  <div className={`admin-skeleton ${className}`} aria-hidden="true" />
);

/**
 * Pagination component
 */
export const Pagination = ({
  currentPage = 1,
  totalPages = 1,
  onPageChange = () => {},
  disabled = false,
}) => {
  const { isDarkMode } = useDarkMode();

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const maxVisible = 5;
  const startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
  const endPage = Math.min(totalPages, startPage + maxVisible - 1);
  const visiblePages = pages.slice(startPage - 1, endPage);

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1 || disabled}
        className={`px-3 py-1 rounded border transition-colors ${isDarkMode ? 'border-slate-600 hover:bg-slate-700 disabled:opacity-50' : 'border-slate-300 hover:bg-slate-100 disabled:opacity-50'}`}
      >
        ←
      </button>

      {startPage > 1 && (
        <>
          <button
            onClick={() => onPageChange(1)}
            className={`px-3 py-1 rounded border transition-colors ${isDarkMode ? 'border-slate-600 hover:bg-slate-700' : 'border-slate-300 hover:bg-slate-100'}`}
          >
            1
          </button>
          {startPage > 2 && <span>...</span>}
        </>
      )}

      {visiblePages.map((page) => (
        <button
          key={page}
          onClick={() => onPageChange(page)}
          className={`px-3 py-1 rounded border transition-colors ${currentPage === page ? 'bg-primary-600 text-white border-primary-600' : isDarkMode ? 'border-slate-600 hover:bg-slate-700' : 'border-slate-300 hover:bg-slate-100'}`}
        >
          {page}
        </button>
      ))}

      {endPage < totalPages && (
        <>
          {endPage < totalPages - 1 && <span>...</span>}
          <button
            onClick={() => onPageChange(totalPages)}
            className={`px-3 py-1 rounded border transition-colors ${isDarkMode ? 'border-slate-600 hover:bg-slate-700' : 'border-slate-300 hover:bg-slate-100'}`}
          >
            {totalPages}
          </button>
        </>
      )}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages || disabled}
        className={`px-3 py-1 rounded border transition-colors ${isDarkMode ? 'border-slate-600 hover:bg-slate-700 disabled:opacity-50' : 'border-slate-300 hover:bg-slate-100 disabled:opacity-50'}`}
      >
        →
      </button>
    </div>
  );
};

/**
 * Modal component
 */
export const Modal = ({
  isOpen,
  title,
  children,
  onClose,
  footer = null,
  size = 'md',
}) => {
  const { isDarkMode } = useDarkMode();

  if (!isOpen) return null;

  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className={`${sizes[size]} w-full mx-4 rounded-lg shadow-xl ${isDarkMode ? 'bg-slate-800' : 'bg-white'} overflow-hidden`}>
        {/* Header */}
        <div className={`px-6 py-4 border-b ${isDarkMode ? 'border-slate-700' : 'border-slate-200'} flex items-center justify-between`}>
          <h2 className="text-lg font-semibold">{title}</h2>
          <button
            onClick={onClose}
            className={`text-2xl leading-none ${isDarkMode ? 'hover:bg-slate-700' : 'hover:bg-slate-100'} p-1 rounded transition-colors`}
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-4 max-h-96 overflow-y-auto">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className={`px-6 py-4 border-t ${isDarkMode ? 'border-slate-700' : 'border-slate-200'} flex items-center justify-end gap-3`}>
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
