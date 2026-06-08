import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";

// =============================================================================
// CONSTANTS
// =============================================================================

/** Desktop navigation links */
const NAV_LINKS = [
    { label: "Events", href: "/events" },
    { label: "Experience", href: "/experiences" },
    { label: "About", href: "/about" },
];

/** Scroll threshold (px) for changing navbar appearance */
const SCROLL_THRESHOLD = 50;

/** Navbar height when scrolled (px) - used for page spacing */
const NAV_HEIGHT_SCROLLED = 64; // py-4 = 16px * 2 + content

/** Navbar height when not scrolled (px) */
const NAV_HEIGHT_DEFAULT = 80; // py-6 = 24px * 2 + content

// =============================================================================
// NAVBAR COMPONENT
// =============================================================================

export default function Navbar() {
    // -------------------------------------------------------------------------
    // State
    // -------------------------------------------------------------------------
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    // -------------------------------------------------------------------------
    // Hooks
    // -------------------------------------------------------------------------
    const { currentUser, logout, isAdmin } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // -------------------------------------------------------------------------
    // Scroll listener - toggles scrolled state for navbar styling
    // -------------------------------------------------------------------------
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > SCROLL_THRESHOLD);
        };

        // Check initial scroll position
        handleScroll();

        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // -------------------------------------------------------------------------
    // Close mobile menu on route change
    // -------------------------------------------------------------------------
    useEffect(() => {
        setMenuOpen(false);
    }, [location.pathname]);

    // -------------------------------------------------------------------------
    // Lock body scroll when mobile menu is open
    // -------------------------------------------------------------------------
    useEffect(() => {
        if (menuOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }

        // Cleanup on unmount
        return () => {
            document.body.style.overflow = "";
        };
    }, [menuOpen]);

    // -------------------------------------------------------------------------
    // Calculate current navbar height for spacing
    // -------------------------------------------------------------------------
    const navbarHeight = scrolled ? NAV_HEIGHT_SCROLLED : NAV_HEIGHT_DEFAULT;

    // -------------------------------------------------------------------------
    // Handlers
    // -------------------------------------------------------------------------

    /** Logs out the user and redirects to home */
    const handleLogout = useCallback(() => {
        logout();
        navigate("/");
        setMenuOpen(false);
    }, [logout, navigate]);

    /** Toggles mobile menu open/closed */
    const toggleMenu = useCallback(() => {
        setMenuOpen(prev => !prev);
    }, []);

    /** Closes the mobile menu */
    const closeMenu = useCallback(() => {
        setMenuOpen(false);
    }, []);

    // =========================================================================
    // RENDER
    // =========================================================================
    return (
        <>
            {/* ================================================================= */}
            {/* NAVBAR */}
            {/* ================================================================= */}
            <motion.nav
                initial={{ y: -80, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
                    scrolled
                        ? "py-4 bg-black/70 backdrop-blur-xl border-b border-white/10 shadow-lg shadow-black/20"
                        : "py-6 bg-transparent"
                }`}
                role="navigation"
                aria-label="Main navigation"
            >
                <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
                    {/* --------------------------------------------------------- */}
                    {/* Logo */}
                    {/* --------------------------------------------------------- */}
                    <Link
                        to="/"
                        className="flex items-center gap-2 text-white text-xl font-bold tracking-tight hover:opacity-80 transition-opacity"
                        aria-label="Ticketa Home"
                    >
                        <span aria-hidden="true">🎟️</span>
                        TICKETA
                    </Link>

                    {/* --------------------------------------------------------- */}
                    {/* Desktop Navigation Links */}
                    {/* --------------------------------------------------------- */}
                    <div className="hidden md:flex gap-8">
                        {NAV_LINKS.map(link => (
                            <Link
                                key={link.label}
                                to={link.href}
                                className={`relative text-sm font-medium transition-colors duration-300 ${
                                    location.pathname === link.href
                                        ? "text-white"
                                        : "text-white/60 hover:text-white"
                                }`}
                            >
                                {link.label}
                                {/* Active indicator dot */}
                                {location.pathname === link.href && (
                                    <motion.span
                                        layoutId="nav-active"
                                        className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-purple-500 rounded-full"
                                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                    />
                                )}
                            </Link>
                        ))}
                    </div>

                    {/* --------------------------------------------------------- */}
                    {/* Desktop Right Side - Auth Buttons */}
                    {/* --------------------------------------------------------- */}
                    <div className="hidden md:flex gap-4 items-center">
                        {currentUser ? (
                            <>
                                {/* Dashboard / Admin link */}
                                <Link
                                    to={isAdmin ? "/admin" : "/dashboard"}
                                    className="text-sm text-white/60 hover:text-white transition-colors duration-300"
                                >
                                    {isAdmin ? "Admin" : "Dashboard"}
                                </Link>

                                {/* Logout button */}
                                <button
                                    onClick={handleLogout}
                                    className="px-4 py-2 text-sm border border-white/20 rounded-lg text-white/70 hover:text-white hover:border-white/40 hover:bg-white/5 transition-all duration-300"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                {/* Login link */}
                                <Link
                                    to="/login"
                                    className="text-sm text-white/60 hover:text-white transition-colors duration-300"
                                >
                                    Login
                                </Link>

                                {/* Register CTA */}
                                <Link
                                    to="/register"
                                    className="px-5 py-2 text-sm bg-purple-600 rounded-lg text-white hover:bg-purple-500 transition-all duration-300 shadow-lg shadow-purple-600/20"
                                >
                                    Get Started
                                </Link>
                            </>
                        )}
                    </div>

                    {/* --------------------------------------------------------- */}
                    {/* Mobile Menu Toggle Button */}
                    {/* --------------------------------------------------------- */}
                    <button
                        className="md:hidden relative w-10 h-10 flex items-center justify-center text-white"
                        onClick={toggleMenu}
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={menuOpen}
                    >
                        <div className="flex flex-col gap-1.5">
                            <motion.span
                                animate={menuOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
                                className="block w-6 h-0.5 bg-white rounded-full origin-center transition-colors"
                            />
                            <motion.span
                                animate={menuOpen ? { opacity: 0, scale: 0 } : { opacity: 1, scale: 1 }}
                                className="block w-6 h-0.5 bg-white rounded-full"
                            />
                            <motion.span
                                animate={menuOpen ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }}
                                className="block w-6 h-0.5 bg-white rounded-full origin-center"
                            />
                        </div>
                    </button>
                </div>
            </motion.nav>

            {/* ================================================================= */}
            {/* NAVBAR SPACER - Prevents content from being hidden behind fixed nav */}
            {/* ================================================================= */}
            <div
                style={{ height: `${navbarHeight}px` }}
                className="transition-all duration-500"
                aria-hidden="true"
            />

            {/* ================================================================= */}
            {/* MOBILE FULL-SCREEN MENU */}
            {/* ================================================================= */}
            <AnimatePresence>
                {menuOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="fixed inset-0 z-40 bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center gap-8"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Mobile navigation menu"
                    >
                        {/* Navigation links */}
                        {NAV_LINKS.map((link, index) => (
                            <motion.div
                                key={link.label}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <Link
                                    to={link.href}
                                    onClick={closeMenu}
                                    className={`text-3xl font-display transition-colors duration-300 ${
                                        location.pathname === link.href
                                            ? "text-white"
                                            : "text-white/50 hover:text-white"
                                    }`}
                                >
                                    {link.label}
                                </Link>
                            </motion.div>
                        ))}

                        {/* Divider */}
                        <motion.div
                            initial={{ opacity: 0, scaleX: 0 }}
                            animate={{ opacity: 1, scaleX: 1 }}
                            exit={{ opacity: 0, scaleX: 0 }}
                            transition={{ delay: 0.3 }}
                            className="w-16 h-px bg-white/20 my-4"
                        />

                        {/* Auth buttons */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ delay: 0.4 }}
                            className="flex flex-col items-center gap-5"
                        >
                            {currentUser ? (
                                <>
                                    <Link
                                        to={isAdmin ? "/admin" : "/dashboard"}
                                        onClick={closeMenu}
                                        className="text-xl text-white/70 hover:text-white transition-colors"
                                    >
                                        {isAdmin ? "Admin Panel" : "Dashboard"}
                                    </Link>

                                    <button
                                        onClick={handleLogout}
                                        className="text-xl text-red-400 hover:text-red-300 transition-colors"
                                    >
                                        Logout
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link
                                        to="/register"
                                        onClick={closeMenu}
                                        className="px-8 py-3 bg-purple-600 rounded-xl text-white text-lg font-medium hover:bg-purple-500 transition-all"
                                    >
                                        Get Started
                                    </Link>

                                    <Link
                                        to="/login"
                                        onClick={closeMenu}
                                        className="text-lg text-white/50 hover:text-white transition-colors"
                                    >
                                        Login
                                    </Link>
                                </>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}