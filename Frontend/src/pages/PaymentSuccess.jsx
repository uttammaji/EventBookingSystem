import React, { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import PageTransition from '../components/PageTransition'

export default function PaymentSuccess() {
  const ringRef = useRef(null)
  const particlesRef = useRef([])

  useEffect(() => {
    if (ringRef.current) {
      gsap.fromTo(ringRef.current,
        { scale: 0.5, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.8, ease: 'back.out(1.7)', delay: 0.3 }
      )
    }
  }, [])

  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    angle: (i / 20) * 360,
    distance: 80 + Math.random() * 60,
    size: 4 + Math.random() * 6,
    color: ['#8b5cf6', '#3b82f6', '#06b6d4', '#10b981', '#f59e0b'][i % 5],
    delay: Math.random() * 0.5,
  }))

  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col items-center justify-center px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-radial from-green-900/20 via-obsidian to-obsidian" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-green-500/5 rounded-full blur-[120px]" />

        {/* Particles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {particles.map(p => (
            <motion.div
              key={p.id}
              initial={{ x: '50vw', y: '50vh', scale: 0, opacity: 1 }}
              animate={{
                x: `calc(50vw + ${Math.cos(p.angle * Math.PI / 180) * p.distance * 3}px)`,
                y: `calc(50vh + ${Math.sin(p.angle * Math.PI / 180) * p.distance * 3}px)`,
                scale: [0, 1, 0],
                opacity: [1, 1, 0],
              }}
              transition={{ duration: 1.5, delay: p.delay, ease: 'easeOut' }}
              style={{ width: p.size, height: p.size, borderRadius: '50%', background: p.color, position: 'absolute' }}
            />
          ))}
        </div>

        <div className="relative z-10 text-center max-w-lg">
          {/* Check circle */}
          <div ref={ringRef} className="relative w-32 h-32 mx-auto mb-10">
            <div className="absolute inset-0 rounded-full bg-green-500/10 border-2 border-green-500/30 animate-ping" style={{ animationDuration: '2s' }} />
            <div className="absolute inset-0 rounded-full bg-green-500/15 border-2 border-green-500/40 flex items-center justify-center">
              <motion.svg
                width="48" height="48" viewBox="0 0 24 24" fill="none"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.5, ease: 'easeInOut' }}
              >
                <motion.polyline
                  points="20 6 9 17 4 12"
                  stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.6, delay: 0.6 }}
                />
              </motion.svg>
            </div>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="section-label mb-4"
          >
            Booking Confirmed
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-[clamp(56px,10vw,96px)] leading-none mb-6"
          >
            PAYMENT<br /><span className="text-green-400">SUCCESS!</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="font-body text-white/40 leading-relaxed mb-12"
          >
            Your booking has been confirmed. We've sent the details to your email. Get ready for an extraordinary experience.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/dashboard" className="btn-primary">
              <span className="relative z-10">View My Bookings</span>
            </Link>
            <Link to="/" className="btn-ghost">Browse More Events</Link>
          </motion.div>

          {/* Decorative line */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 1.3, duration: 0.8 }}
            className="mt-16 h-px bg-linear-to-r from-transparent via-green-500/30 to-transparent"
          />
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="font-mono text-xs text-white/15 mt-6 tracking-widest uppercase"
          >
            Thank you for choosing Eventum
          </motion.p>
        </div>
      </div>
    </PageTransition>
  )
}