import React from 'react'
import styled from 'styled-components'
import { InnerLayout } from '../../styles/Layouts'

function About() {
    const stats = [
        { num: '10K+', label: 'Active Users' },
        { num: '₹50Cr+', label: 'Tracked' },
        { num: '4.8★', label: 'User Rating' },
        { num: 'Free', label: 'Always' },
    ]

    const cards = [
        {
            icon: '🧑‍🤝‍🧑',
            bg: '#EEEDFE',
            title: 'Who We Are',
            text: 'A team passionate about making personal finance simple and stress-free for everyone — beginners to pros.',
        },
        {
            icon: '🎯',
            bg: '#E6F1FB',
            title: 'Our Mission',
            text: 'Empower every individual to take control of their money through clean, smart, and accessible tools.',
        },
        {
            icon: '💡',
            bg: '#FAEEDA',
            title: 'Our Vision',
            text: 'A world where financial stress is rare — because good tools make good habits easy to build.',
        },
    ]

    const features = [
        { icon: '🧾', name: 'Track Expenses',    desc: 'Log daily spending instantly with categories and notes.',              bg: '#EAF3DE' },
        { icon: '📈', name: 'Income & Savings',  desc: 'Monitor multiple income streams and savings goals.',                   bg: '#E6F1FB' },
        { icon: '📅', name: 'Monthly Budgets',   desc: 'Set limits per category and get alerted before you overspend.',       bg: '#FAEEDA' },
        { icon: '📊', name: 'Financial Reports', desc: 'Visual charts and summaries for each week or month.',                  bg: '#EEEDFE' },
        { icon: '🖥️', name: 'Simple Dashboard',  desc: 'All your key numbers at a glance — clean and clutter-free.',          bg: '#E1F5EE' },
        { icon: '🔔', name: 'Spending Alerts',   desc: "Smart notifications when you're close to your budget limit.",         bg: '#FCEBEB' },
        { icon: '📱', name: 'Mobile Friendly',   desc: 'Works seamlessly on any device — phone, tablet, or desktop.',         bg: '#FBEAF0' },
        { icon: '🔒', name: 'Secure & Private',  desc: 'Your financial data is encrypted and never shared.',                  bg: '#F1EFE8' },
    ]

    const team = [
        { initials: 'AK', name: 'Aryan K.',  role: 'Founder & Developer', tag: 'Full-stack', tagBg: '#EEEDFE', tagColor: '#3C3489', avaBg: '#EEEDFE', avaColor: '#534AB7' },
        { initials: 'PR', name: 'Priya R.',  role: 'UI/UX Designer',      tag: 'Design',     tagBg: '#E1F5EE', tagColor: '#085041', avaBg: '#E1F5EE', avaColor: '#0F6E56' },
        { initials: 'SM', name: 'Sahil M.',  role: 'Backend Engineer',    tag: 'Backend',    tagBg: '#FAEEDA', tagColor: '#633806', avaBg: '#FAEEDA', avaColor: '#854F0B' },
        { initials: 'NJ', name: 'Neha J.',   role: 'Finance Advisor',     tag: 'Finance',    tagBg: '#FAECE7', tagColor: '#712B13', avaBg: '#FAECE7', avaColor: '#993C1D' },
    ]

    return (
        <AboutStyled>
            <InnerLayout>

                {/* ── Hero ── */}
                <section className="hero-section">
                    <span className="badge">💼 About Pocket Buddy</span>
                    <h1>Smart Expense Tracking<br />Made Simple</h1>
                    <p className="hero-desc">
                        Pocket Buddy is a modern expense tracker designed to help you manage
                        finances with ease — track expenses, monitor income, create budgets,
                        and build better saving habits.
                    </p>

                    <div className="stats-row">
                        {stats.map((s, i) => (
                            <div className="stat-pill" key={i}>
                                <span className="stat-num">{s.num}</span>
                                <span className="stat-lbl">{s.label}</span>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ── About Cards ── */}
                <section className="about-section">
                    {cards.map((c, i) => (
                        <div className="about-card" key={i}>
                            <div className="card-icon-wrap" style={{ background: c.bg }}>{c.icon}</div>
                            <h2>{c.title}</h2>
                            <p>{c.text}</p>
                        </div>
                    ))}
                </section>

                {/* ── Features ── */}
                <section className="features-section">
                    <span className="sec-label">Features</span>
                    <h2 className="section-title">What We Offer</h2>
                    <p className="section-sub">Everything you need to stay on top of your money — in one place.</p>

                    <div className="features-grid">
                        {features.map((f, i) => (
                            <div className="feat-card" key={i}>
                                <div className="feat-icon-wrap" style={{ background: f.bg }}>{f.icon}</div>
                                <span className="feat-name">{f.name}</span>
                                <p className="feat-desc">{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ── Team ── */}
                <section className="team-section">
                    <span className="sec-label">Our Team</span>
                    <h2 className="section-title">Meet the People Behind Pocket Buddy</h2>
                    <p className="section-sub">A small, passionate team on a mission to make finance stress-free.</p>

                    <div className="team-grid">
                        {team.map((m, i) => (
                            <div className="member-card" key={i}>
                                <div className="avatar" style={{ background: m.avaBg, color: m.avaColor }}>{m.initials}</div>
                                <div className="member-info">
                                    <span className="member-name">{m.name}</span>
                                    <span className="member-role">{m.role}</span>
                                </div>
                                <span className="member-tag" style={{ background: m.tagBg, color: m.tagColor }}>{m.tag}</span>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ── CTA ── */}
                <section className="cta-section">
                    <p>Ready to take control of your finances? Start tracking today — it's free.</p>
                    <button className="cta-btn">🚀 Get Started Free</button>
                </section>

            </InnerLayout>
        </AboutStyled>
    )
}

const AboutStyled = styled.div`
    width: 100%;

    /* ─────────────── Hero ─────────────── */
    .hero-section {
        text-align: center;
        padding: 3.5rem 0 2rem;
    }

    .badge {
        display: inline-block;
        background: rgba(99, 153, 34, 0.12);
        color: var(--color-green);
        font-size: 0.78rem;
        font-weight: 600;
        padding: 4px 14px;
        border-radius: 999px;
        margin-bottom: 1rem;
        letter-spacing: 0.4px;
    }

    .hero-section h1 {
        font-size: clamp(2rem, 4.5vw, 3.5rem);
        line-height: 1.22;
        margin-bottom: 1.2rem;
        color: var(--primary-color);
    }

    .hero-desc {
        color: var(--primary-color2);
        font-size: 1rem;
        line-height: 1.8;
        max-width: 580px;
        margin: 0 auto 2rem;
    }

    /* ─────────────── Stats ─────────────── */
    .stats-row {
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        gap: 12px;
    }

    .stat-pill {
        display: flex;
        flex-direction: column;
        align-items: center;
        background: var(--color-card);
        border: 1px solid var(--color-border);
        border-radius: 14px;
        padding: 0.75rem 1.5rem;
        min-width: 100px;
    }

    .stat-num {
        font-size: 1.4rem;
        font-weight: 700;
        color: var(--primary-color);
    }

    .stat-lbl {
        font-size: 0.75rem;
        color: var(--primary-color2);
        margin-top: 2px;
    }

    /* ─────────────── About Cards ─────────────── */
    .about-section {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        gap: 1.25rem;
        margin-top: 2.5rem;
    }

    .about-card {
        padding: 1.75rem;
        border-radius: 20px;
        background: var(--color-card);
        border: 1px solid var(--color-border);
        box-shadow: 0 8px 24px var(--color-shadow);
        transition: transform 0.2s ease;
    }

    .about-card:hover {
        transform: translateY(-4px);
    }

    .card-icon-wrap {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 44px;
        height: 44px;
        border-radius: 12px;
        font-size: 1.2rem;
        margin-bottom: 0.85rem;
    }

    .about-card h2 {
        font-size: 1.15rem;
        margin-bottom: 0.6rem;
        color: var(--primary-color);
    }

    .about-card p {
        color: var(--primary-color2);
        font-size: 0.875rem;
        line-height: 1.75;
    }

    /* ─────────────── Shared Section Header ─────────────── */
    .sec-label {
        display: inline-block;
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--color-green);
        background: rgba(99, 153, 34, 0.1);
        padding: 3px 12px;
        border-radius: 999px;
        margin-bottom: 0.5rem;
    }

    .section-title {
        font-size: 1.4rem;
        font-weight: 600;
        color: var(--primary-color);
        margin-bottom: 0.35rem;
    }

    .section-sub {
        color: var(--primary-color2);
        font-size: 0.875rem;
        margin-bottom: 1.5rem;
    }

    /* ─────────────── Features ─────────────── */
    .features-section {
        margin-top: 3rem;
    }

    .features-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 12px;
    }

    .feat-card {
        display: flex;
        flex-direction: column;
        gap: 8px;
        background: var(--color-card);
        border: 1px solid var(--color-border);
        border-radius: 16px;
        padding: 1.1rem 1rem;
        transition: transform 0.18s ease;
    }

    .feat-card:hover {
        transform: translateY(-3px);
    }

    .feat-icon-wrap {
        width: 42px;
        height: 42px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.2rem;
    }

    .feat-name {
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--primary-color);
    }

    .feat-desc {
        font-size: 0.78rem;
        color: var(--primary-color2);
        line-height: 1.55;
    }

    /* ─────────────── Team ─────────────── */
    .team-section {
        margin-top: 3rem;
    }

    .team-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
        gap: 14px;
    }

    .member-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        background: var(--color-card);
        border: 1px solid var(--color-border);
        border-radius: 20px;
        padding: 1.75rem 1rem;
        text-align: center;
        transition: transform 0.18s ease;
    }

    .member-card:hover {
        transform: translateY(-4px);
    }

    .avatar {
        width: 64px;
        height: 64px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.2rem;
        font-weight: 600;
    }

    .member-info {
        display: flex;
        flex-direction: column;
        gap: 3px;
    }

    .member-name {
        font-size: 0.95rem;
        font-weight: 600;
        color: var(--primary-color);
    }

    .member-role {
        font-size: 0.78rem;
        color: var(--primary-color2);
    }

    .member-tag {
        font-size: 0.7rem;
        font-weight: 500;
        padding: 3px 12px;
        border-radius: 999px;
    }

    /* ─────────────── CTA ─────────────── */
    .cta-section {
        margin-top: 3rem;
        margin-bottom: 1rem;
        text-align: center;
        background: var(--color-card);
        border: 1px solid var(--color-border);
        border-radius: 20px;
        padding: 2.5rem;
    }

    .cta-section p {
        color: var(--primary-color2);
        font-size: 0.95rem;
        margin-bottom: 1.2rem;
    }

    .cta-btn {
        background: var(--color-green);
        color: #fff;
        border: none;
        border-radius: 12px;
        padding: 0.75rem 2.5rem;
        font-size: 0.95rem;
        font-weight: 600;
        cursor: pointer;
        transition: opacity 0.2s ease, transform 0.15s ease;
    }

    .cta-btn:hover {
        opacity: 0.88;
        transform: translateY(-1px);
    }

    /* ─────────────── Responsive ─────────────── */
    @media screen and (max-width: 768px) {
        .hero-section {
            padding: 2rem 0 1.5rem;
        }

        .hero-section h1 {
            font-size: 2rem;
        }

        .about-card {
            padding: 1.25rem;
        }

        .features-grid {
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        }

        .team-grid {
            grid-template-columns: repeat(2, 1fr);
        }

        .cta-section {
            padding: 1.75rem 1rem;
        }
    }

    @media screen and (max-width: 480px) {
        .stats-row {
            gap: 8px;
        }

        .stat-pill {
            min-width: 80px;
            padding: 0.6rem 1rem;
        }

        .team-grid {
            grid-template-columns: repeat(2, 1fr);
        }
    }
`

export default About