import React, { useEffect, useState, useCallback, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import PageTransition from '../components/PageTransition'
import Footer from '../components/Footer'

// =============================================================================
// CONSTANTS
// =============================================================================

/** Status badge color mappings */
const STATUS_COLORS = {
    confirmed: {
        bg: 'bg-green-500/15',
        border: 'border-green-500/25',
        text: 'text-green-400',
    },
    pending: {
        bg: 'bg-yellow-500/15',
        border: 'border-yellow-500/25',
        text: 'text-yellow-400',
    },
    cancelled: {
        bg: 'bg-red-500/15',
        border: 'border-red-500/25',
        text: 'text-red-400',
    },
    default: {
        bg: 'bg-white/5',
        border: 'border-white/10',
        text: 'text-white/50',
    },
}

/** Available booking filter tabs */
const FILTER_TABS = ['all', 'confirmed', 'pending', 'cancelled']

/** Dashboard statistics configuration */
const STATS_CONFIG = [
    { key: 'total', label: 'Total Bookings', icon: '🎫' },
    { key: 'upcoming', label: 'Upcoming', icon: '📅' },
    { key: 'spent', label: 'Total Spent', icon: '💳' },
]

// =============================================================================
// BOOKING CARD COMPONENT
// =============================================================================

/**
 * BookingCard
 * Displays a single booking with event details, status, and action buttons.
 *
 * @param {Object} props
 * @param {Object} props.booking - The booking data object
 * @param {number} props.index - Index for staggered animation
 * @param {Function} props.onCancel - Callback when cancel button is clicked
 */
function BookingCard({ booking, index, onCancel }) {
    // -------------------------------------------------------------------------
    // Derived values
    // -------------------------------------------------------------------------

    /** Event data from populated field (backend uses eventId) */
    const event = booking.eventId || booking.event || {}

    /** Booking status with fallback */
    const status = booking.status || 'confirmed'

    /** Color scheme based on status */
    const colors = STATUS_COLORS[status] || STATUS_COLORS.default

    /** Extracted event ID for navigation (handles both populated object and raw ID) */
    const eventId = typeof event === 'object' ? event._id : event

    /** Formatted booking date */
    const bookingDate = booking.createdAt
        ? format(new Date(booking.createdAt), 'MMM dd, yyyy')
        : null

    /** Formatted event date */
    const eventDate = event.date
        ? format(new Date(event.date), 'MMM dd, yyyy')
        : null

    /** Number of seats booked */
    const seatsBooked = booking.seats || 1

    /** Whether the booking was free */
    const isFree = booking.amount === 0 || event.ticketPrice === 0

    /** Formatted amount display */
    const amountDisplay = isFree
        ? 'FREE'
        : `₹${(booking.amount || 0).toLocaleString()}`

    // =========================================================================
    // RENDER
    // =========================================================================
    return (
        <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{
                duration: 0.6,
                delay: index * 0.08,
                ease: [0.16, 1, 0.3, 1],
            }}
            className="glass border border-white/6 rounded-2xl p-6 group relative overflow-hidden card-hover"
        >
            {/* Hover gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-purple-600/3 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                {/* ------------------------------------------------------------- */}
                {/* Left side - Event info */}
                {/* ------------------------------------------------------------- */}
                <div className="flex items-start gap-5">
                    {/* Decorative color strip */}
                    <div className="hidden md:block w-1 self-stretch rounded-full bg-gradient-to-b from-purple-500 to-blue-500 opacity-60" />

                    <div>
                        {/* Title and status badge */}
                        <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-display text-2xl text-white group-hover:text-gradient transition-all duration-300">
                                {event.title || 'Untitled Event'}
                            </h3>
                            <span
                                className={`font-mono text-xs tracking-widest uppercase px-2.5 py-1 rounded-full border ${colors.bg} ${colors.border} ${colors.text}`}
                            >
                                {status}
                            </span>
                        </div>

                        {/* Event metadata */}
                        <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs font-mono text-white/35">
                            {eventDate && <span>📅 {eventDate}</span>}
                            {event.location && <span>📍 {event.location}</span>}
                            <span>
                                🎫 {seatsBooked} seat{seatsBooked > 1 ? 's' : ''}
                            </span>
                            {bookingDate && <span>Booked {bookingDate}</span>}
                        </div>
                    </div>
                </div>

                {/* ------------------------------------------------------------- */}
                {/* Right side - Amount and actions */}
                {/* ------------------------------------------------------------- */}
                <div className="flex items-center gap-4">
                    {/* Amount display */}
                    <div className="text-right">
                        <div className="font-mono text-xs text-white/30 mb-1">
                            Total paid
                        </div>
                        <div className="font-display text-2xl text-white">
                            {amountDisplay}
                        </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-col gap-2">
                        {/* View event button */}
                        {eventId && (
                            <Link
                                to={`/events/${eventId}`}
                                className="w-9 h-9 rounded-full glass border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:border-white/30 transition-all"
                                title="View event details"
                                aria-label={`View event: ${event.title || 'Event'}`}
                            >
                                <svg
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                    <polyline points="15 3 21 3 21 9" />
                                    <line x1="10" y1="14" x2="21" y2="3" />
                                </svg>
                            </Link>
                        )}

                        {/* Cancel button (hidden for already cancelled bookings) */}
                        {status !== 'cancelled' && (
                            <button
                                onClick={() => onCancel(booking._id)}
                                className="w-9 h-9 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400/60 hover:text-red-400 hover:border-red-500/40 transition-all"
                                title="Cancel booking"
                                aria-label="Cancel this booking"
                            >
                                <svg
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <line x1="18" y1="6" x2="6" y2="18" />
                                    <line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </motion.div>
    )
}

// =============================================================================
// USER DASHBOARD PAGE
// =============================================================================

export default function UserDashboard() {
    // -------------------------------------------------------------------------
    // Auth context
    // -------------------------------------------------------------------------
    const { user, logout } = useAuth()

    // -------------------------------------------------------------------------
    // State
    // -------------------------------------------------------------------------
    const [bookings, setBookings] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [filter, setFilter] = useState('all')

    // -------------------------------------------------------------------------
    // Fetch bookings on mount
    // -------------------------------------------------------------------------
    useEffect(() => {
        const fetchBookings = async () => {
            setLoading(true)
            setError(null)

            try {
                const { data } = await api.get('/bookings/my-bookings')

                // Parse response - handle both array and object formats
                const bookingsList = data?.bookings || data || []

                setBookings(Array.isArray(bookingsList) ? bookingsList : [])

                if (process.env.NODE_ENV === 'development') {
                    console.log(`📋 Loaded ${bookingsList.length} bookings`)
                }
            } catch (err) {
                const message = err.response?.data?.message || 'Failed to load bookings'
                console.error('❌ Error fetching bookings:', message)
                setError(message)
                toast.error(message)
            } finally {
                setLoading(false)
            }
        }

        fetchBookings()
    }, [])

    // -------------------------------------------------------------------------
    // Cancel booking handler
    // -------------------------------------------------------------------------
    const handleCancel = useCallback(async (id) => {
        // Confirmation dialog
        if (!window.confirm('Are you sure you want to cancel this booking? This action cannot be undone.')) {
            return
        }

        try {
            await api.delete(`/bookings/${id}`)

            // Optimistically update the booking status
            setBookings(prev =>
                prev.map(bk =>
                    bk._id === id ? { ...bk, status: 'cancelled' } : bk
                )
            )

            toast.success('Booking cancelled successfully')
        } catch (err) {
            const message = err.response?.data?.message || 'Failed to cancel booking'
            console.error('❌ Cancel error:', message)
            toast.error(message)
        }
    }, [])

    // -------------------------------------------------------------------------
    // Filtered bookings
    // -------------------------------------------------------------------------
    const filteredBookings = useMemo(() => {
        if (filter === 'all') return bookings
        return bookings.filter(b => b.status === filter)
    }, [bookings, filter])

    // -------------------------------------------------------------------------
    // Dashboard statistics
    // -------------------------------------------------------------------------
    const stats = useMemo(() => {
        const total = bookings.length

        const upcoming = bookings.filter(b => {
            const eventDate = b.eventId?.date || b.event?.date
            return (
                eventDate &&
                new Date(eventDate) > new Date() &&
                b.status !== 'cancelled'
            )
        }).length

        const spent = bookings
            .filter(b => b.status !== 'cancelled')
            .reduce((acc, b) => acc + (b.amount || 0), 0)

        return { total, upcoming, spent }
    }, [bookings])

    /** Map stat keys to display values */
    const getStatValue = useCallback((key) => {
        switch (key) {
            case 'total':
                return stats.total
            case 'upcoming':
                return stats.upcoming
            case 'spent':
                return stats.spent === 0 ? '—' : `₹${stats.spent.toLocaleString()}`
            default:
                return '—'
        }
    }, [stats])

    // =========================================================================
    // RENDER
    // =========================================================================
    return (
        <PageTransition>
            <div className="min-h-screen pt-24 pb-16 px-6 relative">
                {/* Background gradient */}
                <div className="absolute inset-0 bg-gradient-radial from-purple-900/10 via-transparent to-transparent pointer-events-none" />

                <div className="max-w-5xl mx-auto relative z-10">
                    {/* ============================================================= */}
                    {/* HEADER */}
                    {/* ============================================================= */}
                    <div className="mb-12">
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.7 }}
                            className="flex items-start justify-between flex-wrap gap-6"
                        >
                            <div>
                                <p className="section-label">Member Dashboard</p>
                                <h1 className="font-display text-[clamp(40px,6vw,72px)] leading-none">
                                    HEY,
                                    <br />
                                    <span className="text-gradient">
                                        {user?.name?.toUpperCase() || 'THERE'}
                                    </span>
                                </h1>
                            </div>

                            {/* Action buttons */}
                            <div className="flex items-center gap-3 mt-2">
                                <Link
                                    to="/events"
                                    className="btn-ghost text-xs py-3 px-6"
                                >
                                    Browse Events
                                </Link>
                                <button
                                    onClick={logout}
                                    className="w-10 h-10 rounded-full glass border border-white/10 flex items-center justify-center text-white/40 hover:text-red-400 hover:border-red-500/30 transition-all"
                                    title="Logout"
                                    aria-label="Log out of your account"
                                >
                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                    >
                                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                        <polyline points="16 17 21 12 16 7" />
                                        <line x1="21" y1="12" x2="9" y2="12" />
                                    </svg>
                                </button>
                            </div>
                        </motion.div>
                    </div>

                    {/* ============================================================= */}
                    {/* STATISTICS CARDS */}
                    {/* ============================================================= */}
                    <div className="grid grid-cols-3 gap-4 mb-12">
                        {STATS_CONFIG.map((s, i) => (
                            <motion.div
                                key={s.key}
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    duration: 0.6,
                                    delay: i * 0.1,
                                }}
                                className="glass border border-white/6 rounded-2xl p-5 text-center"
                            >
                                <div className="text-2xl mb-2" aria-hidden="true">
                                    {s.icon}
                                </div>
                                <div className="font-display text-3xl text-white mb-1">
                                    {getStatValue(s.key)}
                                </div>
                                <div className="font-mono text-xs tracking-widest uppercase text-white/30">
                                    {s.label}
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* ============================================================= */}
                    {/* PROFILE CARD */}
                    {/* ============================================================= */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.2 }}
                        className="glass border border-white/6 rounded-2xl p-6 mb-10 flex items-center gap-5"
                    >
                        {/* Avatar */}
                        <div
                            className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center font-display text-2xl shrink-0"
                            aria-hidden="true"
                        >
                            {user?.name?.[0]?.toUpperCase() || 'U'}
                        </div>

                        {/* User info */}
                        <div className="flex-1 min-w-0">
                            <div className="font-body font-semibold text-white truncate">
                                {user?.name || 'Unknown User'}
                            </div>
                            <div className="font-mono text-xs text-white/35 truncate">
                                {user?.email || ''}
                            </div>
                        </div>

                        {/* Role badge */}
                        <div className="glass border border-purple-500/20 rounded-full px-4 py-2">
                            <span className="font-mono text-xs tracking-widest text-purple-400 uppercase">
                                {user?.role || 'member'}
                            </span>
                        </div>
                    </motion.div>

                    {/* ============================================================= */}
                    {/* BOOKINGS SECTION */}
                    {/* ============================================================= */}
                    <div>
                        {/* Section header with filter tabs */}
                        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
                            <h2 className="font-display text-3xl text-white">
                                MY BOOKINGS
                            </h2>

                            {/* Filter tabs */}
                            <div className="flex gap-2" role="tablist" aria-label="Filter bookings">
                                {FILTER_TABS.map(f => (
                                    <button
                                        key={f}
                                        onClick={() => setFilter(f)}
                                        role="tab"
                                        aria-selected={filter === f}
                                        className={`px-4 py-2 rounded-full font-mono text-xs tracking-widest uppercase capitalize transition-all duration-300 ${
                                            filter === f
                                                ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20'
                                                : 'glass border border-white/8 text-white/40 hover:text-white'
                                        }`}
                                    >
                                        {f}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* ========================================================= */}
                        {/* Loading state */}
                        {/* ========================================================= */}
                        {loading ? (
                            <div className="space-y-4" aria-hidden="true">
                                {[...Array(3)].map((_, i) => (
                                    <div
                                        key={i}
                                        className="h-28 skeleton rounded-2xl"
                                    />
                                ))}
                            </div>
                        ) : error ? (
                            /* ========================================================= */
                            /* Error state */
                            /* ========================================================= */
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="flex flex-col items-center justify-center py-24 text-center"
                            >
                                <div className="w-20 h-20 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-6">
                                    <svg
                                        width="32"
                                        height="32"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="rgb(239,68,68)"
                                        strokeWidth="1.5"
                                    >
                                        <circle cx="12" cy="12" r="10" />
                                        <line x1="12" y1="8" x2="12" y2="12" />
                                        <line x1="12" y1="16" x2="12.01" y2="16" />
                                    </svg>
                                </div>
                                <h3 className="font-display text-3xl text-white/50 mb-3">
                                    Failed to Load
                                </h3>
                                <p className="text-white/30 mb-8">{error}</p>
                                <button
                                    onClick={() => window.location.reload()}
                                    className="btn-primary"
                                >
                                    <span className="relative z-10">Try Again</span>
                                </button>
                            </motion.div>
                        ) : filteredBookings.length === 0 ? (
                            /* ========================================================= */
                            /* Empty state */
                            /* ========================================================= */
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex flex-col items-center justify-center py-24 text-center"
                            >
                                <div className="w-20 h-20 rounded-full glass border border-white/10 flex items-center justify-center mb-6">
                                    <svg
                                        width="28"
                                        height="28"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="rgba(255,255,255,0.2)"
                                        strokeWidth="1.5"
                                    >
                                        <rect
                                            x="2"
                                            y="7"
                                            width="20"
                                            height="14"
                                            rx="2"
                                            ry="2"
                                        />
                                        <path d="M16 3H8l-1 4h10z" />
                                    </svg>
                                </div>
                                <h3 className="font-display text-3xl text-white/30 mb-2">
                                    {filter !== 'all'
                                        ? `No ${filter} bookings`
                                        : 'No Bookings Yet'}
                                </h3>
                                <p className="font-body text-sm text-white/20 mb-8">
                                    {filter !== 'all'
                                        ? `You don't have any ${filter} bookings.`
                                        : 'Start exploring and book your first premium event.'}
                                </p>
                                {filter !== 'all' ? (
                                    <button
                                        onClick={() => setFilter('all')}
                                        className="btn-ghost"
                                    >
                                        Show All Bookings
                                    </button>
                                ) : (
                                    <Link
                                        to="/events"
                                        className="btn-primary"
                                    >
                                        <span className="relative z-10">
                                            Explore Events
                                        </span>
                                    </Link>
                                )}
                            </motion.div>
                        ) : (
                            /* ========================================================= */
                            /* Bookings list */
                            /* ========================================================= */
                            <div className="space-y-4">
                                <AnimatePresence mode="popLayout">
                                    {filteredBookings.map((booking, i) => (
                                        <BookingCard
                                            key={booking._id}
                                            booking={booking}
                                            index={i}
                                            onCancel={handleCancel}
                                        />
                                    ))}
                                </AnimatePresence>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <Footer />
        </PageTransition>
    )
}