import React, { useState } from 'react'
import Footer from '../components/Footer'

// Dummy data
const experiences = [
    {
        id: 1,
        name: "Amit Sharma",
        location: "Kolkata",
        event: "Live Music Concert",
        rating: 5,
        review: "Amazing experience! The event was perfectly organized and the vibe was incredible.",
        image: "https://randomuser.me/api/portraits/men/32.jpg",
        verified: true
    },
    {
        id: 2,
        name: "Priya Singh",
        location: "Delhi",
        event: "Food Festival",
        rating: 4,
        review: "Loved the variety of food and the crowd. Booking was super smooth!",
        image: "https://randomuser.me/api/portraits/women/44.jpg",
        verified: true
    },
    {
        id: 3,
        name: "Rahul Das",
        location: "Bangalore",
        event: "Tech Meetup",
        rating: 5,
        review: "Great networking opportunity. Met amazing people and learned a lot.",
        image: "https://randomuser.me/api/portraits/men/76.jpg",
        verified: false
    },
    {
        id: 4,
        name: "Sneha Roy",
        location: "Mumbai",
        event: "Art Exhibition",
        rating: 4,
        review: "Beautiful setup and well curated. Totally worth it!",
        image: "https://randomuser.me/api/portraits/women/68.jpg",
        verified: true
    }
]

// ⭐ Stars
function Stars({ count }) {
    return (
        <div className="flex gap-1 text-yellow-400 text-sm">
            {[...Array(5)].map((_, i) => (
                <span key={i}>{i < count ? "★" : "☆"}</span>
            ))}
        </div>
    )
}

export default function UserExperience() {
    const [filter, setFilter] = useState('all')

    const filtered = experiences.filter(e =>
        filter === 'all' ? true : e.rating === Number(filter)
    )

    return (
        <div className="min-h-screen bg-black text-white">

            {/* HEADER */}
            <div className="px-6 py-12 text-center max-w-4xl mx-auto">
                <h1 className="text-4xl md:text-6xl font-bold mb-4">
                    User Experiences
                </h1>
                <p className="text-white/50">
                    Real stories from people who attended our events
                </p>
            </div>

            {/* STATS */}
            <div className="max-w-5xl mx-auto grid grid-cols-3 gap-6 px-6 mb-12 text-center">
                <div>
                    <h2 className="text-3xl font-bold text-purple-400">4.8★</h2>
                    <p className="text-white/40 text-sm">Average Rating</p>
                </div>
                <div>
                    <h2 className="text-3xl font-bold text-purple-400">10K+</h2>
                    <p className="text-white/40 text-sm">Happy Users</p>
                </div>
                <div>
                    <h2 className="text-3xl font-bold text-purple-400">500+</h2>
                    <p className="text-white/40 text-sm">Events Reviewed</p>
                </div>
            </div>

            {/* FILTER */}
            <div className="flex justify-center gap-3 mb-10 px-6 flex-wrap">
                {['all', '5', '4'].map(f => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-4 py-2 rounded-full text-sm ${filter === f
                                ? 'bg-purple-600 text-white'
                                : 'bg-white/5 text-white/50'
                            }`}
                    >
                        {f === 'all' ? 'All' : `${f}★`}
                    </button>
                ))}
            </div>

            {/* FEATURED REVIEW */}
            <div className="max-w-4xl mx-auto px-6 mb-16">
                <div className="bg-gradient-to-r from-purple-600/20 to-blue-600/20 p-8 rounded-2xl border border-white/10">
                    <p className="text-white/60 text-sm mb-2">⭐ Featured Review</p>
                    <h3 className="text-xl font-semibold mb-3">
                        “One of the best event experiences I've ever had!”
                    </h3>
                    <p className="text-white/50 text-sm">
                        Smooth booking, great crowd, and premium experience. Highly recommended!
                    </p>
                </div>
            </div>

            {/* CARDS */}
            <div className="px-6 pb-20 max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

                {filtered.map(user => (
                    <div
                        key={user.id}
                        className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:scale-[1.02] transition"
                    >
                        {/* USER */}
                        <div className="flex items-center gap-4 mb-4">
                            <img
                                src={user.image}
                                alt={user.name}
                                className="w-12 h-12 rounded-full"
                            />
                            <div>
                                <h3 className="font-semibold flex items-center gap-2">
                                    {user.name}
                                    {user.verified && (
                                        <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded">
                                            Verified
                                        </span>
                                    )}
                                </h3>
                                <p className="text-xs text-white/40">{user.location}</p>
                            </div>
                        </div>

                        {/* EVENT */}
                        <p className="text-sm text-purple-400 mb-2">
                            {user.event}
                        </p>

                        {/* RATING */}
                        <Stars count={user.rating} />

                        {/* REVIEW */}
                        <p className="text-sm text-white/70 mt-3 leading-relaxed">
                            {user.review}
                        </p>
                    </div>
                ))}
            </div>

            {/* CTA */}
            <div className="text-center pb-20 px-6">
                <h2 className="text-2xl font-semibold mb-4">
                    Share Your Experience
                </h2>
                <p className="text-white/50 mb-6">
                    Attended an event? Let others know how it was!
                </p>
                <button className="bg-purple-600 px-6 py-3 rounded-full hover:bg-purple-700 transition">
                    Write a Review
                </button>
            </div>

            <Footer />
        </div>
    )
}