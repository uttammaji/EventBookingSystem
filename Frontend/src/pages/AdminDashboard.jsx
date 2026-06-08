import React, { useEffect, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import PageTransition from '../components/PageTransition'

// =============================================================================
// INITIAL FORM STATE
// =============================================================================
const emptyForm = { 
    title: '', 
    description: '', 
    date: '', 
    time: '', 
    location: '', 
    category: 'music', 
    ticketPrice: '',  
    totalSeats: 100, 
    imageUrl: ''      
}

// =============================================================================
// EVENT CATEGORIES
// =============================================================================
const categories = ['music', 'tech', 'art', 'food', 'sports', 'other']

// =============================================================================
// ADMIN DASHBOARD COMPONENT
// =============================================================================
export default function AdminDashboard() {
    // -------------------------------------------------------------------------
    // Context & State
    // -------------------------------------------------------------------------
    const { user, logout } = useAuth()
    const [events, setEvents] = useState([])
    const [bookings, setBookings] = useState([])
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState('events')
    const [showModal, setShowModal] = useState(false)
    const [editingEvent, setEditingEvent] = useState(null)
    const [form, setForm] = useState(emptyForm)
    const [saving, setSaving] = useState(false)

    // -------------------------------------------------------------------------
    // Fetch all data on mount
    // -------------------------------------------------------------------------
    useEffect(() => {
        fetchAll()
    }, [])

    // -------------------------------------------------------------------------
    // Fetch events and bookings from API
    // -------------------------------------------------------------------------
    const fetchAll = async () => {
        setLoading(true)
        try {
            // Fetch events and bookings in parallel for better performance
            const [evRes, bkRes] = await Promise.all([
                api.get('/events'),
                api.get('/bookings').catch(() => ({ data: { bookings: [] } })),
            ])
            
            // Parse events response - handle both array and object formats
            const eventsData = evRes.data?.events || evRes.data || []
            setEvents(Array.isArray(eventsData) ? eventsData : [])
            
            // Parse bookings response - handle both array and object formats
            const bookingsData = bkRes.data?.bookings || bkRes.data || []
            setBookings(Array.isArray(bookingsData) ? bookingsData : [])
            
            console.log(` Loaded ${eventsData.length} events, ${bookingsData.length} bookings`)
        } catch (err) {
            console.error(' Failed to load dashboard data:', err)
            toast.error('Failed to load data. Please try again.')
        } finally { 
            setLoading(false) 
        }
    }

    // -------------------------------------------------------------------------
    // Open modal for creating a new event
    // -------------------------------------------------------------------------
    const openCreate = useCallback(() => { 
        setForm(emptyForm)
        setEditingEvent(null)
        setShowModal(true) 
    }, [])

    // -------------------------------------------------------------------------
    // Open modal for editing an existing event
    // -------------------------------------------------------------------------
    const openEdit = useCallback((ev) => {
        // Format date to YYYY-MM-DD for input[type="date"]
        const formattedDate = ev.date 
            ? new Date(ev.date).toISOString().split('T')[0] 
            : ''
        
        setForm({ 
            title: ev.title || '',
            description: ev.description || '',
            date: formattedDate,
            time: ev.time || '',
            location: ev.location || '',
            category: ev.category || 'music',
            ticketPrice: ev.ticketPrice ?? '',
            totalSeats: ev.totalSeats ?? 100,
            imageUrl: ev.imageUrl || ''
        })
        setEditingEvent(ev._id)
        setShowModal(true) 
    }, [])

    // -------------------------------------------------------------------------
    // Save event (create or update)
    // -------------------------------------------------------------------------
    const handleSave = async (e) => {
        e.preventDefault()
        
        setSaving(true)

        // Prepare payload with proper type conversion
        const eventData = {
            title: form.title.trim(),
            description: form.description.trim(),
            date: form.date,
            time: form.time || '00:00',
            location: form.location.trim(),
            category: form.category,
            ticketPrice: parseFloat(form.ticketPrice) || 0,
            totalSeats: parseInt(form.totalSeats) || 100,
            imageUrl: form.imageUrl.trim()
        }

        // Validate required fields on client side
        if (!eventData.title || !eventData.date || !eventData.location || !eventData.ticketPrice) {
            toast.error('Please fill in all required fields (Title, Date, Location, Price)')
            setSaving(false)
            return
        }

        try {
            if (editingEvent) {
                // Update existing event
                const { data } = await api.put(`/events/${editingEvent}`, eventData)
                const updatedEvent = data.event || data
                
                // Update events list with the modified event
                setEvents(prev => prev.map(e => 
                    e._id === editingEvent ? { ...e, ...updatedEvent } : e
                ))
                toast.success('Event updated successfully!')
            } else {
                // Create new event
                const { data } = await api.post('/events', eventData)
                const newEvent = data.event || data
                
                // Add new event to the beginning of the list
                setEvents(prev => [newEvent, ...prev])
                toast.success('Event created successfully!')
            }
            
            // Close modal and reset form
            setShowModal(false)
            setForm(emptyForm)
            setEditingEvent(null)
        } catch (err) {
            console.error(' Save error:', err)
            const errorMessage = err.response?.data?.message || 'Failed to save event'
            toast.error(errorMessage)
        } finally { 
            setSaving(false) 
        }
    }

    // -------------------------------------------------------------------------
    // Delete an event
    // -------------------------------------------------------------------------
    const handleDelete = async (id) => {
        // Confirmation dialog
        if (!window.confirm('Are you sure you want to delete this event? This action cannot be undone and will affect all associated bookings.')) {
            return
        }

        try {
            await api.delete(`/events/${id}`)
            
            // Remove event from the list
            setEvents(prev => prev.filter(e => e._id !== id))
            toast.success('Event deleted successfully')
        } catch (err) {
            console.error(' Delete error:', err)
            const errorMessage = err.response?.data?.message || 'Failed to delete event'
            toast.error(errorMessage)
        }
    }

    // -------------------------------------------------------------------------
    // Calculate dashboard statistics
    // -------------------------------------------------------------------------
    const stats = [
        { 
            label: 'Total Events', 
            value: events.length, 
            icon: '🎪', 
            color: 'from-purple-500/20 to-purple-600/5' 
        },
        { 
            label: 'Total Bookings', 
            value: bookings.length, 
            icon: '🎫', 
            color: 'from-blue-500/20 to-blue-600/5' 
        },
        { 
            label: 'Revenue', 
            value: `₹${bookings
                .filter(b => b.status !== 'cancelled')
                .reduce((total, b) => total + (b.amount || 0), 0)
                .toLocaleString()}`, 
            icon: '💰', 
            color: 'from-cyan-500/20 to-cyan-600/5' 
        },
        { 
            label: 'Active Members', 
            value: new Set(
                bookings
                    .map(b => b.userId?._id || b.user?._id)
                    .filter(Boolean)
            ).size, 
            icon: '👥', 
            color: 'from-pink-500/20 to-pink-600/5' 
        },
    ]

    // =========================================================================
    // RENDER
    // =========================================================================
    return (
        <PageTransition>
            <div className="min-h-screen pt-24 pb-16 relative">
                {/* Background gradient */}
                <div className="absolute inset-0 bg-gradient-radial from-purple-900/10 via-transparent to-transparent pointer-events-none" />

                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    {/* ============================================================= */}
                    {/* HEADER SECTION */}
                    {/* ============================================================= */}
                    <div className="flex items-start justify-between flex-wrap gap-6 mb-12">
                        <div>
                            <p className="section-label">Admin Control</p>
                            <h1 className="font-display text-[clamp(40px,6vw,72px)] leading-none">
                                COMMAND<br /><span className="text-gradient">CENTER</span>
                            </h1>
                        </div>
                        
                        <div className="flex items-center gap-3">
                            {/* Create new event button */}
                            <button 
                                onClick={openCreate} 
                                className="btn-primary text-xs py-3 px-6"
                            >
                                <span className="relative z-10 flex items-center gap-2">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                        <line x1="12" y1="5" x2="12" y2="19" />
                                        <line x1="5" y1="12" x2="19" y2="12" />
                                    </svg>
                                    New Event
                                </span>
                            </button>
                            
                            {/* Logout button */}
                            <button 
                                onClick={logout} 
                                className="w-10 h-10 rounded-full glass border border-white/10 flex items-center justify-center text-white/40 hover:text-red-400 hover:border-red-500/30 transition-all"
                                title="Logout"
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                    <polyline points="16 17 21 12 16 7" />
                                    <line x1="21" y1="12" x2="9" y2="12" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* ============================================================= */}
                    {/* STATISTICS CARDS */}
                    {/* ============================================================= */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
                        {stats.map((s, i) => (
                            <motion.div 
                                key={s.label} 
                                initial={{ opacity: 0, y: 30 }} 
                                animate={{ opacity: 1, y: 0 }} 
                                transition={{ delay: i * 0.08 }}
                                className={`relative overflow-hidden glass border border-white/6 rounded-2xl p-5 bg-gradient-to-br ${s.color}`}
                            >
                                <div className="text-2xl mb-3">{s.icon}</div>
                                <div className="font-display text-3xl text-white mb-1">{s.value}</div>
                                <div className="font-mono text-xs tracking-widest uppercase text-white/30">{s.label}</div>
                            </motion.div>
                        ))}
                    </div>

                    {/* ============================================================= */}
                    {/* TAB NAVIGATION */}
                    {/* ============================================================= */}
                    <div className="flex gap-2 mb-8">
                        {['events', 'bookings'].map(tab => (
                            <button 
                                key={tab} 
                                onClick={() => setActiveTab(tab)}
                                className={`px-6 py-3 rounded-full font-mono text-xs tracking-widest uppercase transition-all duration-300 ${
                                    activeTab === tab 
                                        ? 'bg-purple-600 text-white' 
                                        : 'glass border border-white/8 text-white/40 hover:text-white'
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    {/* ============================================================= */}
                    {/* EVENTS TABLE */}
                    {/* ============================================================= */}
                    {activeTab === 'events' && (
                        <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            className="glass border border-white/6 rounded-2xl overflow-hidden"
                        >
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-white/5">
                                            {['Event', 'Date', 'Location', 'Price', 'Seats', 'Actions'].map(h => (
                                                <th key={h} className="px-6 py-4 text-left font-mono text-xs tracking-widest uppercase text-white/30">
                                                    {h}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {/* Loading skeleton */}
                                        {loading ? (
                                            [...Array(5)].map((_, i) => (
                                                <tr key={i} className="border-b border-white/3">
                                                    {[...Array(6)].map((_, j) => (
                                                        <td key={j} className="px-6 py-4">
                                                            <div className="h-4 skeleton rounded w-24" />
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))
                                        ) : events.length === 0 ? (
                                            /* Empty state */
                                            <tr>
                                                <td colSpan={6} className="px-6 py-16 text-center font-mono text-xs text-white/20 tracking-widest uppercase">
                                                    No events yet. Create your first event.
                                                </td>
                                            </tr>
                                        ) : (
                                            /* Event rows */
                                            events.map((ev, i) => (
                                                <motion.tr 
                                                    key={ev._id} 
                                                    initial={{ opacity: 0 }} 
                                                    animate={{ opacity: 1 }} 
                                                    transition={{ delay: i * 0.04 }}
                                                    className="border-b border-white/3 hover:bg-white/2 transition-colors group"
                                                >
                                                    {/* Event title & category */}
                                                    <td className="px-6 py-4">
                                                        <div className="font-body font-medium text-white group-hover:text-purple-300 transition-colors">
                                                            {ev.title}
                                                        </div>
                                                        <div className="font-mono text-xs text-white/25 capitalize">
                                                            {ev.category}
                                                        </div>
                                                    </td>
                                                    
                                                    {/* Event date */}
                                                    <td className="px-6 py-4 font-mono text-xs text-white/40">
                                                        {ev.date ? format(new Date(ev.date), 'MMM dd, yyyy') : '—'}
                                                    </td>
                                                    
                                                    {/* Event location */}
                                                    <td className="px-6 py-4 font-mono text-xs text-white/40 max-w-[140px] truncate">
                                                        {ev.location || '—'}
                                                    </td>
                                                    
                                                    {/* Ticket price */}
                                                    <td className="px-6 py-4 font-mono text-sm text-white">
                                                        {ev.ticketPrice === 0 
                                                            ? 'Free' 
                                                            : `₹${ev.ticketPrice.toLocaleString()}`
                                                        }
                                                    </td>
                                                    
                                                    {/* Available / Total seats */}
                                                    <td className="px-6 py-4">
                                                        <span className="font-mono text-xs text-white/50">
                                                            {ev.availableSeats ?? '—'} / {ev.totalSeats ?? '—'}
                                                        </span>
                                                    </td>
                                                    
                                                    {/* Action buttons */}
                                                    <td className="px-6 py-4">
                                                        <div className="flex gap-2">
                                                            {/* Edit button */}
                                                            <button 
                                                                onClick={() => openEdit(ev)} 
                                                                className="w-8 h-8 rounded-lg glass border border-white/8 flex items-center justify-center text-white/40 hover:text-blue-400 hover:border-blue-500/30 transition-all"
                                                                title="Edit event"
                                                            >
                                                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                                                </svg>
                                                            </button>
                                                            
                                                            {/* Delete button */}
                                                            <button 
                                                                onClick={() => handleDelete(ev._id)} 
                                                                className="w-8 h-8 rounded-lg bg-red-500/5 border border-red-500/15 flex items-center justify-center text-red-400/50 hover:text-red-400 hover:border-red-500/40 transition-all"
                                                                title="Delete event"
                                                            >
                                                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                    <polyline points="3 6 5 6 21 6" />
                                                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                                                                </svg>
                                                            </button>
                                                        </div>
                                                    </td>
                                                </motion.tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </motion.div>
                    )}

                    {/* ============================================================= */}
                    {/* BOOKINGS TABLE */}
                    {/* ============================================================= */}
                    {activeTab === 'bookings' && (
                        <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            className="glass border border-white/6 rounded-2xl overflow-hidden"
                        >
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-white/5">
                                            {['User', 'Event', 'Seats', 'Amount', 'Status', 'Date'].map(h => (
                                                <th key={h} className="px-6 py-4 text-left font-mono text-xs tracking-widest uppercase text-white/30">
                                                    {h}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {/* Loading skeleton */}
                                        {loading ? (
                                            [...Array(5)].map((_, i) => (
                                                <tr key={i} className="border-b border-white/3">
                                                    {[...Array(6)].map((_, j) => (
                                                        <td key={j} className="px-6 py-4">
                                                            <div className="h-4 skeleton rounded w-20" />
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))
                                        ) : bookings.length === 0 ? (
                                            /* Empty state */
                                            <tr>
                                                <td colSpan={6} className="px-6 py-16 text-center font-mono text-xs text-white/20 tracking-widest uppercase">
                                                    No bookings yet.
                                                </td>
                                            </tr>
                                        ) : (
                                            /* Booking rows */
                                            bookings.map((bk, i) => (
                                                <motion.tr 
                                                    key={bk._id} 
                                                    initial={{ opacity: 0 }} 
                                                    animate={{ opacity: 1 }} 
                                                    transition={{ delay: i * 0.04 }}
                                                    className="border-b border-white/3 hover:bg-white/2 transition-colors"
                                                >
                                                    {/* User info */}
                                                    <td className="px-6 py-4">
                                                        <div className="font-body text-sm text-white">
                                                            {bk.userId?.name || bk.user?.name || 'Unknown'}
                                                        </div>
                                                        <div className="font-mono text-xs text-white/25">
                                                            {bk.userId?.email || bk.user?.email || ''}
                                                        </div>
                                                    </td>
                                                    
                                                    {/* Event title */}
                                                    <td className="px-6 py-4 font-body text-sm text-white/60 max-w-[160px] truncate">
                                                        {bk.eventId?.title || bk.event?.title || '—'}
                                                    </td>
                                                    
                                                    {/* Number of seats */}
                                                    <td className="px-6 py-4 font-mono text-sm text-white/60">
                                                        {bk.seats || 1}
                                                    </td>
                                                    
                                                    {/* Total amount */}
                                                    <td className="px-6 py-4 font-mono text-sm text-white">
                                                        {bk.amount === 0 
                                                            ? 'Free' 
                                                            : `₹${(bk.amount || 0).toLocaleString()}`
                                                        }
                                                    </td>
                                                    
                                                    {/* Status badge */}
                                                    <td className="px-6 py-4">
                                                        <span className={`font-mono text-xs tracking-widest uppercase px-2.5 py-1 rounded-full border ${
                                                            bk.status === 'confirmed' 
                                                                ? 'bg-green-500/15 border-green-500/25 text-green-400' 
                                                                : bk.status === 'cancelled' 
                                                                    ? 'bg-red-500/15 border-red-500/25 text-red-400' 
                                                                    : 'bg-yellow-500/15 border-yellow-500/25 text-yellow-400'
                                                        }`}>
                                                            {bk.status || 'pending'}
                                                        </span>
                                                    </td>
                                                    
                                                    {/* Booking date */}
                                                    <td className="px-6 py-4 font-mono text-xs text-white/30">
                                                        {bk.createdAt 
                                                            ? format(new Date(bk.createdAt), 'MMM dd, yyyy') 
                                                            : '—'
                                                        }
                                                    </td>
                                                </motion.tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </motion.div>
                    )}
                </div>
            </div>

            {/* ================================================================= */}
            {/* CREATE / EDIT EVENT MODAL */}
            {/* ================================================================= */}
            <AnimatePresence>
                {showModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4"
                        onClick={e => e.target === e.currentTarget && setShowModal(false)}
                    >
                        {/* Modal backdrop */}
                        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
                        
                        {/* Modal content */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 30 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 30 }}
                            transition={{ ease: [0.16, 1, 0.3, 1] }}
                            className="relative z-10 w-full max-w-2xl glass-strong border border-white/10 rounded-3xl p-8 max-h-[90vh] overflow-y-auto"
                        >
                            {/* Top accent line */}
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent" />
                            
                            {/* Modal header */}
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="font-display text-3xl text-white">
                                    {editingEvent ? 'EDIT EVENT' : 'NEW EVENT'}
                                </h2>
                                <button 
                                    onClick={() => setShowModal(false)} 
                                    className="w-9 h-9 rounded-full glass border border-white/10 flex items-center justify-center text-white/40 hover:text-white transition-all"
                                >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <line x1="18" y1="6" x2="6" y2="18" />
                                        <line x1="6" y1="6" x2="18" y2="18" />
                                    </svg>
                                </button>
                            </div>

                            {/* Event form */}
                            <form onSubmit={handleSave} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Dynamic form fields */}
                                    {[
                                        { name: 'title', label: 'Event Title', type: 'text', full: true, required: true },
                                        { name: 'date', label: 'Date', type: 'date', required: true },
                                        { name: 'time', label: 'Time', type: 'time', required: false },
                                        { name: 'location', label: 'Location', type: 'text', full: true, required: true },
                                        { name: 'ticketPrice', label: 'Ticket Price (₹)', type: 'number', required: true },
                                        { name: 'totalSeats', label: 'Total Seats', type: 'number', required: false },
                                        { name: 'imageUrl', label: 'Image URL', type: 'url', full: true, required: false },
                                    ].map(f => (
                                        <div key={f.name} className={f.full ? 'md:col-span-2' : ''}>
                                            <label className="font-mono text-xs tracking-widest uppercase text-white/30 mb-2 block">
                                                {f.label}
                                                {f.required && <span className="text-red-400 ml-1">*</span>}
                                            </label>
                                            <input
                                                type={f.type}
                                                value={form[f.name] ?? ''}
                                                onChange={e => setForm(prev => ({ 
                                                    ...prev, 
                                                    [f.name]: f.type === 'number' ? e.target.value : e.target.value 
                                                }))}
                                                required={f.required}
                                                min={f.type === 'number' ? '0' : undefined}
                                                step={f.name === 'ticketPrice' ? '0.01' : undefined}
                                                className="w-full bg-white/4 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 focus:outline-none focus:border-purple-500/50 transition-all duration-300"
                                                placeholder={f.label}
                                            />
                                        </div>
                                    ))}
                                    
                                    {/* Category selection */}
                                    <div className="md:col-span-2">
                                        <label className="font-mono text-xs tracking-widest uppercase text-white/30 mb-2 block">
                                            Category
                                        </label>
                                        <div className="flex flex-wrap gap-2">
                                            {categories.map(c => (
                                                <button 
                                                    key={c} 
                                                    type="button" 
                                                    onClick={() => setForm(prev => ({ ...prev, category: c }))}
                                                    className={`px-4 py-2 rounded-full font-mono text-xs tracking-widest uppercase capitalize transition-all ${
                                                        form.category === c 
                                                            ? 'bg-purple-600 text-white' 
                                                            : 'glass border border-white/8 text-white/40 hover:text-white'
                                                    }`}
                                                >
                                                    {c}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    
                                    {/* Description textarea */}
                                    <div className="md:col-span-2">
                                        <label className="font-mono text-xs tracking-widest uppercase text-white/30 mb-2 block">
                                            Description
                                        </label>
                                        <textarea
                                            value={form.description || ''}
                                            onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
                                            rows={4}
                                            className="w-full bg-white/4 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 focus:outline-none focus:border-purple-500/50 transition-all duration-300 resize-none"
                                            placeholder="Describe your event..."
                                        />
                                    </div>
                                </div>
                                
                                {/* Form actions */}
                                <div className="flex gap-3 pt-2">
                                    <button 
                                        type="button" 
                                        onClick={() => setShowModal(false)} 
                                        className="btn-ghost flex-1"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        type="submit" 
                                        disabled={saving} 
                                        className="btn-primary flex-1"
                                    >
                                        <span className="relative z-10 flex items-center justify-center gap-2">
                                            {saving ? (
                                                <>
                                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                    Saving...
                                                </>
                                            ) : (
                                                editingEvent ? 'Update Event' : 'Create Event'
                                            )}
                                        </span>
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </PageTransition>
    )
}