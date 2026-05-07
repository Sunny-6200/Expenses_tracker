import React from 'react'
import styled from 'styled-components'
import { InnerLayout } from '../../styles/Layouts'

function About({ currentUser }) {
    const stats = [
        { num: '24/7', label: 'Monitoring' },
        { num: '100%', label: 'Admin Control' },
        { num: 'Live', label: 'Insights' },
        { num: 'Secure', label: 'Access' },
    ]

    const cards = [
        {
            icon: 'AD',
            bg: '#EEEDFE',
            title: 'Admin Workspace',
            text: 'A focused dashboard for managing Pocket Buddy users, platform activity, and operational visibility.',
        },
        {
            icon: 'OP',
            bg: '#E6F1FB',
            title: 'Operational Control',
            text: 'Review users, activity signals, analytics, and important platform details from one consistent place.',
        },
        {
            icon: 'SC',
            bg: '#FAEEDA',
            title: 'Secure Oversight',
            text: 'Keep admin actions structured, easy to scan, and aligned with secure account management workflows.',
        },
    ]

    const features = [
        { icon: 'US', name: 'User Management', desc: 'Review account information and keep user records easy to understand.', bg: '#EAF3DE' },
        { icon: 'AN', name: 'Admin Analytics', desc: 'Track growth, activity, and important dashboard signals clearly.', bg: '#E6F1FB' },
        { icon: 'AC', name: 'Access Control', desc: 'Support safer administration with role-aware access and session context.', bg: '#FAEEDA' },
        { icon: 'RP', name: 'Reports Review', desc: 'Use summaries to understand platform usage and transaction patterns.', bg: '#EEEDFE' },
        { icon: 'DB', name: 'Clean Dashboard', desc: 'Scan essential admin metrics in a calm and organized interface.', bg: '#E1F5EE' },
        { icon: 'AL', name: 'Activity Alerts', desc: 'Surface important changes and admin-relevant platform events.', bg: '#FCEBEB' },
        { icon: 'RS', name: 'Responsive Tools', desc: 'Manage the admin panel across desktop, tablet, and mobile layouts.', bg: '#FBEAF0' },
        { icon: 'PR', name: 'Protected Data', desc: 'Keep sensitive platform information readable, private, and controlled.', bg: '#F1EFE8' },
    ]

    const team = [
        { initials: 'PB', name: 'Pocket Buddy', role: 'Platform Admin', tag: 'Dashboard', tagBg: '#EEEDFE', tagColor: '#3C3489', avaBg: '#EEEDFE', avaColor: '#534AB7' },
        { initials: 'UX', name: 'Experience Layer', role: 'Interface System', tag: 'Design', tagBg: '#E1F5EE', tagColor: '#085041', avaBg: '#E1F5EE', avaColor: '#0F6E56' },
        { initials: 'API', name: 'Backend Services', role: 'Data Operations', tag: 'Backend', tagBg: '#FAEEDA', tagColor: '#633806', avaBg: '#FAEEDA', avaColor: '#854F0B' },
        { initials: 'SEC', name: 'Security Flow', role: 'Access Safety', tag: 'Security', tagBg: '#FAECE7', tagColor: '#712B13', avaBg: '#FAECE7', avaColor: '#993C1D' },
    ]

    return (
        <AboutStyled>
            <InnerLayout>
                <section className="hero-section">
                    <span className="badge">Admin Dashboard</span>
                    <h1>Admin Oversight<br />Made Simple</h1>
                    <p className="hero-desc">
                        The Pocket Buddy Admin Panel gives administrators a clear workspace to monitor users,
                        review platform activity, understand analytics, and keep daily operations organized.
                    </p>

                    <div className="stats-row">
                        {stats.map((s) => (
                            <div className="stat-pill" key={s.label}>
                                <span className="stat-num">{s.num}</span>
                                <span className="stat-lbl">{s.label}</span>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="about-section">
                    {cards.map((c) => (
                        <div className="about-card" key={c.title}>
                            <div className="card-icon-wrap" style={{ background: c.bg }}>{c.icon}</div>
                            <h2>{c.title}</h2>
                            <p>{c.text}</p>
                        </div>
                    ))}
                </section>

                <section className="features-section">
                    <span className="sec-label">Admin Features</span>
                    <h2 className="section-title">What Admins Can Manage</h2>
                    <p className="section-sub">Everything needed to keep the platform clear, organized, and easy to supervise.</p>

                    <div className="features-grid">
                        {features.map((f) => (
                            <div className="feat-card" key={f.name}>
                                <div className="feat-icon-wrap" style={{ background: f.bg }}>{f.icon}</div>
                                <span className="feat-name">{f.name}</span>
                                <p className="feat-desc">{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="team-section">
                    <span className="sec-label">Admin System</span>
                    <h2 className="section-title">Built for Platform Management</h2>
                    <p className="section-sub">A coordinated set of admin tools for visibility, decisions, and secure control.</p>

                    <div className="team-grid">
                        {team.map((m) => (
                            <div className="member-card" key={m.name}>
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

                <section className="cta-section">
                    <p>
                        {currentUser?.name ? `${currentUser.name}, ` : ''}
                        use the admin dashboard to keep Pocket Buddy organized, secure, and easy to operate.
                    </p>
                    <button className="cta-btn" type="button">Open Admin Dashboard</button>
                </section>
            </InnerLayout>
        </AboutStyled>
    )
}

const AboutStyled = styled.div`
    width: 100%;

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
        font-size: 0.78rem;
        font-weight: 800;
        margin-bottom: 0.85rem;
        color: #142320;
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
        font-size: 0.72rem;
        font-weight: 800;
        color: #142320;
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
        font-size: 1rem;
        font-weight: 700;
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
