import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// =============================================================================
// ROUTE PROTECTION COMPONENTS
// Ensures users can only access routes they're authorized for.
// =============================================================================

/**
 * ProtectedRoute
 * Wraps routes that require authentication.
 * Redirects to /login if user is not logged in.
 * Shows loading spinner while auth state is being determined.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - The protected page component
 *
 * @example
 * <Route path="/dashboard" element={
 *   <ProtectedRoute><Dashboard /></ProtectedRoute>
 * } />
 */
export function ProtectedRoute({ children }) {
    // -------------------------------------------------------------------------
    // Auth context
    // -------------------------------------------------------------------------
    const { currentUser, loading } = useAuth()

    // -------------------------------------------------------------------------
    // Loading state - show spinner while checking auth
    // -------------------------------------------------------------------------
    if (loading) {
        return <AuthLoader message="Checking authentication..." />
    }

    // -------------------------------------------------------------------------
    // Not authenticated - redirect to login
    // -------------------------------------------------------------------------
    if (!currentUser) {
        return <Navigate to="/login" replace />
    }

    // -------------------------------------------------------------------------
    // Authenticated - render protected content
    // -------------------------------------------------------------------------
    return children
}

/**
 * AdminRoute
 * Wraps routes that require admin privileges.
 * Redirects to /login if not authenticated.
 * Redirects to /dashboard if authenticated but not admin.
 * Shows loading spinner while auth state is being determined.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - The admin page component
 *
 * @example
 * <Route path="/admin" element={
 *   <AdminRoute><AdminDashboard /></AdminRoute>
 * } />
 */
export function AdminRoute({ children }) {
    // -------------------------------------------------------------------------
    // Auth context
    // -------------------------------------------------------------------------
    const { currentUser, loading, isAdmin } = useAuth()

    // -------------------------------------------------------------------------
    // Loading state - show spinner while checking auth
    // -------------------------------------------------------------------------
    if (loading) {
        return <AuthLoader message="Verifying admin access..." />
    }

    // -------------------------------------------------------------------------
    // Not authenticated - redirect to login
    // -------------------------------------------------------------------------
    if (!currentUser) {
        return <Navigate to="/login" replace />
    }

    // -------------------------------------------------------------------------
    // Authenticated but not admin - redirect to user dashboard
    // -------------------------------------------------------------------------
    if (!isAdmin) {
        return <Navigate to="/dashboard" replace />
    }

    // -------------------------------------------------------------------------
    // Admin authenticated - render admin content
    // -------------------------------------------------------------------------
    return children
}

// =============================================================================
// AUTH LOADER COMPONENT
// Displayed while authentication state is being determined.
// =============================================================================

/**
 * AuthLoader
 * Full-screen loading spinner with optional message.
 *
 * @param {Object} props
 * @param {string} [props.message="Loading..."] - Message to display below spinner
 */
function AuthLoader({ message = 'Loading...' }) {
    return (
        <div
            className="fixed inset-0 bg-obsidian flex flex-col items-center justify-center z-50 gap-6"
            role="status"
            aria-label={message}
        >
            {/* Spinning loader with gradient border */}
            <div className="relative w-16 h-16">
                {/* Outer ring */}
                <div className="absolute inset-0 rounded-full border-2 border-white/5" />

                {/* Spinning gradient ring */}
                <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-purple-500 border-r-blue-500/50 animate-spin" />

                {/* Inner decorative dot */}
                <div className="absolute inset-4 rounded-full bg-gradient-to-br from-purple-500/20 to-blue-500/20" />
            </div>

            {/* Loading message */}
            <span className="font-mono text-xs tracking-[0.4em] uppercase text-white/20 animate-pulse">
                {message}
            </span>

            {/* Screen reader only text */}
            <span className="sr-only">Loading, please wait...</span>
        </div>
    )
}

export default AuthLoader