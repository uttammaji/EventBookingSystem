import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import PageTransition from '../components/PageTransition'
import Footer from '../components/Footer'

// Register GSAP ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger)

// =============================================================================
// CONSTANTS
// =============================================================================

/** Event detail information cards configuration */
const DETAIL_CARDS = [
    { key: 'date', icon: '📅', label: 'Date' },
    { key: 'time', icon: '🕐', label: 'Time' },
    { key: 'location', icon: '📍', label: 'Location' },
    { key: 'seatsLeft', icon: '🎫', label: 'Seats Left' },
]

// =============================================================================
// EVENT DETAIL PAGE
// Displays full event information with booking functionality.
// =============================================================================

export default function EventDetail() {
    // -------------------------------------------------------------------------
    // Route params
    // -------------------------------------------------------------------------
    const { id } = useParams()
    const navigate = useNavigate()

    // -------------------------------------------------------------------------
    // Auth context
    // -------------------------------------------------------------------------
    const { user, currentUser } = useAuth()
    const loggedInUser = user || currentUser

    // -------------------------------------------------------------------------
    // State
    // -------------------------------------------------------------------------
    const [event, setEvent] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [booking, setBooking] = useState(false)
    const [seats, setSeats] = useState(1)
    const [booked, setBooked] = useState(false)

    // -------------------------------------------------------------------------
    // Refs
    // -------------------------------------------------------------------------
    const bannerRef = useRef(null)
    const contentRef = useRef(null)

    // -------------------------------------------------------------------------
    // Scroll-based parallax effect for banner
    // -------------------------------------------------------------------------
    const { scrollYProgress } = useScroll({ target: bannerRef })
    const bannerY = useTransform(scrollYProgress, [0, 1], ['0%', '30%'])

    // -------------------------------------------------------------------------
    // Debug auth state on mount and when user changes
    // -------------------------------------------------------------------------
    useEffect(() => {
        if (process.env.NODE_ENV === 'development') {
            console.log('👤 Auth state:', {
                isLoggedIn: !!loggedInUser,
                userId: loggedInUser?._id,
                email: loggedInUser?.email,
                hasToken: !!localStorage.getItem('token'),
            })
        }
    }, [loggedInUser])

    // -------------------------------------------------------------------------
    // Fetch event data by ID
    // -------------------------------------------------------------------------
    useEffect(() => {
        // Validate event ID before making request
        if (!id || id === 'undefined' || id === 'null') {
            setError('Invalid event ID')
            setLoading(false)
            return
        }

        const fetchEvent = async () => {
            setLoading(true)
            setError(null)

            try {
                const { data } = await api.get(`/events/${id}`)

                // Parse nested response structure
                const eventData = data?.event || data

                if (!eventData || !eventData._id) {
                    throw new Error('Invalid event data received')
                }

                setEvent(eventData)

                if (process.env.NODE_ENV === 'development') {
                    console.log('📦 Event loaded:', eventData.title)
                }
            } catch (err) {
                const message = err.response?.data?.message || err.message || 'Event not found'
                console.error('❌ Error fetching event:', message)
                setError(message)
                toast.error('Event not found')
            } finally {
                setLoading(false)
            }
        }

        fetchEvent()
    }, [id])

    // -------------------------------------------------------------------------
    // Check if current user already has a booking for this event
    // -------------------------------------------------------------------------
    useEffect(() => {
        // Skip if not logged in or event not loaded yet
        if (!loggedInUser || !event?._id) return

        const checkExistingBooking = async () => {
            try {
                const { data } = await api.get('/bookings/my')

                const bookings = data?.bookings || []

                // Check if any booking matches this event and isn't cancelled
                const hasActiveBooking = bookings.some(
                    b =>
                        (b.eventId?._id === id || b.eventId === id) &&
                        b.status !== 'cancelled'
                )

                if (hasActiveBooking) {
                    setBooked(true)
                }
            } catch (err) {
                // Silently fail - booking check is not critical
                if (process.env.NODE_ENV === 'development') {
                    console.log('Could not check existing bookings:', err.message)
                }
            }
        }

        checkExistingBooking()
    }, [loggedInUser, event?._id, id])

    // -------------------------------------------------------------------------
    // GSAP scroll reveal animations
    // -------------------------------------------------------------------------
    useEffect(() => {
        if (!event || !contentRef.current) return

        const ctx = gsap.context(() => {
            gsap.fromTo(
                '.detail-reveal',
                { y: 60, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 1,
                    ease: 'power4.out',
                    stagger: 0.12,
                    scrollTrigger: {
                        trigger: contentRef.current,
                        start: 'top 85%',
                    },
                }
            )
        }, contentRef)

        return () => ctx.revert()
    }, [event])

    // -------------------------------------------------------------------------
    // Booking handler
    // -------------------------------------------------------------------------
    const handleBook = useCallback(async () => {
        // Guard: User must be logged in
        if (!loggedInUser) {
            toast.error('Please login to book this event')
            navigate('/login')
            return
        }

        // Validate seat selection
        const availableSeats = event?.availableSeats || 0

        if (seats < 1 || seats > availableSeats) {
            toast.error(`Invalid selection. ${availableSeats} seat${availableSeats !== 1 ? 's' : ''} available.`)
            return
        }

        setBooking(true)

        try {
            const payload = { eventId: id, seats }

            if (process.env.NODE_ENV === 'development') {
                console.log('📤 Booking request:', payload)
            }

            const { data } = await api.post('/bookings', payload)

            if (data.success) {
                // Update UI state
                setBooked(true)

                // Optimistically update available seats
                setEvent(prev => ({
                    ...prev,
                    availableSeats: (prev.availableSeats || 0) - seats,
                }))

                toast.success('Booking confirmed! Check your email for details.')
            } else {
                toast.error(data.message || 'Booking could not be completed')
            }
        } catch (err) {
            const message =
                err.response?.data?.message ||
                err.message ||
                'Booking failed. Please try again.'

            console.error('❌ Booking error:', message)
            toast.error(message)
        } finally {
            setBooking(false)
        }
    }, [loggedInUser, event, seats, id, navigate])

    /** Increment seat count */
    const incrementSeats = useCallback(() => {
        setSeats(prev => Math.min(event?.availableSeats || 1, prev + 1))
    }, [event?.availableSeats])

    /** Decrement seat count */
    const decrementSeats = useCallback(() => {
        setSeats(prev => Math.max(1, prev - 1))
    }, [])

    // -------------------------------------------------------------------------
    // Derived values with safe defaults
    // -------------------------------------------------------------------------
    const eventTitle = event?.title || 'Untitled Event'
    const eventImage = event?.imageUrl || event?.image || null
    const eventCategory = event?.category || 'Event'
    const eventDate = event?.date ? format(new Date(event.date), 'MMM dd, yyyy') : 'TBA'
    const eventTime = event?.time || 'TBA'
    const eventLocation = event?.location || 'TBA'
    const availableSeats = event?.availableSeats ?? 0
    const totalSeats = event?.totalSeats ?? 0
    const eventPrice = event?.ticketPrice ?? 0
    const eventDescription = event?.description || 'No description provided.'

    /** Seat availability as percentage for progress bar */
    const availabilityPercent = useMemo(() => {
        if (totalSeats <= 0) return 0
        return (availableSeats / totalSeats) * 100
    }, [availableSeats, totalSeats])

    /** Whether seats are running low (below 20% but still available) */
    const isLowAvailability = availabilityPercent < 20 && availableSeats > 0

    // =========================================================================
    // RENDER: Loading State
    // =========================================================================
    if (loading) {
        return <DetailSkeleton />
    }

    // =========================================================================
    // RENDER: Error State
    // =========================================================================
    if (error || !event) {
        return (
            <PageTransition>
                <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center pt-24">
                    <div className="w-20 h-20 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-6">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgb(239,68,68)" strokeWidth="1.5">
                            <circle cx="12" cy="12" r="10" />
                            <line x1="12" y1="8" x2="12" y2="12" />
                            <line x1="12" y1="16" x2="12.01" y2="16" />
                        </svg>
                    </div>
                    <h1 className="font-display text-5xl text-white mb-4">Event Not Found</h1>
                    <p className="text-white/40 mb-8 max-w-md">
                        {error || 'The event you\'re looking for doesn\'t exist or has been removed.'}
                    </p>
                    <div className="flex gap-4">
                        <Link to="/events" className="btn-primary">
                            <span className="relative z-10">Browse Events</span>
                        </Link>
                        <Link to="/" className="btn-ghost">
                            Go Home
                        </Link>
                    </div>
                </div>
                <Footer />
            </PageTransition>
        )
    }

    // =========================================================================
    // RENDER: Event Detail
    // =========================================================================
    return (
        <PageTransition>
            {/* ================================================================= */}
            {/* HERO BANNER */}
            {/* ================================================================= */}
            <div
                ref={bannerRef}
                className="relative h-[70vh] min-h-[500px] overflow-hidden"
            >
                {/* Parallax background */}
                <motion.div
                    style={{ y: bannerY }}
                    className="absolute inset-0 will-change-transform"
                >
                    {eventImage ? (
                        <img
                            src={eventImage}
                            alt={eventTitle}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full bg-gradient-to-br from-purple-600 to-blue-600 opacity-30" />
                    )}
                    {/* Gradient overlay for text readability */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
                </motion.div>

                {/* Back button */}
                <div className="absolute top-24 left-6 z-10">
                    <Link
                        to="/events"
                        className="inline-flex items-center gap-2 glass border border-white/10 rounded-full px-5 py-2.5 font-mono text-xs tracking-widest uppercase text-white/60 hover:text-white hover:border-white/30 transition-all duration-300"
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M19 12H5M12 19l-7-7 7-7" />
                        </svg>
                        Back to Events
                    </Link>
                </div>

                {/* Event title overlay */}
                <div className="absolute bottom-0 left-0 right-0 px-6 pb-12">
                    <div className="max-w-7xl mx-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                        >
                            <span className="inline-block font-mono text-xs tracking-widest uppercase px-3 py-1.5 glass border border-white/10 rounded-full text-white/70 mb-4">
                                {eventCategory}
                            </span>
                            <h1 className="font-display text-[clamp(40px,7vw,100px)] leading-none text-white">
                                {eventTitle}
                            </h1>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* ================================================================= */}
            {/* CONTENT SECTION */}
            {/* ================================================================= */}
            <div ref={contentRef} className="max-w-7xl mx-auto px-6 py-16">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* --------------------------------------------------------- */}
                    {/* Left Column - Event Details */}
                    {/* --------------------------------------------------------- */}
                    <div className="lg:col-span-2 space-y-10">
                        {/* Info cards grid */}
                        <div className="detail-reveal grid grid-cols-2 md:grid-cols-4 gap-4">
                            {DETAIL_CARDS.map(card => {
                                let value
                                switch (card.key) {
                                    case 'date':
                                        value = eventDate
                                        break
                                    case 'time':
                                        value = eventTime
                                        break
                                    case 'location':
                                        value = eventLocation
                                        break
                                    case 'seatsLeft':
                                        value = String(availableSeats)
                                        break
                                    default:
                                        value = '—'
                                }

                                return (
                                    <div
                                        key={card.key}
                                        className="glass border border-white/6 rounded-2xl p-5"
                                    >
                                        <div className="text-xl mb-2" aria-hidden="true">
                                            {card.icon}
                                        </div>
                                        <div className="font-mono text-xs text-white/30 tracking-widest uppercase mb-1">
                                            {card.label}
                                        </div>
                                        <div className="font-body text-sm text-white font-medium">
                                            {value}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>

                        {/* Description */}
                        <div className="detail-reveal">
                            <h2 className="font-display text-4xl text-white mb-5">
                                ABOUT THIS EVENT
                            </h2>
                            <p className="font-body text-white/50 leading-relaxed text-lg whitespace-pre-line">
                                {eventDescription}
                            </p>
                        </div>

                        {/* Seat availability bar */}
                        <div className="detail-reveal glass border border-white/6 rounded-2xl p-6">
                            <div className="flex justify-between items-center mb-3">
                                <span className="font-mono text-xs tracking-widest uppercase text-white/40">
                                    Seat Availability
                                </span>
                                <span className="font-mono text-sm text-white">
                                    {availableSeats} / {totalSeats}
                                </span>
                            </div>

                            {/* Progress bar */}
                            <div
                                className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden"
                                role="progressbar"
                                aria-valuenow={availableSeats}
                                aria-valuemin={0}
                                aria-valuemax={totalSeats}
                                aria-label={`${availableSeats} of ${totalSeats} seats available`}
                            >
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${availabilityPercent}%` }}
                                    transition={{
                                        duration: 1.5,
                                        ease: [0.16, 1, 0.3, 1],
                                        delay: 0.5,
                                    }}
                                    className={`h-full rounded-full ${
                                        availableSeats === 0
                                            ? 'bg-red-500'
                                            : isLowAvailability
                                                ? 'bg-orange-500'
                                                : 'bg-gradient-to-r from-purple-500 to-blue-500'
                                    }`}
                                />
                            </div>

                            {/* Low availability warning */}
                            {isLowAvailability && (
                                <p className="font-mono text-xs text-orange-400 mt-3 animate-pulse">
                                    Only {availableSeats} seat{availableSeats !== 1 ? 's' : ''} left!
                                </p>
                            )}
                        </div>
                    </div>

                    {/* --------------------------------------------------------- */}
                    {/* Right Column - Booking Card */}
                    {/* --------------------------------------------------------- */}
                    <div>
                        <div className="sticky top-28">
                            <motion.div
                                initial={{ opacity: 0, x: 40 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{
                                    duration: 0.8,
                                    delay: 0.4,
                                    ease: [0.16, 1, 0.3, 1],
                                }}
                                className="glass-strong border border-white/10 rounded-3xl p-8 relative overflow-hidden"
                            >
                                {/* Decorative gradient background */}
                                <div className="absolute inset-0 bg-gradient-to-br from-purple-600/5 to-blue-600/5" />

                                <div className="relative z-10">
                                    {/* Price display */}
                                    <div className="mb-6">
                                        <div className="font-mono text-xs tracking-widest uppercase text-white/30 mb-2">
                                            Price per seat
                                        </div>
                                        <div className="font-display text-5xl text-white">
                                            {eventPrice === 0
                                                ? 'FREE'
                                                : `₹${eventPrice.toLocaleString()}`}
                                        </div>
                                    </div>

                                    {/* ================================================= */}
                                    {/* BOOKED STATE */}
                                    {/* ================================================= */}
                                    {booked ? (
                                        <div className="text-center py-6">
                                            <div className="w-16 h-16 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center mx-auto mb-4">
                                                <svg
                                                    width="24"
                                                    height="24"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="#22c55e"
                                                    strokeWidth="2"
                                                >
                                                    <polyline points="20 6 9 17 4 12" />
                                                </svg>
                                            </div>
                                            <p className="font-display text-2xl text-green-400">
                                                BOOKED!
                                            </p>
                                            <Link
                                                to="/dashboard"
                                                className="font-mono text-xs text-white/40 hover:text-white mt-2 block transition-colors"
                                            >
                                                View in Dashboard →
                                            </Link>
                                        </div>
                                    ) : availableSeats <= 0 ? (
                                        /* ================================================= */
                                        /* SOLD OUT STATE */
                                        /* ================================================= */
                                        <div className="text-center py-6">
                                            <p className="font-display text-2xl text-red-400">
                                                SOLD OUT
                                            </p>
                                            <p className="font-body text-xs text-white/40 mt-2">
                                                All seats have been claimed for this event.
                                            </p>
                                        </div>
                                    ) : (
                                        /* ================================================= */
                                        /* BOOKING FORM */
                                        /* ================================================= */
                                        <>
                                            {/* Seat selector */}
                                            <div className="mb-6">
                                                <label
                                                    htmlFor="seat-count"
                                                    className="font-mono text-xs tracking-widest uppercase text-white/40 mb-3 block"
                                                >
                                                    Seats
                                                </label>
                                                <div className="flex items-center gap-4">
                                                    <button
                                                        type="button"
                                                        onClick={decrementSeats}
                                                        disabled={seats <= 1}
                                                        className="w-10 h-10 rounded-full glass border border-white/10 flex items-center justify-center text-white/60 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                                        aria-label="Decrease seats"
                                                    >
                                                        −
                                                    </button>
                                                    <span
                                                        id="seat-count"
                                                        className="font-display text-3xl text-white w-12 text-center"
                                                        aria-live="polite"
                                                    >
                                                        {seats}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={incrementSeats}
                                                        disabled={seats >= availableSeats}
                                                        className="w-10 h-10 rounded-full glass border border-white/10 flex items-center justify-center text-white/60 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                                        aria-label="Increase seats"
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Total price */}
                                            <div className="flex justify-between items-center py-4 border-y border-white/8 mb-6">
                                                <span className="font-body text-white/50">
                                                    Total
                                                </span>
                                                <span className="font-display text-2xl text-white">
                                                    {eventPrice === 0
                                                        ? 'FREE'
                                                        : `₹${(eventPrice * seats).toLocaleString()}`}
                                                </span>
                                            </div>

                                            {/* Book now button */}
                                            <button
                                                onClick={handleBook}
                                                disabled={booking}
                                                className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <span className="relative z-10 flex items-center justify-center gap-2">
                                                    {booking ? (
                                                        <>
                                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                            Processing...
                                                        </>
                                                    ) : (
                                                        'Book Now'
                                                    )}
                                                </span>
                                            </button>

                                            {/* Login prompt for guests */}
                                            {!loggedInUser && (
                                                <p className="font-mono text-xs text-white/30 text-center mt-4">
                                                    <Link
                                                        to="/login"
                                                        className="text-purple-400 hover:text-purple-300 transition-colors"
                                                    >
                                                        Login
                                                    </Link>{' '}
                                                    required to book
                                                </p>
                                            )}
                                        </>
                                    )}
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </div>

            <Footer />
        </PageTransition>
    )
}

// =============================================================================
// LOADING SKELETON
// =============================================================================

function DetailSkeleton() {
    return (
        <div className="min-h-screen" aria-hidden="true" role="presentation">
            {/* Banner skeleton */}
            <div className="h-[70vh] skeleton" />

            {/* Content skeleton */}
            <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-3 gap-12">
                {/* Left column skeletons */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="grid grid-cols-4 gap-4">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="h-24 skeleton rounded-2xl" />
                        ))}
                    </div>
                    <div className="h-8 skeleton rounded-xl w-2/3" />
                    <div className="h-4 skeleton rounded w-full" />
                    <div className="h-4 skeleton rounded w-5/6" />
                    <div className="h-4 skeleton rounded w-4/5" />
                </div>

                {/* Right column skeleton */}
                <div className="h-96 skeleton rounded-3xl" />
            </div>
        </div>
    )
}