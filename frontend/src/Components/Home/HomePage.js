import React, { useEffect, useMemo, useState } from 'react';
import styled from 'styled-components';
import UserFooter from '../Dashboard/UserFooter';

const navItems = [
  ['home', 'Home'],
  ['about-tracker', 'About'],
  ['how-to-use', 'How It Works'],
  ['features', 'Features'],
  ['dashboard-preview', 'Preview'],
  ['faq', 'FAQ'],
];

const aboutCards = [
  ['Add Expenses', 'Record everyday spending with an amount, note, date, and category.', 'receipt'],
  ['Track Budget', 'Watch monthly limits and understand where your money is going.', 'target'],
  ['View Reports', 'Use clean summaries to compare income, expenses, and savings.', 'chart'],
  ['Save Money', 'Spot patterns early and build better habits without confusion.', 'wallet'],
];

const steps = [
  ['Create/Login Account', 'Start with a secure account so your expense history stays available.'],
  ['Add Your Expenses', 'Use the quick add flow to capture spending before you forget it.'],
  ['Select Categories', 'Group expenses by food, travel, bills, shopping, and more.'],
  ['Analyze Spending', 'Review simple charts and recent transactions in one place.'],
  ['Manage Budget Efficiently', 'Adjust monthly plans and keep savings goals visible.'],
];

const features = [
  ['Expense Analytics', 'Clear visual insights for daily, weekly, and monthly spending.', 'activity'],
  ['Monthly Reports', 'Simple summaries that make month-end review quick.', 'calendar'],
  ['Budget Management', 'Set targets and see progress before spending gets away from you.', 'target'],
  ['Category-wise Tracking', 'Understand which categories take the biggest share.', 'layers'],
  ['Secure Data', 'Account-based access keeps personal finance details protected.', 'shield'],
  ['Responsive Design', 'Use Pocket Buddy comfortably on mobile, tablet, and desktop.', 'devices'],
];

const recentExpenses = [
  ['Groceries', 'Food', 'Today', '-INR 1,240'],
  ['Metro Pass', 'Travel', 'Yesterday', '-INR 480'],
  ['Electricity', 'Bills', 'May 4', '-INR 2,100'],
  ['Freelance Pay', 'Income', 'May 1', '+INR 18,000'],
];

const testimonials = [
  ['Aarav Mehta', 'Freelancer', 'The dashboard made my daily spending obvious without making budgeting feel complicated.'],
  ['Priya Sharma', 'Marketing Lead', 'I finally know where my money goes each month. The category view is simple and useful.'],
  ['Rohan Iyer', 'Student', 'Quick add and recent expenses helped me build a tracking habit in the first week.'],
];

const faqs = [
  ['Is this expense tracker free?', 'Yes. You can create an account and start tracking everyday expenses for free.'],
  ['Can I track monthly expenses?', 'Yes. The dashboard and reports are designed around monthly expense and budget review.'],
  ['Is my data secure?', 'Your account uses authenticated access so your financial records are tied to your private login.'],
  ['Can I use it on mobile?', 'Yes. The homepage and app interface are responsive across phone, tablet, and desktop screens.'],
];

function HomePage({ onNavigate, themeMode, onToggleTheme }) {
  const [openFaq, setOpenFaq] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [counts, setCounts] = useState({ users: 0, expenses: 0, saved: 0 });

  const isDark = themeMode === 'dark';

  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 520);
    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const targets = { users: 1200, expenses: 50000, saved: 820000 };
    const duration = 1100;
    const startedAt = performance.now();
    let frameId;

    const tick = (now) => {
      const progress = Math.min((now - startedAt) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCounts({
        users: Math.round(targets.users * eased),
        expenses: Math.round(targets.expenses * eased),
        saved: Math.round(targets.saved * eased),
      });

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, []);

  const stats = useMemo(() => ([
    [counts.users.toLocaleString('en-IN') + '+', 'Total Users'],
    [counts.expenses.toLocaleString('en-IN') + '+', 'Expenses Tracked'],
    ['INR ' + counts.saved.toLocaleString('en-IN') + '+', 'Savings Planned'],
  ]), [counts]);

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFooterNavigate = (id) => {
    const map = {
      1: 'dashboard-preview',
      2: 'dashboard-preview',
      3: 'features',
      4: 'about-tracker',
      5: 'dashboard-preview',
    };
    scrollToSection(map[id] || 'home');
  };

  return (
    <HomeShell $isDark={isDark}>
      <nav className="home-nav" aria-label="Homepage navigation">
        <button className="brand-button" type="button" onClick={() => scrollToSection('home')} aria-label="Pocket Buddy home">
          <span className="brand-mark"><HomeIcon name="wallet" /></span>
          <span>Pocket Buddy</span>
        </button>
        <div className="nav-links">
          {navItems.map(([id, label]) => (
            <button key={id} type="button" onClick={() => scrollToSection(id)}>{label}</button>
          ))}
        </div>
        <div className="nav-actions">
          <button className="icon-button" type="button" onClick={onToggleTheme} aria-label="Toggle dark and light mode" title="Toggle theme">
            <HomeIcon name={isDark ? 'sun' : 'moon'} />
          </button>
          <button type="button" onClick={() => onNavigate('login')}>Login</button>
          <button className="primary-action" type="button" onClick={() => onNavigate('register')}>Get Started</button>
        </div>
      </nav>

      <main>
        <section className="hero-section section-wrap" id="home">
          <div className="hero-copy">
            <span className="eyebrow">Personal expense tracker</span>
            <h1>Track Your Expenses Easily & Manage Your Money Smarter</h1>
            <p>
              Pocket Buddy helps first-time users record daily expenses, organize spending by category,
              and understand budgets with clear reports. It keeps money decisions simple so you can spend
              thoughtfully, save consistently, and avoid end-of-month surprises.
            </p>
            <div className="hero-actions">
              <button className="primary-action large" type="button" onClick={() => onNavigate('register')}>Get Started</button>
              <button className="secondary-action large" type="button" onClick={() => setQuickAddOpen(true)}>Add Expense</button>
            </div>
          </div>

          <div className="dashboard-mockup" aria-label="Expense dashboard preview">
            <div className="mockup-top">
              <div>
                <span>Total Expenses</span>
                <strong>INR 42,860</strong>
              </div>
              <button type="button" onClick={() => setQuickAddOpen(true)}><HomeIcon name="plus" /> Quick Add</button>
            </div>
            <div className="metric-grid">
              <article><span>Income</span><strong>INR 76,420</strong></article>
              <article><span>Savings</span><strong>INR 18,900</strong></article>
              <article><span>Budget Used</span><strong>64%</strong></article>
            </div>
            <div className="chart-row">
              <div className="donut-chart"><span>34%<small>Food</small></span></div>
              <div className="bar-chart">
                {[42, 66, 48, 82, 58, 76].map((height, index) => (
                  <i key={height + index} style={{ height: `${height}%` }} />
                ))}
              </div>
            </div>
            <div className="recent-list compact">
              {recentExpenses.slice(0, 3).map(([name, category, date, amount]) => (
                <div className="expense-row" key={name}>
                  <span className="expense-icon"><HomeIcon name={amount.startsWith('+') ? 'spark' : 'receipt'} /></span>
                  <div>
                    <strong>{name}</strong>
                    <small>{category} - {date}</small>
                  </div>
                  <b className={amount.startsWith('+') ? 'income' : ''}>{amount}</b>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="stats-strip section-wrap" aria-label="Expense tracker counters">
          {stats.map(([value, label]) => (
            <article key={label}>
              <strong>{value}</strong>
              <span>{label}</span>
            </article>
          ))}
        </section>

        <SectionHeader id="about-tracker" eyebrow="About Expense Tracker" title="A simple way to understand every rupee" text="An expense tracker records what you spend, groups it into categories, totals your expenses, and shows whether your budget is on track." />
        <section className="card-grid four section-wrap">
          {aboutCards.map(([title, text, icon]) => (
            <article className="info-card" key={title}>
              <span className="card-icon"><HomeIcon name={icon} /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </section>

        <SectionHeader id="how-to-use" eyebrow="How To Use" title="Start tracking in five easy steps" text="The workflow is designed for beginners: sign in, add an expense, choose a category, review the chart, and adjust your budget." />
        <section className="timeline section-wrap">
          {steps.map(([title, text], index) => (
            <article key={title}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </article>
          ))}
        </section>

        <SectionHeader id="features" eyebrow="Features" title="Everything needed for daily expense control" text="Clean cards, helpful summaries, and responsive layouts keep the experience practical instead of overwhelming." />
        <section className="card-grid three section-wrap">
          {features.map(([title, text, icon]) => (
            <article className="feature-card" key={title}>
              <span className="card-icon"><HomeIcon name={icon} /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </section>

        <section className="preview-section section-wrap" id="dashboard-preview">
          <div>
            <span className="eyebrow">Dashboard Preview</span>
            <h2>Minimal reports that are easy to scan</h2>
            <p>Total expenses, income, savings, category breakdowns, and recent activity stay visible without clutter.</p>
          </div>
          <div className="preview-board">
            <div className="metric-grid">
              <article><span>Total Expenses</span><strong>INR 42,860</strong></article>
              <article><span>Income</span><strong>INR 76,420</strong></article>
              <article><span>Savings</span><strong>INR 18,900</strong></article>
            </div>
            <div className="preview-panels">
              <div className="panel large">
                <div className="panel-head"><strong>Expense Graphs</strong><span>Monthly</span></div>
                <div className="bar-chart tall">
                  {[36, 64, 44, 78, 52, 88, 69].map((height, index) => (
                    <i key={height + index} style={{ height: `${height}%` }} />
                  ))}
                </div>
              </div>
              <div className="panel">
                <div className="panel-head"><strong>Category Split</strong><span>May</span></div>
                <div className="donut-chart large-donut"><span>64%<small>Used</small></span></div>
              </div>
            </div>
          </div>
        </section>

        <section className="recent-section section-wrap">
          <div>
            <span className="eyebrow">Recent Expense Preview</span>
            <h2>Check the latest activity at a glance</h2>
          </div>
          <div className="recent-list">
            {recentExpenses.map(([name, category, date, amount]) => (
              <div className="expense-row" key={name}>
                <span className="expense-icon"><HomeIcon name={amount.startsWith('+') ? 'spark' : 'receipt'} /></span>
                <div>
                  <strong>{name}</strong>
                  <small>{category} - {date}</small>
                </div>
                <b className={amount.startsWith('+') ? 'income' : ''}>{amount}</b>
              </div>
            ))}
          </div>
        </section>

        <SectionHeader eyebrow="User Feedback" title="Trusted by people building better spending habits" text="Simple review cards help new visitors understand why the product is useful." />
        <section className="testimonial-grid section-wrap">
          {testimonials.map(([name, role, quote]) => (
            <article className="testimonial-card" key={name}>
              <div className="avatar">{name.split(' ').map((part) => part[0]).join('')}</div>
              <p>"{quote}"</p>
              <strong>{name}</strong>
              <span>{role}</span>
            </article>
          ))}
        </section>

        <section className="faq-section section-wrap" id="faq">
          <div>
            <span className="eyebrow">FAQ</span>
            <h2>Questions first-time users ask</h2>
          </div>
          <div className="faq-list">
            {faqs.map(([question, answer], index) => (
              <article className={openFaq === index ? 'open' : ''} key={question}>
                <button type="button" onClick={() => setOpenFaq(openFaq === index ? -1 : index)}>
                  <span>{question}</span>
                  <HomeIcon name="chevron" />
                </button>
                <p>{answer}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <div className="footer-wrap" id="contact">
        <UserFooter onNavigate={handleFooterNavigate} />
      </div>

      <button className="quick-add-button" type="button" onClick={() => setQuickAddOpen(true)} aria-label="Quick add expense">
        <HomeIcon name="plus" />
      </button>

      {showScrollTop && (
        <button className="scroll-top" type="button" onClick={() => scrollToSection('home')} aria-label="Scroll to top">
          <HomeIcon name="arrowUp" />
        </button>
      )}

      {quickAddOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setQuickAddOpen(false)}>
          <form className="quick-add-modal" onSubmit={(event) => { event.preventDefault(); setQuickAddOpen(false); onNavigate('register'); }} onMouseDown={(event) => event.stopPropagation()}>
            <div className="panel-head">
              <strong>Quick Add Expense</strong>
              <button type="button" onClick={() => setQuickAddOpen(false)} aria-label="Close quick add">x</button>
            </div>
            <label htmlFor="quick-title">Expense title</label>
            <input id="quick-title" placeholder="Example: Lunch" />
            <label htmlFor="quick-amount">Amount</label>
            <input id="quick-amount" placeholder="INR 250" />
            <label htmlFor="quick-category">Category</label>
            <select id="quick-category" defaultValue="Food">
              <option>Food</option>
              <option>Travel</option>
              <option>Bills</option>
              <option>Shopping</option>
            </select>
            <button className="primary-action" type="submit">Save After Signup</button>
          </form>
        </div>
      )}
    </HomeShell>
  );
}

function SectionHeader({ id, eyebrow, title, text }) {
  return (
    <section className="section-header section-wrap" id={id}>
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </section>
  );
}

function HomeIcon({ name }) {
  const icons = {
    wallet: <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M16 10h.01" /><path d="M2 10h20" /></>,
    receipt: <><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2z" /><path d="M8 7h8" /><path d="M8 12h8" /><path d="M8 17h5" /></>,
    target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
    chart: <><path d="M3 3v18h18" /><rect x="7" y="10" width="3" height="7" rx="1" /><rect x="12" y="6" width="3" height="11" rx="1" /><rect x="17" y="12" width="3" height="5" rx="1" /></>,
    activity: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />,
    calendar: <><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4" /><path d="M8 2v4" /><path d="M3 10h18" /></>,
    layers: <><path d="m12 2 9 5-9 5-9-5 9-5z" /><path d="m3 12 9 5 9-5" /><path d="m3 17 9 5 9-5" /></>,
    shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="M9 12l2 2 4-4" /></>,
    devices: <><rect x="3" y="4" width="13" height="10" rx="2" /><rect x="16" y="10" width="5" height="10" rx="1" /><path d="M8 20h5" /><path d="M10.5 14v6" /></>,
    spark: <path d="M13 2 3 14h8l-1 8 10-12h-8z" />,
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
    moon: <path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.5 6.5 0 0 0 9.8 9.8z" />,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" /></>,
    chevron: <path d="m6 9 6 6 6-6" />,
    arrowUp: <><path d="M12 19V5" /><path d="m5 12 7-7 7 7" /></>,
  };

  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[name] || icons.wallet}
    </svg>
  );
}

const HomeShell = styled.div`
  --home-bg: ${props => props.$isDark ? '#0b1416' : '#f7fbfa'};
  --home-surface: ${props => props.$isDark ? 'rgba(18, 32, 34, 0.86)' : 'rgba(255, 255, 255, 0.86)'};
  --home-surface-strong: ${props => props.$isDark ? 'rgba(22, 41, 43, 0.95)' : 'rgba(255, 255, 255, 0.96)'};
  --home-text: ${props => props.$isDark ? '#eefcf8' : '#132523'};
  --home-muted: ${props => props.$isDark ? 'rgba(238, 252, 248, 0.68)' : 'rgba(19, 37, 35, 0.68)'};
  --home-soft: ${props => props.$isDark ? 'rgba(87, 209, 141, 0.13)' : 'rgba(22, 140, 99, 0.09)'};
  --home-border: ${props => props.$isDark ? 'rgba(152, 210, 191, 0.16)' : 'rgba(20, 35, 32, 0.11)'};
  --home-shadow: ${props => props.$isDark ? 'rgba(0, 0, 0, 0.32)' : 'rgba(37, 72, 65, 0.13)'};
  min-height: 100vh;
  background:
    radial-gradient(circle at 12% 8%, ${props => props.$isDark ? 'rgba(87, 209, 141, 0.16)' : 'rgba(22, 140, 99, 0.12)'}, transparent 28%),
    radial-gradient(circle at 88% 18%, ${props => props.$isDark ? 'rgba(95, 189, 247, 0.12)' : 'rgba(95, 189, 247, 0.16)'}, transparent 30%),
    var(--home-bg);
  color: var(--home-text);
  scroll-behavior: smooth;

  .section-wrap,
  .footer-wrap {
    width: min(1160px, calc(100% - 2rem));
    margin: 0 auto;
  }

  .home-nav {
    position: sticky;
    top: 0.65rem;
    z-index: 20;
    width: min(1160px, calc(100% - 2rem));
    min-height: 60px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.72rem;
    padding: 0.52rem;
    border-radius: 16px;
    background: color-mix(in srgb, var(--home-surface-strong) 92%, transparent);
    border: 1px solid var(--home-border);
    box-shadow: 0 18px 42px var(--home-shadow);
    backdrop-filter: blur(18px);
  }

  .brand-button,
  .nav-links button,
  .nav-actions button,
  .hero-actions button,
  .mockup-top button,
  .quick-add-button,
  .scroll-top,
  .faq-list button,
  .quick-add-modal button {
    border: 0;
    cursor: pointer;
    font: inherit;
  }

  .brand-button {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    background: transparent;
    color: var(--home-text);
    font-weight: 900;
    white-space: nowrap;
  }

  .brand-mark,
  .card-icon,
  .expense-icon,
  .icon-button,
  .quick-add-button,
  .scroll-top {
    display: inline-grid;
    place-items: center;
    flex-shrink: 0;
  }

  .brand-mark {
    width: 37px;
    height: 37px;
    border-radius: 11px;
    background: var(--gradient-accent);
    color: #fff;
  }

  .nav-links,
  .nav-actions,
  .hero-actions {
    display: flex;
    align-items: center;
    gap: 0.46rem;
  }

  .nav-links button,
  .nav-actions button:not(.primary-action):not(.icon-button) {
    min-height: 35px;
    padding: 0.48rem 0.64rem;
    border-radius: 10px;
    background: transparent;
    color: var(--home-muted);
    font-weight: 800;
    transition: color 0.2s ease, background 0.2s ease;
  }

  .nav-links button:hover,
  .nav-actions button:not(.primary-action):not(.icon-button):hover {
    color: var(--home-text);
    background: var(--home-soft);
  }

  .icon-button {
    width: 37px;
    height: 37px;
    border-radius: 11px;
    background: var(--home-soft);
    color: var(--color-green);
  }

  .primary-action,
  .secondary-action {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 37px;
    padding: 0.58rem 0.86rem;
    border-radius: 11px;
    font-weight: 900;
    transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
  }

  .primary-action {
    background: var(--gradient-accent);
    color: #fff;
    box-shadow: 0 14px 28px color-mix(in srgb, var(--color-green) 22%, transparent);
  }

  .secondary-action {
    background: var(--home-surface-strong);
    border: 1px solid var(--home-border);
    color: var(--home-text);
  }

  .primary-action:hover,
  .secondary-action:hover,
  .info-card:hover,
  .feature-card:hover,
  .testimonial-card:hover {
    transform: translateY(-3px);
  }

  .large {
    min-height: 46px;
    padding-inline: 1.12rem;
  }

  .hero-section {
    display: grid;
    grid-template-columns: minmax(0, 0.95fr) minmax(360px, 1fr);
    align-items: center;
    gap: clamp(1.7rem, 4.4vw, 3.45rem);
    padding: clamp(3.4rem, 7.8vw, 6rem) 0 3rem;
  }

  .hero-copy {
    max-width: 680px;
  }

  .eyebrow {
    display: inline-flex;
    width: fit-content;
    margin-bottom: 0.72rem;
    padding: 0.32rem 0.62rem;
    border-radius: 999px;
    background: var(--home-soft);
    border: 1px solid color-mix(in srgb, var(--color-green) 22%, transparent);
    color: var(--color-green);
    font-size: 0.74rem;
    font-weight: 900;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  h1,
  h2,
  h3 {
    color: var(--home-text);
  }

  h1 {
    max-width: 13ch;
    font-size: clamp(2.25rem, 5.2vw, 4.55rem);
    line-height: 0.98;
    margin-bottom: 1rem;
  }

  h2 {
    font-size: clamp(1.72rem, 3.45vw, 2.78rem);
    line-height: 1.05;
  }

  p {
    color: var(--home-muted);
    line-height: 1.72;
  }

  .hero-copy p {
    max-width: 62ch;
    font-size: 0.96rem;
    margin-bottom: 1.25rem;
  }

  .dashboard-mockup,
  .info-card,
  .feature-card,
  .preview-board,
  .panel,
  .recent-list,
  .testimonial-card,
  .faq-list article,
  .stats-strip article,
  .quick-add-modal {
    border: 1px solid var(--home-border);
    background: var(--home-surface);
    box-shadow: 0 20px 48px var(--home-shadow);
    backdrop-filter: blur(18px);
  }

  .dashboard-mockup {
    border-radius: 24px;
    padding: clamp(0.86rem, 1.7vw, 1.15rem);
  }

  .mockup-top,
  .panel-head,
  .expense-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.86rem;
  }

  .mockup-top strong {
    display: block;
    margin-top: 0.3rem;
    font-size: clamp(1.8rem, 4vw, 2.75rem);
    color: var(--home-text);
  }

  .mockup-top span,
  .metric-grid span,
  .panel-head span,
  .expense-row small,
  .testimonial-card span {
    color: var(--home-muted);
  }

  .mockup-top button {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    min-height: 37px;
    padding: 0.52rem 0.7rem;
    border-radius: 11px;
    background: var(--home-soft);
    color: var(--color-green);
    font-weight: 900;
  }

  .metric-grid,
  .card-grid,
  .chart-row,
  .preview-panels,
  .testimonial-grid,
  .stats-strip {
    display: grid;
    gap: 0.86rem;
  }

  .metric-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    margin: 0.86rem 0;
  }

  .metric-grid article {
    min-height: 96px;
    padding: 0.86rem;
    border-radius: 16px;
    background: var(--home-soft);
    border: 1px solid var(--home-border);
  }

  .metric-grid strong {
    display: block;
    margin-top: 0.38rem;
    color: var(--home-text);
    font-size: 1.22rem;
  }

  .chart-row {
    grid-template-columns: 0.78fr 1fr;
    align-items: stretch;
    margin-bottom: 0.86rem;
  }

  .donut-chart {
    aspect-ratio: 1;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: conic-gradient(#168c63 0 34%, #5fbdf7 34% 64%, #f59e0b 64% 82%, rgba(148, 163, 184, 0.28) 82% 100%);
    position: relative;
  }

  .donut-chart::after {
    content: '';
    position: absolute;
    inset: 18%;
    border-radius: inherit;
    background: var(--home-surface-strong);
  }

  .donut-chart span {
    position: relative;
    z-index: 1;
    display: grid;
    text-align: center;
    color: var(--home-text);
    font-weight: 900;
  }

  .donut-chart small {
    color: var(--home-muted);
    font-weight: 800;
  }

  .bar-chart {
    min-height: 158px;
    display: flex;
    align-items: end;
    gap: 0.46rem;
    padding: 0.86rem;
    border-radius: 16px;
    background: var(--home-soft);
  }

  .bar-chart i {
    flex: 1;
    min-width: 9px;
    border-radius: 999px 999px 5px 5px;
    background: linear-gradient(180deg, #5fbdf7, #168c63);
    animation: barGrow 0.85s ease both;
  }

  .stats-strip {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    padding-bottom: 3rem;
  }

  .stats-strip article {
    border-radius: 19px;
    padding: 1.15rem;
  }

  .stats-strip strong {
    display: block;
    margin-bottom: 0.35rem;
    color: var(--home-text);
    font-size: clamp(1.7rem, 4vw, 2.8rem);
  }

  .stats-strip span {
    color: var(--home-muted);
    font-weight: 900;
  }

  .section-header {
    padding: 2.55rem 0 1rem;
    text-align: center;
  }

  .section-header p {
    max-width: 720px;
    margin: 0.72rem auto 0;
  }

  .card-grid.three {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .card-grid.four {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .info-card,
  .feature-card,
  .testimonial-card {
    min-height: 202px;
    border-radius: 19px;
    padding: 1.06rem;
    transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
  }

  .info-card:hover,
  .feature-card:hover,
  .testimonial-card:hover {
    border-color: color-mix(in srgb, var(--color-green) 34%, transparent);
    box-shadow: 0 24px 58px var(--home-shadow);
  }

  .card-icon {
    width: 42px;
    height: 42px;
    margin-bottom: 0.86rem;
    border-radius: 13px;
    background: var(--home-soft);
    color: var(--color-green);
  }

  .info-card h3,
  .feature-card h3 {
    margin-bottom: 0.55rem;
    font-size: 1.04rem;
  }

  .timeline {
    display: grid;
    gap: 0.76rem;
  }

  .timeline article {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 0.86rem;
    padding: 0.86rem;
    border-radius: 17px;
    background: var(--home-surface);
    border: 1px solid var(--home-border);
  }

  .timeline article > span {
    width: 40px;
    height: 40px;
    display: grid;
    place-items: center;
    border-radius: 12px;
    background: var(--gradient-accent);
    color: #fff;
    font-weight: 900;
  }

  .timeline h3 {
    margin-bottom: 0.3rem;
  }

  .preview-section,
  .recent-section,
  .faq-section {
    display: grid;
    grid-template-columns: minmax(260px, 0.68fr) minmax(0, 1.32fr);
    gap: clamp(1.28rem, 3.45vw, 2.55rem);
    align-items: start;
    padding-top: 3.4rem;
  }

  .preview-section > div:first-child p {
    margin-top: 0.68rem;
  }

  .preview-board,
  .recent-list,
  .faq-list {
    border-radius: 22px;
    padding: 0.86rem;
  }

  .preview-panels {
    grid-template-columns: 1.25fr 0.75fr;
  }

  .panel {
    border-radius: 17px;
    padding: 0.86rem;
    min-height: 228px;
  }

  .bar-chart.tall {
    min-height: 192px;
    margin-top: 0.86rem;
  }

  .large-donut {
    width: min(220px, 85%);
    margin: 1rem auto 0;
  }

  .recent-list {
    display: grid;
    gap: 0.64rem;
  }

  .recent-list.compact {
    padding: 0;
    border: 0;
    background: transparent;
    box-shadow: none;
    backdrop-filter: none;
  }

  .expense-row {
    min-height: 60px;
    padding: 0.68rem;
    border-radius: 15px;
    background: var(--home-soft);
  }

  .expense-icon {
    width: 37px;
    height: 37px;
    border-radius: 11px;
    background: var(--home-surface-strong);
    color: var(--color-green);
  }

  .expense-row div {
    flex: 1;
  }

  .expense-row strong,
  .expense-row small {
    display: block;
  }

  .expense-row b {
    color: #d64545;
  }

  .expense-row b.income {
    color: var(--color-green);
  }

  .testimonial-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .avatar {
    width: 48px;
    height: 48px;
    display: grid;
    place-items: center;
    margin-bottom: 0.86rem;
    border-radius: 14px;
    background: linear-gradient(135deg, #168c63, #5fbdf7);
    color: #fff;
    font-weight: 900;
  }

  .testimonial-card p {
    margin-bottom: 0.86rem;
  }

  .testimonial-card strong,
  .testimonial-card span {
    display: block;
  }

  .faq-section {
    padding-bottom: 3.4rem;
  }

  .faq-list {
    display: grid;
    gap: 0.64rem;
    background: transparent;
    box-shadow: none;
    border: 0;
    padding: 0;
  }

  .faq-list article {
    border-radius: 16px;
    overflow: hidden;
  }

  .faq-list button {
    width: 100%;
    min-height: 56px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.86rem;
    padding: 0.86rem;
    background: transparent;
    color: var(--home-text);
    font-weight: 900;
    text-align: left;
  }

  .faq-list p {
    max-height: 0;
    overflow: hidden;
    padding: 0 0.86rem;
    transition: max-height 0.25s ease, padding 0.25s ease;
  }

  .faq-list article.open p {
    max-height: 140px;
    padding: 0 0.86rem 0.86rem;
  }

  .footer-wrap {
    padding-bottom: 0.86rem;
  }

  .quick-add-button,
  .scroll-top {
    position: fixed;
    right: 1.06rem;
    z-index: 25;
    width: 46px;
    height: 46px;
    border-radius: 14px;
    color: #fff;
    background: var(--gradient-accent);
    box-shadow: 0 18px 34px var(--home-shadow);
  }

  .quick-add-button {
    bottom: 1.06rem;
  }

  .scroll-top {
    bottom: 4.55rem;
  }

  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 40;
    display: grid;
    place-items: center;
    padding: 0.86rem;
    background: rgba(0, 0, 0, 0.42);
  }

  .quick-add-modal {
    width: min(430px, 100%);
    display: grid;
    gap: 0.64rem;
    padding: 1rem;
    border-radius: 19px;
  }

  .quick-add-modal .panel-head button {
    width: 30px;
    height: 30px;
    border-radius: 10px;
    background: var(--home-soft);
    color: var(--home-text);
  }

  .quick-add-modal label {
    color: var(--home-text);
    font-weight: 900;
  }

  .quick-add-modal input,
  .quick-add-modal select {
    width: 100%;
    min-height: 39px;
    border: 1px solid var(--home-border);
    border-radius: 11px;
    padding: 0.6rem 0.72rem;
    background: var(--home-surface-strong);
    color: var(--home-text);
    outline: none;
  }

  @keyframes barGrow {
    from { transform: scaleY(0.4); transform-origin: bottom; }
    to { transform: scaleY(1); transform-origin: bottom; }
  }

  @media (max-width: 1040px) {
    .nav-links {
      display: none;
    }

    .hero-section,
    .preview-section,
    .recent-section,
    .faq-section {
      grid-template-columns: 1fr;
    }

    .hero-copy {
      max-width: 820px;
    }

    h1 {
      max-width: 15ch;
    }

    .card-grid.four,
    .card-grid.three,
    .testimonial-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 720px) {
    .home-nav {
      align-items: flex-start;
      flex-direction: column;
    }

    .nav-actions {
      width: 100%;
      flex-wrap: wrap;
    }

    .hero-section {
      padding-top: 2.1rem;
    }

    .metric-grid,
    .chart-row,
    .stats-strip,
    .preview-panels,
    .card-grid.four,
    .card-grid.three,
    .testimonial-grid {
      grid-template-columns: 1fr;
    }

    .hero-actions {
      align-items: stretch;
      flex-direction: column;
    }

    .large {
      width: 100%;
    }

    .dashboard-mockup,
    .preview-board,
    .recent-list {
      border-radius: 19px;
    }

    .quick-add-button,
    .scroll-top {
      right: 0.86rem;
    }
  }
`;

export default HomePage;
