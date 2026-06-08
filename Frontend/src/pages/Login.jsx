import React, { useState, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import PageTransition from '../components/PageTransition'

// =============================================================================
// CONSTANTS
// =============================================================================

/** Feature highlights shown on the left panel */
const FEATURES = [
    { id: '01', text: 'Access your bookings instantly' },
    { id: '02', text: 'Manage upcoming events' },
    { id: '03', text: 'Exclusive member perks' },
]

/** Initial form state */
const INITIAL_FORM = { email: '', password: '' }

// =============================================================================
// LOGIN PAGE
// =============================================================================

export default function Login() {
    // -------------------------------------------------------------------------
    // Hooks
    // -------------------------------------------------------------------------
    const { login } = useAuth()
    const navigate = useNavigate()

    // -------------------------------------------------------------------------
    // State
    // -------------------------------------------------------------------------
    const [form, setForm] = useState(INITIAL_FORM)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [focusedField, setFocusedField] = useState(null)

    // -------------------------------------------------------------------------
    // Handlers
    // -------------------------------------------------------------------------

    /** Updates form state when input values change */
    const handleChange = useCallback((e) => {
        const { name, value } = e.target
        setForm(prev => ({ ...prev, [name]: value }))

        // Clear error when user starts typing
        if (error) setError('')
    }, [error])

    /** Sets which input field is currently focused (for floating label) */
    const handleFocus = useCallback((field) => {
        setFocusedField(field)
    }, [])

    /** Clears focused field on blur */
    const handleBlur = useCallback(() => {
        setFocusedField(null)
    }, [])

    /**
     * Handles form submission.
     * Validates inputs, calls login API, and redirects on success.
     */
    const handleSubmit = useCallback(async (e) => {
        e.preventDefault()

        // Client-side validation
        const trimmedEmail = form.email.trim()
        const trimmedPassword = form.password.trim()

        if (!trimmedEmail) {
            setError('Please enter your email address')
            return
        }

        if (!trimmedPassword) {
            setError('Please enter your password')
            return
        }

        if (trimmedPassword.length < 6) {
            setError('Password must be at least 6 characters')
            return
        }

        setLoading(true)
        setError('')

        try {
            const result = await login(trimmedEmail, trimmedPassword)

            if (result.success) {
                // Redirect based on user role
                const destination = result.user?.role === 'admin' ? '/admin' : '/dashboard'
                toast.success('Welcome back!')
                navigate(destination, { replace: true })
            } else if (result.requiresOtp) {
                // OTP verification required - navigate to OTP page
                toast('Please verify your account with the OTP sent to your email', {
                    icon: '📧',
                })
                navigate('/register', {
                    state: { email: trimmedEmail, step: 'otp' },
                })
            } else {
                // Display error from API
                setError(result.error || 'Invalid email or password')
            }
        } catch (err) {
            setError('An unexpected error occurred. Please try again.')
            console.error('Login error:', err)
        } finally {
            setLoading(false)
        }
    }, [form, login, navigate])

    /** Whether a field has a floating label (focused or has value) */
    const isLabelFloating = useCallback((fieldName) => {
        return focusedField === fieldName || !!form[fieldName]
    }, [focusedField, form])

    // =========================================================================
    // RENDER
    // =========================================================================
    return (
        <PageTransition>
            <div className="min-h-screen flex relative overflow-hidden">
                {/* ============================================================= */}
                {/* BACKGROUND EFFECTS */}
                {/* ============================================================= */}
                <div className="absolute inset-0 bg-gradient-radial from-purple-900/20 via-obsidian to-obsidian" />
                <div className="absolute top-1/3 right-1/3 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] animate-float" />
                <div
                    className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-blue-600/10 rounded-full blur-[100px] animate-float"
                    style={{ animationDelay: '2s' }}
                />

                {/* ============================================================= */}
                {/* LEFT PANEL - Decorative (Desktop only) */}
                {/* ============================================================= */}
                <div className="hidden lg:flex lg:w-1/2 items-center justify-center p-16 relative z-10">
                    <div className="max-w-md">
                        {/* Brand logo */}
                        <Link
                            to="/"
                            className="inline-flex items-center gap-3 mb-20 group"
                        >
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="white"
                                    strokeWidth="2"
                                >
                                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                </svg>
                            </div>
                            <span className="font-display text-2xl tracking-[0.15em] text-white">
                                TICKETA
                            </span>
                        </Link>

                        {/* Hero text */}
                        <motion.h2
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                            className="font-display text-[72px] leading-none mb-6 text-white"
                        >
                            WELCOME<br />
                            <span className="text-gradient">BACK</span>
                        </motion.h2>

                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            className="font-body text-white/40 leading-relaxed"
                        >
                            Sign in to access your premium event bookings and
                            exclusive experiences.
                        </motion.p>

                        {/* Feature list */}
                        <div className="mt-16 space-y-5">
                            {FEATURES.map((feature, i) => (
                                <motion.div
                                    key={feature.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{
                                        delay: 0.4 + i * 0.1,
                                        ease: [0.16, 1, 0.3, 1],
                                    }}
                                    className="flex items-center gap-4"
                                >
                                    <span className="font-mono text-xs text-purple-500">
                                        {feature.id}
                                    </span>
                                    <div className="flex-1 h-px bg-white/5" />
                                    <span className="font-body text-sm text-white/40">
                                        {feature.text}
                                    </span>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ============================================================= */}
                {/* RIGHT PANEL - Login Form */}
                {/* ============================================================= */}
                <div className="w-full lg:w-1/2 flex items-center justify-center p-6 relative z-10">
                    <div className="w-full max-w-md">
                        {/* Mobile logo */}
                        <div className="lg:hidden mb-10 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="white"
                                    strokeWidth="2"
                                >
                                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                </svg>
                            </div>
                            <span className="font-display text-2xl tracking-[0.15em] text-white">
                                TICKETA
                            </span>
                        </div>

                        {/* Form card */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                            className="glass-strong border border-white/8 rounded-3xl p-10 relative overflow-hidden"
                        >
                            {/* Top accent line */}
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent" />

                            {/* Form header */}
                            <div className="mb-8">
                                <p className="section-label">Member Access</p>
                                <h1 className="font-display text-4xl text-white">
                                    SIGN IN
                                </h1>
                            </div>

                            {/* Error message */}
                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl"
                                    role="alert"
                                >
                                    <p className="text-red-400 text-sm flex items-center gap-2">
                                        <svg
                                            width="16"
                                            height="16"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                        >
                                            <circle cx="12" cy="12" r="10" />
                                            <line x1="12" y1="8" x2="12" y2="12" />
                                            <line x1="12" y1="16" x2="12.01" y2="16" />
                                        </svg>
                                        {error}
                                    </p>
                                </motion.div>
                            )}

                            {/* Login form */}
                            <form onSubmit={handleSubmit} className="space-y-8" noValidate>
                                {/* Email field */}
                                <div className="relative">
                                    <label
                                        htmlFor="login-email"
                                        className={`absolute left-0 font-mono text-xs tracking-widest uppercase transition-all duration-300 pointer-events-none ${
                                            isLabelFloating('email')
                                                ? '-top-5 text-[10px] text-purple-400'
                                                : 'top-4 text-white/30'
                                        }`}
                                    >
                                        Email
                                    </label>
                                    <input
                                        id="login-email"
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        onFocus={() => handleFocus('email')}
                                        onBlur={handleBlur}
                                        autoComplete="email"
                                        required
                                        className="input-field w-full"
                                        aria-label="Email address"
                                        aria-required="true"
                                    />
                                </div>

                                {/* Password field */}
                                <div className="relative">
                                    <label
                                        htmlFor="login-password"
                                        className={`absolute left-0 font-mono text-xs tracking-widest uppercase transition-all duration-300 pointer-events-none ${
                                            isLabelFloating('password')
                                                ? '-top-5 text-[10px] text-purple-400'
                                                : 'top-4 text-white/30'
                                        }`}
                                    >
                                        Password
                                    </label>
                                    <input
                                        id="login-password"
                                        type="password"
                                        name="password"
                                        value={form.password}
                                        onChange={handleChange}
                                        onFocus={() => handleFocus('password')}
                                        onBlur={handleBlur}
                                        autoComplete="current-password"
                                        required
                                        className="input-field w-full"
                                        aria-label="Password"
                                        aria-required="true"
                                    />
                                </div>

                                {/* Submit button */}
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="btn-primary w-full mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <span className="relative z-10 flex items-center justify-center gap-2">
                                        {loading ? (
                                            <>
                                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                Signing in...
                                            </>
                                        ) : (
                                            'Sign In'
                                        )}
                                    </span>
                                </button>
                            </form>

                            {/* Registration link */}
                            <p className="font-body text-sm text-white/30 text-center mt-8">
                                Don't have an account?{' '}
                                <Link
                                    to="/register"
                                    className="text-purple-400 hover:text-purple-300 transition-colors font-medium"
                                >
                                    Create one
                                </Link>
                            </p>
                        </motion.div>
                    </div>
                </div>
            </div>
        </PageTransition>
    )
}