import React, { useEffect, useRef, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useInView } from 'react-intersection-observer'
import api from '../utils/api'
import EventCard, { EventCardSkeleton } from '../components/EventCard'
import Footer from '../components/Footer'
import PageTransition from '../components/PageTransition'

// Register GSAP ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger)

// =============================================================================
// CONSTANTS
// =============================================================================

/** Hero section rotating text options */
const HERO_WORDS = ['Book Events', 'Create Memories', 'Experience Premium']

/** Marquee scrolling items */
const MARQUEE_ITEMS = ['Music', 'Technology', 'Art', 'Culture', 'Sports', 'Food', 'Fashion', 'Cinema']

/** Event category filter options */
const CATEGORIES = ['all', 'music', 'tech', 'art', 'food', 'sports', 'other']

/** Feature cards for the experience section */
const FEATURES = [
    { icon: '✦', title: 'Curated Events', desc: 'Hand-picked experiences for discerning audiences' },
    { icon: '◈', title: 'Seamless Booking', desc: 'Book in seconds, get instant confirmation' },
    { icon: '◎', title: 'Premium Venues', desc: 'Only the finest locations make our list' },
    { icon: '⬡', title: '24/7 Support', desc: 'Dedicated concierge for every booking' },
]

/** Stats display data */
const STATS = [
    { number: '500+', label: 'Events Hosted', delay: 0 },
    { number: '50K+', label: 'Happy Guests', delay: 0.1 },
    { number: '100+', label: 'Cities', delay: 0.2 },
    { number: '4.9★', label: 'Average Rating', delay: 0.3 },
]

// =============================================================================
// SUB-COMPONENTS
// =============================================================================

/**
 * AnimatedWord
 * Reveals a single word with a slide-up animation.
 * @param {Object} props
 * @param {string} props.word - The word to display
 */
function AnimatedWord({ word }) {
    return (
        <div className="overflow-hidden">
            <motion.div
                initial={{ y: '120%' }}
                animate={{ y: 0 }}
                transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            >
                {word}
            </motion.div>
        </div>
    )
}

/**
 * RotatingHeroText
 * Cycles through hero words with a smooth vertical slide animation.
 */
function RotatingHeroText() {
    const [index, setIndex] = useState(0)

    useEffect(() => {
        // Rotate to next word every 3 seconds
        const timer = setInterval(() => {
            setIndex(prev => (prev + 1) % HERO_WORDS.length)
        }, 3000)

        // Cleanup interval on unmount
        return () => clearInterval(timer)
    }, [])

    return (
        <div className="relative h-[1.8em] overflow-hidden">
            <AnimatePresence mode="wait">
                <motion.span
                    key={index}
                    initial={{ y: 60, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -60, opacity: 0 }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 flex items-center text-gradient"
                >
                    {HERO_WORDS[index]}
                </motion.span>
            </AnimatePresence>
        </div>
    )
}

/**
 * Marquee
 * Creates a horizontally scrolling ticker of items.
 * @param {Object} props
 * @param {string[]} props.items - Array of items to scroll
 */
function Marquee({ items }) {
    // Double the array for seamless infinite loop
    const doubled = useMemo(() => [...items, ...items], [items])

    return (
        <div className="overflow-hidden py-6 border-y border-white/5">
            <div className="flex gap-12 animate-scroll-left whitespace-nowrap">
                {doubled.map((item, i) => (
                    <span
                        key={i}
                        className="font-display text-2xl text-white/15 tracking-[0.15em] flex-shrink-0"
                    >
                        {item}
                        <span className="mx-6 text-purple-500/30">✦</span>
                    </span>
                ))}
            </div>
        </div>
    )
}

/**
 * StatItem
 * Animated statistic counter that triggers when scrolled into view.
 * @param {Object} props
 * @param {string} props.number - The stat number to display
 * @param {string} props.label - The stat label
 * @param {number} props.delay - Animation delay in seconds
 */
function StatItem({ number, label, delay }) {
    const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.5 })

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 40 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
            className="text-center"
        >
            <div className="font-display text-6xl md:text-8xl text-gradient mb-2">
                {number}
            </div>
            <div className="font-mono text-xs tracking-[0.25em] uppercase text-white/30">
                {label}
            </div>
        </motion.div>
    )
}

// =============================================================================
// HOME PAGE COMPONENT
// =============================================================================

export default function Home() {
    // -------------------------------------------------------------------------
    // Refs
    // -------------------------------------------------------------------------
    const heroRef = useRef(null)

    // -------------------------------------------------------------------------
    // State
    // -------------------------------------------------------------------------
    const [events, setEvents] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const [category, setCategory] = useState('all')

    // -------------------------------------------------------------------------
    // Scroll-based animations for hero section
    // -------------------------------------------------------------------------
    const { scrollYProgress } = useScroll({ target: heroRef })
    const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '40%'])
    const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0])

    // -------------------------------------------------------------------------
    // Fetch events from API on mount
    // -------------------------------------------------------------------------
    useEffect(() => {
        const fetchEvents = async () => {
            try {
                // Fetch all events from the API
                const { data } = await api.get('/events')

                // Handle both array and object response formats
                const eventsList = Array.isArray(data)
                    ? data
                    : data.events || []

                setEvents(eventsList)
                console.log(`📊 Loaded ${eventsList.length} events for homepage`)
            } catch (err) {
                console.error('❌ Failed to fetch events:', err)
                // Set empty array on error - no fallback/demo data
                setEvents([])
            } finally {
                setLoading(false)
            }
        }

        fetchEvents()
    }, [])

    // -------------------------------------------------------------------------
    // GSAP scroll reveal animations
    // -------------------------------------------------------------------------
    useEffect(() => {
        const ctx = gsap.context(() => {
            gsap.fromTo(
                '.reveal-up',
                { y: 80, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 1.2,
                    ease: 'power4.out',
                    stagger: 0.15,
                    scrollTrigger: {
                        trigger: '.events-section',
                        start: 'top 80%',
                    },
                }
            )
        })

        // Cleanup GSAP context on unmount
        return () => ctx.revert()
    }, [])

    // -------------------------------------------------------------------------
    // Filter and sort events
    // - Remove past events
    // - Filter by search query (title or location)
    // - Filter by selected category
    // - Sort newest first
    // -------------------------------------------------------------------------
    const now = new Date()

    const filteredEvents = useMemo(() => {
        return events
            .filter(event => {
                const eventDate = new Date(event.date)

                // Skip past events
                if (eventDate < now) return false

                // Search filter (case-insensitive)
                const searchLower = search.toLowerCase()
                const matchSearch =
                    !search ||
                    event.title?.toLowerCase().includes(searchLower) ||
                    event.location?.toLowerCase().includes(searchLower)

                // Category filter
                const matchCategory =
                    category === 'all' ||
                    event.category?.toLowerCase() === category.toLowerCase()

                return matchSearch && matchCategory
            })
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    }, [events, search, category, now])

    // =========================================================================
    // RENDER
    // =========================================================================
    return (
        <PageTransition>
            {/* ================================================================= */}
            {/* HERO SECTION */}
            {/* ================================================================= */}
            <section
                ref={heroRef}
                className="relative min-h-screen flex items-center justify-center overflow-hidden"
            >
                {/* Animated background with parallax effect */}
                <motion.div
                    style={{ y: heroY }}
                    className="absolute inset-0 will-change-transform"
                >
                    {/* Radial gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-radial from-purple-900/30 via-obsidian to-obsidian" />

                    {/* Floating gradient orbs for depth */}
                    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] animate-float" />
                    <div
                        className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-blue-600/10 rounded-full blur-[100px] animate-float"
                        style={{ animationDelay: '2s' }}
                    />
                    <div
                        className="absolute top-1/2 left-1/2 w-64 h-64 bg-cyan-600/8 rounded-full blur-[80px] animate-float"
                        style={{ animationDelay: '4s' }}
                    />

                    {/* Subtle grid overlay for texture */}
                    <div
                        className="absolute inset-0 opacity-[0.02]"
                        style={{
                            backgroundImage:
                                'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
                            backgroundSize: '80px 80px',
                        }}
                    />
                </motion.div>

                {/* Hero content */}
                <motion.div
                    style={{ opacity: heroOpacity }}
                    className="relative z-10 text-center px-6 max-w-6xl mx-auto"
                >
                    {/* Section label with decorative lines */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                        className="section-label mb-8"
                    >
                        <span className="inline-flex items-center gap-3">
                            <span className="w-8 h-px bg-purple-500" />
                            Premium Event Experiences
                            <span className="w-8 h-px bg-purple-500" />
                        </span>
                    </motion.div>

                    {/* Main headline with animated words */}
                    <h1 className="font-display text-[clamp(30px,8vw,100px)] leading-[1.1] flex-col items-center gap-4 mb-16">
                        <AnimatedWord word="LIVE THE" />
                        <RotatingHeroText />
                        <AnimatedWord word="BEYOND" />
                    </h1>

                    {/* Subtitle */}
                    <motion.p
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.8 }}
                        className="font-body text-white/40 text-lg md:text-xl max-w-xl mx-auto mb-12 leading-relaxed"
                    >
                        Discover extraordinary events curated for those who refuse
                        to settle for ordinary.
                    </motion.p>

                    {/* Call-to-action buttons */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 1 }}
                        className="flex flex-col sm:flex-row items-center justify-center gap-4"
                    >
                        <a href="#events" className="btn-primary group">
                            <span className="relative z-10 flex items-center gap-2">
                                Explore Events
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className="group-hover:translate-x-1 transition-transform"
                                >
                                    <path d="M5 12h14M12 5l7 7-7 7" />
                                </svg>
                            </span>
                        </a>
                        <Link to="/register" className="btn-ghost">
                            Create Account
                        </Link>
                    </motion.div>
                </motion.div>

                {/* Scroll indicator at bottom of hero */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.5 }}
                    className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
                >
                    <span className="font-mono text-xs tracking-[0.3em] uppercase text-white/20">
                        Scroll
                    </span>
                    <div className="w-px h-12 bg-gradient-to-b from-white/20 to-transparent">
                        <div
                            className="w-full bg-purple-500 animate-pulse"
                            style={{ height: '40%' }}
                        />
                    </div>
                </motion.div>
            </section>

            {/* ================================================================= */}
            {/* MARQUEE SECTION */}
            {/* ================================================================= */}
            <Marquee items={MARQUEE_ITEMS} />

            {/* ================================================================= */}
            {/* STATISTICS SECTION */}
            {/* ================================================================= */}
            <section className="py-24 px-6">
                <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
                    {STATS.map(stat => (
                        <StatItem
                            key={stat.label}
                            number={stat.number}
                            label={stat.label}
                            delay={stat.delay}
                        />
                    ))}
                </div>
            </section>

            {/* ================================================================= */}
            {/* UPCOMING EVENTS SECTION */}
            {/* ================================================================= */}
            <section id="events" className="events-section py-24 px-6">
                <div className="max-w-7xl mx-auto">
                    {/* Section header */}
                    <div className="mb-16">
                        <p className="section-label reveal-up">Featured Experiences</p>
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                            <h2 className="reveal-up font-display text-[clamp(48px,7vw,96px)] leading-none">
                                UPCOMING<br />
                                <span className="text-gradient">EVENTS</span>
                            </h2>
                            <p className="reveal-up font-body text-white/40 max-w-xs text-sm leading-relaxed">
                                Hand-picked events delivering extraordinary experiences
                                across every category.
                            </p>
                        </div>
                    </div>

                    {/* Search bar and category filters */}
                    <div className="mb-12 flex flex-col md:flex-row gap-4">
                        {/* Search input with icon */}
                        <div className="relative flex-1">
                            <svg
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 w-4 h-4"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <circle cx="11" cy="11" r="8" />
                                <path d="m21 21-4.35-4.35" />
                            </svg>
                            <input
                                type="text"
                                placeholder="Search events, venues..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="w-full bg-white/3 border border-white/8 rounded-full pl-12 pr-6 py-3.5 text-sm font-body text-white placeholder-white/25 focus:outline-none focus:border-purple-500/50 transition-all duration-300"
                            />
                        </div>

                        {/* Category filter buttons */}
                        <div className="flex gap-2 flex-wrap">
                            {CATEGORIES.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setCategory(cat)}
                                    className={`px-5 py-3 rounded-full font-mono text-xs tracking-widest uppercase capitalize transition-all duration-300 ${
                                        category === cat
                                            ? 'bg-purple-600 text-white border border-purple-500'
                                            : 'glass border border-white/8 text-white/50 hover:border-white/20 hover:text-white'
                                    }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Events grid */}
                    {loading ? (
                        // Loading skeleton grid
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[...Array(6)].map((_, i) => (
                                <EventCardSkeleton key={i} />
                            ))}
                        </div>
                    ) : filteredEvents.length === 0 ? (
                        // Empty state
                        <div className="flex flex-col items-center justify-center py-32 text-center">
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
                            <h3 className="font-display text-4xl text-white/30 mb-3">
                                NO EVENTS FOUND
                            </h3>
                            <p className="font-body text-sm text-white/20">
                                Try adjusting your search or filters, or check back later
                                for new events.
                            </p>
                        </div>
                    ) : (
                        // Event cards grid
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredEvents.map((event, i) => (
                                <EventCard
                                    key={event._id}
                                    event={event}
                                    index={i}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* ================================================================= */}
            {/* WHY CHOOSE US / EXPERIENCE SECTION */}
            {/* ================================================================= */}
            <section
                id="experience"
                className="py-32 px-6 relative overflow-hidden"
            >
                {/* Background accent */}
                <div className="absolute inset-0 bg-gradient-radial from-blue-900/15 via-transparent to-transparent" />

                <div className="max-w-7xl mx-auto relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                        {/* Left column - Text content */}
                        <div>
                            <motion.p
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6 }}
                                className="section-label"
                            >
                                Why Choose Us
                            </motion.p>

                            <motion.h2
                                initial={{ opacity: 0, y: 40 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{
                                    duration: 0.8,
                                    delay: 0.1,
                                    ease: [0.16, 1, 0.3, 1],
                                }}
                                className="font-display text-[clamp(48px,6vw,80px)] leading-none mb-8"
                            >
                                ELEVATE YOUR<br />
                                <span className="text-gradient">EXPERIENCE</span>
                            </motion.h2>

                            <motion.p
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.8, delay: 0.2 }}
                                className="font-body text-white/40 leading-relaxed mb-10"
                            >
                                From intimate gatherings to grand spectacles, every
                                event is crafted with meticulous attention to detail.
                                We don't just book seats — we create memories.
                            </motion.p>

                            <Link
                                to="/register"
                                className="btn-primary inline-block"
                            >
                                <span className="relative z-10">
                                    Start Your Journey
                                </span>
                            </Link>
                        </div>

                        {/* Right column - Feature cards */}
                        <div className="grid grid-cols-2 gap-4">
                            {FEATURES.map((item, i) => (
                                <motion.div
                                    key={item.title}
                                    initial={{ opacity: 0, y: 40 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{
                                        duration: 0.7,
                                        delay: i * 0.1,
                                        ease: [0.16, 1, 0.3, 1],
                                    }}
                                    className="glass border border-white/6 rounded-2xl p-6 card-hover group"
                                >
                                    <div className="font-display text-3xl text-purple-400 mb-4 group-hover:scale-110 transition-transform duration-300">
                                        {item.icon}
                                    </div>
                                    <h3 className="font-body font-semibold text-white mb-2">
                                        {item.title}
                                    </h3>
                                    <p className="font-body text-xs text-white/40 leading-relaxed">
                                        {item.desc}
                                    </p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ================================================================= */}
            {/* CALL-TO-ACTION BANNER */}
            {/* ================================================================= */}
            <section className="py-24 px-6">
                <div className="max-w-5xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{
                            duration: 0.9,
                            ease: [0.16, 1, 0.3, 1],
                        }}
                        className="relative overflow-hidden rounded-3xl glass-strong border border-white/8 p-16 text-center"
                    >
                        {/* Decorative gradient background */}
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 to-blue-600/20" />

                        {/* Top accent line */}
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent" />

                        <div className="relative z-10">
                            <p className="section-label mb-4">
                                Limited Seats Available
                            </p>

                            <h2 className="font-display text-[clamp(48px,7vw,96px)] leading-none mb-6">
                                DON'T MISS<br />
                                <span className="text-gradient">THE MOMENT</span>
                            </h2>

                            <p className="font-body text-white/40 max-w-md mx-auto mb-10 leading-relaxed">
                                Thousands of unforgettable experiences are waiting.
                                Join our community of event connoisseurs today.
                            </p>

                            {/* CTA Buttons */}
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                                <Link to="/register" className="btn-primary">
                                    <span className="relative z-10">
                                        Join Now — It's Free
                                    </span>
                                </Link>
                                <Link to="/events" className="btn-ghost">
                                    Browse Events
                                </Link>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* ================================================================= */}
            {/* FOOTER */}
            {/* ================================================================= */}
            <Footer />
        </PageTransition>
    )
}