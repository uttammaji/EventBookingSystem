import React, { useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { format } from 'date-fns'

// =============================================================================
// EVENT CARD COMPONENT
// Displays an event with 3D hover effect, image, details, and seat info.
// =============================================================================

export default function EventCard({ event, index = 0 }) {
    // -------------------------------------------------------------------------
    // Refs
    // -------------------------------------------------------------------------
    const cardRef = useRef(null)

    // -------------------------------------------------------------------------
    // Guard: Don't render if event data is missing required ID
    // -------------------------------------------------------------------------
    if (!event?._id) {
        // Only log in development mode
        if (process.env.NODE_ENV === 'development') {
            console.warn('EventCard: Event missing _id', event)
        }
        return null
    }

    // -------------------------------------------------------------------------
    // Derived values with safe fallbacks
    // -------------------------------------------------------------------------

    /** Primary event image - prefers imageUrl, falls back to image */
    const image = event?.imageUrl || event?.image || null

    /** Ticket price - prefers ticketPrice, falls back to price */
    const price = event?.ticketPrice ?? event?.price ?? 0

    /** Whether the event date has already passed */
    const isExpired = event?.date ? new Date(event.date) < new Date() : false

    /** Formatted date string for display */
    const formattedDate = event?.date
        ? format(new Date(event.date), 'MMM dd, yyyy')
        : 'TBA'

    /** Available seats count */
    const availableSeats = event?.availableSeats ?? 0

    /** Total seats count */
    const totalSeats = event?.totalSeats ?? 0

    /** Whether to show the seats section */
    const showSeats = totalSeats > 0

    /** Seat availability description for screen readers */
    const seatsAriaLabel = showSeats
        ? `${availableSeats} of ${totalSeats} seats available`
        : null

    // -------------------------------------------------------------------------
    // 3D Card Tilt Effect Handlers
    // -------------------------------------------------------------------------

    /**
     * Calculates rotation based on mouse position relative to card center.
     * Creates a subtle 3D tilt effect on hover.
     */
    const handleMouseMove = useCallback((e) => {
        const card = cardRef.current
        if (!card) return

        const rect = card.getBoundingClientRect()
        const x = e.clientX - rect.left
        const y = e.clientY - rect.top

        // Calculate rotation (max ±10 degrees)
        const rotateX = ((y - rect.height / 2) / rect.height) * -10
        const rotateY = ((x - rect.width / 2) / rect.width) * 10

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`
    }, [])

    /** Resets the card rotation when mouse leaves */
    const handleMouseLeave = useCallback(() => {
        if (cardRef.current) {
            cardRef.current.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)'
        }
    }, [])

    // =========================================================================
    // RENDER
    // =========================================================================
    return (
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{
                duration: 0.6,
                delay: index * 0.1,
                ease: [0.16, 1, 0.3, 1],
            }}
        >
            <Link
                to={`/events/${event._id}`}
                ref={cardRef}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className="block rounded-2xl overflow-hidden border border-white/10 bg-black/40 backdrop-blur-lg transition-shadow duration-300 hover:shadow-2xl hover:shadow-purple-500/10 hover:border-white/20"
                aria-label={`View event: ${event?.title || 'Untitled Event'}`}
                style={{ transformStyle: 'preserve-3d' }}
            >
                {/* ============================================================= */}
                {/* IMAGE SECTION */}
                {/* ============================================================= */}
                <div className="relative h-52 overflow-hidden">
                    {image ? (
                        <img
                            src={image}
                            alt={event?.title || 'Event image'}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            loading="lazy"
                        />
                    ) : (
                        // Placeholder when no image is available
                        <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                            <div className="text-center">
                                <span className="text-3xl opacity-30" aria-hidden="true">
                                    🎪
                                </span>
                                <p className="text-gray-500 text-xs mt-2 font-mono uppercase tracking-wider">
                                    No Image
                                </p>
                            </div>
                        </div>
                    )}

                    {/* ========================================================= */}
                    {/* BADGES */}
                    {/* ========================================================= */}

                    {/* Expired badge - shown for past events */}
                    {isExpired && (
                        <div className="absolute top-3 left-3 bg-red-500/90 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg">
                            Expired
                        </div>
                    )}

                    {/* Price badge */}
                    <div className="absolute top-3 right-3 bg-purple-600/90 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg">
                        {price === 0 ? 'Free' : `₹${price.toLocaleString()}`}
                    </div>
                </div>

                {/* ============================================================= */}
                {/* CONTENT SECTION */}
                {/* ============================================================= */}
                <div className="p-5">
                    {/* Event title */}
                    <h3 className="text-lg font-bold text-white mb-2 line-clamp-1 group-hover:text-purple-300 transition-colors">
                        {event?.title || 'Untitled Event'}
                    </h3>

                    {/* Event description */}
                    <p className="text-sm text-gray-400 line-clamp-2 mb-3 leading-relaxed">
                        {event?.description || 'No description available'}
                    </p>

                    {/* Location */}
                    <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1.5">
                        <span aria-hidden="true">📍</span>
                        <span className="truncate">
                            {event?.location || 'Location TBA'}
                        </span>
                    </div>

                    {/* Date */}
                    <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-3">
                        <span aria-hidden="true">📅</span>
                        <span>{formattedDate}</span>
                    </div>

                    {/* Seats availability bar */}
                    {showSeats && (
                        <div className="mt-3 pt-3 border-t border-white/5">
                            {/* Seat count text */}
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-xs text-gray-500 font-mono">
                                    🎟 Seats
                                </span>
                                <span
                                    className="text-xs text-gray-400 font-mono"
                                    aria-label={seatsAriaLabel}
                                >
                                    {availableSeats}/{totalSeats}
                                </span>
                            </div>

                            {/* Progress bar */}
                            <div
                                className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden"
                                role="progressbar"
                                aria-valuenow={availableSeats}
                                aria-valuemin={0}
                                aria-valuemax={totalSeats}
                                aria-label={seatsAriaLabel}
                            >
                                <div
                                    className={`h-full rounded-full transition-all duration-500 ${
                                        availableSeats === 0
                                            ? 'bg-red-500'
                                            : availableSeats < totalSeats * 0.2
                                                ? 'bg-orange-500'
                                                : 'bg-gradient-to-r from-purple-500 to-blue-500'
                                    }`}
                                    style={{
                                        width: `${totalSeats > 0 ? (availableSeats / totalSeats) * 100 : 0}%`,
                                    }}
                                />
                            </div>

                            {/* Low availability warning */}
                            {availableSeats > 0 && availableSeats < totalSeats * 0.2 && (
                                <p className="text-xs text-orange-400 mt-1.5 font-medium animate-pulse">
                                    Only {availableSeats} seat{availableSeats !== 1 ? 's' : ''} left!
                                </p>
                            )}
                        </div>
                    )}
                </div>
            </Link>
        </motion.div>
    )
}

// =============================================================================
// EVENT CARD SKELETON (Loading State)
// =============================================================================

export function EventCardSkeleton() {
    return (
        <div
            className="rounded-2xl overflow-hidden border border-white/10 bg-black/40 animate-pulse"
            aria-hidden="true"
            role="presentation"
        >
            {/* Skeleton image area */}
            <div className="h-52 bg-gray-800" />

            {/* Skeleton content area */}
            <div className="p-5 space-y-3">
                {/* Title skeleton */}
                <div className="h-5 bg-gray-700 rounded w-3/4" />

                {/* Description skeletons */}
                <div className="h-3.5 bg-gray-700 rounded w-full" />
                <div className="h-3.5 bg-gray-700 rounded w-5/6" />

                {/* Location skeleton */}
                <div className="h-3 bg-gray-700 rounded w-1/2 mt-2" />

                {/* Date skeleton */}
                <div className="h-3 bg-gray-700 rounded w-2/5" />

                {/* Seats skeleton */}
                <div className="pt-3 mt-2 border-t border-white/5">
                    <div className="flex justify-between mb-2">
                        <div className="h-3 bg-gray-700 rounded w-12" />
                        <div className="h-3 bg-gray-700 rounded w-16" />
                    </div>
                    <div className="h-1.5 bg-gray-700 rounded-full w-full" />
                </div>
            </div>
        </div>
    )
}