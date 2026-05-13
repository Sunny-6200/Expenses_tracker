import React from 'react';
import { useDarkMode } from '../utils/DarkModeContext';

// Icons
const icons = {
  dashboard: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-3m0 0l7-4 7 4M5 9v10a1 1 0 001 1h2a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1h2a1 1 0 001-1V9m-9 0l7-4m0 0V5" /></svg>,
  users: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-2a6 6 0 0112 0v2zm0 0h6v-2a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>,
  transactions: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
  category: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>,
  reports: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>,
  menu: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>,
  close: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>,
  collapse: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>,
};

export const Sidebar = ({ activeTab, onTabChange, isMobile, isOpen, onClose, isCollapsed = false, onToggleCollapse }) => {
  const { isDarkMode } = useDarkMode();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: icons.dashboard },
    { id: 'users', label: 'User Management', icon: icons.users },
    { id: 'transactions', label: 'Transactions', icon: icons.transactions },
    { id: 'categories', label: 'Categories', icon: icons.category },
    { id: 'reports', label: 'Reports', icon: icons.reports },
  ];

  const handleTabChange = (tabId) => {
    onTabChange(tabId);
    if (isMobile) onClose();
  };

  const baseClasses = isDarkMode
    ? 'bg-slate-800 border-slate-700 text-slate-50'
    : 'bg-white border-slate-200 text-slate-900';

  const menuItemClasses = (id) => {
    const isActive = activeTab === id;
    const base = `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 cursor-pointer ${isDarkMode ? 'hover:bg-slate-700' : 'hover:bg-slate-100'}`;
    return isActive
      ? base + (isDarkMode ? ' bg-primary-600 text-white' : ' bg-primary-100 text-primary-700')
      : base;
  };

  return (
    <>
      {/* Mobile overlay */}
      {isMobile && isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`${
          isMobile
            ? `fixed left-0 top-0 h-screen w-64 z-50 transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`
            : `h-screen ${isCollapsed ? 'admin-sidebar-collapsed' : 'w-64'}`
        } ${baseClasses} border-r flex flex-col admin-sidebar ${isMobile ? 'admin-mobile-sidebar' : ''}`}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between">
            <div className="admin-brand">
              <span className="admin-brand-mark">PB</span>
              <h1 className="text-xl font-bold bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent nav-label">
                Pocket Buddy
              </h1>
            </div>
            {isMobile && (
              <button
                onClick={onClose}
                className="md:hidden p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                aria-label="Close sidebar"
              >
                {icons.close}
              </button>
            )}
            {!isMobile && (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="admin-collapse-btn"
                aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {icons.collapse}
              </button>
            )}
          </div>
        </div>

        {/* Menu items */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleTabChange(item.id)}
              className={menuItemClasses(item.id)}
              title={isCollapsed ? item.label : undefined}
              aria-current={activeTab === item.id ? 'page' : undefined}
            >
              <span>{item.icon}</span>
              <span className="font-medium nav-label">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Footer info */}
        <div className={`p-4 border-t ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}`}>
          <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            <span className="nav-label">Admin Panel v1.0</span>
            <span className="nav-mini-label">v1</span>
          </p>
        </div>
      </aside>
    </>
  );
};
