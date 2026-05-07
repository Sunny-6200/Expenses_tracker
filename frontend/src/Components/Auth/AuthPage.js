import React, { useEffect, useState } from 'react'
import styled from 'styled-components'
import { api } from '../../utils/adminApi'

const initialLogin = { email: '', password: '' }
const initialRegister = { name: '', email: '', phone: '', password: '', confirmPassword: '' }

function AuthPage({ onAuthSuccess, initialMode = 'login', initialPortal = 'admin', onRouteChange }) {
    const [portal, setPortal] = useState(initialPortal)
    const [mode, setMode] = useState(initialMode)
    const [loginData, setLoginData] = useState(initialLogin)
    const [registerData, setRegisterData] = useState(initialRegister)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    const isAdmin = portal === 'admin'
    const canRegister = !isAdmin && mode === 'register'

    const resetFeedback = () => {
        setError('')
        setSuccess('')
    }

    useEffect(() => {
        setPortal(initialPortal)
        setMode(initialMode)
        setError('')
        setSuccess('')
    }, [initialMode, initialPortal])

    const redirectToLogin = () => {
        if (window.location.pathname !== '/login') {
            window.history.pushState({}, '', '/login')
        }
    }

    const handlePortalChange = (nextPortal) => {
        setPortal(nextPortal)
        setMode('login')
        setLoginData(initialLogin)
        resetFeedback()
    }

    const handleModeChange = (nextMode) => {
        if (nextMode === 'register') {
            setPortal('user')
        }
        setMode(nextMode)
        resetFeedback()
    }

    const handleAuthLinkClick = (nextMode) => {
        handleModeChange(nextMode)
        onRouteChange?.(nextMode)
    }

    const handleLoginChange = ({ target: { name, value } }) => {
        setLoginData((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleRegisterChange = ({ target: { name, value } }) => {
        setRegisterData((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleLoginSubmit = async (event) => {
        event.preventDefault()
        resetFeedback()

        const email = loginData.email.trim().toLowerCase()
        const password = loginData.password.trim()

        if (!email || !password) {
            setError('Enter your email and password to continue.')
            return
        }

        setIsSubmitting(true)

        try {
            const { data } = await api.post(isAdmin ? '/auth/login' : '/auth/user/login', {
                email,
                password,
            })

            onAuthSuccess(data)
        } catch (requestError) {
            setError(requestError?.response?.data?.message || 'Unable to sign in right now.')
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleRegisterSubmit = async (event) => {
        event.preventDefault()
        resetFeedback()

        const name = registerData.name.trim()
        const email = registerData.email.trim().toLowerCase()
        const phone = registerData.phone.trim()
        const password = registerData.password.trim()
        const confirmPassword = registerData.confirmPassword.trim()

        if (!name || !email || !password || !confirmPassword) {
            setError('Fill in name, email, password, and confirmation.')
            return
        }

        if (password.length < 6) {
            setError('Use at least 6 characters for your password.')
            return
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match yet.')
            return
        }

        setIsSubmitting(true)

        try {
            const { data } = await api.post('/auth/user/register', {
                name,
                email,
                phone,
                password,
            })

            setRegisterData(initialRegister)
            setLoginData({ email, password: '' })
            setPortal('user')
            setMode('login')
            setSuccess(data?.message || 'Account created successfully. Please sign in to continue.')
            redirectToLogin()
            onRouteChange?.('login')
        } catch (requestError) {
            setError(requestError?.response?.data?.message || 'Unable to create your account right now.')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <AuthPageStyled>
            <div className="brand-panel">
                <span className="eyebrow">{isAdmin ? 'Admin Access' : 'User Access'}</span>
                <h1>{isAdmin ? 'Pocket Buddy Admin' : 'Welcome to Pocket Buddy'}</h1>
                <p>
                    {isAdmin
                        ? 'Use the predefined admin credentials to access the management panel.'
                        : 'Create an account or sign in to continue to your workspace.'}
                </p>
            </div>

            <div className="form-panel">
                <div className="portal-row" aria-label="Choose access type">
                    <button
                        type="button"
                        className={isAdmin ? 'active' : ''}
                        onClick={() => handlePortalChange('admin')}
                    >
                        Admin
                    </button>
                    <button
                        type="button"
                        className={!isAdmin ? 'active' : ''}
                        onClick={() => handlePortalChange('user')}
                    >
                        User
                    </button>
                </div>

                {!isAdmin && (
                    <div className="toggle-row" aria-label="Choose user auth mode">
                        <button
                            type="button"
                            className={mode === 'login' ? 'active' : ''}
                            onClick={() => handleModeChange('login')}
                        >
                            Sign In
                        </button>
                        <button
                            type="button"
                            className={mode === 'register' ? 'active' : ''}
                            onClick={() => handleModeChange('register')}
                        >
                            Sign Up
                        </button>
                    </div>
                )}

                <div className="form-copy">
                    <h2>{canRegister ? 'Create account' : isAdmin ? 'Admin login' : 'User login'}</h2>
                    <p>{canRegister ? 'Enter your details to create a new user account.' : 'Enter your credentials to continue.'}</p>
                </div>

                {error && <p className="message error-message">{error}</p>}
                {success && <p className="message success-message">{success}</p>}

                {canRegister ? (
                    <form onSubmit={handleRegisterSubmit}>
                        <label htmlFor="register-name">Full name</label>
                        <input id="register-name" name="name" type="text" value={registerData.name} onChange={handleRegisterChange} placeholder="Your name" />

                        <label htmlFor="register-email">Email</label>
                        <input id="register-email" name="email" type="email" value={registerData.email} onChange={handleRegisterChange} placeholder="you@example.com" />

                        <label htmlFor="register-phone">Phone</label>
                        <input id="register-phone" name="phone" type="tel" value={registerData.phone} onChange={handleRegisterChange} placeholder="+91 98765 43210" />

                        <label htmlFor="register-password">Password</label>
                        <input id="register-password" name="password" type="password" value={registerData.password} onChange={handleRegisterChange} placeholder="At least 6 characters" />

                        <label htmlFor="register-confirm-password">Confirm password</label>
                        <input id="register-confirm-password" name="confirmPassword" type="password" value={registerData.confirmPassword} onChange={handleRegisterChange} placeholder="Repeat password" />

                        <button className="submit-btn" type="submit" disabled={isSubmitting}>
                            {isSubmitting ? 'Creating...' : 'Create Account'}
                        </button>
                        <p className="auth-switch">
                            Already have an account? <button type="button" onClick={() => handleAuthLinkClick('login')}>Login</button>
                        </p>
                    </form>
                ) : (
                    <form onSubmit={handleLoginSubmit}>
                        <label htmlFor="login-email">Email</label>
                        <input id="login-email" name="email" type="email" value={loginData.email} onChange={handleLoginChange} placeholder={isAdmin ? 'admin email' : 'you@example.com'} />

                        <label htmlFor="login-password">Password</label>
                        <input id="login-password" name="password" type="password" value={loginData.password} onChange={handleLoginChange} placeholder="Enter password" />

                        <button className="submit-btn" type="submit" disabled={isSubmitting}>
                            {isSubmitting ? 'Signing in...' : 'Sign In'}
                        </button>
                        {!isAdmin && (
                            <p className="auth-switch">
                                Don't have an account? <button type="button" onClick={() => handleAuthLinkClick('register')}>Register</button>
                            </p>
                        )}
                    </form>
                )}
            </div>
        </AuthPageStyled>
    )
}

const AuthPageStyled = styled.section`
    width: min(1000px, 100%);
    min-height: min(680px, calc(100vh - 3rem));
    display: grid;
    grid-template-columns: minmax(280px, 0.95fr) minmax(320px, 1.05fr);
    border: 1px solid var(--color-border);
    border-radius: 28px;
    overflow: hidden;
    background: var(--gradient-surface);
    backdrop-filter: blur(22px);
    box-shadow: 0 24px 60px var(--color-shadow);
    position: relative;
    z-index: 1;

    .brand-panel,
    .form-panel {
        padding: clamp(1.25rem, 3vw, 2.25rem);
    }

    .brand-panel {
        background:
            radial-gradient(circle at top left, color-mix(in srgb, var(--color-accent) 22%, transparent), transparent 38%),
            radial-gradient(circle at bottom right, color-mix(in srgb, var(--color-green) 14%, transparent), transparent 34%),
            var(--color-card);
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 1.2rem;
    }

    .eyebrow {
        width: fit-content;
        padding: 0.35rem 0.75rem;
        border-radius: 999px;
        background: color-mix(in srgb, var(--color-green) 12%, transparent);
        color: var(--color-green);
        font-size: 0.76rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.08em;
    }

    h1 {
        max-width: 12ch;
        color: var(--primary-color);
        font-size: clamp(2.1rem, 4.5vw, 3.8rem);
        line-height: 1;
    }

    .brand-panel p,
    .form-copy p {
        color: var(--primary-color2);
        line-height: 1.65;
    }

    .credential-note {
        display: grid;
        gap: 0.25rem;
        border: 1px solid var(--color-border);
        border-radius: 16px;
        padding: 0.95rem;
        background: var(--color-card);
        box-shadow: 0 12px 24px var(--color-shadow);
    }

    .credential-note span {
        color: var(--primary-color3);
        font-size: 0.74rem;
        font-weight: 800;
        letter-spacing: 0.06em;
        text-transform: uppercase;
    }

    .credential-note strong {
        color: var(--primary-color);
        font-size: 0.92rem;
        margin-bottom: 0.35rem;
        word-break: break-word;
    }

    .form-panel {
        background: var(--color-overlay);
        display: flex;
        flex-direction: column;
        justify-content: center;
    }

    .portal-row,
    .toggle-row {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 0.55rem;
        padding: 0.35rem;
        border: 1px solid var(--color-border);
        border-radius: 14px;
        background: var(--color-card);
    }

    .portal-row {
        margin-bottom: 0.85rem;
    }

    .toggle-row {
        margin-bottom: 1rem;
    }

    .portal-row button,
    .toggle-row button,
    .submit-btn {
        border: none;
        outline: none;
        cursor: pointer;
        font: inherit;
    }

    .portal-row button,
    .toggle-row button {
        min-height: 2.75rem;
        padding: 0.72rem 0.85rem;
        border-radius: 11px;
        background: transparent;
        color: var(--primary-color2);
        font-weight: 800;
        transition: background 0.2s ease, color 0.2s ease, transform 0.2s ease;
    }

    .portal-row button.active,
    .toggle-row button.active {
        background: var(--gradient-accent);
        color: #071210;
        box-shadow: 0 12px 22px rgba(0, 0, 0, 0.22);
    }

    .form-copy {
        margin-bottom: 1rem;
    }

    .form-copy h2 {
        color: var(--primary-color);
        font-size: clamp(1.35rem, 2.2vw, 1.7rem);
        margin-bottom: 0.35rem;
    }

    .message {
        border-radius: 12px;
        padding: 0.75rem 0.85rem;
        margin-bottom: 1rem;
        font-size: 0.88rem;
    }

    .error-message {
        background: rgba(255, 82, 82, 0.12);
        color: #b42318;
        border: 1px solid rgba(255, 82, 82, 0.18);
    }

    .success-message {
        background: color-mix(in srgb, var(--color-green) 13%, transparent);
        color: var(--color-green);
        border: 1px solid color-mix(in srgb, var(--color-green) 24%, transparent);
    }

    form {
        display: grid;
        gap: 0.72rem;
    }

    label {
        color: var(--primary-color);
        font-size: 0.86rem;
        font-weight: 800;
    }

    input {
        width: 100%;
        min-height: 2.8rem;
        border: 1px solid var(--color-border);
        border-radius: 14px;
        padding: 0.78rem 0.9rem;
        background: var(--color-input-bg);
        color: var(--primary-color);
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }

    input:focus {
        border-color: color-mix(in srgb, var(--color-green) 62%, transparent);
        box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-green) 16%, transparent);
    }

    .submit-btn {
        min-height: 2.9rem;
        margin-top: 0.4rem;
        padding: 0.85rem 1rem;
        border-radius: 14px;
        background: var(--gradient-accent);
        color: #071210;
        font-weight: 900;
        box-shadow: 0 18px 30px rgba(0, 0, 0, 0.24);
        transition: transform 0.2s ease, box-shadow 0.2s ease;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        text-align: center;
    }

    .submit-btn:hover {
        transform: translateY(-1px);
        box-shadow: 0 22px 32px rgba(0, 0, 0, 0.28);
    }

    .submit-btn:disabled {
        opacity: 0.7;
        cursor: wait;
        transform: none;
        box-shadow: 0 18px 30px rgba(0, 0, 0, 0.18);
    }

    .auth-switch {
        color: var(--primary-color2);
        font-size: 0.88rem;
        text-align: center;
        margin-top: 0.2rem;
    }

    .auth-switch button {
        border: none;
        background: transparent;
        color: var(--color-green);
        font-weight: 900;
        cursor: pointer;
        padding: 0.15rem;
    }

    @media screen and (max-width: 900px) {
        grid-template-columns: 1fr;
        min-height: auto;

        .brand-panel {
            min-height: 230px;
        }

        h1 {
            max-width: 16ch;
        }
    }

    @media screen and (max-width: 560px) {
        border-radius: 24px;

        .brand-panel,
        .form-panel {
            padding: 1.1rem;
        }

        .brand-panel {
            min-height: 190px;
        }

        .portal-row button,
        .toggle-row button {
            padding-inline: 0.55rem;
        }
    }
`

export default AuthPage
