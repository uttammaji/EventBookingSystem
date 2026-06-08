import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import PageTransition from '../components/PageTransition'

export default function PaymentFailed() {
  const navigate = useNavigate()

  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col items-center justify-center px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-radial from-red-900/15 via-obsidian to-obsidian" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-red-500/5 rounded-full blur-[120px]" />

        <div className="relative z-10 text-center max-w-lg">
          {/* X circle */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.7, ease: 'back.out(1.7)', delay: 0.3 }}
            className="relative w-32 h-32 mx-auto mb-10"
          >
            <div className="absolute inset-0 rounded-full bg-red-500/10 border-2 border-red-500/30" />
            <div className="absolute inset-0 rounded-full flex items-center justify-center">
              <motion.div
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.5 }}
              >
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                  <motion.line x1="18" y1="6" x2="6" y2="18" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round"
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.6 }} />
                  <motion.line x1="6" y1="6" x2="18" y2="18" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round"
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.7 }} />
                </svg>
              </motion.div>
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="section-label mb-4"
          >
            Transaction Failed
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-[clamp(56px,10vw,96px)] leading-none mb-6"
          >
            PAYMENT<br /><span className="text-red-400">FAILED</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="font-body text-white/40 leading-relaxed mb-4"
          >
            Something went wrong during payment. Your card was not charged. Please try again or use a different payment method.
          </motion.p>

          {/* Error reasons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 }}
            className="glass border border-red-500/10 rounded-2xl p-6 mb-10 text-left"
          >
            <p className="font-mono text-xs tracking-widest uppercase text-white/30 mb-4">Common reasons:</p>
            <ul className="space-y-2">
              {['Insufficient balance', 'Card declined by bank', 'Session timeout', 'Network error'].map(r => (
                <li key={r} className="flex items-center gap-3 font-body text-sm text-white/50">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-400/60" />
                  {r}
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button onClick={() => navigate(-1)} className="btn-primary">
              <span className="relative z-10 flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
                Try Again
              </span>
            </button>
            <Link to="/" className="btn-ghost">Back to Events</Link>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  )
}