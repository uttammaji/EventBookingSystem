import React, { useEffect, useState, useMemo, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import api from '../utils/api'
import EventCard, { EventCardSkeleton } from '../components/EventCard'
import Footer from '../components/Footer'
import PageTransition from '../components/PageTransition'

// =============================================================================
// CONSTANTS
// =============================================================================

/** Available event category filters */
const CATEGORIES = ['all', 'music', 'tech', 'art', 'food', 'sports', 'other']

/** Number of skeleton cards to show while loading */
const SKELETON_COUNT = 6

// =============================================================================
// BROWSE EVENTS PAGE
// Displays all upcoming events with search and category filtering.
// =============================================================================

export default function BrowseEvents() {
    // -------------------------------------------------------------------------
    // State
    // -------------------------------------------------------------------------
    const [events, setEvents] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [search, setSearch] = useState('')
    const [category, setCategory] = useState('all')

    // -------------------------------------------------------------------------
    // Fetch events from API on mount
    // -------------------------------------------------------------------------
    useEffect(() => {
        const fetchEvents = async () => {
            setLoading(true)
            setError(null)

            try {
                console.log('🔄 Fetching events for browse page...')

                const { data } = await api.get('/events')
                console.log('📦 API Response:', data)

                // Parse response - handle multiple possible formats
                const eventsList = parseEventResponse(data)

                console.log(`✅ Loaded ${eventsList.length} events`)
                setEvents(eventsList)
            } catch (err) {
                // Log the error and set error state - no demo/fallback data
                const message = err.response?.data?.message || err.message || 'Failed to load events'
                console.error('❌ Error fetching events:', message)
                setError(message)
                setEvents([])
            } finally {
                setLoading(false)
            }
        }

        fetchEvents()
    }, [])

    // -------------------------------------------------------------------------
    // Filter and sort events
    // -------------------------------------------------------------------------
    const filteredEvents = useMemo(() => {
        const now = new Date()

        return events
            // Remove past events
            .filter(event => {
                if (!event.date) return true // Keep events without dates
                return new Date(event.date) >= now
            })
            // Apply search filter (title, location, description)
            .filter(event => {
                if (!search) return true

                const query = search.toLowerCase()
                return (
                    event.title?.toLowerCase().includes(query) ||
                    event.location?.toLowerCase().includes(query) ||
                    event.description?.toLowerCase().includes(query)
                )
            })
            // Apply category filter
            .filter(event => {
                if (category === 'all') return true
                return event.category?.toLowerCase() === category.toLowerCase()
            })
            // Sort newest first
            .sort((a, b) => {
                const dateA = new Date(a.createdAt || a.date || 0)
                const dateB = new Date(b.createdAt || b.date || 0)
                return dateB - dateA
            })
    }, [events, search, category])

    // -------------------------------------------------------------------------
    // Handlers
    // -------------------------------------------------------------------------

    /** Updates the search query state */
    const handleSearchChange = useCallback((e) => {
        setSearch(e.target.value)
    }, [])

    /** Updates the selected category filter */
    const handleCategoryChange = useCallback((cat) => {
        setCategory(cat)
    }, [])

    // =========================================================================
    // RENDER
    // =========================================================================
    return (
        <PageTransition>
            <div className="min-h-screen bg-black text-white pt-24 pb-16">
                {/* ============================================================= */}
                {/* PAGE HEADER */}
                {/* ============================================================= */}
                <div className="px-6 max-w-7xl mx-auto mb-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <p className="section-label mb-4">Discover</p>
                        <h1 className="text-4xl md:text-6xl font-display font-bold mb-4">
                            Browse Events
                        </h1>
                        <p className="text-white/40 max-w-2xl text-lg">
                            Explore our curated collection of premium events. From
                            music festivals to tech conferences — find your next
                            unforgettable experience.
                        </p>
                    </motion.div>
                </div>

                {/* ============================================================= */}
                {/* SEARCH & FILTER BAR */}
                {/* ============================================================= */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    className="px-6 max-w-7xl mx-auto mb-12 flex flex-col md:flex-row gap-4"
                >
                    {/* Search input with icon */}
                    <div className="relative flex-1">
                        <svg
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 w-4 h-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            aria-hidden="true"
                        >
                            <circle cx="11" cy="11" r="8" />
                            <path d="m21 21-4.35-4.35" />
                        </svg>
                        <input
                            type="text"
                            placeholder="Search events by title, location, or description..."
                            value={search}
                            onChange={handleSearchChange}
                            className="w-full bg-white/5 border border-white/10 rounded-full pl-12 pr-6 py-3.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-purple-500/50 transition-all duration-300"
                            aria-label="Search events"
                        />
                    </div>

                    {/* Category filter buttons */}
                    <div className="flex gap-2 flex-wrap" role="group" aria-label="Filter by category">
                        {CATEGORIES.map(cat => (
                            <button
                                key={cat}
                                onClick={() => handleCategoryChange(cat)}
                                className={`px-5 py-3 rounded-full font-mono text-xs tracking-widest uppercase capitalize transition-all duration-300 ${
                                    category === cat
                                        ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20'
                                        : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white border border-white/5'
                                }`}
                                aria-pressed={category === cat}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </motion.div>

                {/* ============================================================= */}
                {/* EVENTS GRID */}
                {/* ============================================================= */}
                <div className="px-6 max-w-7xl mx-auto pb-20">
                    <AnimatePresence mode="wait">
                        {/* Loading state */}
                        {loading ? (
                            <motion.div
                                key="loading"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                            >
                                {[...Array(SKELETON_COUNT)].map((_, i) => (
                                    <EventCardSkeleton key={i} />
                                ))}
                            </motion.div>
                        ) : error ? (
                            /* Error state */
                            <motion.div
                                key="error"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0 }}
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
                                    Failed to Load Events
                                </h3>
                                <p className="text-white/30 mb-8 max-w-md">
                                    {error}
                                </p>
                                <button
                                    onClick={() => window.location.reload()}
                                    className="btn-primary"
                                >
                                    <span className="relative z-10">Try Again</span>
                                </button>
                            </motion.div>
                        ) : filteredEvents.length === 0 ? (
                            /* Empty state */
                            <motion.div
                                key="empty"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex flex-col items-center justify-center py-24 text-center"
                            >
                                <div className="w-20 h-20 rounded-full glass border border-white/10 flex items-center justify-center mb-6">
                                    <svg
                                        width="32"
                                        height="32"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="rgba(255,255,255,0.2)"
                                        strokeWidth="1.5"
                                    >
                                        <circle cx="11" cy="11" r="8" />
                                        <path d="m21 21-4.35-4.35" />
                                    </svg>
                                </div>
                                <h3 className="font-display text-3xl text-white/30 mb-3">
                                    {search || category !== 'all'
                                        ? 'No Matching Events'
                                        : 'No Events Yet'}
                                </h3>
                                <p className="text-white/20 mb-8 max-w-md">
                                    {search || category !== 'all'
                                        ? 'Try adjusting your search terms or category filter.'
                                        : 'New events will appear here once they are created.'}
                                </p>
                                {(search || category !== 'all') && (
                                    <button
                                        onClick={() => {
                                            setSearch('')
                                            setCategory('all')
                                        }}
                                        className="btn-ghost"
                                    >
                                        Clear Filters
                                    </button>
                                )}
                                <Link
                                    to="/"
                                    className="text-purple-400 hover:text-purple-300 transition-colors mt-4 block"
                                >
                                    ← Back to Home
                                </Link>
                            </motion.div>
                        ) : (
                            /* Event cards grid */
                            <motion.div
                                key="events"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                            >
                                {filteredEvents.map((event, i) => (
                                    <EventCard
                                        key={event._id}
                                        event={event}
                                        index={i}
                                    />
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* ============================================================= */}
                {/* FOOTER */}
                {/* ============================================================= */}
                <Footer />
            </div>
        </PageTransition>
    )
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Parses the event API response into a flat array of events.
 * Handles multiple response formats gracefully.
 *
 * @param {*} data - The API response data
 * @returns {Array} Array of event objects
 */
function parseEventResponse(data) {
    // Direct array
    if (Array.isArray(data)) {
        return data
    }

    // Object with events array
    if (data?.events && Array.isArray(data.events)) {
        return data.events
    }

    // Object with success + events
    if (data?.success && Array.isArray(data.events)) {
        return data.events
    }

    // Single event object
    if (data?._id) {
        return [data]
    }

    // Unknown format - return empty array
    console.warn('⚠️ Unknown API response format:', data)
    return []
}