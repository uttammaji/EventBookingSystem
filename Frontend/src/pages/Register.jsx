import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import PageTransition from '../components/PageTransition'

// =============================================================================
// CONSTANTS
// =============================================================================

/** Number of OTP input fields */
const OTP_LENGTH = 6

/** OTP expiry time in minutes */
const OTP_EXPIRY_MINUTES = 5

/** Initial registration form state */
const INITIAL_FORM = {
    name: '',
    email: '',
    password: '',
    confirm: '',
    role: 'user',
}

/** Initial OTP array state */
const INITIAL_OTP = Array(OTP_LENGTH).fill('')

// =============================================================================
// WELCOME TEXT COMPONENT (Left Panel)
// =============================================================================

/**
 * WelcomeText
 * Displays animated welcome messages on the left panel.
 * Cycles between two states: welcome and features.
 */
function WelcomeText() {
    const [step, setStep] = useState(1)

    useEffect(() => {
        // Switch to features view after 5 seconds
        const timer = setTimeout(() => setStep(2), 5000)
        return () => clearTimeout(timer)
    }, [])

    return (
        <div className="text-center max-w-md">
            <AnimatePresence mode="wait">
                {step === 1 ? (
                    /* --------------------------------------------------------- */
                    /* Welcome message */
                    /* --------------------------------------------------------- */
                    <motion.div
                        key="welcome"
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -40 }}
                        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    >
                        <h2 className="text-5xl font-display font-bold text-white mb-4">
                            Welcome to{' '}
                            <span className="text-gradient">Ticketa</span>
                        </h2>
                        <p className="text-white/50 text-lg leading-relaxed">
                            Your gateway to premium events and experiences.
                        </p>
                    </motion.div>
                ) : (
                    /* --------------------------------------------------------- */
                    /* Features / Thanks message */
                    /* --------------------------------------------------------- */
                    <motion.div
                        key="thanks"
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    >
                        <h2 className="text-4xl font-display font-bold text-white mb-4">
                            Thanks for choosing us{' '}
                            <span role="img" aria-label="heart">
                                ❤️
                            </span>
                        </h2>

                        <p className="text-white/50 leading-relaxed">
                            Discover exclusive events, book tickets instantly, and
                            enjoy seamless experiences.
                        </p>

                        <div className="mt-6 space-y-2 text-white/40 text-sm">
                            <p>✔ Easy booking</p>
                            <p>✔ Secure payments</p>
                            <p>✔ Premium events</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

// =============================================================================
// REGISTER PAGE
// =============================================================================

export default function Register() {
    // -------------------------------------------------------------------------
    // Hooks
    // -------------------------------------------------------------------------
    const { register, verifyOtp } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    // -------------------------------------------------------------------------
    // State
    // -------------------------------------------------------------------------

    /** Current step: 'register' or 'otp' */
    const [step, setStep] = useState(() => {
        // Check if redirected from login for OTP verification
        return location.state?.step === 'otp' ? 'otp' : 'register'
    })

    /** Registration form data */
    const [form, setForm] = useState(() => ({
        ...INITIAL_FORM,
        email: location.state?.email || '',
    }))

    /** OTP digit array */
    const [otp, setOtp] = useState(INITIAL_OTP)

    /** Loading state for form submission */
    const [loading, setLoading] = useState(false)

    /** Error message */
    const [error, setError] = useState('')

    /** Success/info message */
    const [message, setMessage] = useState('')

    /** Whether OTP has been resent */
    const [resent, setResent] = useState(false)

    // -------------------------------------------------------------------------
    // Refs
    // -------------------------------------------------------------------------

    /** Refs for OTP input fields */
    const inputRefs = useRef([])

    // -------------------------------------------------------------------------
    // Auto-focus first OTP input when entering OTP step
    // -------------------------------------------------------------------------
    useEffect(() => {
        if (step === 'otp') {
            const timer = setTimeout(() => {
                inputRefs.current[0]?.focus()
            }, 150)

            return () => clearTimeout(timer)
        }
    }, [step])

    // -------------------------------------------------------------------------
    // Form Input Handler
    // -------------------------------------------------------------------------

    /** Updates form state and clears error */
    const handleChange = useCallback((e) => {
        const { name, value } = e.target
        setForm(prev => ({ ...prev, [name]: value }))
        if (error) setError('')
    }, [error])

    // -------------------------------------------------------------------------
    // OTP Input Handlers
    // -------------------------------------------------------------------------

    /**
     * Handles single digit input in OTP fields.
     * Supports paste of full OTP code.
     */
    const handleOtpChange = useCallback((index, value) => {
        // Reject non-digit characters (except empty)
        if (value && !/^\d$/.test(value)) return

        const newOtp = [...INITIAL_OTP.map((_, i) => otp[i] || '')]

        // Handle paste of full OTP code
        if (value.length > 1) {
            const digits = value.replace(/\D/g, '').slice(0, OTP_LENGTH).split('')
            digits.forEach((digit, i) => {
                if (i < OTP_LENGTH) newOtp[i] = digit
            })
            setOtp(newOtp)

            // Focus appropriate field after paste
            const focusIndex = Math.min(digits.length, OTP_LENGTH - 1)
            inputRefs.current[focusIndex]?.focus()
            return
        }

        // Handle single digit
        newOtp[index] = value
        setOtp(newOtp)

        // Auto-advance to next field
        if (value && index < OTP_LENGTH - 1) {
            inputRefs.current[index + 1]?.focus()
        }

        // Clear error when user types
        if (error) setError('')
    }, [otp, error])

    /**
     * Handles keyboard navigation in OTP fields.
     * Supports Backspace, ArrowLeft, and ArrowRight.
     */
    const handleOtpKeyDown = useCallback((index, e) => {
        if (e.key === 'Backspace') {
            if (!otp[index] && index > 0) {
                // Move to previous field and clear it
                const newOtp = [...otp]
                newOtp[index - 1] = ''
                setOtp(newOtp)
                inputRefs.current[index - 1]?.focus()
            } else if (otp[index]) {
                // Clear current field
                const newOtp = [...otp]
                newOtp[index] = ''
                setOtp(newOtp)
            }
        }

        if (e.key === 'ArrowLeft' && index > 0) {
            inputRefs.current[index - 1]?.focus()
        }

        if (e.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
            inputRefs.current[index + 1]?.focus()
        }
    }, [otp])

    /** Handles paste event on OTP container */
    const handlePaste = useCallback((e) => {
        e.preventDefault()
        const pastedData = e.clipboardData.getData('text')
        const digits = pastedData.replace(/\D/g, '').slice(0, OTP_LENGTH)

        if (digits.length > 0) {
            const newOtp = [...INITIAL_OTP.map((_, i) => otp[i] || '')]
            digits.split('').forEach((digit, i) => {
                if (i < OTP_LENGTH) newOtp[i] = digit
            })
            setOtp(newOtp)

            const focusIndex = digits.length < OTP_LENGTH ? digits.length : OTP_LENGTH - 1
            inputRefs.current[focusIndex]?.focus()
        }
    }, [otp])

    // -------------------------------------------------------------------------
    // Registration Handler
    // -------------------------------------------------------------------------

    /** Validates and submits the registration form */
    const handleSubmit = useCallback(async (e) => {
        e.preventDefault()

        // Validate passwords match
        if (form.password !== form.confirm) {
            setError('Passwords do not match')
            return
        }

        // Validate password length
        if (form.password.length < 6) {
            setError('Password must be at least 6 characters')
            return
        }

        // Validate name
        if (!form.name.trim()) {
            setError('Please enter your full name')
            return
        }

        setLoading(true)
        setError('')

        const result = await register(
            form.name.trim(),
            form.email.trim(),
            form.password,
            form.role
        )

        setLoading(false)

        if (result.success) {
            setMessage(`OTP sent to ${form.email}`)
            setStep('otp')
            toast.success('Verification code sent!')
        } else {
            setError(result.error || 'Registration failed')
        }
    }, [form, register])

    // -------------------------------------------------------------------------
    // OTP Verification Handler
    // -------------------------------------------------------------------------

    /** Validates and submits the OTP verification */
    const handleOtpSubmit = useCallback(async (e) => {
        e.preventDefault()

        const code = otp.join('')

        if (code.length !== OTP_LENGTH) {
            setError('Please enter the complete 6-digit code')
            return
        }

        setLoading(true)
        setError('')

        const result = await verifyOtp(form.email, code)

        setLoading(false)

        if (result.success) {
            toast.success('Account verified! Redirecting...')

            // Redirect based on role after short delay
            setTimeout(() => {
                const destination = result.user?.role === 'admin' ? '/admin' : '/dashboard'
                navigate(destination, { replace: true })
            }, 1000)
        } else {
            setError(result.error || 'Invalid OTP')
            // Reset OTP fields and refocus
            setOtp(INITIAL_OTP)
            setTimeout(() => {
                inputRefs.current[0]?.focus()
            }, 100)
        }
    }, [otp, form.email, verifyOtp, navigate])

    /** Returns to registration form from OTP step */
    const handleBackToRegister = useCallback(() => {
        setStep('register')
        setOtp(INITIAL_OTP)
        setError('')
        setMessage('')
        setResent(false)
    }, [])

    // =========================================================================
    // RENDER
    // =========================================================================
    return (
        <PageTransition>
            <div className="min-h-screen flex bg-black">
                {/* ============================================================= */}
                {/* LEFT PANEL - Welcome Text (Desktop) */}
                {/* ============================================================= */}
                <div className="hidden lg:flex lg:w-1/2 items-center justify-center p-16">
                    <WelcomeText />
                </div>

                {/* ============================================================= */}
                {/* RIGHT PANEL - Registration Form */}
                {/* ============================================================= */}
                <div className="w-full lg:w-1/2 flex items-center justify-center p-6">
                    <div className="w-full max-w-md">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                            className="glass-strong border border-white/10 rounded-3xl p-8 relative overflow-hidden"
                        >
                            {/* Top accent line */}
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent" />

                            {/* Header */}
                            <div className="text-center mb-8">
                                <h2 className="font-display text-3xl text-white mb-2">
                                    {step === 'register' ? 'Create Account' : 'Verify OTP'}
                                </h2>
                                <p className="text-white/40 text-sm">
                                    {step === 'register'
                                        ? 'Join Ticketa for premium events'
                                        : `Enter the 6-digit code sent to ${form.email}`}
                                </p>
                            </div>

                            {/* Success/info message */}
                            <AnimatePresence>
                                {message && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="mb-4 p-3 bg-green-500/10 border border-green-500/20 rounded-xl"
                                    >
                                        <p className="text-green-400 text-sm text-center flex items-center justify-center gap-2">
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                                <polyline points="22 4 12 14.01 9 11.01" />
                                            </svg>
                                            {message}
                                        </p>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Error message */}
                            <AnimatePresence>
                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl"
                                        role="alert"
                                    >
                                        <p className="text-red-400 text-sm text-center flex items-center justify-center gap-2">
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <circle cx="12" cy="12" r="10" />
                                                <line x1="12" y1="8" x2="12" y2="12" />
                                                <line x1="12" y1="16" x2="12.01" y2="16" />
                                            </svg>
                                            {error}
                                        </p>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* ===================================================== */}
                            {/* REGISTRATION FORM */}
                            {/* ===================================================== */}
                            {step === 'register' ? (
                                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                                    <input
                                        name="name"
                                        type="text"
                                        placeholder="Full Name"
                                        value={form.name}
                                        onChange={handleChange}
                                        className="input-field w-full"
                                        required
                                        autoComplete="name"
                                        aria-label="Full name"
                                    />
                                    <input
                                        name="email"
                                        type="email"
                                        placeholder="Email"
                                        value={form.email}
                                        onChange={handleChange}
                                        className="input-field w-full"
                                        required
                                        autoComplete="email"
                                        aria-label="Email address"
                                    />
                                    <input
                                        type="password"
                                        name="password"
                                        placeholder="Password (min. 6 characters)"
                                        value={form.password}
                                        onChange={handleChange}
                                        className="input-field w-full"
                                        required
                                        minLength={6}
                                        autoComplete="new-password"
                                        aria-label="Password"
                                    />
                                    <input
                                        type="password"
                                        name="confirm"
                                        placeholder="Confirm Password"
                                        value={form.confirm}
                                        onChange={handleChange}
                                        className="input-field w-full"
                                        required
                                        autoComplete="new-password"
                                        aria-label="Confirm password"
                                    />

                                    {/* Role selector */}
                                    <select
                                        name="role"
                                        value={form.role}
                                        onChange={handleChange}
                                        className="input-field w-full appearance-none cursor-pointer"
                                        aria-label="Account type"
                                    >
                                        <option value="user" className="bg-gray-900 text-white">
                                            User
                                        </option>
                                        <option value="admin" className="bg-gray-900 text-white">
                                            Admin
                                        </option>
                                    </select>

                                    {/* Submit button */}
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="btn-primary w-full mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <span className="relative z-10 flex items-center justify-center gap-2">
                                            {loading ? (
                                                <>
                                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                    Creating Account...
                                                </>
                                            ) : (
                                                'Create Account'
                                            )}
                                        </span>
                                    </button>

                                    {/* Login link */}
                                    <p className="text-center text-white/30 text-sm mt-4">
                                        Already have an account?{' '}
                                        <Link
                                            to="/login"
                                            className="text-purple-400 hover:text-purple-300 transition-colors font-medium"
                                        >
                                            Sign in
                                        </Link>
                                    </p>
                                </form>
                            ) : (
                                /* ================================================= */
                                /* OTP VERIFICATION FORM */
                                /* ================================================= */
                                <form onSubmit={handleOtpSubmit} className="space-y-6" noValidate>
                                    {/* OTP input fields */}
                                    <div
                                        className="flex justify-center gap-2"
                                        onPaste={handlePaste}
                                        role="group"
                                        aria-label="OTP input fields"
                                    >
                                        {otp.map((digit, i) => (
                                            <input
                                                key={i}
                                                ref={el => (inputRefs.current[i] = el)}
                                                type="text"
                                                inputMode="numeric"
                                                maxLength={1}
                                                value={digit}
                                                onChange={e => handleOtpChange(i, e.target.value)}
                                                onKeyDown={e => handleOtpKeyDown(i, e)}
                                                className="w-12 h-12 text-center text-xl font-bold bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-purple-500 focus:bg-white/10 text-white transition-all duration-200"
                                                autoComplete="one-time-code"
                                                aria-label={`Digit ${i + 1} of ${OTP_LENGTH}`}
                                            />
                                        ))}
                                    </div>

                                    {/* Expiry notice */}
                                    <p className="text-center text-white/20 text-xs">
                                        Code expires in {OTP_EXPIRY_MINUTES} minutes
                                    </p>

                                    {/* Submit button */}
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <span className="relative z-10 flex items-center justify-center gap-2">
                                            {loading ? (
                                                <>
                                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                    Verifying...
                                                </>
                                            ) : (
                                                'Verify OTP'
                                            )}
                                        </span>
                                    </button>

                                    {/* Back to registration */}
                                    <button
                                        type="button"
                                        onClick={handleBackToRegister}
                                        className="w-full text-center text-white/30 text-sm hover:text-white/50 transition-colors"
                                    >
                                        ← Back to Register
                                    </button>
                                </form>
                            )}
                        </motion.div>
                    </div>
                </div>
            </div>
        </PageTransition>
    )
}