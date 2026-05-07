import React from 'react';
import styled from 'styled-components';

/* ── Inline SVG social icons (no extra dep needed) ── */
const TwitterIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="18" height="18">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.259 5.632zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const LinkedInIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="18" height="18">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="18" height="18">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
  </svg>
);

const GithubIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="18" height="18">
    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.335-1.755-1.335-1.755-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
  </svg>
);

const WalletIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" width="18" height="18">
    <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
    <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
    <path d="M18 12a2 2 0 0 0 0 4h4v-4z" />
  </svg>
);

const MailIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" width="15" height="15">
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);

const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" width="15" height="15">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.07 9.81 19.79 19.79 0 0 1 1 1.18 2 2 0 0 1 3 0h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 7.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21 15l.92.92z" />
  </svg>
);

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" width="15" height="15">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

/* ── Component ── */
function UserFooter({ onNavigate, currentUser }) {
  const year = new Date().getFullYear();

  const quickLinks = [
    { label: 'Dashboard', id: 1 },
    { label: 'Income',    id: 2 },
    { label: 'Expenses',  id: 3 },
    { label: 'About',     id: 4 },
    { label: 'Reports',   id: 5 },
  ];

  const resources = [
    'Expense Tracking',
    'Income Management',
    'Budget Planning',
    'Financial Reports',
    'Smart Analytics',
  ];

  return (
    <FooterStyled aria-label="Site footer">
      {/* Top glow divider */}
      <div className="footer-glow" aria-hidden="true" />

      <div className="footer-inner">

        {/* ── Brand column ── */}
        <div className="footer-brand">
          <div className="brand-logo">
            <span className="logo-mark"><WalletIcon /></span>
            <strong>Pocket Buddy</strong>
          </div>
          <p className="brand-tagline">
            Track every rupee, understand your habits, and save with confidence — your complete personal finance workspace.
          </p>

          <div className="social-row" aria-label="Social media links">
            <a href="#home" className="social-link" aria-label="Twitter / X" rel="noopener noreferrer">
              <TwitterIcon />
            </a>
            <a href="#home" className="social-link" aria-label="LinkedIn" rel="noopener noreferrer">
              <LinkedInIcon />
            </a>
            <a href="#home" className="social-link" aria-label="Instagram" rel="noopener noreferrer">
              <InstagramIcon />
            </a>
            <a href="#home" className="social-link" aria-label="GitHub" rel="noopener noreferrer">
              <GithubIcon />
            </a>
          </div>
        </div>

        {/* ── Quick links ── */}
        <div className="footer-col">
          <h3 className="col-heading">Quick Links</h3>
          <nav aria-label="Footer navigation">
            {quickLinks.map(({ label, id }) => (
              <button
                key={id}
                type="button"
                className="footer-link"
                onClick={() => onNavigate?.(id)}
                aria-label={`Navigate to ${label}`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>

        {/* ── Features ── */}
        <div className="footer-col">
          <h3 className="col-heading">Features</h3>
          <nav aria-label="Features links">
            {resources.map((res) => (
              <span key={res} className="footer-link muted">{res}</span>
            ))}
          </nav>
        </div>

        {/* ── Contact ── */}
        <div className="footer-col contact-col">
          <h3 className="col-heading">Contact</h3>
          <div className="contact-item">
            <MailIcon />
            <span>hello@pocketbuddy.in</span>
          </div>
          <div className="contact-item">
            <PhoneIcon />
            <span>+91 98765 43210</span>
          </div>

          <div className="newsletter">
            <p className="newsletter-label">Stay updated</p>
            <form className="newsletter-form" onSubmit={(e) => e.preventDefault()} aria-label="Newsletter subscription">
              <input
                id="user-footer-newsletter"
                type="email"
                placeholder="Enter your email"
                aria-label="Email address for newsletter"
              />
              <button type="submit" aria-label="Subscribe to newsletter">
                <ArrowIcon />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div className="footer-bottom">
        <span className="copyright">
          © {year} <strong>Pocket Buddy</strong>. All rights reserved.
        </span>
        {currentUser?.name && (
          <span className="user-badge">
            Signed in as <strong>{currentUser.name}</strong>
          </span>
        )}
        <div className="legal-links">
          <a href="#home">Privacy Policy</a>
          <span className="dot" aria-hidden="true">·</span>
          <a href="#home">Terms of Service</a>
        </div>
      </div>
    </FooterStyled>
  );
}

/* ── Styles ── */
const FooterStyled = styled.footer`
  position: relative;
  margin-top: 2.5rem;
  border-radius: 24px;
  overflow: hidden;
  border: 1px solid var(--color-border-strong);
  background: var(--gradient-surface);
  box-shadow: 0 20px 50px var(--color-shadow);

  /* top accent glow */
  .footer-glow {
    height: 2px;
    background: linear-gradient(90deg,
      transparent 0%,
      var(--color-green) 30%,
      var(--color-accent) 60%,
      transparent 100%
    );
    opacity: 0.6;
  }

  /* ── Inner grid ── */
  .footer-inner {
    display: grid;
    grid-template-columns: 1.6fr 1fr 1fr 1.4fr;
    gap: 2.5rem;
    padding: 2.5rem 2.25rem 2rem;
    align-items: start;
  }

  /* ── Brand ── */
  .brand-logo {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    margin-bottom: 0.9rem;
  }

  .logo-mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: var(--gradient-accent);
    color: #fff;
    flex-shrink: 0;
  }

  .brand-logo strong {
    font-size: 1.05rem;
    font-weight: 800;
    font-family: var(--font-heading);
    color: var(--primary-color);
    letter-spacing: -0.01em;
  }

  .brand-tagline {
    color: var(--primary-color2);
    font-size: 0.815rem;
    line-height: 1.7;
    max-width: 28ch;
    margin-bottom: 1.35rem;
  }

  /* ── Social icons ── */
  .social-row {
    display: flex;
    gap: 0.55rem;
  }

  .social-link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid var(--color-border);
    color: var(--primary-color2);
    transition: background 0.2s ease, color 0.2s ease, transform 0.18s ease, border-color 0.2s ease;
    text-decoration: none;
  }

  .social-link:hover {
    background: rgba(82, 214, 154, 0.14);
    border-color: var(--color-green);
    color: var(--color-green);
    transform: translateY(-2px);
  }

  /* ── Columns ── */
  .footer-col {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  .col-heading {
    font-size: 0.75rem;
    font-weight: 900;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--color-green);
    font-family: var(--font-heading);
    margin-bottom: 0.4rem;
  }

  /* ── Links ── */
  .footer-link {
    display: block;
    background: none;
    border: none;
    padding: 0;
    text-align: left;
    font-size: 0.845rem;
    color: var(--primary-color2);
    cursor: pointer;
    font-family: var(--font-body);
    transition: color 0.18s ease, transform 0.15s ease;
    position: relative;
    width: fit-content;
  }

  .footer-link::after {
    content: '';
    position: absolute;
    left: 0;
    bottom: -1px;
    width: 0;
    height: 1px;
    background: var(--color-green);
    transition: width 0.22s ease;
  }

  .footer-link:hover {
    color: var(--color-green);
    transform: translateX(3px);
  }

  .footer-link:hover::after {
    width: 100%;
  }

  .footer-link.muted {
    cursor: default;
    pointer-events: none;
    color: var(--primary-color3);
  }

  .footer-link.muted::after {
    display: none;
  }

  /* ── Contact ── */
  .contact-item {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    color: var(--primary-color2);
    font-size: 0.83rem;
  }

  .contact-item svg {
    color: var(--color-green);
    flex-shrink: 0;
  }

  /* ── Newsletter ── */
  .newsletter {
    margin-top: 0.75rem;
  }

  .newsletter-label {
    font-size: 0.75rem;
    font-weight: 700;
    color: var(--primary-color3);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    margin-bottom: 0.55rem;
  }

  .newsletter-form {
    display: flex;
    gap: 0;
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid var(--color-border-strong);
    background: var(--color-input-bg);
    transition: border-color 0.2s ease;
  }

  .newsletter-form:focus-within {
    border-color: var(--color-green);
  }

  .newsletter-form input {
    flex: 1;
    padding: 0.6rem 0.85rem;
    background: none;
    border: none;
    outline: none;
    color: var(--primary-color);
    font-size: 0.81rem;
    min-width: 0;
  }

  .newsletter-form input::placeholder {
    color: var(--primary-color3);
  }

  .newsletter-form button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0 0.9rem;
    background: var(--gradient-accent);
    border: none;
    color: #fff;
    cursor: pointer;
    transition: opacity 0.2s ease;
    min-height: 36px;
  }

  .newsletter-form button:hover {
    opacity: 0.88;
  }

  /* ── Bottom bar ── */
  .footer-bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.75rem;
    padding: 1rem 2.25rem 1.35rem;
    border-top: 1px solid var(--color-border);
    font-size: 0.78rem;
    color: var(--primary-color3);
  }

  .copyright strong {
    color: var(--color-green);
  }

  .user-badge {
    background: rgba(82, 214, 154, 0.1);
    border: 1px solid rgba(82, 214, 154, 0.22);
    color: var(--color-green);
    padding: 3px 10px;
    border-radius: 999px;
    font-size: 0.74rem;
  }

  .user-badge strong {
    font-weight: 700;
  }

  .legal-links {
    display: flex;
    align-items: center;
    gap: 0.65rem;
  }

  .legal-links a {
    color: var(--primary-color3);
    text-decoration: none;
    transition: color 0.18s ease;
  }

  .legal-links a:hover {
    color: var(--color-green);
  }

  .dot {
    opacity: 0.5;
  }

  /* ── Responsive ── */
  @media (max-width: 1040px) {
    .footer-inner {
      grid-template-columns: 1fr 1fr;
      gap: 2rem;
    }

    .footer-brand {
      grid-column: 1 / -1;
    }
  }

  @media (max-width: 640px) {
    border-radius: 18px;
    margin-top: 2rem;

    .footer-inner {
      grid-template-columns: 1fr;
      padding: 2rem 1.35rem 1.5rem;
      gap: 1.75rem;
    }

    .footer-brand {
      grid-column: auto;
    }

    .brand-tagline {
      max-width: 100%;
    }

    .footer-bottom {
      flex-direction: column;
      align-items: flex-start;
      padding: 1rem 1.35rem 1.25rem;
      gap: 0.6rem;
    }
  }

  @media (max-width: 420px) {
    .newsletter-form {
      flex-direction: column;
    }

    .newsletter-form button {
      padding: 0.55rem;
      justify-content: center;
    }
  }
`;

export default UserFooter;
