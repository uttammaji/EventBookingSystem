import React, { Suspense, lazy, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import Cursor from './components/Cursor'
import { useLenis } from './hooks/useAnimations'
// import About from "./pages/About.jsx";
import BrowseEvents from './pages/BrowseEvents'
import UserExperience from './pages/UserExperience'


// Lazy pages
const Home = lazy(() => import('./pages/Home'))
const EventDetail = lazy(() => import('./pages/EventDetail'))
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const UserDashboard = lazy(() => import('./pages/UserDashboard'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const About = lazy(() => import('./pages/About'))
const PaymentSuccess = lazy(() => import('./pages/PaymentSuccess'))
const PaymentFailed = lazy(() => import('./pages/PaymentFailed'))

// Page loader
function PageLoader() {
  return (
    <div className="fixed inset-0 bg-obsidian flex items-center justify-center z-50">
      <div className="flex flex-col items-center gap-6">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-2 border-white/5" />
          <div className="absolute inset-0 rounded-full border-2 border-t-purple-500 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
          <div className="absolute inset-2 rounded-full border-2 border-t-transparent border-r-transparent border-b-blue-500 border-l-transparent animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }} />
        </div>
        <span className="font-mono text-xs tracking-[0.4em] uppercase text-white/20">Loading</span>
      </div>
    </div>
  )
}

// Animated routes wrapper
function AnimatedRoutes() {
  const location = useLocation()
  useLenis()

  return (
    <>
      {/* Hide navbar on auth pages */}
      {!['/login', '/register'].includes(location.pathname) && <Navbar />}

      <AnimatePresence mode="wait">
        <Suspense fallback={<PageLoader />}>
          <Routes location={location} key={location.pathname}>
    <Route path="/" element={<Home />} />
    <Route path="/events/:id" element={<EventDetail />} />
    <Route path="/events" element={<BrowseEvents />} />     
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route path="/payment-success" element={<PaymentSuccess />} />
    <Route path="/payment-failed" element={<PaymentFailed />} />
    <Route path="/dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
    <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
    <Route path="/about" element={<About />} />
    <Route path="/experiences" element={<UserExperience />} />
    <Route path="*" element={<NotFound />} />
</Routes>

        </Suspense>
      </AnimatePresence>
    </>
  )
}

// 404
function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <div className="absolute inset-0 bg-gradient-radial from-purple-900/15 via-transparent to-transparent pointer-events-none" />
      <div className="relative z-10">
        <p className="font-mono text-xs tracking-[0.4em] uppercase text-purple-400 mb-6">404 Error</p>
        <h1 className="font-display text-[clamp(80px,20vw,200px)] leading-none text-gradient mb-4">404</h1>
        <p className="font-body text-white/40 mb-10">This page wandered off to a better event.</p>
        <a href="/" className="btn-primary inline-block"><span className="relative z-10">Go Home</span></a>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        {/* Noise texture overlay */}
        <div className="noise-overlay" />
        {/* Custom cursor */}
        <Cursor />
        {/* Toast notifications */}
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'rgba(17,17,17,0.95)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: '#fff',
              fontFamily: '"DM Sans", sans-serif',
              fontSize: '14px',
              borderRadius: '16px',
              padding: '14px 18px',
            },
            success: {
              iconTheme: { primary: '#22c55e', secondary: 'transparent' },
            },
            error: {
              iconTheme: { primary: '#ef4444', secondary: 'transparent' },
            },
          }}
        />


        <AnimatedRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}