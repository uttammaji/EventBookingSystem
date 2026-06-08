import React from "react";
import { motion } from "framer-motion";
import PageTransition from "../components/PageTransition";

export default function About() {
    return (
        <PageTransition>
            <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-6">

                {/* 🌌 Background (same theme) */}
                <div className="absolute inset-0 bg-gradient-radial from-blue-900/20 via-obsidian to-obsidian" />
                <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-1/3 right-1/4 w-64 h-64 bg-purple-600/10 rounded-full blur-[100px]" />

                {/* 💎 Main Card */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="relative z-10 max-w-5xl w-full glass-strong border border-white/10 rounded-3xl p-10"
                >

                    {/* 🔷 Title */}
                    <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 text-center">
                        About <span className="text-gradient">Ticketa</span>
                    </h1>

                    {/* ✨ Intro */}
                    <p className="text-white/60 text-center max-w-2xl mx-auto mb-10">
                        Ticketa is your all-in-one platform for discovering, creating, and booking
                        premium events. Whether you're an attendee or an organizer, we make
                        everything smooth, secure, and fast.
                    </p>

                    {/* 🚀 Features Section */}
                    <div className="grid md:grid-cols-3 gap-6 mb-10">

                        <div className="glass border border-white/10 rounded-2xl p-6 text-center">
                            <h3 className="text-xl font-semibold text-white mb-2">
                                Easy Booking
                            </h3>
                            <p className="text-white/50 text-sm">
                                Book tickets instantly with a seamless and fast experience.
                            </p>
                        </div>

                        <div className="glass border border-white/10 rounded-2xl p-6 text-center">
                            <h3 className="text-xl font-semibold text-white mb-2">
                                Admin Control
                            </h3>
                            <p className="text-white/50 text-sm">
                                Admins can create, manage, and control events efficiently.
                            </p>
                        </div>

                        <div className="glass border border-white/10 rounded-2xl p-6 text-center">
                            <h3 className="text-xl font-semibold text-white mb-2">
                                Secure Platform
                            </h3>
                            <p className="text-white/50 text-sm">
                                Your data and transactions are protected with strong security.
                            </p>
                        </div>

                    </div>

                    {/* 🎯 Mission */}
                    <div className="text-center">
                        <h2 className="text-2xl font-semibold text-white mb-3">
                            Our Mission
                        </h2>
                        <p className="text-white/50 max-w-2xl mx-auto">
                            We aim to simplify event management and provide users with a
                            premium experience to explore, book, and enjoy events without
                            hassle.
                        </p>
                    </div>

                </motion.div>
            </div>
        </PageTransition>
    );
}