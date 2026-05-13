import React, { useEffect, useState, useMemo, useCallback } from 'react';
import styled from "styled-components";
import bg from './img/bg.png';
import { MainLayout } from './styles/Layouts';
import Orb from './Components/Orb/Orb';
import Navigation from './Components/Navigation/Navigation';
import AuthPage from './Components/Auth/AuthPage';
import { AdminPanel } from './Components/Admin/AdminPanelNew';
import { DarkModeProvider } from './Components/Admin/utils/DarkModeContext';
import Footer from './Components/Admin/Footer';
import UserFooter from './Components/Dashboard/UserFooter';
import Dashboard from './Components/Dashboard/Dashboard';
import Income from './Components/Income/Income';
import Expenses from './Components/Expenses/Expenses';
import HomePage from './Components/Home/HomePage';
import UserAbout from './Components/About/About.js';
import MonthlyReport from './Components/Report/MonthlyReport';
import { createAuthorizedClient } from './utils/adminApi';
import { adminMenuItems, userMenuItems } from './utils/menuItems';

const AUTH_STORAGE_KEY = 'pocket-buddy-admin-auth';
const THEME_STORAGE_KEY = 'expense-tracker-theme';

const normalizeStoredAuth = (storedValue) => {
  if (!storedValue || typeof storedValue !== 'object') {
    return null;
  }

  if (typeof storedValue.token !== 'string' || !storedValue.token.trim()) {
    return null;
  }

  if (!storedValue.user || typeof storedValue.user !== 'object') {
    return null;
  }

  return {
    token: storedValue.token,
    user: storedValue.user,
    portal: storedValue.portal === 'admin' ? 'admin' : 'user',
  };
};

const isSameAuthUser = (leftUser, rightUser) => JSON.stringify(leftUser || {}) === JSON.stringify(rightUser || {});

const getPublicPage = () => {
  const path = window.location.pathname.toLowerCase();

  if (path === '/login') return 'login';
  if (path === '/register') return 'register';
  if (path === '/about') return 'about';

  return 'home';
};

const publicPaths = {
  home: '/',
  login: '/login',
  register: '/register',
  about: '/about',
};

const privatePageIds = {
  admin: {
    '/dashboard': 1,
    '/admins': 2,
    '/analytics': 3,
    '/settings': 4,
    '/about': 5,
  },
  user: {
    '/dashboard': 1,
    '/income': 2,
    '/expenses': 3,
    '/about': 4,
    '/reports': 5,
  },
};

const getPrivatePageId = (portal) => {
  const path = window.location.pathname.toLowerCase();
  return privatePageIds[portal]?.[path] || 1;
};

function App() {
  const [active, setActive] = useState(1);
  const [themeMode, setThemeMode] = useState(() => {
    const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    return storedTheme === 'light' ? 'light' : 'dark';
  });
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem(AUTH_STORAGE_KEY);

    if (!storedUser) {
      return null;
    }

    try {
      return normalizeStoredAuth(JSON.parse(storedUser));
    } catch (error) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }
  });
  const [publicPage, setPublicPage] = useState(getPublicPage);

  const syncSession = useCallback(async () => {
    if (!user?.token) {
      return;
    }

    try {
      const client = createAuthorizedClient(user.token);
      const { data } = await client.get(user.portal === 'admin' ? '/auth/me' : '/auth/user/me');
      const nextAuth = normalizeStoredAuth({
        token: user.token,
        user: data.user,
        portal: user.portal,
      });

      if (!nextAuth) {
        throw new Error('Invalid session payload.');
      }

      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextAuth));

      setUser((currentUser) => {
        const normalizedCurrentUser = normalizeStoredAuth(currentUser);

        if (
          normalizedCurrentUser?.token === nextAuth.token &&
          isSameAuthUser(normalizedCurrentUser?.user, nextAuth.user)
        ) {
          return currentUser;
        }

        return nextAuth;
      });
    } catch (error) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      setUser(null);
      setActive(1);
    }
  }, [user?.token, user?.portal]);

  useEffect(() => {
    document.body.dataset.theme = themeMode;
    localStorage.setItem(THEME_STORAGE_KEY, themeMode);
  }, [themeMode]);

  useEffect(() => {
    if (!user?.token) {
      return;
    }

    syncSession();
  }, [user?.token, syncSession]);

  useEffect(() => {
    const handleLocationChange = () => {
      if (user?.token) {
        setActive(getPrivatePageId(user.portal));
        return;
      }

      setPublicPage(getPublicPage());
    };

    window.addEventListener('popstate', handleLocationChange);

    return () => window.removeEventListener('popstate', handleLocationChange);
  }, [user?.token, user?.portal]);

  useEffect(() => {
    if (!user?.token) {
      return;
    }

    setActive(getPrivatePageId(user.portal));
  }, [user?.token, user?.portal]);

  const handleAuthSuccess = (authPayload) => {
    const normalizedAuth = normalizeStoredAuth(authPayload);

    if (!normalizedAuth) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      setUser(null);
      return;
    }

    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(normalizedAuth));
    setUser(normalizedAuth);
  };

  const handleAuthUpdate = (nextAuth) => {
    const normalizedAuth = normalizeStoredAuth(nextAuth);

    if (!normalizedAuth) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      setUser(null);
      return;
    }

    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(normalizedAuth));
    setUser(normalizedAuth);
  };

  const handleSignOut = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
    setActive(1);
  };

  const navigatePublic = (nextPage) => {
    const path = publicPaths[nextPage] || '/';

    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setPublicPage(nextPage);
  };

  const toggleTheme = () => {
    setThemeMode((currentTheme) => currentTheme === 'dark' ? 'light' : 'dark');
  };

  const renderComponent = () => {
    if (!user?.token) {
      return null;
    }

    switch (active) {
      case 1:
        return <Dashboard pageTitle="Dashboard" onNavigate={setActive} />;
      case 2:
        return <Income />;
      case 3:
        return <Expenses />;
      case 4:
        return <UserAbout currentUser={user.user} />;
      case 5:
        return <MonthlyReport />;
      default:
        return <Dashboard />;
    }
  };

  const orbMemo = useMemo(() => <Orb />, []);

  if (!user?.token && publicPage === 'home') {
    return (
      <PublicAppStyled themeMode={themeMode} page="home">
        <LandingPage onNavigate={navigatePublic} themeMode={themeMode} onToggleTheme={toggleTheme} />
      </PublicAppStyled>
    );
  }

  if (!user?.token && publicPage === 'about') {
    return (
      <PublicAppStyled themeMode={themeMode} page="about">
        <AboutLandingPage onNavigate={navigatePublic} />
      </PublicAppStyled>
    );
  }

  if (!user?.token) {
    return (
      <PublicAppStyled themeMode={themeMode} page={publicPage}>
        <AuthNav onNavigate={navigatePublic} />
        <AuthShell className={publicPage === 'register' ? 'register-theme' : 'login-theme'}>
          <AuthPage
            key={publicPage}
            onAuthSuccess={handleAuthSuccess}
            initialMode={publicPage === 'register' ? 'register' : 'login'}
            initialPortal={publicPage === 'register' ? 'user' : 'admin'}
            onRouteChange={navigatePublic}
          />
        </AuthShell>
      </PublicAppStyled>
    );
  }

  // For admin users, return the new admin panel directly
  if (user?.token && user.portal === 'admin') {
    return (
      <DarkModeProvider>
        <AdminPanel
          auth={user}
          onAuthUpdate={handleAuthUpdate}
          onLogout={handleSignOut}
        />
      </DarkModeProvider>
    );
  }

  return (
    <AppStyled bg={bg} themeMode={themeMode}>
      {orbMemo}
      <MainLayout>
          <Navigation
          active={active}
          setActive={setActive}
          currentUser={user.user}
          onSignOut={handleSignOut}
          themeMode={themeMode}
          onToggleTheme={toggleTheme}
          menuItems={user.portal === 'admin' ? adminMenuItems : userMenuItems}
          brandBadge={user.portal === 'admin' ? '' : 'Pocket Buddy'}
          title={user.portal === 'admin' ? 'Admin Panel' : ''}
          subtitle={user.portal === 'admin' ? (user.user?.name || 'Admin User') : (user.user?.name || 'User')}
        />
        <main>
          <div className="page-shell">
            <div className="page-content">
              {renderComponent()}
            </div>
            {user.portal === 'admin'
              ? <Footer adminName={user.user?.name} onNavigate={setActive} />
              : <UserFooter onNavigate={setActive} currentUser={user.user} />}
          </div>
        </main>
      </MainLayout>
    </AppStyled>
  );
}

const AppStyled = styled.div`
  min-height: 100vh;
  background:
    radial-gradient(circle at top left, ${props => props.themeMode === 'light' ? 'rgba(22, 140, 99, 0.16)' : 'rgba(25, 178, 125, 0.14)'}, transparent 24%),
    radial-gradient(circle at bottom right, ${props => props.themeMode === 'light' ? 'rgba(102, 171, 142, 0.22)' : 'rgba(47, 115, 93, 0.22)'}, transparent 28%),
    linear-gradient(160deg, ${props => props.themeMode === 'light' ? 'rgba(238, 247, 243, 0.96)' : 'rgba(9, 20, 19, 0.98)'}, ${props => props.themeMode === 'light' ? 'rgba(220, 238, 230, 0.92)' : 'rgba(12, 31, 29, 0.96)'}),
    url(${props => props.bg});
  background-size: cover;
  background-position: center;
  position: relative;
  transition: background 0.35s ease;

  main {
    flex: 1;
    background: var(--gradient-surface);
    border: 1px solid var(--color-border-strong);
    backdrop-filter: blur(18px);
    border-radius: 28px;
    overflow-x: hidden;
    padding: 1.15rem;
    box-shadow: 0 24px 50px var(--color-shadow);
    overflow-y: auto;

    &::-webkit-scrollbar {
      width: 0;
    }
  }

  .page-shell {
    min-height: 100%;
    display: flex;
    flex-direction: column;
  }

  .page-content {
    flex: 1;
  }

  @media (max-width: 980px) {
    min-height: 100vh;

    main {
      min-height: 60vh;
      padding: 0.86rem;
    }
  }

  @media (max-width: 640px) {
    main {
      border-radius: 21px;
    }
  }
`;

const PublicAppStyled = styled.div`
  min-height: 100vh;
  position: relative;
  overflow-x: hidden;
  font-family: 'Inter', 'Poppins', var(--font-body), system-ui, sans-serif;
  background: ${props => {
    if (props.page === 'home') return 'linear-gradient(135deg, #2563eb 0%, #6d28d9 54%, #9333ea 100%)';
    if (props.page === 'register') return 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 48%, #ccfbf1 100%)';
    if (props.page === 'about') return 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 52%, #eef2ff 100%)';
    return 'linear-gradient(135deg, #f8fbff 0%, #eef6ff 48%, #e0edff 100%)';
  }};
  color: ${props => props.page === 'home' ? '#ffffff' : '#0f172a'};
  transition: background 0.35s ease, color 0.35s ease;
`;

const AuthShell = styled.div`
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 5.7rem 1.75rem 1.75rem;
  position: relative;
  z-index: 1;

  &.login-theme {
    background:
      radial-gradient(circle at top left, rgba(37, 99, 235, 0.16), transparent 32%),
      radial-gradient(circle at bottom right, rgba(96, 165, 250, 0.2), transparent 34%);
  }

  &.register-theme {
    background:
      radial-gradient(circle at top left, rgba(20, 184, 166, 0.18), transparent 32%),
      radial-gradient(circle at bottom right, rgba(34, 197, 94, 0.2), transparent 34%);
  }

  > section {
    background: rgba(255, 255, 255, 0.78);
    border-color: rgba(15, 23, 42, 0.1);
    box-shadow: 0 28px 70px rgba(15, 23, 42, 0.16);
  }

  .brand-panel {
    background:
      radial-gradient(circle at top left, rgba(37, 99, 235, 0.16), transparent 38%),
      radial-gradient(circle at bottom right, rgba(14, 165, 233, 0.12), transparent 34%),
      rgba(255, 255, 255, 0.56);
  }

  &.register-theme .brand-panel {
    background:
      radial-gradient(circle at top left, rgba(20, 184, 166, 0.18), transparent 38%),
      radial-gradient(circle at bottom right, rgba(34, 197, 94, 0.15), transparent 34%),
      rgba(255, 255, 255, 0.62);
  }

  .brand-panel h1,
  .form-copy h2,
  label {
    color: #0f172a;
  }

  .brand-panel p,
  .form-copy p,
  .auth-switch {
    color: #475569;
  }

  .form-panel {
    background: rgba(255, 255, 255, 0.55);
  }

  .portal-row,
  .toggle-row {
    background: rgba(255, 255, 255, 0.8);
    border-color: rgba(15, 23, 42, 0.1);
  }

  input {
    background: rgba(255, 255, 255, 0.92);
    border-color: rgba(15, 23, 42, 0.12);
    color: #0f172a;
  }

  .portal-row button,
  .toggle-row button {
    color: #475569;
  }

  .portal-row button.active,
  .toggle-row button.active,
  .submit-btn {
    background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
    color: #ffffff;
    box-shadow: 0 18px 32px rgba(37, 99, 235, 0.22);
  }

  &.register-theme .portal-row button.active,
  &.register-theme .toggle-row button.active,
  &.register-theme .submit-btn {
    background: linear-gradient(135deg, #14b8a6 0%, #059669 100%);
    box-shadow: 0 18px 32px rgba(20, 184, 166, 0.22);
  }

  @media (max-width: 640px) {
    padding: 5.1rem 0.86rem 0.86rem;
  }
`;

function AuthNav({ onNavigate }) {
  return (
    <PublicNav>
      <button className="brand-button" type="button" onClick={() => onNavigate('home')} aria-label="Pocket Buddy home">
        <span className="logo-mark">PB</span>
        <span>Pocket Buddy</span>
      </button>
      <div className="nav-actions">
        <button type="button" onClick={() => onNavigate('about')}>About</button>
        <button type="button" onClick={() => onNavigate('login')}>Login</button>
        <button className="primary" type="button" onClick={() => onNavigate('register')}>Register</button>
      </div>
    </PublicNav>
  );
}

function LandingPage({ onNavigate, themeMode, onToggleTheme }) {
  return <HomePage onNavigate={onNavigate} themeMode={themeMode} onToggleTheme={onToggleTheme} />;
}

// eslint-disable-next-line no-unused-vars
function LegacyLandingPage({ onNavigate }) {
  const features = [
    { title: 'Easy Expense Tracking', text: 'Add and organize your daily expenses in seconds with smart categories.', icon: 'receipt' },
    { title: 'Monthly Budget Planning', text: 'Set spending limits and stay in control of your finances every month.', icon: 'target' },
    { title: 'Visual Spending Insights', text: 'Understand your spending habits through beautiful charts and reports.', icon: 'chart' },
    { title: 'Safe & Secure', text: 'Your financial data stays protected with secure authentication and encryption.', icon: 'shield' },
    { title: 'Access Anywhere', text: 'Manage your expenses anytime from mobile, tablet, or desktop.', icon: 'devices' },
    { title: 'Smart Reminders', text: 'Get reminders for bills, subscriptions, and important expenses.', icon: 'bell' },
  ];

  const stats = [
    ['₹50K+', 'Expenses Tracked'],
    ['1000+', 'Active Users'],
    ['99%', 'User Satisfaction'],
    ['Smart', 'Budget Insights'],
  ];

  const transactions = [
    ['Grocery Mart', 'Food', '-₹1,240'],
    ['Metro Card', 'Travel', '-₹480'],
    ['Freelance Pay', 'Income', '+₹18,000'],
    ['Cloud Music', 'Subscription', '-₹149'],
  ];

  const testimonials = [
    ['Aarav Mehta', 'Product Designer', 'Pocket Buddy completely changed how I manage my monthly expenses. The dashboard makes every decision clearer.'],
    ['Priya Sharma', 'Marketing Lead', 'Budget reminders and spending insights helped me save consistently without feeling restricted.'],
    ['Rohan Iyer', 'Startup Founder', 'It feels polished, fast, and trustworthy. I can see my cash flow at a glance from any device.'],
  ];

  return (
    <LandingShell>
      <PublicNav className="home-nav">
        <button className="brand-button" type="button" onClick={() => onNavigate('home')} aria-label="Pocket Buddy home">
          <span className="logo-mark"><PublicIcon name="wallet" /></span>
          <span>Pocket Buddy</span>
        </button>
        <div className="nav-actions">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <button type="button" onClick={() => onNavigate('about')}>About</button>
          <a href="#contact">Contact</a>
          <button type="button" onClick={() => onNavigate('login')}>Login</button>
          <button className="primary" type="button" onClick={() => onNavigate('register')}>Get Started</button>
        </div>
      </PublicNav>

      <section className="landing-hero" id="home">
        <div className="hero-copy">
          <span className="hero-badge">Track Smarter, Save Better</span>
          <h1>Your Money's New Best Friend</h1>
          <p>Track every rupee, control your budget, and save smarter with Pocket Buddy - the easiest way to manage personal finances.</p>
          <div className="hero-actions">
            <button className="hero-primary" type="button" onClick={() => onNavigate('register')}>Get Started</button>
            <a className="hero-secondary" href="#dashboard-preview">View Demo</a>
          </div>
        </div>
        <div className="hero-visual" aria-label="Pocket Buddy dashboard preview">
          <div className="floating-chip chip-one">
            <PublicIcon name="spark" />
            <span>Saved ₹8,450</span>
          </div>
          <div className="floating-chip chip-two">
            <PublicIcon name="bell" />
            <span>Bill due today</span>
          </div>
          <div className="dashboard-card hero-dashboard">
            <div className="dashboard-head">
              <div>
                <span>Monthly Overview</span>
                <strong>₹42,860</strong>
              </div>
              <span className="trend-pill">+18% saved</span>
            </div>
            <div className="hero-dashboard-grid">
              <div className="mini-card">
                <span>Budget Used</span>
                <strong>64%</strong>
                <div className="progress"><span style={{ width: '64%' }} /></div>
              </div>
              <div className="mini-card">
                <span>Savings Goal</span>
                <strong>₹18K</strong>
                <div className="progress green"><span style={{ width: '78%' }} /></div>
              </div>
            </div>
            <div className="analytics-row">
              <div className="donut-chart"><span>42%</span></div>
              <div className="bar-chart">
                {[48, 72, 38, 86, 58, 92].map((height, index) => (
                  <i key={height + index} style={{ height: `${height}%` }} />
                ))}
              </div>
            </div>
            <div className="transaction-strip">
              {transactions.slice(0, 3).map(([name, type, amount]) => (
                <div key={name}>
                  <span>{name}</span>
                  <small>{type}</small>
                  <strong className={amount.startsWith('+') ? 'income' : ''}>{amount}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="stats-section" aria-label="Pocket Buddy stats">
        {stats.map(([value, label], index) => (
          <article className="stat-card" key={label} style={{ animationDelay: `${index * 0.08}s` }}>
            <strong>{value}</strong>
            <span>{label}</span>
          </article>
        ))}
      </section>

      <section className="features-section" id="features">
        <div className="section-copy">
          <span>Features</span>
          <h2>Everything you need to manage money calmly</h2>
          <p>Simple daily tracking meets premium analytics, reminders, and secure access across every screen.</p>
        </div>
        <div className="feature-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.title}>
              <span className="feature-icon"><PublicIcon name={feature.icon} /></span>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="dashboard-preview-section" id="dashboard-preview">
        <div className="section-copy centered">
          <span>Dashboard Preview</span>
          <h2>A premium view of your financial life</h2>
        </div>
        <div className="preview-dashboard">
          <div className="preview-top">
            <div>
              <span>Balance</span>
              <strong>₹76,420</strong>
            </div>
            <div>
              <span>Monthly Spend</span>
              <strong>₹23,140</strong>
            </div>
            <div>
              <span>Goal Progress</span>
              <strong>78%</strong>
            </div>
          </div>
          <div className="preview-grid">
            <article className="preview-panel spend-panel">
              <div className="panel-title">
                <h3>Spending Split</h3>
                <span>May 2026</span>
              </div>
              <div className="large-donut"><span>Food<br />34%</span></div>
              <div className="legend-row"><i /> Food <i /> Travel <i /> Bills</div>
            </article>
            <article className="preview-panel analytics-panel">
              <div className="panel-title">
                <h3>Monthly Analytics</h3>
                <span>Last 6 months</span>
              </div>
              <div className="large-bars">
                {[42, 68, 54, 82, 63, 94, 74].map((height, index) => (
                  <span key={height + index} style={{ height: `${height}%` }} />
                ))}
              </div>
            </article>
            <article className="preview-panel transactions-panel">
              <div className="panel-title">
                <h3>Recent Transactions</h3>
                <span>Live</span>
              </div>
              {transactions.map(([name, type, amount]) => (
                <div className="transaction-row" key={name}>
                  <span className="transaction-icon"><PublicIcon name={amount.startsWith('+') ? 'spark' : 'receipt'} /></span>
                  <div>
                    <strong>{name}</strong>
                    <small>{type}</small>
                  </div>
                  <b className={amount.startsWith('+') ? 'income' : ''}>{amount}</b>
                </div>
              ))}
            </article>
            <article className="preview-panel savings-panel">
              <div className="panel-title">
                <h3>Savings Progress</h3>
                <span>Goal ₹25K</span>
              </div>
              <div className="savings-meter"><span /></div>
              <strong>₹19,500 saved</strong>
              <p>₹5,500 left to reach your monthly goal.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="testimonials-section">
        <div className="section-copy centered">
          <span>Testimonials</span>
          <h2>Loved by smarter spenders</h2>
        </div>
        <div className="testimonial-grid">
          {testimonials.map(([name, role, quote], index) => (
            <article className="testimonial-card" key={name}>
              <div className="testimonial-user">
                <div className={`avatar avatar-${index + 1}`} role="img" aria-label={`${name} profile image`}>
                  <span>{name.split(' ').map((part) => part[0]).join('')}</span>
                </div>
                <div>
                  <strong>{name}</strong>
                  <span>{role}</span>
                </div>
              </div>
              <div className="rating" aria-label="5 star rating">★★★★★</div>
              <p>"{quote}"</p>
            </article>
          ))}
        </div>
      </section>

      <section className="cta-section">
        <span>Track Smarter, Save Better</span>
        <h2>Start Managing Your Money Today</h2>
        <p>Take control of your finances with Pocket Buddy and build smarter spending habits.</p>
        <div className="hero-actions">
          <button className="hero-primary" type="button" onClick={() => onNavigate('register')}>Start Free</button>
          <a className="hero-secondary" href="#features">Explore Features</a>
        </div>
      </section>

      <footer className="landing-footer" id="contact">
        <div className="footer-brand">
          <div className="footer-logo"><span className="logo-mark"><PublicIcon name="wallet" /></span><strong>Pocket Buddy</strong></div>
          <p>Track every rupee, understand your habits, and save with confidence through a premium personal finance workspace.</p>
          <div className="social-row" aria-label="Social media links">
            <a href="#home" aria-label="Twitter"><PublicIcon name="twitter" /></a>
            <a href="#home" aria-label="LinkedIn"><PublicIcon name="linkedin" /></a>
            <a href="#home" aria-label="Instagram"><PublicIcon name="instagram" /></a>
          </div>
        </div>
        <div>
          <h3>Quick Links</h3>
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <button type="button" onClick={() => onNavigate('about')}>About</button>
          <a href="#contact">Contact</a>
        </div>
        <div>
          <h3>Features</h3>
          <a href="#features">Expense Tracking</a>
          <a href="#features">Budget Planning</a>
          <a href="#dashboard-preview">Analytics</a>
          <a href="#features">Smart Reminders</a>
        </div>
        <div>
          <h3>Contact</h3>
          <p>hello@pocketbuddy.in</p>
          <p>+91 98765 43210</p>
          <form className="newsletter">
            <label htmlFor="newsletter-email">Newsletter</label>
            <div>
              <input id="newsletter-email" type="email" placeholder="Email address" />
              <button type="submit" aria-label="Subscribe"><PublicIcon name="arrow" /></button>
            </div>
          </form>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Pocket Buddy. All rights reserved.</span>
          <div>
            <a href="#home">Privacy Policy</a>
            <a href="#home">Terms & Conditions</a>
          </div>
        </div>
      </footer>
    </LandingShell>
  );
}

function AboutLandingPage({ onNavigate }) {
  const highlights = [
    'Role-aware admin access',
    'Activity and session monitoring',
    'Transaction visibility',
    'Growth analytics',
  ];

  return (
    <AboutShell>
      <AuthNav onNavigate={onNavigate} />
      <main className="about-main">
        <section className="about-header">
          <span>About</span>
          <h1>About Our Platform</h1>
          <p>
            Pocket Buddy provides a polished admin management system for tracking admins,
            monitoring activity, reviewing access states, and understanding transaction
            growth from a single workspace.
          </p>
        </section>

        <section className="about-grid">
          <article>
            <h2>Mission</h2>
            <p>Help teams manage access and operational signals with clarity, speed, and confidence.</p>
          </article>
          <article>
            <h2>Vision</h2>
            <p>Create a dependable dashboard experience where every important admin action is easy to understand.</p>
          </article>
        </section>

        <section className="highlight-section">
          <h2>System Highlights</h2>
          <div className="highlight-grid">
            {highlights.map((item) => (
              <div className="highlight-card" key={item}>
                <span><PublicIcon name="check" /></span>
                <strong>{item}</strong>
              </div>
            ))}
          </div>
        </section>
      </main>
    </AboutShell>
  );
}

function PublicIcon({ name }) {
  const icons = {
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="4" /><path d="M20 8v6" /><path d="M23 11h-6" /></>,
    activity: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />,
    shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="M9 12l2 2 4-4" /></>,
    wallet: <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M16 10h.01" /><path d="M2 10h20" /></>,
    growth: <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></>,
    receipt: <><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2z" /><path d="M8 7h8" /><path d="M8 12h8" /><path d="M8 17h5" /></>,
    target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
    chart: <><path d="M3 3v18h18" /><rect x="7" y="10" width="3" height="7" rx="1" /><rect x="12" y="6" width="3" height="11" rx="1" /><rect x="17" y="12" width="3" height="5" rx="1" /></>,
    devices: <><rect x="3" y="4" width="13" height="10" rx="2" /><rect x="16" y="10" width="5" height="10" rx="1" /><path d="M8 20h5" /><path d="M10.5 14v6" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 7h18s-3 0-3-7" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></>,
    spark: <><path d="M13 2 3 14h8l-1 8 10-12h-8z" /></>,
    arrow: <><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></>,
    twitter: <path d="M22 4.01c-.8.5-1.6.8-2.6 1A4.3 4.3 0 0 0 12 8v1A10.2 10.2 0 0 1 3.6 4.7s-4 9 5 13a11.7 11.7 0 0 1-7 2c9 5 20 0 20-11.5 0-.3 0-.6-.1-.9A7.2 7.2 0 0 0 22 4.01z" />,
    linkedin: <><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></>,
    instagram: <><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></>,
    check: <polyline points="20 6 9 17 4 12" />,
  };

  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {icons[name] || icons.check}
    </svg>
  );
}

const PublicNav = styled.nav`
  position: fixed;
  top: clamp(0.64rem, 1.7vw, 1rem);
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  width: min(1180px, calc(100% - 2rem));
  min-height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.86rem;
  padding: 0.62rem 0.76rem;
  border: 1px solid rgba(255, 255, 255, 0.42);
  border-radius: 17px;
  background: rgba(255, 255, 255, 0.78);
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.16);
  backdrop-filter: blur(18px);

  &.home-nav {
    background: rgba(255, 255, 255, 0.18);
    border-color: rgba(255, 255, 255, 0.28);
    color: #ffffff;
  }

  .brand-button,
  .nav-actions button,
  .nav-actions a {
    border: none;
    background: transparent;
    color: inherit;
    cursor: pointer;
    font: inherit;
  }

  .brand-button {
    display: inline-flex;
    align-items: center;
    gap: 0.64rem;
    color: inherit;
    font-weight: 900;
  }

  .logo-mark {
    width: 37px;
    height: 37px;
    display: grid;
    place-items: center;
    border-radius: 11px;
    background: linear-gradient(135deg, #ffffff 0%, #dcfce7 100%);
    color: #4f46e5;
    box-shadow: 0 12px 26px rgba(15, 23, 42, 0.16);
  }

  &:not(.home-nav) .logo-mark {
    background: linear-gradient(135deg, #2563eb, #7c3aed);
    color: #ffffff;
  }

  .nav-actions {
    display: inline-flex;
    align-items: center;
    gap: 0.38rem;
  }

  .nav-actions button,
  .nav-actions a {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 35px;
    padding: 0.52rem 0.7rem;
    border-radius: 10px;
    font-weight: 800;
    transition: transform 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
  }

  .nav-actions button:hover,
  .nav-actions a:hover {
    transform: translateY(-1px);
    background: rgba(255, 255, 255, 0.18);
  }

  &:not(.home-nav) .nav-actions button:hover,
  &:not(.home-nav) .nav-actions a:hover {
    background: rgba(37, 99, 235, 0.08);
  }

  .nav-actions .primary {
    background: #ffffff;
    color: #4f46e5;
    box-shadow: 0 12px 28px rgba(15, 23, 42, 0.16);
  }

  &:not(.home-nav) .nav-actions .primary {
    background: linear-gradient(135deg, #2563eb, #7c3aed);
    color: #ffffff;
  }

  @media (max-width: 640px) {
    align-items: flex-start;
    flex-direction: column;
    border-radius: 15px;

    .nav-actions {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
    }

    .nav-actions button,
    .nav-actions a {
      padding-inline: 0.38rem;
      font-size: 0.72rem;
    }
  }
`;

const LandingShell = styled.div`
  min-height: 100vh;
  position: relative;
  z-index: 1;
  overflow: hidden;
  scroll-behavior: smooth;
  background:
    radial-gradient(circle at 12% 12%, rgba(34, 197, 94, 0.2), transparent 24%),
    radial-gradient(circle at 86% 18%, rgba(147, 51, 234, 0.35), transparent 25%),
    radial-gradient(circle at 72% 64%, rgba(37, 99, 235, 0.32), transparent 32%),
    linear-gradient(135deg, #07142f 0%, #111827 42%, #2e1065 100%);

  .landing-hero {
    width: min(1180px, calc(100% - 2rem));
    margin: 0 auto;
    display: grid;
    grid-template-columns: minmax(0, 0.92fr) minmax(360px, 1fr);
    gap: clamp(2rem, 6vw, 4.5rem);
    align-items: center;
    min-height: 96vh;
    padding: 8.2rem 0 3rem;
  }

  .hero-copy {
    max-width: 760px;
  }

  .hero-badge {
    display: inline-flex;
    align-items: center;
    width: fit-content;
    padding: 0.45rem 0.85rem;
    margin-bottom: 1.1rem;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.12);
    border: 1px solid rgba(255, 255, 255, 0.24);
    color: #ffffff;
    font-size: 0.78rem;
    font-weight: 900;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  h1 {
    max-width: 12ch;
    font-size: clamp(3rem, 7.4vw, 6.1rem);
    line-height: 0.95;
    margin-bottom: 1.1rem;
    letter-spacing: 0;
    color: #ffffff;
  }

  p {
    max-width: 52ch;
    color: rgba(255, 255, 255, 0.82);
    font-size: clamp(1rem, 2vw, 1.28rem);
    line-height: 1.65;
    margin-bottom: 1.7rem;
  }

  .hero-actions {
    display: flex;
    gap: 0.85rem;
    flex-wrap: wrap;
  }

  .hero-primary,
  .hero-secondary {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 52px;
    border-radius: 15px;
    padding: 0.9rem 1.35rem;
    border: 1px solid rgba(255, 255, 255, 0.26);
    font-weight: 900;
    cursor: pointer;
    transition: transform 0.22s ease, box-shadow 0.22s ease, background 0.22s ease;
  }

  .hero-primary {
    border-color: transparent;
    background: linear-gradient(135deg, #ffffff 0%, #dffdea 100%);
    color: #372078;
    box-shadow: 0 18px 36px rgba(15, 23, 42, 0.18);
  }

  .hero-secondary {
    background: rgba(255, 255, 255, 0.12);
    color: #ffffff;
  }

  .hero-primary:hover,
  .hero-secondary:hover,
  .feature-card:hover,
  .testimonial-card:hover,
  .preview-panel:hover,
  .stat-card:hover {
    transform: translateY(-4px);
  }

  .hero-visual {
    position: relative;
    min-height: 560px;
    display: grid;
    place-items: center;
    animation: riseIn 0.8s ease both;
  }

  .dashboard-card,
  .stat-card,
  .feature-card,
  .preview-dashboard,
  .testimonial-card,
  .cta-section {
    border: 1px solid rgba(255, 255, 255, 0.16);
    background: rgba(255, 255, 255, 0.09);
    box-shadow: 0 28px 70px rgba(0, 0, 0, 0.22);
    backdrop-filter: blur(20px);
  }

  .hero-dashboard {
    width: min(520px, 100%);
    border-radius: 30px;
    padding: clamp(1rem, 2vw, 1.35rem);
    color: #ffffff;
    transform: perspective(1100px) rotateY(-6deg) rotateX(4deg);
    animation: floatPanel 5s ease-in-out infinite;
  }

  .dashboard-head,
  .preview-top,
  .panel-title,
  .transaction-row,
  .testimonial-user,
  .footer-logo,
  .footer-bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  .dashboard-head span,
  .mini-card span,
  .preview-top span,
  .panel-title span,
  .transaction-row small,
  .testimonial-user span {
    color: rgba(255, 255, 255, 0.66);
  }

  .dashboard-head strong {
    display: block;
    margin-top: 0.25rem;
    font-size: clamp(2rem, 5vw, 3rem);
    color: #ffffff;
  }

  .trend-pill {
    padding: 0.55rem 0.72rem;
    border-radius: 999px;
    background: rgba(34, 197, 94, 0.16);
    border: 1px solid rgba(134, 239, 172, 0.3);
    color: #bbf7d0 !important;
    font-weight: 900;
  }

  .hero-dashboard-grid,
  .analytics-row,
  .preview-grid,
  .testimonial-grid,
  .stats-section,
  .feature-grid,
  .footer-bottom {
    display: grid;
    gap: 1rem;
  }

  .hero-dashboard-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    margin: 1rem 0;
  }

  .mini-card {
    min-height: 120px;
    padding: 1rem;
    border-radius: 20px;
    background: rgba(255, 255, 255, 0.1);
  }

  .mini-card strong {
    display: block;
    margin: 0.4rem 0 1rem;
    color: #ffffff;
    font-size: 1.8rem;
  }

  .progress,
  .savings-meter {
    height: 10px;
    overflow: hidden;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.12);
  }

  .progress span,
  .savings-meter span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, #8b5cf6, #38bdf8);
  }

  .progress.green span,
  .savings-meter span {
    background: linear-gradient(90deg, #22c55e, #a7f3d0);
  }

  .analytics-row {
    grid-template-columns: 0.78fr 1fr;
    align-items: stretch;
    margin-bottom: 1rem;
  }

  .donut-chart,
  .large-donut {
    aspect-ratio: 1;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: conic-gradient(#22c55e 0 42%, #8b5cf6 42% 72%, #38bdf8 72% 88%, rgba(255, 255, 255, 0.16) 88% 100%);
    position: relative;
  }

  .donut-chart::after,
  .large-donut::after {
    content: '';
    position: absolute;
    inset: 18%;
    border-radius: inherit;
    background: #111a38;
  }

  .donut-chart span,
  .large-donut span {
    position: relative;
    z-index: 1;
    font-weight: 900;
    color: #ffffff;
    text-align: center;
  }

  .bar-chart,
  .large-bars {
    min-height: 180px;
    display: flex;
    align-items: end;
    gap: 0.65rem;
    padding: 1rem;
    border-radius: 20px;
    background: rgba(255, 255, 255, 0.09);
  }

  .bar-chart i,
  .large-bars span {
    flex: 1;
    min-width: 10px;
    border-radius: 999px 999px 6px 6px;
    background: linear-gradient(180deg, #a78bfa, #22c55e);
    animation: barGrow 0.85s ease both;
  }

  .transaction-strip {
    display: grid;
    gap: 0.62rem;
  }

  .transaction-strip div {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 0.15rem 0.8rem;
    padding: 0.78rem;
    border-radius: 16px;
    background: rgba(255, 255, 255, 0.1);
  }

  .transaction-strip small {
    color: rgba(255, 255, 255, 0.6);
  }

  .transaction-strip strong,
  .transaction-row b {
    grid-row: span 2;
    align-self: center;
    color: #fecaca;
  }

  .income {
    color: #bbf7d0 !important;
  }

  .floating-chip {
    position: absolute;
    z-index: 2;
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    min-height: 48px;
    padding: 0.62rem 0.85rem;
    border-radius: 16px;
    background: rgba(255, 255, 255, 0.82);
    color: #1e1b4b;
    font-weight: 900;
    box-shadow: 0 22px 46px rgba(0, 0, 0, 0.2);
    animation: chipFloat 4s ease-in-out infinite;
  }

  .chip-one {
    top: 10%;
    left: 2%;
  }

  .chip-two {
    right: 0;
    bottom: 16%;
    animation-delay: 1.1s;
  }

  .features-section,
  .dashboard-preview-section,
  .testimonials-section,
  .cta-section,
  .stats-section,
  .landing-footer {
    width: min(1180px, calc(100% - 2rem));
    margin: 0 auto;
  }

  .stats-section {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    padding: 1rem 0 4rem;
  }

  .stat-card {
    min-height: 150px;
    border-radius: 22px;
    padding: 1.3rem;
    transition: transform 0.24s ease, border-color 0.24s ease;
    animation: statIn 0.7s ease both;
  }

  .stat-card strong {
    display: block;
    color: #ffffff;
    font-size: clamp(1.9rem, 4vw, 3rem);
    margin-bottom: 0.35rem;
  }

  .stat-card span {
    color: rgba(255, 255, 255, 0.72);
    font-weight: 800;
  }

  .features-section {
    padding: 2rem 0 5rem;
  }

  .section-copy {
    max-width: 720px;
    margin-bottom: 1.5rem;
  }

  .section-copy.centered {
    margin-inline: auto;
    text-align: center;
  }

  .section-copy span {
    color: #bbf7d0;
    font-weight: 900;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    font-size: 0.78rem;
  }

  .section-copy h2 {
    color: #ffffff;
    font-size: clamp(2rem, 4.2vw, 3.65rem);
    margin-top: 0.35rem;
  }

  .section-copy p {
    margin-top: 0.8rem;
    margin-bottom: 0;
  }

  .feature-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1rem;
  }

  .feature-card {
    min-height: 250px;
    border-radius: 24px;
    padding: 1.35rem;
    color: #ffffff;
    transition: transform 0.24s ease, box-shadow 0.24s ease, background 0.24s ease;
  }

  .feature-card:hover {
    background: rgba(255, 255, 255, 0.14);
    box-shadow: 0 32px 70px rgba(0, 0, 0, 0.26);
  }

  .feature-icon {
    width: 48px;
    height: 48px;
    display: grid;
    place-items: center;
    border-radius: 16px;
    background: rgba(187, 247, 208, 0.14);
    color: #bbf7d0;
    margin-bottom: 1rem;
  }

  .feature-card h3 {
    color: #ffffff;
    font-size: 1.18rem;
    margin-bottom: 0.65rem;
  }

  .feature-card p {
    color: rgba(255, 255, 255, 0.7);
    font-size: 0.96rem;
    line-height: 1.65;
    margin: 0;
  }

  .dashboard-preview-section,
  .testimonials-section {
    padding: 1rem 0 5rem;
  }

  .preview-dashboard {
    border-radius: 30px;
    padding: clamp(1rem, 2vw, 1.35rem);
  }

  .preview-top {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    margin-bottom: 1rem;
  }

  .preview-top div {
    min-height: 112px;
    padding: 1rem;
    border-radius: 20px;
    background: rgba(255, 255, 255, 0.1);
  }

  .preview-top strong {
    display: block;
    margin-top: 0.4rem;
    color: #ffffff;
    font-size: clamp(1.4rem, 3vw, 2.25rem);
  }

  .preview-grid {
    grid-template-columns: 0.9fr 1.2fr;
  }

  .preview-panel {
    min-height: 300px;
    border-radius: 24px;
    padding: 1.15rem;
    background: rgba(8, 14, 38, 0.55);
    border: 1px solid rgba(255, 255, 255, 0.12);
    transition: transform 0.24s ease, background 0.24s ease;
  }

  .preview-panel h3 {
    color: #ffffff;
    font-size: 1.05rem;
  }

  .spend-panel,
  .savings-panel {
    display: grid;
    gap: 1rem;
  }

  .large-donut {
    width: min(230px, 80%);
    margin: 0 auto;
  }

  .legend-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.55rem;
    flex-wrap: wrap;
    color: rgba(255, 255, 255, 0.72);
    font-weight: 800;
  }

  .legend-row i {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #22c55e;
  }

  .legend-row i:nth-of-type(2) {
    background: #8b5cf6;
  }

  .legend-row i:nth-of-type(3) {
    background: #38bdf8;
  }

  .large-bars {
    height: 235px;
    margin-top: 1rem;
  }

  .transaction-row {
    min-height: 64px;
    margin-top: 0.75rem;
    padding: 0.75rem;
    border-radius: 18px;
    background: rgba(255, 255, 255, 0.08);
  }

  .transaction-row div {
    flex: 1;
  }

  .transaction-row strong,
  .transaction-row small {
    display: block;
  }

  .transaction-icon {
    width: 42px;
    height: 42px;
    display: grid;
    place-items: center;
    flex-shrink: 0;
    border-radius: 14px;
    color: #bbf7d0;
    background: rgba(187, 247, 208, 0.14);
  }

  .savings-meter {
    height: 18px;
    margin-top: 3.5rem;
  }

  .savings-meter span {
    width: 78%;
  }

  .savings-panel > strong {
    color: #ffffff;
    font-size: 2rem;
  }

  .savings-panel p {
    margin: 0;
  }

  .testimonial-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .testimonial-card {
    min-height: 285px;
    border-radius: 24px;
    padding: 1.25rem;
    transition: transform 0.24s ease, background 0.24s ease;
  }

  .testimonial-card:hover {
    background: rgba(255, 255, 255, 0.13);
  }

  .avatar {
    width: 58px;
    height: 58px;
    display: grid;
    place-items: center;
    flex-shrink: 0;
    border-radius: 18px;
    background:
      linear-gradient(135deg, rgba(255, 255, 255, 0.18), rgba(255, 255, 255, 0.02)),
      linear-gradient(135deg, #38bdf8, #8b5cf6);
    color: #ffffff;
    font-weight: 900;
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.28);
  }

  .avatar-2 {
    background:
      linear-gradient(135deg, rgba(255, 255, 255, 0.18), rgba(255, 255, 255, 0.02)),
      linear-gradient(135deg, #22c55e, #0ea5e9);
  }

  .avatar-3 {
    background:
      linear-gradient(135deg, rgba(255, 255, 255, 0.18), rgba(255, 255, 255, 0.02)),
      linear-gradient(135deg, #f472b6, #7c3aed);
  }

  .testimonial-user {
    justify-content: flex-start;
  }

  .testimonial-user strong,
  .testimonial-user span {
    display: block;
  }

  .rating {
    margin: 1.2rem 0 0.8rem;
    color: #fde68a;
    letter-spacing: 0;
  }

  .testimonial-card p {
    margin: 0;
    line-height: 1.72;
  }

  .cta-section {
    display: grid;
    place-items: center;
    text-align: center;
    border-radius: 30px;
    padding: clamp(2rem, 6vw, 4rem);
    margin-bottom: 5rem;
  }

  .cta-section > span {
    color: #bbf7d0;
    font-weight: 900;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    font-size: 0.78rem;
  }

  .cta-section h2 {
    color: #ffffff;
    font-size: clamp(2.15rem, 5vw, 4.5rem);
    margin: 0.55rem 0 0.85rem;
  }

  .cta-section p {
    max-width: 58ch;
  }

  .landing-footer {
    display: grid;
    grid-template-columns: 1.35fr 0.72fr 0.82fr 1.08fr;
    gap: clamp(1.5rem, 4vw, 3rem);
    padding: clamp(2rem, 5vw, 3.5rem);
    margin-bottom: 1rem;
    border-radius: 30px 30px 0 0;
    background:
      linear-gradient(135deg, rgba(7, 20, 47, 0.96), rgba(46, 16, 101, 0.9)),
      radial-gradient(circle at 85% 10%, rgba(34, 197, 94, 0.18), transparent 28%);
    border: 1px solid rgba(255, 255, 255, 0.12);
    box-shadow: 0 -16px 60px rgba(0, 0, 0, 0.2);
  }

  .landing-footer h3,
  .footer-logo strong {
    color: #ffffff;
  }

  .landing-footer h3 {
    margin-bottom: 1rem;
    font-size: 1rem;
  }

  .landing-footer a,
  .landing-footer button {
    display: block;
    width: fit-content;
    margin-bottom: 0.68rem;
    border: none;
    background: transparent;
    color: rgba(255, 255, 255, 0.68);
    cursor: pointer;
    font-weight: 800;
    transition: color 0.2s ease, transform 0.2s ease;
  }

  .landing-footer a:hover,
  .landing-footer button:hover {
    color: #bbf7d0;
    transform: translateX(2px);
  }

  .footer-brand p,
  .landing-footer p {
    margin: 0.9rem 0 0;
    color: rgba(255, 255, 255, 0.66);
    line-height: 1.7;
  }

  .social-row {
    display: flex;
    gap: 0.6rem;
    margin-top: 1.2rem;
  }

  .social-row a {
    width: 38px;
    height: 38px;
    display: grid;
    place-items: center;
    border-radius: 12px;
    margin: 0;
    background: rgba(255, 255, 255, 0.08);
  }

  .newsletter label {
    display: block;
    margin: 1rem 0 0.55rem;
    color: #ffffff;
    font-weight: 900;
  }

  .newsletter div {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 0.5rem;
    padding: 0.45rem;
    border-radius: 16px;
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.14);
  }

  .newsletter input {
    min-width: 0;
    border: none;
    outline: none;
    background: transparent;
    color: #ffffff;
    padding: 0 0.5rem;
  }

  .newsletter input::placeholder {
    color: rgba(255, 255, 255, 0.48);
  }

  .newsletter button {
    width: 42px;
    height: 42px;
    display: grid;
    place-items: center;
    margin: 0;
    border-radius: 13px;
    color: #172554;
    background: #bbf7d0;
  }

  .footer-bottom {
    grid-column: 1 / -1;
    grid-template-columns: 1fr auto;
    padding-top: 1.4rem;
    border-top: 1px solid rgba(255, 255, 255, 0.12);
    color: rgba(255, 255, 255, 0.6);
  }

  .footer-bottom div {
    display: flex;
    gap: 1rem;
    flex-wrap: wrap;
  }

  .footer-bottom a {
    margin: 0;
  }

  @keyframes floatPanel {
    0%, 100% { transform: perspective(1100px) rotateY(-6deg) rotateX(4deg) translateY(0); }
    50% { transform: perspective(1100px) rotateY(-6deg) rotateX(4deg) translateY(-12px); }
  }

  @keyframes chipFloat {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px); }
  }

  @keyframes statIn {
    from { opacity: 0; transform: translateY(18px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes riseIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes barGrow {
    from { transform: scaleY(0.35); transform-origin: bottom; }
    to { transform: scaleY(1); transform-origin: bottom; }
  }

  @media (max-width: 1000px) {
    .landing-hero {
      grid-template-columns: 1fr;
      padding-top: 9rem;
    }

    .hero-copy {
      max-width: 860px;
    }

    .hero-visual {
      min-height: 480px;
    }

    .stats-section,
    .feature-grid,
    .preview-top,
    .testimonial-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .preview-grid,
    .landing-footer {
      grid-template-columns: 1fr 1fr;
    }
  }

  @media (max-width: 640px) {
    .landing-hero {
      padding-top: 12.5rem;
      min-height: auto;
    }

    .hero-visual {
      min-height: auto;
      padding: 1rem 0 0;
    }

    .hero-dashboard {
      transform: none;
      animation: none;
    }

    .floating-chip {
      display: none;
    }

    .analytics-row,
    .hero-dashboard-grid,
    .stats-section,
    .feature-grid,
    .preview-top,
    .preview-grid,
    .testimonial-grid,
    .landing-footer,
    .footer-bottom {
      grid-template-columns: 1fr;
    }

    .preview-dashboard,
    .cta-section,
    .landing-footer {
      border-radius: 24px;
    }

    .footer-bottom {
      justify-items: start;
    }
  }
`;

const AboutShell = styled.div`
  min-height: 100vh;
  color: #0f172a;

  .about-main {
    width: min(1080px, calc(100% - 2rem));
    margin: 0 auto;
    padding: 9rem 0 4rem;
  }

  .about-header {
    max-width: 820px;
    margin-bottom: 2rem;
  }

  .about-header span {
    color: #7c3aed;
    font-weight: 900;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    font-size: 0.78rem;
  }

  h1 {
    color: #0f172a;
    font-size: clamp(2.5rem, 7vw, 5.2rem);
    line-height: 0.98;
    margin: 0.7rem 0 1rem;
  }

  .about-header p {
    color: #475569;
    font-size: clamp(1rem, 2vw, 1.25rem);
    line-height: 1.75;
  }

  .about-grid,
  .highlight-grid {
    display: grid;
    gap: 1rem;
  }

  .about-grid {
    grid-template-columns: repeat(2, 1fr);
    margin-bottom: 2rem;
  }

  article,
  .highlight-card {
    border-radius: 24px;
    padding: 1.4rem;
    background: rgba(255, 255, 255, 0.82);
    border: 1px solid rgba(15, 23, 42, 0.08);
    box-shadow: 0 18px 44px rgba(15, 23, 42, 0.08);
  }

  h2 {
    color: #0f172a;
    margin-bottom: 0.6rem;
  }

  article p {
    color: #64748b;
    line-height: 1.65;
  }

  .highlight-section h2 {
    margin-bottom: 1rem;
  }

  .highlight-grid {
    grid-template-columns: repeat(4, 1fr);
  }

  .highlight-card {
    display: flex;
    align-items: center;
    gap: 0.8rem;
  }

  .highlight-card span {
    width: 42px;
    height: 42px;
    display: grid;
    place-items: center;
    border-radius: 14px;
    background: #ccfbf1;
    color: #0f766e;
    flex-shrink: 0;
  }

  .highlight-card strong {
    color: #334155;
  }

  @media (max-width: 900px) {
    .about-grid,
    .highlight-grid {
      grid-template-columns: 1fr;
    }
  }
`;

export default App;
