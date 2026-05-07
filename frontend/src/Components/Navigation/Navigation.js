import React, { useEffect, useState } from 'react'
import styled from 'styled-components'
import { moon, signout, sun } from '../../utils/Icons'

function Navigation({
    active,
    setActive,
    currentUser,
    onSignOut,
    themeMode,
    onToggleTheme,
    menuItems,
    brandBadge = 'Pocket Buddy',
    title = 'Dashboard',
    subtitle,
}) {
    const [isMenuOpen, setIsMenuOpen] = useState(false)

    const handleMenuSelect = (item) => {
        if (item.link && window.location.pathname !== item.link) {
            window.history.pushState({}, '', item.link)
        }

        setActive(item.id)
    }

    useEffect(() => {
        setIsMenuOpen(false)
    }, [active])

    return (
        <NavStyled $themeMode={themeMode}>
            <div className="nav-header">
                <div className={`brand-block ${brandBadge && !title && subtitle ? 'stacked-brand' : ''}`}>
                    {brandBadge ? <span className="brand-badge">{brandBadge}</span> : null}
                    {(title || subtitle) ? (
                        <div className="brand-copy">
                            {title ? <h1>{title}</h1> : null}
                            {subtitle ? <p>{subtitle}</p> : null}
                        </div>
                    ) : null}
                </div>

                <button
                    type="button"
                    className={`menu-toggle ${isMenuOpen ? 'open' : ''}`}
                    onClick={() => setIsMenuOpen((open) => !open)}
                    aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                    aria-expanded={isMenuOpen}
                >
                    <span />
                    <span />
                    <span />
                </button>
            </div>

            <div className={`nav-menu ${isMenuOpen ? 'open' : ''}`}>
                <ul className="menu-items">
                    {menuItems.map((item) => (
                        <li key={item.id}>
                            <button
                                type="button"
                                onClick={() => handleMenuSelect(item)}
                                className={active === item.id ? 'active' : ''}
                            >
                                {item.icon}
                                <span>{item.title}</span>
                            </button>
                        </li>
                    ))}
                </ul>

                <div className="nav-actions">
                    <button
                        type="button"
                        className="theme-toggle"
                        onClick={onToggleTheme}
                        aria-label={`Switch to ${themeMode === 'dark' ? 'light' : 'dark'} theme`}
                        title={`Switch to ${themeMode === 'dark' ? 'light' : 'dark'} theme`}
                    >
                        <span className="toggle-icon">{themeMode === 'dark' ? sun : moon}</span>
                        <span>{themeMode === 'dark' ? 'Light' : 'Dark'}</span>
                    </button>

                    <button type="button" className="signout-button" onClick={onSignOut}>
                        {signout}
                        <span>Sign Out</span>
                    </button>
                </div>
            </div>
        </NavStyled>
    )
}

const NavStyled = styled.nav`
    --nav-bg: ${props => props.$themeMode === 'light'
        ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.96) 0%, rgba(246, 253, 249, 0.94) 52%, rgba(232, 245, 239, 0.94) 100%)'
        : 'linear-gradient(135deg, rgba(8, 20, 34, 0.96) 0%, rgba(12, 34, 56, 0.94) 50%, rgba(20, 44, 48, 0.94) 100%)'};
    --nav-text: ${props => props.$themeMode === 'light' ? '#142320' : '#f8fafc'};
    --nav-muted: ${props => props.$themeMode === 'light' ? 'rgba(20, 35, 32, 0.64)' : 'rgba(226, 232, 240, 0.68)'};
    --nav-soft: ${props => props.$themeMode === 'light' ? 'rgba(22, 140, 99, 0.08)' : 'rgba(255, 255, 255, 0.08)'};
    --nav-soft-strong: ${props => props.$themeMode === 'light' ? 'rgba(22, 140, 99, 0.14)' : 'rgba(255, 255, 255, 0.12)'};
    --nav-active-bg: ${props => props.$themeMode === 'light' ? 'rgba(22, 140, 99, 0.12)' : 'rgba(56, 189, 248, 0.13)'};
    --nav-active-border: ${props => props.$themeMode === 'light' ? 'rgba(22, 140, 99, 0.24)' : 'rgba(56, 189, 248, 0.25)'};
    --nav-active-line: ${props => props.$themeMode === 'light' ? 'var(--color-green)' : '#38bdf8'};
    --nav-icon-bg: ${props => props.$themeMode === 'light' ? 'rgba(22, 140, 99, 0.12)' : 'rgba(56, 189, 248, 0.16)'};
    --nav-icon-color: ${props => props.$themeMode === 'light' ? 'var(--color-green)' : '#7dd3fc'};

    position: sticky;
    top: 0.86rem;
    z-index: 10;
    display: flex;
    align-items: center;
    gap: 0.85rem;
    padding: 0.76rem 0.85rem;
    background: var(--nav-bg);
    border: 1px solid var(--color-border-strong);
    border-radius: 19px;
    backdrop-filter: blur(18px);
    box-shadow: 0 18px 40px var(--color-shadow);
    color: var(--nav-text);
    transition: background 0.25s ease, border-color 0.25s ease, color 0.25s ease, box-shadow 0.25s ease;

    .nav-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.85rem;
        min-width: 0;
        flex-shrink: 0;
    }

    .brand-block {
        display: flex;
        align-items: center;
        gap: 0.64rem;
        min-width: 0;
        flex-shrink: 0;
    }

    .brand-block.stacked-brand {
        align-items: flex-start;
        flex-direction: column;
        gap: 0.35rem;
    }

    .brand-block.stacked-brand .brand-copy p {
        margin-top: 0;
    }

    .brand-badge {
        display: inline-flex;
        align-items: center;
        width: fit-content;
        padding: 0;
        background: transparent;
        color: var(--nav-text);
        font-size: clamp(1.12rem, 1.8vw, 1.38rem);
        font-weight: 900;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        border: none;
        white-space: nowrap;
        text-shadow: none;
    }

    .brand-copy h1 {
        margin: 0;
        font-size: clamp(1.28rem, 2.2vw, 1.65rem);
        line-height: 1.1;
        color: var(--color-green);
    }

    .brand-copy p {
        margin-top: 0.14rem;
        color: var(--primary-color2);
        max-width: 34ch;
        line-height: 1.35;
        font-size: 0.72rem;
        font-weight: 700;
    }

    .menu-toggle {
        width: 37px;
        height: 37px;
        display: none;
        place-items: center;
        border: 1px solid var(--color-border);
        border-radius: 11px;
        background: var(--nav-soft);
        color: var(--nav-text);
        cursor: pointer;
        transition: transform 0.2s ease, background 0.2s ease, border-color 0.2s ease;
    }

    .menu-toggle span {
        grid-column: 1;
        grid-row: 1;
        width: 18px;
        height: 2px;
        border-radius: 999px;
        background: currentColor;
        transition: transform 0.24s ease, opacity 0.18s ease;
    }

    .menu-toggle span:nth-child(1) {
        transform: translateY(-6px);
    }

    .menu-toggle span:nth-child(3) {
        transform: translateY(6px);
    }

    .menu-toggle.open span:nth-child(1) {
        transform: rotate(45deg);
    }

    .menu-toggle.open span:nth-child(2) {
        opacity: 0;
    }

    .menu-toggle.open span:nth-child(3) {
        transform: rotate(-45deg);
    }

    .nav-menu {
        display: flex;
        align-items: center;
        gap: 0.85rem;
        flex: 1;
        min-width: 0;
    }

    .menu-items {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.38rem;
        flex: 1;
        min-width: 0;
        overflow-x: auto;
        scrollbar-width: none;
    }

    .menu-items::-webkit-scrollbar {
        display: none;
    }

    .menu-items li {
        flex-shrink: 0;
    }

    .menu-items button {
        display: inline-flex;
        align-items: center;
        gap: 0.42rem;
        min-height: 35px;
        padding: 0.52rem 0.7rem;
        border-radius: 12px;
        border: 1px solid transparent;
        background: transparent;
        color: var(--nav-muted);
        font-weight: 700;
        cursor: pointer;
        position: relative;
        transition: transform 0.2s ease, color 0.2s ease, background 0.2s ease, border-color 0.2s ease;
        white-space: nowrap;
        font-size: 0.78rem;
    }

    .menu-items button::after {
        content: '';
        position: absolute;
        left: 0.72rem;
        right: 0.72rem;
        bottom: 0.3rem;
        height: 2px;
        border-radius: 999px;
        background: var(--nav-active-line);
        transform: scaleX(0);
        transform-origin: center;
        transition: transform 0.22s ease;
    }

    .menu-items button i {
        font-size: 0.92rem;
    }

    .menu-items button:hover {
        transform: translateY(-1px);
        background: var(--nav-soft);
        color: var(--nav-text);
        border-color: var(--color-border);
    }

    .menu-items button:hover::after,
    .menu-items button.active::after {
        transform: scaleX(1);
    }

    .menu-items button.active {
        color: var(--nav-text);
        background: var(--nav-active-bg);
        border-color: var(--nav-active-border);
        box-shadow: inset 0 0 0 1px var(--nav-active-border);
    }

    .menu-items button.active i {
        color: var(--nav-active-line);
    }

    .nav-actions {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 0.46rem;
        flex-shrink: 0;
    }

    .theme-toggle,
    .signout-button,
    .admin-name {
        border: 1px solid var(--color-border);
        background: var(--nav-soft);
        color: var(--nav-text);
        border-radius: 12px;
        min-height: 35px;
        padding: 0.52rem 0.7rem;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.38rem;
        transition: transform 0.2s ease, background 0.2s ease, border-color 0.2s ease;
        font-weight: 700;
        white-space: nowrap;
    }

    .theme-toggle:hover,
    .signout-button:hover {
        transform: translateY(-1px);
        background: var(--nav-soft-strong);
        border-color: var(--color-border-strong);
    }

    .toggle-icon {
        width: 1.34rem;
        height: 1.34rem;
        border-radius: 999px;
        display: grid;
        place-items: center;
        background: var(--nav-icon-bg);
        color: var(--nav-icon-color);
        font-size: 0.74rem;
    }

    .signout-button {
        color: var(--nav-text);
    }

    @media (max-width: 1100px) {
        flex-wrap: wrap;
        align-items: stretch;

        .nav-header,
        .nav-menu {
            width: 100%;
        }

        .menu-items {
            flex: 1 1 100%;
            justify-content: center;
        }
    }

    @media (max-width: 720px) {
        top: 0.64rem;
        padding: 0.68rem;
        border-radius: 17px;
        display: block;

        .menu-toggle {
            display: grid;
            flex-shrink: 0;
        }

        .nav-menu {
            display: flex;
            flex-direction: column;
            gap: 0.68rem;
            max-height: 0;
            opacity: 0;
            overflow: hidden;
            transition: max-height 0.28s ease, opacity 0.22s ease, margin-top 0.26s ease;
            margin-top: 0;
        }

        .nav-menu.open {
            max-height: 560px;
            opacity: 1;
            margin-top: 0.76rem;
        }

        .nav-actions {
            width: 100%;
            flex-wrap: wrap;
            justify-content: flex-start;
        }
    }

    @media (max-width: 540px) {
        .brand-badge {
            font-size: 1rem;
            letter-spacing: 0.04em;
        }

        .menu-items {
            display: grid;
            grid-template-columns: 1fr;
            gap: 0.52rem;
            overflow: visible;
        }

        .menu-items li,
        .menu-items button {
            width: 100%;
        }

        .menu-items button {
            justify-content: center;
            padding: 0.62rem 0.68rem;
        }

        .nav-actions {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .theme-toggle,
        .signout-button {
            width: 100%;
        }

        .theme-toggle span:last-child,
        .signout-button span {
            font-size: 0.76rem;
        }
    }
`;

export default Navigation
