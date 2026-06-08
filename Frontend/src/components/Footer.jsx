import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function Footer() {
    return (
        <footer className="relative border-t border-white/5 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-radial from-purple-900/10 via-transparent to-transparent pointer-events-none" />

            <div className="max-w-7xl mx-auto px-6 py-20">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
                    {/* Brand */}
                    <div className="md:col-span-2">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-8 h-8 rounded-full bg-linear-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                </svg>
                            </div>
                            <span className="font-display text-2xl tracking-[0.15em]">TICKETA</span>
                        </div>
                        <p className="font-body text-white/40 text-sm leading-relaxed max-w-xs">
                            Curating extraordinary event experiences for those who demand nothing short of excellence.
                        </p>
                        <div className="flex gap-4 mt-8">
                            {['twitter', 'instagram', 'linkedin'].map(social => (
                                <a key={social} href="#" className="w-10 h-10 rounded-full glass border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:border-purple-500/50 transition-all duration-300">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        {social === 'twitter' && <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" />}
                                        {social === 'instagram' && <><rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" /></>}
                                        {social === 'linkedin' && <><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></>}
                                    </svg>
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Links */}
                    <div>
                        <h4 className="font-mono text-xs tracking-[0.25em] uppercase text-white/30 mb-6">Navigation</h4>
                        <ul className="space-y-3">
                            {[{ label: 'All Events', href: '/' }, { label: 'Dashboard', href: '/dashboard' }, { label: 'Login', href: '/login' }, { label: 'Register', href: '/register' }].map(link => (
                                <li key={link.label}>
                                    <Link to={link.href} className="font-body text-sm text-white/50 hover:text-white transition-colors duration-300">
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-mono text-xs tracking-[0.25em] uppercase text-white/30 mb-6">Legal</h4>
                        <ul className="space-y-3">
                            {['Privacy Policy', 'Terms of Service', 'Cookie Policy', 'Refund Policy'].map(item => (
                                <li key={item}>
                                    <a href="#" className="font-body text-sm text-white/50 hover:text-white transition-colors duration-300">{item}</a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="font-mono text-xs text-white/20">© {new Date().getFullYear()} TICKETA. All rights reserved.</p>
                    <p className="font-mono text-xs text-white/20">Crafted with precision & passion</p>
                </div>
            </div>
        </footer>
    )
}