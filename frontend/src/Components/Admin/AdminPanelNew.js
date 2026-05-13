import React, { useState, useEffect, useCallback, useMemo } from 'react';
import styled from 'styled-components';
import { Toaster } from 'react-hot-toast';
import { useDarkMode } from './utils/DarkModeContext';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { Dashboard } from './pages/Dashboard';
import { UserManagement } from './pages/UserManagement';
import { TransactionManagement } from './pages/TransactionManagement';
import { CategoryManagement } from './pages/CategoryManagement';
import { Reports } from './pages/Reports';
import Footer from './Footer';
import { createAuthorizedClient } from '../../utils/adminApi';
import { showSuccess, showError } from './utils/toast';

/**
 * Main Admin Panel Component
 * Manages the admin dashboard with multiple pages and layouts
 */
export const AdminPanel = ({ auth, onLogout, onAuthUpdate }) => {
  const { isDarkMode } = useDarkMode();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState('profile');
  const [profileForm, setProfileForm] = useState({
    name: auth.user?.name || '',
    email: auth.user?.email || '',
    phone: auth.user?.phone || '',
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    password: '',
    confirmPassword: '',
  });
  const [isSubmittingSettings, setIsSubmittingSettings] = useState(false);

  const client = useMemo(() => createAuthorizedClient(auth.token), [auth.token]);
  const pageTitles = useMemo(() => ({
    dashboard: 'Dashboard',
    users: 'User Management',
    transactions: 'Transactions',
    categories: 'Categories',
    reports: 'Reports & Analytics',
  }), []);
  const footerNavigation = useMemo(() => ({
    1: 'dashboard',
    2: 'users',
    3: 'transactions',
    4: 'categories',
    5: 'reports',
  }), []);

  // Load notifications
  const loadNotifications = useCallback(async () => {
    try {
      const res = await client.get('/admin/notifications');
      setNotifications(res.data.notifications || []);
    } catch (err) {
      // Silently fail for notifications
    }
  }, [client]);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [loadNotifications]);

  // Update profile form when auth user changes
  useEffect(() => {
    setProfileForm({
      name: auth.user?.name || '',
      email: auth.user?.email || '',
      phone: auth.user?.phone || '',
    });
  }, [auth.user, isSettingsModalOpen]);

  // Handle profile update
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim()) {
      showError('Name is required');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(profileForm.email)) {
      showError('Enter a valid email address');
      return;
    }
    try {
      setIsSubmittingSettings(true);
      const res = await client.put('/auth/profile', profileForm);
      onAuthUpdate({ ...auth, user: res.data.user });
      showSuccess(res.data.message);
      setIsSettingsModalOpen(false);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update profile';
      showError(message);
    } finally {
      setIsSubmittingSettings(false);
    }
  };

  // Handle password change
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword || !passwordForm.password) {
      showError('Current and new password are required');
      return;
    }
    if (passwordForm.password.length < 6) {
      showError('New password must be at least 6 characters');
      return;
    }
    if (passwordForm.password !== passwordForm.confirmPassword) {
      showError('New passwords do not match');
      return;
    }
    try {
      setIsSubmittingSettings(true);
      const res = await client.put('/auth/change-password', {
        currentPassword: passwordForm.currentPassword,
        password: passwordForm.password,
      });
      showSuccess(res.data.message);
      setPasswordForm({ currentPassword: '', password: '', confirmPassword: '' });
      setIsSettingsModalOpen(false);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to change password';
      showError(message);
    } finally {
      setIsSubmittingSettings(false);
    }
  };

  // Render active page
  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard auth={auth} />;
      case 'users':
        return <UserManagement auth={auth} />;
      case 'transactions':
        return <TransactionManagement auth={auth} />;
      case 'categories':
        return <CategoryManagement auth={auth} />;
      case 'reports':
        return <Reports auth={auth} />;
      default:
        return <Dashboard auth={auth} />;
    }
  };

  const handleFooterNavigate = (pageId) => {
    setActiveTab(footerNavigation[pageId] || 'dashboard');
  };

  return (
    <AdminShell className={`admin-dashboard-root ${isDarkMode ? 'is-dark' : 'is-light'}`}>
      {/* Toast notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          className: 'admin-toast',
          style: {
            background: 'var(--admin-surface-strong)',
            color: 'var(--admin-text)',
            border: '1px solid var(--admin-border)',
            boxShadow: 'var(--admin-shadow)',
          },
        }}
      />

      {/* Sidebar */}
      <div className={`hidden md:block admin-sidebar-frame ${isSidebarCollapsed ? 'collapsed' : ''}`}>
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          isMobile={false}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed((current) => !current)}
        />
      </div>

      {/* Mobile sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isMobile={true}
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col admin-main-area">
        {/* Navbar */}
        <Navbar
          onMenuClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          onLogout={onLogout}
          onSettingsClick={() => setIsSettingsModalOpen(true)}
          authUser={auth.user}
          notifications={notifications}
          title={pageTitles[activeTab] || 'Admin Dashboard'}
          searchValue={globalSearch}
          onSearchChange={setGlobalSearch}
        />

        {/* Page content */}
        <main className={`flex-1 overflow-auto admin-main ${isDarkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
          <div className="p-6 md:p-8 admin-content">
            {renderPage()}
            <Footer
              adminName={auth.user?.name}
              onNavigate={handleFooterNavigate}
            />
          </div>
        </main>
      </div>

      {/* Settings Modal */}
      {isSettingsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 admin-modal-backdrop">
          <div className={`${isDarkMode ? 'bg-slate-800' : 'bg-white'} rounded-lg shadow-xl w-full max-w-md mx-4 overflow-hidden admin-settings-panel`}>
            {/* Header */}
            <div className={`px-6 py-4 border-b ${isDarkMode ? 'border-slate-700' : 'border-slate-200'} flex items-center justify-between`}>
              <h2 className="text-lg font-semibold">Settings</h2>
              <button
                onClick={() => setIsSettingsModalOpen(false)}
                className={`text-2xl leading-none ${isDarkMode ? 'hover:bg-slate-700' : 'hover:bg-slate-100'} p-1 rounded transition-colors`}
              >
                ✕
              </button>
            </div>

            {/* Tabs */}
            <div className={`flex border-b ${isDarkMode ? 'border-slate-700 bg-slate-700/50' : 'border-slate-200 bg-slate-50'}`}>
              <button
                onClick={() => setSettingsTab('profile')}
                className={`flex-1 px-4 py-3 font-medium transition-colors ${settingsTab === 'profile' ? 'border-b-2 border-primary-600 text-primary-600' : ''}`}
              >
                Profile
              </button>
              <button
                onClick={() => setSettingsTab('password')}
                className={`flex-1 px-4 py-3 font-medium transition-colors ${settingsTab === 'password' ? 'border-b-2 border-primary-600 text-primary-600' : ''}`}
              >
                Password
              </button>
            </div>

            {/* Content */}
            <div className="px-6 py-4 max-h-96 overflow-y-auto">
              {settingsTab === 'profile' ? (
                <form onSubmit={handleProfileSubmit} className="space-y-4">
                  {/* Name */}
                  <div>
                    <label className="block text-sm font-medium mb-1">Name</label>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="input-field"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium mb-1">Email</label>
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="input-field"
                    />
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-sm font-medium mb-1">Phone</label>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="input-field"
                    />
                  </div>

                  {/* Submit buttons */}
                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setIsSettingsModalOpen(false)}
                      className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${isDarkMode ? 'bg-slate-700 hover:bg-slate-600' : 'bg-slate-200 hover:bg-slate-300'}`}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmittingSettings}
                      className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors disabled:opacity-50"
                    >
                      {isSubmittingSettings ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  {/* Current password */}
                  <div>
                    <label className="block text-sm font-medium mb-1">Current Password</label>
                    <input
                      type="password"
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                      className="input-field"
                      required
                    />
                  </div>

                  {/* New password */}
                  <div>
                    <label className="block text-sm font-medium mb-1">New Password</label>
                    <input
                      type="password"
                      value={passwordForm.password}
                      onChange={(e) => setPasswordForm({ ...passwordForm, password: e.target.value })}
                      className="input-field"
                      required
                    />
                  </div>

                  {/* Confirm password */}
                  <div>
                    <label className="block text-sm font-medium mb-1">Confirm New Password</label>
                    <input
                      type="password"
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                      className="input-field"
                      required
                    />
                  </div>

                  {/* Submit buttons */}
                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setIsSettingsModalOpen(false)}
                      className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${isDarkMode ? 'bg-slate-700 hover:bg-slate-600' : 'bg-slate-200 hover:bg-slate-300'}`}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmittingSettings}
                      className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors disabled:opacity-50"
                    >
                      {isSubmittingSettings ? 'Updating...' : 'Update Password'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
};

const AdminShell = styled.div`
  --admin-bg: #eef7f3;
  --admin-bg-2: #f8fcfa;
  --admin-surface: rgba(255, 255, 255, 0.88);
  --admin-surface-strong: rgba(255, 255, 255, 0.98);
  --admin-elevated: #ffffff;
  --admin-text: #142320;
  --admin-muted: #64776f;
  --admin-soft: #8ca39b;
  --admin-border: rgba(20, 35, 32, 0.12);
  --admin-border-strong: rgba(20, 35, 32, 0.18);
  --admin-accent: #168c63;
  --admin-accent-2: #0f766e;
  --admin-accent-soft: rgba(22, 140, 99, 0.12);
  --admin-danger: #d64545;
  --admin-warning: #c77700;
  --admin-info: #1f7eb8;
  --admin-shadow: 0 18px 45px rgba(34, 74, 62, 0.12);
  --admin-glow: rgba(22, 140, 99, 0.22);
  --admin-purple: #7c3aed;
  --admin-blue: #2563eb;
  --admin-success: #16a34a;
  min-height: 100vh;
  display: flex;
  background:
    radial-gradient(circle at 0 0, rgba(82, 214, 154, 0.22), transparent 30%),
    radial-gradient(circle at 86% 12%, rgba(37, 99, 235, 0.12), transparent 28%),
    radial-gradient(circle at 70% 92%, rgba(124, 58, 237, 0.1), transparent 30%),
    linear-gradient(135deg, var(--admin-bg), var(--admin-bg-2));
  color: var(--admin-text);
  font-family: 'Inter', 'Poppins', var(--font-body), system-ui, sans-serif;
  transition: background 0.25s ease, color 0.25s ease;

  &.is-dark {
    --admin-bg: #070b1d;
    --admin-bg-2: #0d1b2f;
    --admin-surface: rgba(13, 26, 43, 0.82);
    --admin-surface-strong: rgba(17, 34, 55, 0.94);
    --admin-elevated: #14263d;
    --admin-text: #f4fbff;
    --admin-muted: rgba(221, 241, 255, 0.78);
    --admin-soft: rgba(183, 211, 232, 0.62);
    --admin-border: rgba(125, 211, 252, 0.16);
    --admin-border-strong: rgba(94, 234, 212, 0.28);
    --admin-accent: #5eead4;
    --admin-accent-2: #38bdf8;
    --admin-accent-soft: rgba(94, 234, 212, 0.14);
    --admin-danger: #fb7185;
    --admin-warning: #fbbf24;
    --admin-info: #93c5fd;
    --admin-shadow: 0 26px 70px rgba(1, 8, 24, 0.54);
    --admin-glow: rgba(56, 189, 248, 0.28);
    --admin-purple: #c084fc;
    --admin-blue: #38bdf8;
    --admin-success: #34d399;
    background:
      radial-gradient(circle at 6% 0, rgba(94, 234, 212, 0.24), transparent 30%),
      radial-gradient(circle at 84% 8%, rgba(56, 189, 248, 0.24), transparent 30%),
      radial-gradient(circle at 74% 88%, rgba(192, 132, 252, 0.2), transparent 34%),
      linear-gradient(135deg, #070b1d 0%, #0b1f34 42%, #171538 100%);
  }

  * { box-sizing: border-box; }
  button, input, select { font: inherit; }
  button {
    cursor: pointer;
    position: relative;
    transition:
      transform 0.18s ease,
      box-shadow 0.2s ease,
      border-color 0.2s ease,
      background 0.2s ease,
      color 0.2s ease,
      opacity 0.2s ease;
  }
  button:disabled {
    cursor: not-allowed;
    opacity: 0.58;
    filter: grayscale(0.08);
    box-shadow: none !important;
  }
  button:focus-visible,
  input:focus-visible,
  select:focus-visible {
    outline: 3px solid color-mix(in srgb, var(--admin-accent) 38%, transparent);
    outline-offset: 2px;
  }
  svg { width: 1em; height: 1em; flex-shrink: 0; }

  .min-h-screen { min-height: 100vh; }
  .h-screen { height: 100vh; }
  .min-h-96 { min-height: 24rem; }
  .max-h-96 { max-height: 24rem; }
  .h-80 { height: 20rem; }
  .h-full { height: 100%; }
  .w-full { width: 100%; }
  .w-64 { width: 16rem; }
  .w-80 { width: 20rem; }
  .w-48 { width: 12rem; }
  .w-16 { width: 4rem; }
  .h-10 { height: 2.5rem; }
  .w-12, .h-12 { width: 3rem; height: 3rem; }
  .w-10, .h-10 { width: 2.5rem; height: 2.5rem; }
  .w-8, .h-8 { width: 2rem; height: 2rem; }
  .w-6, .h-6 { width: 1.5rem; height: 1.5rem; }
  .w-5, .h-5 { width: 1.25rem; height: 1.25rem; }
  .w-4, .h-4 { width: 1rem; height: 1rem; }
  .w-1 { width: 0.25rem; }
  .flex { display: flex; }
  .grid { display: grid; }
  .block { display: block; }
  .hidden { display: none; }
  .inline { display: inline; }
  .inline-flex { display: inline-flex; }
  .relative { position: relative; }
  .absolute { position: absolute; }
  .fixed { position: fixed; }
  .sticky { position: sticky; }
  .inset-0 { inset: 0; }
  .left-0 { left: 0; }
  .left-3 { left: 0.75rem; }
  .right-0 { right: 0; }
  .top-0 { top: 0; }
  .top-1\\/2 { top: 50%; }
  .-top-1 { top: -0.25rem; }
  .-right-1 { right: -0.25rem; }
  .z-30 { z-index: 30; }
  .z-40 { z-index: 40; }
  .z-50 { z-index: 50; }
  .flex-1 { flex: 1 1 0%; }
  .flex-col { flex-direction: column; }
  .flex-wrap { flex-wrap: wrap; }
  .flex-shrink-0 { flex-shrink: 0; }
  .items-center { align-items: center; }
  .items-start { align-items: flex-start; }
  .justify-center { justify-content: center; }
  .justify-between { justify-content: space-between; }
  .justify-end { justify-content: flex-end; }
  .overflow-auto { overflow: auto; }
  .overflow-y-auto { overflow-y: auto; }
  .overflow-x-auto { overflow-x: auto; }
  .overflow-hidden { overflow: hidden; }
  .text-left { text-align: left; }
  .text-right { text-align: right; }
  .text-center { text-align: center; }
  .truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .max-w-xs { max-width: 20rem; }
  .max-w-md { max-width: 28rem; }
  .max-w-lg { max-width: 32rem; }
  .max-w-2xl { max-width: 42rem; }
  .max-w-4xl { max-width: 56rem; }
  .mx-4 { margin-left: 1rem; margin-right: 1rem; }
  .ml-auto { margin-left: auto; }
  .mt-1 { margin-top: 0.25rem; }
  .mt-2 { margin-top: 0.5rem; }
  .mb-1 { margin-bottom: 0.25rem; }
  .mb-2 { margin-bottom: 0.5rem; }
  .mb-3 { margin-bottom: 0.75rem; }
  .mb-4 { margin-bottom: 1rem; }
  .p-1 { padding: 0.25rem; }
  .p-1\\.5 { padding: 0.375rem; }
  .p-2 { padding: 0.5rem; }
  .p-3 { padding: 0.75rem; }
  .p-4 { padding: 1rem; }
  .p-6 { padding: 1.5rem; }
  .px-3 { padding-left: 0.75rem; padding-right: 0.75rem; }
  .px-4 { padding-left: 1rem; padding-right: 1rem; }
  .px-6 { padding-left: 1.5rem; padding-right: 1.5rem; }
  .py-1 { padding-top: 0.25rem; padding-bottom: 0.25rem; }
  .py-1\\.5 { padding-top: 0.375rem; padding-bottom: 0.375rem; }
  .py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; }
  .py-3 { padding-top: 0.75rem; padding-bottom: 0.75rem; }
  .py-4 { padding-top: 1rem; padding-bottom: 1rem; }
  .py-12 { padding-top: 3rem; padding-bottom: 3rem; }
  .pt-4 { padding-top: 1rem; }
  .pt-6 { padding-top: 1.5rem; }
  .pl-10 { padding-left: 2.5rem; }
  .gap-1 { gap: 0.25rem; }
  .gap-2 { gap: 0.5rem; }
  .gap-3 { gap: 0.75rem; }
  .gap-4 { gap: 1rem; }
  .gap-6 { gap: 1.5rem; }
  .space-y-2 > * + * { margin-top: 0.5rem; }
  .space-y-3 > * + * { margin-top: 0.75rem; }
  .space-y-4 > * + * { margin-top: 1rem; }
  .space-y-6 > * + * { margin-top: 1.5rem; }
  .space-y-8 > * + * { margin-top: 2rem; }
  .grid-cols-1 { grid-template-columns: minmax(0, 1fr); }
  .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .transform { transform: translateZ(0); }
  .-translate-y-1\\/2 { transform: translateY(-50%); }
  .translate-x-0 { transform: translateX(0); }
  .-translate-x-full { transform: translateX(-100%); }

  .rounded { border-radius: 0.5rem; }
  .rounded-lg { border-radius: 0.8rem; }
  .rounded-full { border-radius: 999px; }
  .border { border: 1px solid var(--admin-border); }
  .border-r { border-right: 1px solid var(--admin-border); }
  .border-b { border-bottom: 1px solid var(--admin-border); }
  .border-t { border-top: 1px solid var(--admin-border); }
  .border-b-2 { border-bottom: 2px solid var(--admin-accent); }
  .shadow-sm { box-shadow: 0 8px 22px rgba(15, 23, 42, 0.06); }
  .shadow-lg, .shadow-xl, .shadow-card, .shadow-card-lg { box-shadow: var(--admin-shadow); }
  .transition-colors, .transition-all, .transition-transform, .transition-shadow, .transition-opacity { transition: all 0.2s ease; }
  .duration-200 { transition-duration: 0.2s; }
  .duration-300 { transition-duration: 0.3s; }
  .cursor-pointer { cursor: pointer; }
  .opacity-50 { opacity: 0.5; }
  .scale-110 { transform: scale(1.1); }
  .ring-2 { box-shadow: 0 0 0 2px var(--admin-accent); }
  .ring-offset-2 { outline-offset: 2px; }

  .bg-white, .bg-slate-50, .bg-slate-100, .bg-slate-200,
  .bg-slate-700, .bg-slate-800, .bg-slate-900,
  .bg-slate-700\\/50, .bg-green-50, .bg-green-900\\/20,
  .bg-red-50, .bg-red-900\\/20, .bg-yellow-50, .bg-yellow-900\\/20,
  .bg-blue-50, .bg-blue-900\\/20 {
    background: var(--admin-surface);
  }
  .bg-black\\/50 { background: rgba(0, 0, 0, 0.52); }
  .bg-primary-100 { background: var(--admin-accent-soft); }
  .bg-primary-600, .bg-primary-700 {
    background: linear-gradient(135deg, var(--admin-accent), var(--admin-accent-2));
  }
  .bg-red-600, .bg-red-700 { background: var(--admin-danger); }
  .bg-green-600, .bg-green-700 { background: linear-gradient(135deg, var(--admin-success), #0f766e); }
  .bg-yellow-600, .bg-yellow-700 { background: linear-gradient(135deg, var(--admin-warning), #a16207); }
  .bg-blue-600, .bg-blue-700 { background: linear-gradient(135deg, var(--admin-blue), #0f766e); }
  .bg-slate-300, .bg-slate-400 { background: rgba(140, 163, 155, 0.28); }
  .bg-gradient-to-r, .bg-gradient-to-br {
    background: linear-gradient(135deg, var(--admin-accent), var(--admin-accent-2));
  }
  .from-primary-500, .to-primary-700, .from-primary-600, .to-primary-400 { }
  .bg-clip-text { -webkit-background-clip: text; background-clip: text; }
  .text-transparent { color: transparent; }
  .text-white { color: #ffffff; }
  .text-slate-900, .text-slate-50 { color: var(--admin-text); }
  .text-slate-300, .text-slate-400, .text-slate-500, .text-slate-600 { color: var(--admin-muted); }
  .text-primary-600, .text-primary-700 { color: var(--admin-accent); }
  .text-green-600, .text-green-800, .text-green-200 { color: #16a34a; }
  .text-red-600, .text-red-800, .text-red-200 { color: var(--admin-danger); }
  .text-blue-600, .text-blue-800, .text-blue-200 { color: var(--admin-info); }
  .text-yellow-800, .text-yellow-200 { color: var(--admin-warning); }
  .text-primary-800, .text-primary-200 { color: var(--admin-accent); }
  .text-xs { font-size: 0.78rem; line-height: 1.35; }
  .text-sm { font-size: 0.88rem; line-height: 1.45; }
  .text-base { font-size: 1rem; }
  .text-lg { font-size: 1.1rem; }
  .text-xl { font-size: 1.3rem; }
  .text-2xl { font-size: 1.55rem; }
  .text-3xl { font-size: clamp(1.7rem, 4vw, 2.15rem); }
  .font-medium { font-weight: 600; }
  .font-semibold { font-weight: 700; }
  .font-bold { font-weight: 800; }
  .leading-none { line-height: 1; }

  .admin-dashboard-root, nav, main { color: var(--admin-text); }
  h1, h2, h3 { color: var(--admin-text); letter-spacing: 0; }
  .admin-main-area { min-width: 0; }
  main {
    background: transparent !important;
  }
  .admin-main {
    position: relative;
    isolation: isolate;
  }
  .admin-main::before {
    content: '';
    position: fixed;
    inset: 0;
    pointer-events: none;
    background:
      linear-gradient(115deg, transparent 0 54%, color-mix(in srgb, var(--admin-blue) 8%, transparent) 54% 74%, transparent 74%),
      radial-gradient(circle at 50% 0, var(--admin-glow), transparent 34%);
    opacity: 0.85;
    z-index: -1;
  }
  &.is-dark .admin-main::before {
    background:
      linear-gradient(115deg, transparent 0 48%, rgba(56, 189, 248, 0.1) 48% 68%, transparent 68%),
      radial-gradient(circle at 18% 8%, rgba(94, 234, 212, 0.18), transparent 28%),
      radial-gradient(circle at 92% 22%, rgba(192, 132, 252, 0.18), transparent 30%),
      radial-gradient(circle at 50% 100%, rgba(251, 191, 36, 0.08), transparent 34%);
    opacity: 1;
  }
  .admin-content {
    width: min(1480px, 100%);
    margin: 0 auto;
  }
  nav {
    background: color-mix(in srgb, var(--admin-surface-strong) 88%, transparent) !important;
    border-color: var(--admin-border) !important;
    backdrop-filter: blur(18px);
  }
  &.is-dark nav {
    background:
      linear-gradient(90deg, rgba(12, 24, 43, 0.92), rgba(22, 34, 68, 0.86)),
      radial-gradient(circle at 16% 0, rgba(94, 234, 212, 0.12), transparent 38%) !important;
    border-color: rgba(125, 211, 252, 0.18) !important;
    box-shadow: 0 18px 42px rgba(1, 8, 24, 0.34);
  }
  &.is-dark nav button {
    background: rgba(15, 30, 52, 0.78);
    border: 1px solid rgba(125, 211, 252, 0.26);
    color: #e0f7ff;
    box-shadow: 0 10px 24px rgba(1, 8, 24, 0.28);
  }
  &.is-dark nav button:hover {
    background: linear-gradient(135deg, rgba(94, 234, 212, 0.2), rgba(56, 189, 248, 0.16));
    border-color: rgba(94, 234, 212, 0.42);
    color: #ffffff;
  }
  &.is-dark nav button[title='Toggle dark mode'] {
    background: linear-gradient(135deg, rgba(251, 191, 36, 0.2), rgba(56, 189, 248, 0.18));
    border-color: rgba(251, 191, 36, 0.42);
    color: #fde68a;
  }
  &.is-dark nav button[title='Toggle dark mode']:hover {
    background: linear-gradient(135deg, rgba(251, 191, 36, 0.34), rgba(56, 189, 248, 0.28));
    border-color: rgba(251, 191, 36, 0.56);
    color: #fff9c2;
  }
  aside, nav + div { color: var(--admin-text); }
  .admin-sidebar-frame {
    display: block !important;
    width: 16rem;
    flex: 0 0 16rem;
    transition: width 0.24s ease, flex-basis 0.24s ease;
  }
  .admin-sidebar-frame.collapsed {
    width: 5.7rem;
    flex-basis: 5.7rem;
  }
  .admin-sidebar {
    display: flex !important;
    position: sticky;
    top: 0;
    width: 16rem;
    min-width: 16rem;
    background:
      linear-gradient(180deg, color-mix(in srgb, var(--admin-surface-strong) 94%, transparent), color-mix(in srgb, var(--admin-surface) 86%, transparent)),
      radial-gradient(circle at 20% 0, var(--admin-glow), transparent 38%) !important;
    backdrop-filter: blur(20px);
    border-color: var(--admin-border-strong) !important;
    box-shadow: 16px 0 40px rgba(15, 23, 42, 0.06);
    transition: width 0.24s ease;
  }
  &.is-dark .admin-sidebar {
    background:
      linear-gradient(180deg, rgba(12, 24, 43, 0.94), rgba(14, 26, 48, 0.88)),
      radial-gradient(circle at 20% 0, rgba(94, 234, 212, 0.18), transparent 42%),
      radial-gradient(circle at 100% 56%, rgba(192, 132, 252, 0.11), transparent 36%) !important;
    box-shadow: 18px 0 48px rgba(1, 8, 24, 0.42);
  }
  .admin-mobile-sidebar {
    position: fixed !important;
    top: 0;
    left: 0;
    width: 16rem;
    min-width: 16rem;
    z-index: 50;
  }
  .admin-sidebar-collapsed {
    width: 5.7rem;
    min-width: 5.7rem;
  }
  .admin-sidebar-collapsed .nav-label {
    display: none;
  }
  .admin-sidebar-collapsed nav button {
    justify-content: center;
    padding-inline: 0.85rem;
  }
  .admin-sidebar-collapsed .admin-brand {
    justify-content: center;
  }
  .admin-sidebar-collapsed .admin-collapse-btn svg {
    transform: rotate(180deg);
  }
  .admin-brand {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    min-width: 0;
  }
  .admin-brand-mark {
    width: 2.45rem;
    height: 2.45rem;
    display: grid;
    place-items: center;
    border-radius: 0.9rem;
    background:
      linear-gradient(135deg, rgba(255,255,255,0.16), rgba(255,255,255,0)),
      linear-gradient(135deg, var(--admin-accent), var(--admin-blue));
    color: #fff;
    font-weight: 900;
    box-shadow: 0 14px 28px color-mix(in srgb, var(--admin-accent) 22%, transparent);
  }
  .admin-collapse-btn {
    width: 2rem;
    height: 2rem;
    display: grid;
    place-items: center;
    border: 1px solid var(--admin-border);
    border-radius: 0.72rem;
    background: color-mix(in srgb, var(--admin-surface-strong) 76%, transparent);
    color: var(--admin-muted);
  }
  .admin-sidebar nav button {
    width: 100%;
    border: 1px solid transparent;
    background: transparent;
    color: var(--admin-muted);
    text-align: left;
  }
  .admin-sidebar nav {
    position: static;
    background: transparent !important;
    border: 0 !important;
    box-shadow: none;
    backdrop-filter: none;
  }
  .admin-sidebar nav button:hover {
    background: var(--admin-accent-soft);
    color: var(--admin-text);
    border-color: var(--admin-border);
  }
  &.is-dark .admin-sidebar nav button:hover {
    background: linear-gradient(135deg, rgba(94, 234, 212, 0.14), rgba(56, 189, 248, 0.1));
    border-color: rgba(94, 234, 212, 0.22);
    color: #f8fcff;
  }
  .admin-sidebar nav button[aria-current='page'] {
    background:
      linear-gradient(135deg, color-mix(in srgb, var(--admin-accent) 18%, transparent), color-mix(in srgb, var(--admin-blue) 12%, transparent));
    color: var(--admin-text);
    border-color: color-mix(in srgb, var(--admin-accent) 24%, transparent);
    box-shadow: inset 3px 0 0 var(--admin-accent), 0 12px 26px color-mix(in srgb, var(--admin-accent) 10%, transparent);
  }
  &.is-dark .admin-sidebar nav button[aria-current='page'] {
    background:
      linear-gradient(135deg, rgba(94, 234, 212, 0.2), rgba(56, 189, 248, 0.16), rgba(192, 132, 252, 0.12));
    border-color: rgba(94, 234, 212, 0.32);
    box-shadow:
      inset 3px 0 0 var(--admin-accent),
      0 16px 34px rgba(56, 189, 248, 0.14);
  }
  .nav-mini-label { display: none; }
  .admin-sidebar-collapsed .nav-mini-label { display: inline; }
  .admin-navbar-center {
    flex: 1;
    min-width: 0;
  }
  .admin-kicker {
    margin: 0 0 0.1rem;
    color: var(--admin-soft);
    font-size: 0.72rem;
    font-weight: 900;
    letter-spacing: 0.09em;
    text-transform: uppercase;
  }
  .admin-global-search {
    width: min(440px, 42vw);
    min-height: 2.8rem;
    display: flex;
    align-items: center;
    gap: 0.65rem;
    padding: 0 0.95rem;
    border: 1px solid var(--admin-border);
    border-radius: 999px;
    background: color-mix(in srgb, var(--admin-surface-strong) 76%, transparent);
    color: var(--admin-soft);
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.08);
  }
  .admin-global-search input {
    width: 100%;
    min-width: 0;
    border: 0;
    outline: 0;
    background: transparent;
    color: var(--admin-text);
  }
  .admin-global-search input::placeholder {
    color: var(--admin-soft);
  }
  table { width: 100%; min-width: 840px; border-collapse: collapse; }
  th {
    color: var(--admin-soft);
    text-transform: uppercase;
    letter-spacing: 0.04em;
    font-size: 0.74rem !important;
  }
  td, th { border-color: var(--admin-border) !important; }
  tbody tr:hover { background: var(--admin-accent-soft); }
  label { color: var(--admin-muted); }
  select option { background: var(--admin-elevated); color: var(--admin-text); }

  .input-field {
    width: 100%;
    min-height: 2.75rem;
    border-radius: 0.9rem;
    border: 1px solid var(--admin-border);
    background: color-mix(in srgb, var(--admin-surface-strong) 92%, transparent);
    color: var(--admin-text);
    padding: 0.7rem 0.9rem;
    outline: none;
    transition: border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
  }
  .admin-card {
    position: relative;
    overflow: hidden;
    border: 1px solid var(--admin-border);
    background:
      linear-gradient(180deg, color-mix(in srgb, var(--admin-surface-strong) 92%, transparent), color-mix(in srgb, var(--admin-surface) 86%, transparent)) !important;
    backdrop-filter: blur(16px);
    box-shadow: var(--admin-shadow);
    transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
  }
  .admin-card::before {
    content: '';
    position: absolute;
    inset: 0 0 auto;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.36), transparent);
    pointer-events: none;
  }
  .admin-card:hover {
    transform: translateY(-2px);
    border-color: var(--admin-border-strong);
    box-shadow: 0 24px 58px color-mix(in srgb, var(--admin-shadow) 80%, transparent);
  }
  &.is-dark .admin-card {
    background:
      linear-gradient(180deg, rgba(19, 35, 58, 0.92), rgba(12, 26, 45, 0.82)),
      radial-gradient(circle at 100% 0, rgba(94, 234, 212, 0.08), transparent 34%) !important;
    border-color: rgba(125, 211, 252, 0.18);
    box-shadow: 0 24px 70px rgba(1, 8, 24, 0.42);
  }
  &.is-dark .admin-card:hover {
    border-color: rgba(94, 234, 212, 0.34);
    box-shadow: 0 32px 85px rgba(1, 8, 24, 0.56), 0 0 0 1px rgba(94, 234, 212, 0.08);
  }
  .stat-icon {
    background:
      linear-gradient(135deg, color-mix(in srgb, var(--admin-accent) 92%, transparent), color-mix(in srgb, var(--admin-blue) 80%, transparent)) !important;
    color: #fff;
    box-shadow: 0 14px 30px color-mix(in srgb, var(--admin-accent) 22%, transparent);
  }
  &.is-dark .stat-icon,
  &.is-dark .admin-brand-mark {
    background: linear-gradient(135deg, #34d399, #38bdf8 55%, #8b5cf6) !important;
    box-shadow: 0 18px 36px rgba(56, 189, 248, 0.22);
  }
  .admin-btn,
  button.bg-primary-600,
  button.bg-primary-700,
  button.bg-green-600,
  button.bg-green-700,
  button.bg-blue-600,
  button.bg-blue-700,
  button.bg-yellow-600,
  button.bg-yellow-700,
  button.bg-red-600,
  button.bg-red-700 {
    min-height: 2.6rem;
    border: 1px solid transparent;
    border-radius: 0.9rem;
    font-weight: 800;
    box-shadow: 0 12px 26px color-mix(in srgb, var(--admin-accent) 13%, transparent);
  }
  &.is-dark .admin-btn,
  &.is-dark button.bg-primary-600,
  &.is-dark button.bg-primary-700,
  &.is-dark button.bg-green-600,
  &.is-dark button.bg-green-700,
  &.is-dark button.bg-blue-600,
  &.is-dark button.bg-blue-700,
  &.is-dark button.bg-yellow-600,
  &.is-dark button.bg-yellow-700,
  &.is-dark button.bg-red-600,
  &.is-dark button.bg-red-700 {
    color: #f8fbff !important;
    border-color: rgba(255, 255, 255, 0.22);
    box-shadow:
      0 14px 30px rgba(2, 8, 24, 0.44),
      inset 0 1px 0 rgba(255, 255, 255, 0.16);
  }
  &.is-dark .admin-btn:hover:not(:disabled),
  &.is-dark button.bg-primary-600:hover:not(:disabled),
  &.is-dark button.bg-primary-700:hover:not(:disabled),
  &.is-dark button.bg-green-600:hover:not(:disabled),
  &.is-dark button.bg-green-700:hover:not(:disabled),
  &.is-dark button.bg-blue-600:hover:not(:disabled),
  &.is-dark button.bg-blue-700:hover:not(:disabled),
  &.is-dark button.bg-yellow-600:hover:not(:disabled),
  &.is-dark button.bg-yellow-700:hover:not(:disabled),
  &.is-dark button.bg-red-600:hover:not(:disabled),
  &.is-dark button.bg-red-700:hover:not(:disabled) {
    box-shadow:
      0 18px 34px rgba(2, 8, 24, 0.54),
      0 0 0 1px rgba(255, 255, 255, 0.14);
    filter: saturate(1.1) brightness(1.03);
  }
  &.is-dark .admin-btn:active:not(:disabled),
  &.is-dark button.bg-primary-600:active:not(:disabled),
  &.is-dark button.bg-primary-700:active:not(:disabled),
  &.is-dark button.bg-green-600:active:not(:disabled),
  &.is-dark button.bg-green-700:active:not(:disabled),
  &.is-dark button.bg-blue-600:active:not(:disabled),
  &.is-dark button.bg-blue-700:active:not(:disabled),
  &.is-dark button.bg-yellow-600:active:not(:disabled),
  &.is-dark button.bg-yellow-700:active:not(:disabled),
  &.is-dark button.bg-red-600:active:not(:disabled),
  &.is-dark button.bg-red-700:active:not(:disabled) {
    transform: translateY(0);
    filter: brightness(0.98);
  }
  .admin-btn-secondary {
    border-color: var(--admin-border);
    background: color-mix(in srgb, var(--admin-surface-strong) 82%, transparent) !important;
    color: var(--admin-text) !important;
    box-shadow: none;
  }
  &.is-dark .admin-btn-secondary,
  &.is-dark button.bg-slate-700,
  &.is-dark button.bg-slate-800 {
    background: linear-gradient(135deg, rgba(24, 40, 64, 0.92), rgba(18, 34, 56, 0.9)) !important;
    border-color: rgba(125, 211, 252, 0.34) !important;
    color: #e8f5ff !important;
    box-shadow: 0 10px 24px rgba(1, 8, 24, 0.36);
  }
  &.is-dark .admin-btn-secondary:hover:not(:disabled),
  &.is-dark button.bg-slate-700:hover:not(:disabled),
  &.is-dark button.bg-slate-800:hover:not(:disabled) {
    background: linear-gradient(135deg, rgba(35, 56, 87, 0.95), rgba(28, 49, 78, 0.94)) !important;
    border-color: rgba(94, 234, 212, 0.48) !important;
    color: #ffffff !important;
  }
  &.is-dark .admin-btn-secondary:active:not(:disabled),
  &.is-dark button.bg-slate-700:active:not(:disabled),
  &.is-dark button.bg-slate-800:active:not(:disabled) {
    transform: translateY(0);
    background: linear-gradient(135deg, rgba(20, 36, 58, 0.96), rgba(15, 30, 50, 0.94)) !important;
  }
  .admin-btn-danger {
    background: linear-gradient(135deg, var(--admin-danger), #be123c) !important;
  }
  .admin-btn-ghost {
    border-color: var(--admin-border);
    background: transparent !important;
    box-shadow: none;
  }
  &.is-dark .admin-btn-ghost {
    border-color: rgba(125, 211, 252, 0.3);
    color: #d8ebff !important;
  }
  &.is-dark .admin-btn-ghost:hover:not(:disabled) {
    background: rgba(94, 234, 212, 0.12) !important;
    border-color: rgba(94, 234, 212, 0.46);
    color: #f8fcff !important;
  }
  .admin-badge {
    border: 1px solid currentColor;
    border-color: color-mix(in srgb, currentColor 22%, transparent);
  }
  .admin-badge-success,
  .bg-green-100 {
    background: rgba(22, 163, 74, 0.12) !important;
    color: #16a34a !important;
  }
  &.is-dark .admin-badge-success,
  &.is-dark .bg-green-100 {
    background: rgba(52, 211, 153, 0.16) !important;
    color: #86efac !important;
  }
  .admin-badge-danger,
  .bg-red-100 {
    background: rgba(214, 69, 69, 0.12) !important;
    color: var(--admin-danger) !important;
  }
  &.is-dark .admin-badge-danger,
  &.is-dark .bg-red-100 {
    background: rgba(251, 113, 133, 0.16) !important;
    color: #fda4af !important;
  }
  .admin-badge-warning,
  .bg-yellow-100 {
    background: rgba(199, 119, 0, 0.12) !important;
    color: var(--admin-warning) !important;
  }
  &.is-dark .admin-badge-warning,
  &.is-dark .bg-yellow-100 {
    background: rgba(251, 191, 36, 0.16) !important;
    color: #fde68a !important;
  }
  .admin-badge-info,
  .bg-blue-100 {
    background: rgba(31, 126, 184, 0.12) !important;
    color: var(--admin-info) !important;
  }
  &.is-dark .admin-badge-info,
  &.is-dark .bg-blue-100 {
    background: rgba(147, 197, 253, 0.16) !important;
    color: #bfdbfe !important;
  }
  .admin-skeleton {
    min-height: 4rem;
    border-radius: 1rem;
    background: linear-gradient(90deg, var(--admin-surface) 25%, color-mix(in srgb, var(--admin-accent) 10%, var(--admin-surface-strong)) 50%, var(--admin-surface) 75%);
    background-size: 400px 100%;
    animation: adminShimmer 1.25s infinite linear;
  }
  @keyframes adminShimmer {
    from { background-position: -400px 0; }
    to { background-position: 400px 0; }
  }
  .input-field:focus {
    border-color: color-mix(in srgb, var(--admin-accent) 55%, transparent);
    box-shadow: 0 0 0 4px var(--admin-accent-soft);
  }
  .input-field.pl-10 { padding-left: 2.65rem; }

  [class*="hover\\:"]:hover,
  button:hover {
    filter: brightness(1.01);
  }
  button:not(:disabled):hover {
    transform: translateY(-1px);
  }
  button:active:not(:disabled) {
    transform: translateY(0);
  }
  &.is-dark button:focus-visible {
    outline: 2px solid rgba(167, 243, 208, 0.95);
    outline-offset: 2px;
    box-shadow:
      0 0 0 4px rgba(20, 184, 166, 0.22),
      0 10px 24px rgba(1, 8, 24, 0.34);
  }
  button.bg-primary-600,
  button.bg-primary-700,
  button.bg-green-600,
  button.bg-blue-600,
  button.bg-yellow-600,
  button.bg-red-600 {
    border: 0;
    color: #fff;
    font-weight: 800;
  }

  .fixed.inset-0,
  .admin-modal-backdrop {
    backdrop-filter: blur(6px);
  }
  .fixed.inset-0 > div,
  .admin-settings-panel {
    background: var(--admin-surface-strong) !important;
    border: 1px solid var(--admin-border);
    border-radius: 1.15rem;
    box-shadow: 0 28px 80px rgba(0, 0, 0, 0.28);
  }

  @keyframes adminSpin {
    to { transform: rotate(360deg); }
  }
  .animate-spin { animation: adminSpin 0.8s linear infinite; }
  [class*="border-t-primary"] { border-top-color: var(--admin-accent) !important; }

  @media (min-width: 640px) {
    .sm\\:inline { display: inline; }
  }
  @media (min-width: 768px) {
    .md\\:block { display: block; }
    .md\\:hidden { display: none; }
    .md\\:flex { display: flex; }
    .md\\:p-8 { padding: 2rem; }
    .md\\:grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .md\\:grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .md\\:col-span-2 { grid-column: span 2 / span 2; }
  }
  @media (min-width: 1024px) {
    .lg\\:grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .lg\\:grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .lg\\:grid-cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }
  @media (max-width: 767px) {
    .admin-sidebar-frame,
    .hidden.md\\:block {
      display: none !important;
    }
    .admin-sidebar {
      display: flex !important;
      min-width: 16rem;
    }
    .admin-mobile-sidebar {
      position: fixed !important;
    }
    main > div.p-6 { padding: 1rem; }
    .w-80 { width: min(20rem, calc(100vw - 2rem)); }
    table { min-width: 720px; }
    .text-3xl { font-size: 1.55rem; }
    .flex.items-center.justify-between {
      align-items: flex-start;
      gap: 0.85rem;
    }
  }
`;
