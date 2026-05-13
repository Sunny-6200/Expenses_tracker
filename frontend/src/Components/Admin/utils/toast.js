import React from 'react';
import toast from 'react-hot-toast';

/**
 * Show success toast notification
 */
export const showSuccess = (message, options = {}) => {
  toast.success(message, {
    duration: 3000,
    position: 'top-right',
    ...options,
  });
};

/**
 * Show error toast notification
 */
export const showError = (message, options = {}) => {
  toast.error(message, {
    duration: 4000,
    position: 'top-right',
    ...options,
  });
};

/**
 * Show info toast notification
 */
export const showInfo = (message, options = {}) => {
  toast.success(message, {
    icon: 'ℹ️',
    duration: 3000,
    position: 'top-right',
    ...options,
  });
};

/**
 * Show loading toast notification
 */
export const showLoading = (message = 'Loading...', options = {}) => {
  return toast.loading(message, {
    position: 'top-right',
    ...options,
  });
};

/**
 * Show confirmation dialog
 */
export const showConfirm = (message, onConfirm, options = {}) => {
  toast((t) => (
    <div className="flex items-center gap-3">
      <span>{message}</span>
      <div className="flex gap-2">
        <button
          onClick={() => {
            toast.dismiss(t.id);
            onConfirm();
          }}
          className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
        >
          Confirm
        </button>
        <button
          onClick={() => toast.dismiss(t.id)}
          className="px-3 py-1 bg-slate-300 text-slate-900 rounded hover:bg-slate-400 text-sm"
        >
          Cancel
        </button>
      </div>
    </div>
  ), {
    duration: 10000,
    position: 'top-right',
    ...options,
  });
};
