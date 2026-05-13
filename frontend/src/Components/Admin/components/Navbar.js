import React, { useRef, useEffect, useState } from 'react';
import { useDarkMode } from '../utils/DarkModeContext';

// Icons
const icons = {
  menu: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>,
  bell: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>,
  sun: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 2a1 1 0 011 1v2a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l-2.12-2.12a4 4 0 00-5.656 0l-2.12 2.12a1 1 0 001.414 1.414l2.12-2.12a2 2 0 012.828 0l2.12 2.12a1 1 0 001.414-1.414zM2.05 6.464l2.12-2.12a4 4 0 015.656 0l2.12 2.12a1 1 0 10-1.414-1.414l-2.12-2.12a2 2 0 00-2.828 0l-2.12 2.12a1 1 0 001.414 1.414z" clipRule="evenodd" /></svg>,
  moon: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" /></svg>,
  user: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
  logout: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>,
  settings: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>,
  chevron: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>,
  search: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35m1.35-5.65a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>,
};

export const Navbar = ({
  onMenuClick,
  onLogout,
  onSettingsClick,
  authUser,
  notifications = [],
  title = 'Admin Dashboard',
  searchValue = '',
  onSearchChange = () => {},
}) => {
  const { isDarkMode, toggle } = useDarkMode();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const profileRef = useRef(null);
  const notificationsRef = useRef(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setIsProfileOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(e.target)) {
        setIsNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const baseClasses = isDarkMode
    ? 'bg-slate-800 border-slate-700 text-slate-50'
    : 'bg-white border-slate-200 text-slate-900';

  const getInitials = (name) => {
    return name
      ?.split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2) || 'A';
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <nav className={`${baseClasses} border-b sticky top-0 z-30 shadow-sm`}>
      <div className="px-6 py-3 flex items-center justify-between gap-4">
        {/* Left: Menu button */}
        <button
          onClick={onMenuClick}
          className={`md:hidden p-2 rounded-lg transition-colors ${isDarkMode ? 'hover:bg-slate-700' : 'hover:bg-slate-100'}`}
        >
          {icons.menu}
        </button>

        {/* Center: Title and search */}
        <div className="hidden md:flex items-center gap-4 admin-navbar-center">
          <div>
            <p className="admin-kicker">Admin Console</p>
            <h2 className="text-lg font-semibold">{title}</h2>
          </div>
          <label className="admin-global-search" aria-label="Search admin panel">
            {icons.search}
            <input
              type="search"
              value={searchValue}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search users, reports, transactions..."
            />
          </label>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-4 ml-auto">
          {/* Dark mode toggle */}
          <button
            onClick={toggle}
            className={`p-2 rounded-lg border transition-colors ${isDarkMode ? 'hover:bg-slate-700 text-slate-200 border-slate-500' : 'hover:bg-slate-100 text-slate-600 border-slate-200'}`}
            title="Toggle dark mode"
            aria-label="Toggle dark mode"
            aria-pressed={isDarkMode}
          >
            {isDarkMode ? icons.sun : icons.moon}
          </button>

          {/* Notifications */}
          <div ref={notificationsRef} className="relative">
            <button
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className={`relative p-2 rounded-lg transition-colors ${isDarkMode ? 'hover:bg-slate-700' : 'hover:bg-slate-100'}`}
              aria-label="Open notifications"
            >
              {icons.bell}
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center w-5 h-5 bg-red-600 text-white text-xs font-bold rounded-full">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* Notifications dropdown */}
            {isNotificationsOpen && (
              <div className={`absolute right-0 mt-2 w-80 rounded-lg shadow-lg ${isDarkMode ? 'bg-slate-700' : 'bg-white'} border ${isDarkMode ? 'border-slate-600' : 'border-slate-200'}`}>
                <div className={`p-4 border-b ${isDarkMode ? 'border-slate-600' : 'border-slate-200'}`}>
                  <h3 className="font-semibold">Notifications</h3>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.slice(0, 5).map((notification, idx) => (
                      <div
                        key={idx}
                        className={`px-4 py-3 border-b ${isDarkMode ? 'border-slate-600 hover:bg-slate-600' : 'border-slate-100 hover:bg-slate-50'} transition-colors`}
                      >
                        <p className="text-sm font-medium">{notification.title}</p>
                        <p className={`text-xs mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                          {notification.message}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className={`p-4 text-center ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      <p className="text-sm">No notifications</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile dropdown */}
          <div ref={profileRef} className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${isDarkMode ? 'hover:bg-slate-700' : 'hover:bg-slate-100'}`}
              aria-label="Open profile menu"
            >
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 text-white text-sm font-semibold">
                {getInitials(authUser?.name)}
              </div>
              <span className="hidden sm:inline text-sm font-medium truncate max-w-xs">
                {authUser?.name || 'Admin'}
              </span>
            </button>

            {/* Profile dropdown menu */}
            {isProfileOpen && (
              <div className={`absolute right-0 mt-2 w-48 rounded-lg shadow-lg ${isDarkMode ? 'bg-slate-700' : 'bg-white'} border ${isDarkMode ? 'border-slate-600' : 'border-slate-200'} overflow-hidden`}>
                {/* Profile info */}
                <div className={`px-4 py-3 border-b ${isDarkMode ? 'border-slate-600' : 'border-slate-200'}`}>
                  <p className="text-sm font-medium">{authUser?.name}</p>
                  <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {authUser?.email}
                  </p>
                </div>

                {/* Menu items */}
                <button
                  onClick={() => {
                    onSettingsClick();
                    setIsProfileOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-sm flex items-center gap-2 transition-colors ${isDarkMode ? 'hover:bg-slate-600' : 'hover:bg-slate-100'}`}
                >
                  {icons.settings}
                  Settings
                </button>

                {/* Logout */}
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    onLogout();
                  }}
                  className={`w-full text-left px-4 py-2 text-sm flex items-center gap-2 text-red-600 transition-colors ${isDarkMode ? 'hover:bg-slate-600' : 'hover:bg-slate-100'}`}
                >
                  {icons.logout}
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
